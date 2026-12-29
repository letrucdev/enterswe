package com.example.cafe.member;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record SignUpRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 120, message = "Full name can have at most 120 characters")
        String fullName,

        @NotNull(message = "Phone number is required")
        @Pattern(regexp = "0\\d{9}", message = "Phone number must have 10 digits and start with 0")
        String phone,

        @Past(message = "Birthday must be in the past")
        LocalDate birthday) {
}
