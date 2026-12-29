package com.example.welcome;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.context.annotation.ImportCandidates;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

class WelcomeTest {

    // #region runner
    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(WelcomeAutoConfiguration.class));

    @Test
    void theDefaultIsThere() {
        runner.run(context -> assertThat(context.getBean(Welcome.class).text()).isEqualTo("The cafe is open"));
    }

    @Test
    void theApplicationWins() {
        runner.withBean(Welcome.class, () -> () -> "Good morning")
                .run(context -> assertThat(context.getBean(Welcome.class).text()).isEqualTo("Good morning"));
    }
    // #endregion runner

    @Test
    void springBootFindsTheClassByItsName() {
        assertThat(ImportCandidates.load(AutoConfiguration.class, getClass().getClassLoader()))
                .contains(WelcomeAutoConfiguration.class.getName());
    }
}
