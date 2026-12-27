package com.example.onceonly;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

// #region configuration
@AutoConfiguration(afterName = "org.springframework.boot.jdbc.autoconfigure.JdbcClientAutoConfiguration")
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
public class OnceOnlyAutoConfiguration {

    @Configuration(proxyBeanMethods = false)
    @ConditionalOnClass(JdbcClient.class)
    static class Jdbc {

        @Bean
        @ConditionalOnBean(JdbcClient.class)
        @ConditionalOnMissingBean(SeenKeys.class)
        SeenKeys seenKeys(JdbcClient jdbc) {
            return new JdbcSeenKeys(jdbc);
        }
    }

    /** Without SeenKeys the application does not start. That is better than an annotation that protects nothing. */
    @Bean
    WebMvcConfigurer onceOnlyInterceptor(SeenKeys keys) {
        return new WebMvcConfigurer() {
            @Override
            public void addInterceptors(InterceptorRegistry registry) {
                registry.addInterceptor(new OnceOnlyInterceptor(keys));
            }
        };
    }
}
// #endregion configuration
