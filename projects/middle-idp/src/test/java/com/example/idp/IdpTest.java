package com.example.idp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;

import com.jayway.jsonpath.JsonPath;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import org.springframework.web.util.UriComponentsBuilder;

@SpringBootTest
@AutoConfigureMockMvc
class IdpTest {

    private static final String REDIRECT = "http://localhost:9000/";
    private static final String VERIFIER = "a-verifier-that-is-long-enough-for-the-rule-of-43-characters";

    @Autowired
    private MockMvcTester mvc;

    @Autowired
    private JwtDecoder decoder;

    @Test
    void theTokenNamesTheUserTheRolesAndTheAudience() throws Exception {
        MvcTestResult answer = exchange(codeFor("organizer"), VERIFIER);

        assertThat(answer).hasStatusOk();
        Jwt token = decoder.decode(JsonPath.read(answer.getResponse().getContentAsString(), "$.access_token"));
        assertThat(token.getIssuer()).hasToString("http://localhost:9000");
        assertThat(token.getSubject()).isEqualTo("organizer");
        assertThat(token.getAudience()).contains("ticket-api");
        assertThat(token.getClaimAsStringList("roles")).containsExactly("ORGANIZER");
    }

    // #region stolen
    @Test
    void aStolenCodeIsUselessWithoutTheVerifier() throws Exception {
        assertThat(exchange(codeFor("an"), "x".repeat(43))).hasStatus(400);
    }
    // #endregion stolen

    @Test
    void aServiceGetsATokenOfItsOwn() throws Exception {
        MvcTestResult answer = mvc.post().uri("/oauth2/token")
                .with(httpBasic("tracking-service", "tracking-service"))
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .param("grant_type", "client_credentials")
                .param("scope", "couriers.read")
                .exchange();

        Jwt token = decoder.decode(JsonPath.read(answer.getResponse().getContentAsString(), "$.access_token"));
        assertThat(token.getSubject()).isEqualTo("tracking-service");
        assertThat(token.getAudience()).contains("delivery");
        assertThat(token.getClaimAsStringList("scope")).containsExactly("couriers.read");
        assertThat(token.getClaimAsStringList("roles")).isEmpty();
    }

    private String codeFor(String name) throws Exception {
        byte[] hash = MessageDigest.getInstance("SHA-256").digest(VERIFIER.getBytes(StandardCharsets.US_ASCII));
        MvcTestResult answer = mvc.get().uri("/oauth2/authorize")
                .queryParam("response_type", "code")
                .queryParam("client_id", "web")
                .queryParam("redirect_uri", REDIRECT)
                .queryParam("scope", "openid")
                .queryParam("code_challenge", Base64.getUrlEncoder().withoutPadding().encodeToString(hash))
                .queryParam("code_challenge_method", "S256")
                .session(login(name))
                .exchange();
        assertThat(answer).hasStatus3xxRedirection();
        return UriComponentsBuilder.fromUriString(answer.getResponse().getRedirectedUrl())
                .build().getQueryParams().getFirst("code");
    }

    private MockHttpSession login(String name) {
        MvcTestResult answer =
                mvc.post().uri("/login").with(csrf()).param("username", name).param("password", name).exchange();
        return (MockHttpSession) answer.getRequest().getSession();
    }

    private MvcTestResult exchange(String code, String verifier) {
        return mvc.post().uri("/oauth2/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .param("grant_type", "authorization_code")
                .param("client_id", "web")
                .param("redirect_uri", REDIRECT)
                .param("code", code)
                .param("code_verifier", verifier)
                .exchange();
    }
}
