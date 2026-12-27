package com.example.clinic.config;

import java.time.Clock;
import java.time.ZoneId;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class TimeConfig {

    /** The zone of this clock decides what "today" and "opening hours" mean. Instants stay in UTC. */
    @Bean
    Clock clock(@Value("${clinic.time-zone}") ZoneId clinicZone) {
        return Clock.system(clinicZone);
    }
}
