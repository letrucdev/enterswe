package com.example.cafe.examples.table;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.setup.StandaloneMockMvcBuilder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@ExtendWith(OutputCaptureExtension.class)
class TableInterceptorTest {

    private final MockMvcTester mvc = MockMvcTester.of(List.of(new Orders()),
            (StandaloneMockMvcBuilder builder) -> builder.addInterceptors(new TableInterceptor()).build());

    @Test
    void anOrderNeedsATable(CapturedOutput output) {
        assertThat(mvc.post().uri("/orders")).hasStatus(HttpStatus.BAD_REQUEST);
        assertThat(mvc.post().uri("/orders").header("Table", "7")).hasStatusOk();
        assertThat(output).contains("Table 7: 200").doesNotContain("Table null");
    }

    @RestController
    static class Orders {

        @PostMapping("/orders")
        void order() {
        }
    }
}
