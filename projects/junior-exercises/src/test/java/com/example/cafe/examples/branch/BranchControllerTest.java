package com.example.cafe.examples.branch;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.OpenSecurity;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(BranchController.class)
@Import(OpenSecurity.class)
class BranchControllerTest {

    @Autowired
    private MockMvcTester mvc;

    // #region versions
    @Test
    void aClientWithoutTheHeaderKeepsGettingVersion1() {
        assertThat(mvc.get().uri("/branches"))
                .bodyJson()
                .extractingPath("$[0].address")
                .isEqualTo("12 Le Loi, District 1");
    }

    @Test
    void version2SplitsTheAddress() {
        assertThat(mvc.get().uri("/branches").header("API-Version", "2"))
                .bodyJson()
                .extractingPath("$[0].address.district")
                .isEqualTo("District 1");
    }

    @Test
    void anUnknownVersionIsRejected() {
        assertThat(mvc.get().uri("/branches").header("API-Version", "9")).hasStatus(HttpStatus.BAD_REQUEST);
    }
    // #endregion versions
}
