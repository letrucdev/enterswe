package com.example.welcome;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.simple.JdbcClient;

/** Asks the database for the text. Not in the imports file: only its test uses it. */
// #region configuration
@AutoConfiguration(afterName = "org.springframework.boot.jdbc.autoconfigure.JdbcClientAutoConfiguration")
public class DatabaseWelcomeAutoConfiguration {

    @Configuration(proxyBeanMethods = false)
    @ConditionalOnClass(JdbcClient.class)
    static class FromDatabase {

        @Bean
        @ConditionalOnBean(JdbcClient.class)
        Welcome welcome(JdbcClient jdbc) {
            return () -> jdbc.sql("SELECT 'Open until 22:00'").query(String.class).single();
        }
    }
}
// #endregion configuration
