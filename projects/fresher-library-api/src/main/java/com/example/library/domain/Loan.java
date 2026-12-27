package com.example.library.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.time.Duration;
import java.time.Instant;

@Entity
public class Loan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @Column(nullable = false)
    private Instant borrowedAt;

    @Column(nullable = false)
    private Instant dueAt;

    private Instant returnedAt;

    protected Loan() {
        // Required by JPA.
    }

    public Loan(Book book, Member member, Instant borrowedAt, Duration period) {
        this.book = book;
        this.member = member;
        this.borrowedAt = borrowedAt;
        this.dueAt = borrowedAt.plus(period);
    }

    public void returnAt(Instant when) {
        if (isReturned()) {
            throw new IllegalStateException("Loan is already returned");
        }
        this.returnedAt = when;
    }

    public boolean isReturned() {
        return returnedAt != null;
    }

    public boolean isOverdue(Instant now) {
        return !isReturned() && dueAt.isBefore(now);
    }

    public Long getId() {
        return id;
    }

    public Book getBook() {
        return book;
    }

    public Member getMember() {
        return member;
    }

    public Instant getBorrowedAt() {
        return borrowedAt;
    }

    public Instant getDueAt() {
        return dueAt;
    }

    public Instant getReturnedAt() {
        return returnedAt;
    }
}
