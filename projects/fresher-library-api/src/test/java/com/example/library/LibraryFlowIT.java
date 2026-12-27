package com.example.library;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.library.dto.BookRequest;
import com.example.library.dto.BookResponse;
import com.example.library.dto.LoanResponse;
import com.example.library.dto.MemberRequest;
import com.example.library.error.BusinessException;
import com.example.library.error.ErrorCode;
import com.example.library.service.BookService;
import com.example.library.service.LoanService;
import com.example.library.service.MemberService;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ActiveProfiles;

/** Needs PostgreSQL: run "docker compose up -d" first. */
@SpringBootTest(webEnvironment = WebEnvironment.NONE)
@ActiveProfiles("test")
class LibraryFlowIT {

    @Autowired
    private BookService books;

    @Autowired
    private MemberService members;

    @Autowired
    private LoanService loans;

    @Autowired
    private JdbcClient jdbc;

    @BeforeEach
    void cleanDatabase() {
        jdbc.sql("TRUNCATE loan, book, member RESTART IDENTITY").update();
    }

    @Test
    void borrowAndReturnChangeAvailableCopies() {
        Long bookId = createBook(1);
        Long memberId = createMember("a@example.com");

        LoanResponse loan = loans.borrow(memberId, bookId);
        assertThat(books.get(bookId).availableCopies()).isZero();

        loans.returnBook(loan.id());
        assertThat(books.search("effective", 0, 20).items())
                .extracting(BookResponse::availableCopies)
                .containsExactly(1L);
    }

    @Test
    void searchIgnoresCaseOfVietnameseLetters() {
        books.create(new BookRequest("9786041000001", "Đắc Nhân Tâm", "Dale Carnegie", 5));

        assertThat(books.search("ĐẮC", 0, 20).items()).hasSize(1);
    }

    @Test
    void searchFindsOnlyOverdueLoans() {
        Long memberId = createMember("a@example.com");
        LoanResponse loan = loans.borrow(memberId, createBook(1));
        assertThat(loans.search(memberId, true, 0, 20).items()).isEmpty();

        jdbc.sql("UPDATE loan SET borrowed_at = now() - interval '20 days', due_at = now() - interval '6 days'")
                .update();

        assertThat(loans.search(null, true, 0, 20).items())
                .singleElement()
                .satisfies(found -> {
                    assertThat(found.id()).isEqualTo(loan.id());
                    assertThat(found.overdue()).isTrue();
                });
    }

    @Test
    void onlyOneOfTwoParallelRequestsGetsTheLastCopy() throws Exception {
        Long bookId = createBook(1);
        Long first = createMember("a@example.com");
        Long second = createMember("b@example.com");

        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            Future<String> a = pool.submit(borrow(first, bookId));
            Future<String> b = pool.submit(borrow(second, bookId));

            assertThat(new String[] {a.get(), b.get()})
                    .containsExactlyInAnyOrder("OK", ErrorCode.BOOK_UNAVAILABLE.name());
        }
    }

    private Callable<String> borrow(Long memberId, Long bookId) {
        return () -> {
            try {
                loans.borrow(memberId, bookId);
                return "OK";
            } catch (BusinessException ex) {
                return ex.code().name();
            }
        };
    }

    private Long createBook(int copies) {
        return books.create(new BookRequest("9780134685991", "Effective Java", "Joshua Bloch", copies)).id();
    }

    private Long createMember(String email) {
        return members.create(new MemberRequest("Bạn đọc", email)).id();
    }
}
