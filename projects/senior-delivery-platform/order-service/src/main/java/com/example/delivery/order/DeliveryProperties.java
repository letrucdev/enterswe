package com.example.delivery.order;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * @param searchLimit how long to look for a courier before the customer gets the money back (BR-06)
 */
@ConfigurationProperties("delivery")
public record DeliveryProperties(Duration searchLimit) {
}
