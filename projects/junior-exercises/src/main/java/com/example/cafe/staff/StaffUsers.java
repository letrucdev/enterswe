package com.example.cafe.staff;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;

/** Two fixed accounts for the lessons. {noop} means the password is stored as it is: never do this for real. */
@Configuration(proxyBeanMethods = false)
public class StaffUsers {

    public static final String BARISTA = "BARISTA";
    public static final String MANAGER = "MANAGER";

    @Bean
    UserDetailsService staff() {
        return new InMemoryUserDetailsManager(
                User.withUsername("barista").password("{noop}barista-pass").roles(BARISTA).build(),
                User.withUsername("manager").password("{noop}manager-pass").roles(MANAGER).build());
    }
}
