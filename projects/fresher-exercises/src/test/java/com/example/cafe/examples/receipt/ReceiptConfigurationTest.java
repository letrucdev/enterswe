package com.example.cafe.examples.receipt;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Configuration;

class ReceiptConfigurationTest {

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withUserConfiguration(EnableProperties.class, ReceiptConfiguration.class);

    // #region conditions
    @Test
    void createsThePrinterByDefault() {
        runner.run(context -> assertThat(context).hasSingleBean(ReceiptPrinter.class));
    }

    @Test
    void createsNoPrinterWhenDisabled() {
        runner.withPropertyValues("receipt.enabled=false")
                .run(context -> assertThat(context).doesNotHaveBean(ReceiptPrinter.class));
    }

    @Test
    void stopsAtStartupWhenAValueIsInvalid() {
        runner.withPropertyValues("receipt.width=0")
                .run(context -> assertThat(context).hasFailed());
    }
    // #endregion conditions

    @Configuration(proxyBeanMethods = false)
    @EnableConfigurationProperties(ReceiptProperties.class)
    static class EnableProperties {
    }
}
