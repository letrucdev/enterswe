package com.example.library.repository;

import com.example.library.domain.Loan;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    /** Locks the row, so a loan cannot be returned twice at the same time. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Loan> findWithLockById(Long id);

    long countByBookIdAndReturnedAtIsNull(Long bookId);

    long countByMemberIdAndReturnedAtIsNull(Long memberId);

    boolean existsByMemberIdAndBookIdAndReturnedAtIsNull(Long memberId, Long bookId);

    boolean existsByMemberIdAndReturnedAtIsNullAndDueAtBefore(Long memberId, Instant now);

    @EntityGraph(attributePaths = {"book", "member"})
    @Query("""
            select l
            from Loan l
            where (:memberId is null or l.member.id = :memberId)
              and (:overdueOnly = false or (l.returnedAt is null and l.dueAt < :now))
            """)
    Page<Loan> search(Long memberId, boolean overdueOnly, Instant now, Pageable pageable);
}
