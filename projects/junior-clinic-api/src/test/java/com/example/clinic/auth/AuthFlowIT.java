package com.example.clinic.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.clinic.IntegrationTest;
import com.example.clinic.account.Role;
import com.jayway.jsonpath.JsonPath;
import java.io.UnsupportedEncodingException;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@ExtendWith(OutputCaptureExtension.class)
class AuthFlowIT extends IntegrationTest {

    private static final String REGISTER = """
            {"email": "An@Example.com", "password": "long-password", "fullName": "An"}
            """;

    @Test
    void aRequestWithoutTokenIsRejected() {
        assertThat(mvc.get().uri("/api/v1/appointments")).hasStatus(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void aRegisteredPatientLogsInAndReadsTheirAppointments() {
        assertThat(postAnonymously("/api/v1/auth/register", REGISTER))
                .hasStatus(HttpStatus.CREATED)
                .bodyJson()
                .extractingPath("$.role")
                .isEqualTo("PATIENT");

        assertThat(callWith(login())).hasStatusOk();
    }

    @Test
    void aRoleSentWhileRegisteringIsIgnored() {
        String withRole = REGISTER.replace("}", ", \"role\": \"RECEPTIONIST\"}");

        assertThat(postAnonymously("/api/v1/auth/register", withRole))
                .bodyJson()
                .extractingPath("$.role")
                .isEqualTo("PATIENT");
    }

    @Test
    void theSameEmailInAnotherCaseIsTaken() {
        postAnonymously("/api/v1/auth/register", REGISTER);

        assertThat(postAnonymously("/api/v1/auth/register", REGISTER.replace("An@Example.com", "AN@example.COM")))
                .hasStatus(HttpStatus.CONFLICT)
                .bodyJson()
                .extractingPath("$.code")
                .isEqualTo("EMAIL_EXISTS");
    }

    @Test
    void aConstraintErrorDoesNotLogTheEmail(CapturedOutput output) {
        user("twin", Role.PATIENT);

        assertThatThrownBy(() -> user("twin", Role.PATIENT)).hasMessageContaining("uq_account_email");

        assertThat(output).contains("uq_account_email").doesNotContain("twin@example.com");
    }

    @Test
    void aPasswordOver72BytesIsInvalid() {
        String longPassword = REGISTER.replace("long-password", "ậ".repeat(25));

        assertThat(postAnonymously("/api/v1/auth/register", longPassword))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson()
                .extractingPath("$.errors")
                .asMap()
                .containsOnlyKeys("password");
    }

    @Test
    void wrongPasswordAndUnknownEmailGiveTheSameAnswer() throws Exception {
        postAnonymously("/api/v1/auth/register", REGISTER);

        MvcTestResult wrongPassword =
                postAnonymously("/api/v1/auth/login", loginBody("an@example.com", "wrong-password"));
        MvcTestResult unknownEmail =
                postAnonymously("/api/v1/auth/login", loginBody("b@example.com", "wrong-password"));

        assertThat(wrongPassword).hasStatus(HttpStatus.UNAUTHORIZED);
        assertThat(unknownEmail).hasStatus(HttpStatus.UNAUTHORIZED);
        assertThat(body(unknownEmail)).isEqualTo(body(wrongPassword));
    }

    @Test
    void anAccessTokenExpires() {
        postAnonymously("/api/v1/auth/register", REGISTER);
        MvcTestResult login = login();

        // 15 minutes of lifetime plus the 60 seconds of clock skew that the validator allows.
        clock.advance(Duration.ofMinutes(16).plusSeconds(1));

        assertThat(callWith(login)).hasStatus(HttpStatus.UNAUTHORIZED);
    }

    // #region reuse
    @Test
    void reusingARefreshTokenEndsTheSession() {
        postAnonymously("/api/v1/auth/register", REGISTER);
        String first = refreshTokenOf(login());
        MvcTestResult refreshed = refresh(first);
        assertThat(callWith(refreshed)).hasStatusOk();

        assertThat(refresh(first)).hasStatus(HttpStatus.UNAUTHORIZED);

        assertThat(refresh(refreshTokenOf(refreshed))).hasStatus(HttpStatus.UNAUTHORIZED);
    }
    // #endregion reuse

    @Test
    void aSessionEndsAfterSevenDaysEvenWhenRefreshed() {
        postAnonymously("/api/v1/auth/register", REGISTER);
        String token = refreshTokenOf(login());
        clock.advance(Duration.ofDays(6));
        MvcTestResult refreshed = refresh(token);
        assertThat(refreshed).hasStatusOk();

        clock.advance(Duration.ofDays(1));

        assertThat(refresh(refreshTokenOf(refreshed))).hasStatus(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void logoutEndsTheSession() {
        postAnonymously("/api/v1/auth/register", REGISTER);
        String token = refreshTokenOf(login());

        assertThat(postAnonymously("/api/v1/auth/logout", refreshBody(token))).hasStatus(HttpStatus.NO_CONTENT);

        assertThat(refresh(token)).hasStatus(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void aMalformedRefreshTokenIsRejected() {
        assertThat(refresh("not-a-token")).hasStatus(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void theDatabaseHoldsNeitherPasswordNorRefreshToken() {
        postAnonymously("/api/v1/auth/register", REGISTER);
        String secret = refreshTokenOf(login()).split("\\.")[1];

        assertThat(jdbc.sql("SELECT password_hash FROM account").query(String.class).single())
                .startsWith("{bcrypt}");
        assertThat(jdbc.sql("SELECT token_hash FROM login_session").query(String.class).single())
                .hasSize(64)
                .isNotEqualTo(secret);
    }

    @Test
    void onlyAReceptionistCreatesStaff() {
        String doctor = """
                {"email": "dr@example.com", "password": "long-password", "fullName": "Doctor", "role": "DOCTOR"}
                """;

        assertThat(user("patient", Role.PATIENT).post("/api/v1/staff", doctor)).hasStatus(HttpStatus.FORBIDDEN);
        assertThat(user("reception", Role.RECEPTIONIST).post("/api/v1/staff", doctor)).hasStatus(HttpStatus.CREATED);
        assertThat(user("other", Role.PATIENT).get("/api/v1/doctors"))
                .bodyJson()
                .extractingPath("$[0].fullName")
                .isEqualTo("Doctor");
    }

    @Test
    void healthIsPublicAndOtherEndpointsAreNot() {
        assertThat(mvc.get().uri("/actuator/health/readiness")).hasStatusOk();
        assertThat(mvc.get().uri("/actuator/env")).hasStatus(HttpStatus.UNAUTHORIZED);
        assertThat(mvc.get().uri("/actuator/health")).containsHeader("X-Request-Id");
    }

    private MvcTestResult login() {
        return postAnonymously("/api/v1/auth/login", loginBody("an@example.com", "long-password"));
    }

    private MvcTestResult refresh(String token) {
        return postAnonymously("/api/v1/auth/refresh", refreshBody(token));
    }

    private MvcTestResult callWith(MvcTestResult tokens) {
        return mvc.get()
                .uri("/api/v1/appointments")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + JsonPath.read(body(tokens), "$.accessToken"))
                .exchange();
    }

    private static String refreshTokenOf(MvcTestResult tokens) {
        return JsonPath.read(body(tokens), "$.refreshToken");
    }

    private static String loginBody(String email, String password) {
        return "{\"email\": \"%s\", \"password\": \"%s\"}".formatted(email, password);
    }

    private static String refreshBody(String token) {
        return "{\"refreshToken\": \"%s\"}".formatted(token);
    }

    private static String body(MvcTestResult result) {
        try {
            return result.getResponse().getContentAsString();
        } catch (UnsupportedEncodingException ex) {
            throw new IllegalStateException(ex);
        }
    }
}
