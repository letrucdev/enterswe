package com.example.cafe.examples.door;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration(proxyBeanMethods = false)
public class DoorSecurity {

    // #region chain
    @Bean
    @Order(5)
    SecurityFilterChain door(HttpSecurity http) throws Exception {
        return http
                .securityMatcher("/door/**")
                .authorizeHttpRequests(requests -> requests
                        .requestMatchers("/door/sign").permitAll()
                        .requestMatchers("/door/safe").hasRole("MANAGER")
                        .anyRequest().authenticated())
                .httpBasic(Customizer.withDefaults())
                .build();
    }
    // #endregion chain
}
