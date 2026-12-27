package com.example.library.dto;

import com.example.library.domain.Loan;
import java.time.Instant;

public record LoanResponse(
        Long id,
        Long bookId,
        String bookTitle,
        Long memberId,
        String memberName,
        Instant borrowedAt,
        Instant dueAt,
        Instant returnedAt,
        boolean overdue) {

    public static LoanResponse of(Loan loan, Instant now) {
        return new LoanResponse(
                loan.getId(),
                loan.getBook().getId(),
                loan.getBook().getTitle(),
                loan.getMember().getId(),
                loan.getMember().getFullName(),
                loan.getBorrowedAt(),
                loan.getDueAt(),
                loan.getReturnedAt(),
                loan.isOverdue(now));
    }
}
