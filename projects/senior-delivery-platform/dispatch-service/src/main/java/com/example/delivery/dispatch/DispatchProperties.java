package com.example.delivery.dispatch;

import java.util.Set;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * @param zones where couriers may work. A new zone opens here first, then in the fees of order-service.
 */
@ConfigurationProperties("dispatch")
public record DispatchProperties(Set<String> zones) {
}
