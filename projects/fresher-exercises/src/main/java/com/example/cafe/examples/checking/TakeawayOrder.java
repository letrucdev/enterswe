package com.example.cafe.examples.checking;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

// #region record
public record TakeawayOrder(
        @NotBlank(message = "Cần tên món") String drink,
        @Min(value = 1, message = "Cần ít nhất 1 ly") int cups) {
}
// #endregion record
