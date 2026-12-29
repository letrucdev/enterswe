package com.example.cafe.member;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.willThrow;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@WebMvcTest(MemberController.class)
class MemberControllerTest {

    @Autowired
    private MockMvcTester mvc;

    @MockitoBean
    private MemberDirectory directory;

    @Test
    void listsEveryInvalidField() {
        assertThat(signUp("""
                {"fullName": "", "phone": "123", "birthday": "2999-01-01"}
                """))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson()
                .extractingPath("$.errors")
                .asMap()
                .containsOnlyKeys("fullName", "phone", "birthday");
    }

    @Test
    void returns409WhenPhoneIsTaken() {
        willThrow(new PhoneTakenException()).given(directory).signUp(any());

        assertThat(signUp("""
                {"fullName": "Customer A", "phone": "0900000001"}
                """)).hasStatus(HttpStatus.CONFLICT);
    }

    private MvcTestResult signUp(String body) {
        return mvc.post().uri("/api/members").contentType(MediaType.APPLICATION_JSON).content(body).exchange();
    }
}
