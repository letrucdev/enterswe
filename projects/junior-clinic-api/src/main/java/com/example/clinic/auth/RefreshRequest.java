package com.example.clinic.auth;

import jakarta.validation.constraints.NotBlank;

public record RefreshRequest(@NotBlank(message = "Refresh token là bắt buộc") String refreshToken) {
}
