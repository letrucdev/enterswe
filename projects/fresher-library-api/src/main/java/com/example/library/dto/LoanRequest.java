package com.example.library.dto;

import jakarta.validation.constraints.NotNull;

public record LoanRequest(
        @NotNull(message = "Mã bạn đọc là bắt buộc") Long memberId,
        @NotNull(message = "Mã sách là bắt buộc") Long bookId) {
}
