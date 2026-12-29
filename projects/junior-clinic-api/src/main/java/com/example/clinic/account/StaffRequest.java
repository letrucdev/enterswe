package com.example.clinic.account;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record StaffRequest(
        @NotBlank(message = "Email is required")
                @Email(message = "Email is not valid")
                @Size(max = Account.EMAIL_MAX, message = "Email is too long")
                String email,
        @PasswordRule String password,
        @NotBlank(message = "Full name is required")
                @Size(max = Account.FULL_NAME_MAX, message = "Full name is too long")
                String fullName,
        @NotNull(message = "Role is required") StaffRole role) {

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
