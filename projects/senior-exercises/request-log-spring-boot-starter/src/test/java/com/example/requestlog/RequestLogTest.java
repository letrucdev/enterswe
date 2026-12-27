package com.example.requestlog;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.boot.test.context.runner.WebApplicationContextRunner;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.servlet.HandlerMapping;

@ExtendWith(OutputCaptureExtension.class)
class RequestLogTest {

    // #region runner
    private final WebApplicationContextRunner runner = new WebApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(RequestLogAutoConfiguration.class));

    @Test
    void itWorksWithoutAnyConfiguration(CapturedOutput output) {
        runner.run(context -> {
            send(context.getBean(RequestLogFilter.class));
            assertThat(output).contains("GET /drinks/{id} 200");
        });
    }

    @Test
    void theApplicationHasTheLastWord(CapturedOutput output) {
        runner.withBean(RequestLogFormat.class, () -> (request, status, duration) -> "mine")
                .run(context -> {
                    send(context.getBean(RequestLogFilter.class));
                    assertThat(output).contains("mine").doesNotContain("/drinks");
                });
    }

    @Test
    void itCanBeTurnedOff() {
        runner.withPropertyValues("cafe.request-log.enabled=false")
                .run(context -> assertThat(context).doesNotHaveBean(RequestLogFilter.class));
    }

    @Test
    void anApplicationWithoutWebIsLeftAlone() {
        new ApplicationContextRunner()
                .withConfiguration(AutoConfigurations.of(RequestLogAutoConfiguration.class))
                .run(context -> assertThat(context).hasNotFailed().doesNotHaveBean(RequestLogFormat.class));
    }
    // #endregion runner

    @Test
    void theLimitForSlowRequestsIsASetting() {
        runner.withPropertyValues("cafe.request-log.slow=200ms")
                .run(context -> assertThat(context.getBean(RequestLogProperties.class).slow())
                        .isEqualTo(Duration.ofMillis(200)));
    }

    private static void send(RequestLogFilter filter) throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/drinks/7");
        request.setAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE, "/drinks/{id}");
        filter.doFilter(request, new MockHttpServletResponse(), new MockFilterChain());
    }
}
