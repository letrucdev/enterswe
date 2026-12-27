package com.example.cafe.warehouse;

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
public class WarehouseSecurity {

    @Bean
    @Order(2)
    SecurityFilterChain warehouse(HttpSecurity http) throws Exception {
        return http
                .securityMatcher("/warehouse/**")
                .authorizeHttpRequests(requests -> requests
                        .requestMatchers(HttpMethod.GET, "/warehouse/items")
                        .hasAnyRole(StaffUsers.BARISTA, StaffUsers.MANAGER)
                        .requestMatchers(HttpMethod.POST, "/warehouse/items")
                        .hasRole(StaffUsers.MANAGER)
                        .anyRequest().denyAll())
                .httpBasic(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .csrf(AbstractHttpConfigurer::disable)
                .build();
    }
}
