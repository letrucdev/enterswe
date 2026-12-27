package com.example.library.service;

import com.example.library.config.LoanPolicy;
import com.example.library.domain.Book;
import com.example.library.domain.Loan;
import com.example.library.domain.Member;
import com.example.library.dto.LoanResponse;
import com.example.library.dto.PageResponse;
import com.example.library.error.BusinessException;
import com.example.library.error.ErrorCode;
import com.example.library.repository.BookRepository;
import com.example.library.repository.LoanRepository;
import com.example.library.repository.MemberRepository;
import java.time.Clock;
import java.time.Instant;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class LoanService {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "borrowedAt", "id");

    private final BookRepository books;
    private final MemberRepository members;
    private final LoanRepository loans;
    private final LoanPolicy policy;
    private final Clock clock;

    public LoanService(
            BookRepository books, MemberRepository members, LoanRepository loans, LoanPolicy policy, Clock clock) {
        this.books = books;
        this.members = members;
        this.loans = loans;
        this.policy = policy;
        this.clock = clock;
    }

    @Transactional
    public LoanResponse borrow(Long memberId, Long bookId) {
        // Always lock the member before the book: one fixed order prevents deadlocks.
        Member member = members.findWithLockById(memberId)
                .orElseThrow(() -> new BusinessException(ErrorCode.MEMBER_NOT_FOUND));
        Book book = books.findWithLockById(bookId)
                .orElseThrow(() -> new BusinessException(ErrorCode.BOOK_NOT_FOUND));
        Instant now = clock.instant();

        requireMemberCanBorrow(member, book, now);
        requireCopyAvailable(book);

        Loan loan = loans.save(new Loan(book, member, now, policy.period()));
        return LoanResponse.of(loan, now);
    }

    @Transactional
    public LoanResponse returnBook(Long loanId) {
        Loan loan = loans.findWithLockById(loanId)
                .orElseThrow(() -> new BusinessException(ErrorCode.LOAN_NOT_FOUND));
        if (loan.isReturned()) {
            throw new BusinessException(ErrorCode.LOAN_ALREADY_RETURNED);
        }
        Instant now = clock.instant();
        loan.returnAt(now);
        return LoanResponse.of(loan, now);
    }

    public PageResponse<LoanResponse> search(Long memberId, boolean overdueOnly, int page, int size) {
        Instant now = clock.instant();
        return PageResponse.of(loans
                .search(memberId, overdueOnly, now, PageRequest.of(page, size, NEWEST_FIRST))
                .map(loan -> LoanResponse.of(loan, now)));
    }

    private void requireMemberCanBorrow(Member member, Book book, Instant now) {
        if (member.isLocked()) {
            throw new BusinessException(ErrorCode.MEMBER_LOCKED);
        }
        if (loans.existsByMemberIdAndReturnedAtIsNullAndDueAtBefore(member.getId(), now)) {
            throw new BusinessException(ErrorCode.MEMBER_HAS_OVERDUE);
        }
        if (loans.countByMemberIdAndReturnedAtIsNull(member.getId()) >= policy.maxOpenLoans()) {
            throw new BusinessException(ErrorCode.LOAN_LIMIT_REACHED);
        }
        if (loans.existsByMemberIdAndBookIdAndReturnedAtIsNull(member.getId(), book.getId())) {
            throw new BusinessException(ErrorCode.BOOK_ALREADY_BORROWED);
        }
    }

    private void requireCopyAvailable(Book book) {
        if (loans.countByBookIdAndReturnedAtIsNull(book.getId()) >= book.getTotalCopies()) {
            throw new BusinessException(ErrorCode.BOOK_UNAVAILABLE);
        }
    }
}
