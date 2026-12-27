package com.example.clinic.account;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** No role field: whoever registers is a patient (BR-03). */
public record RegisterRequest(
        @NotBlank(message = "Email là bắt buộc")
                @Email(message = "Email không đúng định dạng")
                @Size(max = Account.EMAIL_MAX, message = "Email quá dài")
                String email,
        @PasswordRule String password,
        @NotBlank(message = "Họ tên là bắt buộc") @Size(max = Account.FULL_NAME_MAX, message = "Họ tên quá dài")
                String fullName) {
}
