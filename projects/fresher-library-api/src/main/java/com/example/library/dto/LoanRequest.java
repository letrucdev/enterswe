package com.example.library.dto;

import jakarta.validation.constraints.NotNull;

public record LoanRequest(
        @NotNull(message = "Member id is required") Long memberId,
        @NotNull(message = "Book id is required") Long bookId) {
}
