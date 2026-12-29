package com.example.cafe.examples.boot;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

// #region properties
@Validated
@ConfigurationProperties("shop")
public record ShopProperties(
        @NotBlank @DefaultValue("Corner Cafe") String name,
        @Positive @DefaultValue("20") int seats) {
}
// #endregion properties
