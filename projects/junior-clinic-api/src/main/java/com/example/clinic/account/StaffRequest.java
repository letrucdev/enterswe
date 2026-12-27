package com.example.clinic.account;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record StaffRequest(
        @NotBlank(message = "Email là bắt buộc")
                @Email(message = "Email không đúng định dạng")
                @Size(max = Account.EMAIL_MAX, message = "Email quá dài")
                String email,
        @PasswordRule String password,
        @NotBlank(message = "Họ tên là bắt buộc") @Size(max = Account.FULL_NAME_MAX, message = "Họ tên quá dài")
                String fullName,
        @NotNull(message = "Vai trò là bắt buộc") StaffRole role) {

    public enum StaffRole {
        DOCTOR(Role.DOCTOR),
        RECEPTIONIST(Role.RECEPTIONIST);

        private final Role role;

        StaffRole(Role role) {
            this.role = role;
        }

        Role toRole() {
            return role;
        }
    }
}
