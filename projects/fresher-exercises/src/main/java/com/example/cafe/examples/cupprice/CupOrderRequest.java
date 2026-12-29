package com.example.cafe.examples.cupprice;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record CupOrderRequest(@Min(1) int cups, @NotBlank String phone) {
}
