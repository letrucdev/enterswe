package com.example.library.repository;

import com.example.library.domain.Book;
import com.example.library.dto.BookResponse;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface BookRepository extends JpaRepository<Book, Long> {

    boolean existsByIsbn(String isbn);

    boolean existsByIsbnAndIdNot(String isbn, Long id);

    /** Locks the row, so two requests cannot both take the last copy. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Book> findWithLockById(Long id);

    /** One query returns the page with its available copies, instead of one count per book. */
    @Query(
            value = """
                    select new com.example.library.dto.BookResponse(
                        b.id, b.isbn, b.title, b.author, b.totalCopies, b.totalCopies - count(l.id))
                    from Book b
                    left join Loan l on l.book = b and l.returnedAt is null
                    where lower(b.title) like concat('%', :keyword, '%')
                       or lower(b.author) like concat('%', :keyword, '%')
                    group by b.id, b.isbn, b.title, b.author, b.totalCopies
                    """,
            countQuery = """
                    select count(b)
                    from Book b
                    where lower(b.title) like concat('%', :keyword, '%')
                       or lower(b.author) like concat('%', :keyword, '%')
                    """)
    Page<BookResponse> search(String keyword, Pageable pageable);
}
