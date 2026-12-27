package com.example.cafe.examples.receipt;

import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Works like an auto-configuration: a condition decides whether the bean exists. */
@Configuration(proxyBeanMethods = false)
@ConditionalOnProperty(name = "receipt.enabled", havingValue = "true", matchIfMissing = true)
public class ReceiptConfiguration {

    @Bean
    @ConditionalOnMissingBean
    ReceiptPrinter receiptPrinter(ReceiptProperties properties) {
        return new ReceiptPrinter(properties);
    }
}
