package com.example.clinic.auth;

public record TokenResponse(String accessToken, long expiresInSeconds, String refreshToken) {
}
