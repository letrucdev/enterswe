package com.example.delivery.monolith;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration(proxyBeanMethods = false)
@ConditionalOnProperty(name = "delivery.jobs-enabled", matchIfMissing = true)
@EnableScheduling
class JobConfig {
}
