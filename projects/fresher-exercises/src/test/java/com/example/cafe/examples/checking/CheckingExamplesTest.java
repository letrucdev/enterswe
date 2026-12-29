package com.example.cafe.examples.checking;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@WebMvcTest(TakeawayController.class)
@ExtendWith(OutputCaptureExtension.class)
class CheckingExamplesTest {

    @Autowired
    private MockMvcTester mvc;

    @Test
    void validatorReportsEveryViolation(CapturedOutput output) {
        ValidateDemo.main(new String[0]);
        assertThat(output.getOut().lines()).contains("drink: Cần tên món", "cups: Cần ít nhất 1 ly", "0");
    }

    @Test
    void invalidOrderIs400() {
        assertThat(order("{\"drink\": \"\", \"cups\": 0}")).hasStatus(HttpStatus.BAD_REQUEST);
    }

    @Test
    void validOrderIsAccepted() {
        assertThat(order("{\"drink\": \"Đen đá\", \"cups\": 1}")).hasStatusOk();
    }

    @Test
    void soldOutDrinkIs409() {
        assertThat(order("{\"drink\": \"Bạc xỉu\", \"cups\": 1}"))
                .hasStatus(HttpStatus.CONFLICT)
                .bodyJson()
                .extractingPath("$.detail")
                .isEqualTo("Bạc xỉu đã hết");
    }

    private MvcTestResult order(String body) {
        return mvc.post().uri("/api/takeaway").contentType(MediaType.APPLICATION_JSON).content(body).exchange();
    }
}
