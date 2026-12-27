package com.example.clinic.auth;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "Email là bắt buộc") String email,
        @NotBlank(message = "Mật khẩu là bắt buộc") String password) {
}
