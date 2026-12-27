package com.example.delivery.dispatch.grpc;

import static org.springframework.security.config.Customizer.withDefaults;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.grpc.server.GlobalServerInterceptor;
import org.springframework.grpc.server.security.AuthenticationProcessInterceptor;
import org.springframework.grpc.server.security.GrpcSecurity;

@Configuration(proxyBeanMethods = false)
class GrpcSecurityConfig {

    // #region security
    /** Only another service has a scope. The token of a person has roles and is refused (AC-11). */
    @Bean
    @GlobalServerInterceptor
    AuthenticationProcessInterceptor courierLocationsSecurity(GrpcSecurity grpc) throws Exception {
        return grpc
                .authorizeRequests(requests -> requests
                        .methods("delivery.dispatch.v1.CourierLocations/GetLocation").hasAuthority("SCOPE_couriers.read")
                        .allRequests().denyAll())
                .oauth2ResourceServer(server -> server.jwt(withDefaults()))
                .build();
    }
    // #endregion security
}
