package com.example.cafe.examples.kitchen;

import com.example.cafe.staff.StaffUsers;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration(proxyBeanMethods = false)
public class KitchenSecurity {

    // #region chain
    @Bean
    @Order(1)
    SecurityFilterChain kitchen(HttpSecurity http) throws Exception {
        return http
                .securityMatcher("/kitchen/**")
                .authorizeHttpRequests(requests -> requests
                        .requestMatchers(HttpMethod.GET, "/kitchen/menu").permitAll()
                        .requestMatchers(HttpMethod.DELETE, "/kitchen/**").hasRole(StaffUsers.MANAGER)
                        .anyRequest().authenticated())
                .httpBasic(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .csrf(AbstractHttpConfigurer::disable)
                .build();
    }
    // #endregion chain
}
