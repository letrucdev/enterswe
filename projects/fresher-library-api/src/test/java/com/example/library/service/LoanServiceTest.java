package com.example.library.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.AdditionalAnswers.returnsFirstArg;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.example.library.config.LoanPolicy;
import com.example.library.domain.Book;
import com.example.library.domain.Loan;
import com.example.library.domain.Member;
import com.example.library.domain.MemberStatus;
import com.example.library.dto.LoanResponse;
import com.example.library.error.BusinessException;
import com.example.library.error.ErrorCode;
import com.example.library.repository.BookRepository;
import com.example.library.repository.LoanRepository;
import com.example.library.repository.MemberRepository;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class LoanServiceTest {

    private static final long MEMBER_ID = 1L;
    private static final long BOOK_ID = 2L;
    private static final Instant NOW = Instant.parse("2026-01-01T02:00:00Z");

    @Mock
    private BookRepository books;

    @Mock
    private MemberRepository members;

    @Mock
    private LoanRepository loans;

    private final Member member = new Member("Bạn đọc A", "a@example.com");
    private final Book book = new Book("9780134685991", "Effective Java", "Joshua Bloch", 2);

    private LoanService service;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(member, "id", MEMBER_ID);
        ReflectionTestUtils.setField(book, "id", BOOK_ID);
        LoanPolicy policy = new LoanPolicy(3, Duration.ofDays(14));
        service = new LoanService(books, members, loans, policy, Clock.fixed(NOW, ZoneOffset.UTC));
    }

    @Test
    void borrowCreatesLoanDueIn14Days() {
        givenMemberAndBookExist();
        given(loans.save(any(Loan.class))).will(returnsFirstArg());

        LoanResponse loan = service.borrow(MEMBER_ID, BOOK_ID);

        assertThat(loan.borrowedAt()).isEqualTo(NOW);
        assertThat(loan.dueAt()).isEqualTo(Instant.parse("2026-01-15T02:00:00Z"));
    }

    @Test
    void borrowFailsWhenMemberDoesNotExist() {
        given(members.findWithLockById(MEMBER_ID)).willReturn(Optional.empty());

        assertBorrowFailsWith(ErrorCode.MEMBER_NOT_FOUND);
    }

    @Test
    void borrowFailsWhenMemberIsLocked() {
        givenMemberAndBookExist();
        member.changeStatus(MemberStatus.LOCKED);

        assertBorrowFailsWith(ErrorCode.MEMBER_LOCKED);
    }

    @Test
    void borrowFailsWhenMemberHasOverdueLoan() {
        givenMemberAndBookExist();
        given(loans.existsByMemberIdAndReturnedAtIsNullAndDueAtBefore(MEMBER_ID, NOW)).willReturn(true);

        assertBorrowFailsWith(ErrorCode.MEMBER_HAS_OVERDUE);
    }

    @Test
    void borrowFailsWhenMemberReachedTheLimit() {
        givenMemberAndBookExist();
        given(loans.countByMemberIdAndReturnedAtIsNull(MEMBER_ID)).willReturn(3L);

        assertBorrowFailsWith(ErrorCode.LOAN_LIMIT_REACHED);
    }

    @Test
    void borrowFailsWhenMemberAlreadyHoldsTheBook() {
        givenMemberAndBookExist();
        given(loans.existsByMemberIdAndBookIdAndReturnedAtIsNull(MEMBER_ID, BOOK_ID)).willReturn(true);

        assertBorrowFailsWith(ErrorCode.BOOK_ALREADY_BORROWED);
    }

    @Test
    void borrowFailsWhenNoCopyIsLeft() {
        givenMemberAndBookExist();
        given(loans.countByBookIdAndReturnedAtIsNull(BOOK_ID)).willReturn(2L);

        assertBorrowFailsWith(ErrorCode.BOOK_UNAVAILABLE);
    }

    private void givenMemberAndBookExist() {
        given(members.findWithLockById(MEMBER_ID)).willReturn(Optional.of(member));
        given(books.findWithLockById(BOOK_ID)).willReturn(Optional.of(book));
    }

    private void assertBorrowFailsWith(ErrorCode expected) {
        assertThatThrownBy(() -> service.borrow(MEMBER_ID, BOOK_ID))
                .isInstanceOfSatisfying(BusinessException.class, ex -> assertThat(ex.code()).isEqualTo(expected));
        verify(loans, never()).save(any());
    }
}
