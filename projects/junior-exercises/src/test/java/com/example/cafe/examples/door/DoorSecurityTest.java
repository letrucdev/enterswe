package com.example.cafe.examples.door;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;

import com.example.cafe.staff.StaffUsers;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(DoorController.class)
@Import({DoorSecurity.class, StaffUsers.class})
class DoorSecurityTest {

    @Autowired
    private MockMvcTester mvc;

    @Test
    void theSignIsPublic() {
        assertThat(mvc.get().uri("/door/sign")).hasStatusOk();
    }

    @Test
    void theScheduleNeedsALogin() {
        assertThat(mvc.get().uri("/door/schedule")).hasStatus(HttpStatus.UNAUTHORIZED);
        assertThat(mvc.get().uri("/door/schedule").with(httpBasic("barista", "barista-pass")))
                .hasBodyTextEqualTo("Work schedule of barista");
    }

    @Test
    void theSafeNeedsTheManager() {
        assertThat(mvc.get().uri("/door/safe").with(httpBasic("barista", "barista-pass")))
                .hasStatus(HttpStatus.FORBIDDEN);
        assertThat(mvc.get().uri("/door/safe").with(httpBasic("manager", "manager-pass"))).hasStatusOk();
    }
}
