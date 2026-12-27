package com.example.clinic.reminder;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration(proxyBeanMethods = false)
class ReminderConfig {

    /** The injected builder already carries the timeouts of {@code spring.http.clients}. */
    @Bean
    ReminderGateway reminderGateway(ReminderProperties properties, RestClient.Builder builder, Clock clock) {
        return properties.hasGateway()
                ? new HttpReminderGateway(builder.baseUrl(properties.gatewayUrl()).build(), clock.getZone())
                : new LogReminderGateway();
    }
}
