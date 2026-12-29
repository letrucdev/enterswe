package com.example.clinic.account;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** No role field: whoever registers is a patient (BR-03). */
public record RegisterRequest(
        @NotBlank(message = "Email is required")
                @Email(message = "Email is not valid")
                @Size(max = Account.EMAIL_MAX, message = "Email is too long")
                String email,
        @PasswordRule String password,
        @NotBlank(message = "Full name is required")
                @Size(max = Account.FULL_NAME_MAX, message = "Full name is too long")
                String fullName) {
}
