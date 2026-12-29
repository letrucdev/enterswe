package com.example.welcome;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;

/** The smallest auto-configuration. Its package is not below com.example.cafe, so the component scan never sees it. */
// #region configuration
@AutoConfiguration
public class WelcomeAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    Welcome welcome() {
        return () -> "The cafe is open";
    }
}
// #endregion configuration
