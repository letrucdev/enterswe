package com.example.welcome;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.jdbc.autoconfigure.JdbcClientAutoConfiguration;
import org.springframework.boot.jdbc.autoconfigure.JdbcTemplateAutoConfiguration;
import org.springframework.boot.test.context.FilteredClassLoader;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.jdbc.core.simple.JdbcClient;

class DatabaseWelcomeTest {

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(DatabaseWelcomeAutoConfiguration.class));

    @Test
    void theOrderLetsItSeeTheClientOfSpringBoot() {
        // JdbcClientAutoConfiguration is named last on purpose. The attribute afterName puts it first.
        runner.withConfiguration(AutoConfigurations.of(
                        JdbcClientAutoConfiguration.class, JdbcTemplateAutoConfiguration.class))
                .withBean(DataSource.class, () -> mock(DataSource.class))
                .run(context -> assertThat(context).hasSingleBean(Welcome.class));
    }

    @Test
    void withoutADatabaseThereIsNoBean() {
        runner.run(context -> assertThat(context).hasNotFailed().doesNotHaveBean(Welcome.class));
    }

    @Test
    void withoutTheLibraryThereIsNoError() {
        runner.withClassLoader(new FilteredClassLoader(JdbcClient.class))
                .run(context -> assertThat(context).hasNotFailed().doesNotHaveBean(Welcome.class));
    }
}
