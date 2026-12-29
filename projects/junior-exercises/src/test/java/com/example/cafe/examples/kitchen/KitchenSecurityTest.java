package com.example.cafe.examples.kitchen;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;

import com.example.cafe.staff.StaffUsers;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(KitchenController.class)
@Import({KitchenSecurity.class, StaffUsers.class})
class KitchenSecurityTest {

    @Autowired
    private MockMvcTester mvc;

    // #region answers
    @Test
    void theMenuIsPublic() {
        assertThat(mvc.get().uri("/kitchen/menu")).hasStatusOk();
    }

    @Test
    void withoutLoginTheAnswerIs401() {
        assertThat(mvc.get().uri("/kitchen/shift")).hasStatus(HttpStatus.UNAUTHORIZED);
        assertThat(mvc.get().uri("/kitchen/shift").with(httpBasic("barista", "wrong")))
                .hasStatus(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void withTheWrongRoleTheAnswerIs403() {
        assertThat(mvc.delete().uri("/kitchen/tickets/1").with(httpBasic("barista", "barista-pass")))
                .hasStatus(HttpStatus.FORBIDDEN);
        assertThat(mvc.delete().uri("/kitchen/tickets/1").with(httpBasic("manager", "manager-pass")))
                .hasStatus(HttpStatus.NO_CONTENT);
    }
    // #endregion answers

    @Test
    void theControllerKnowsWhoIsCalling() {
        assertThat(mvc.get().uri("/kitchen/shift").with(httpBasic("barista", "barista-pass")))
                .hasBodyTextEqualTo("Shift of barista");
    }
}
