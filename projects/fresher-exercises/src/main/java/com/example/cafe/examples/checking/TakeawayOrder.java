package com.example.cafe.examples.checking;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

// #region record
public record TakeawayOrder(
        @NotBlank(message = "Drink name is required") String drink,
        @Min(value = 1, message = "At least 1 cup is needed") int cups) {
}
// #endregion record
