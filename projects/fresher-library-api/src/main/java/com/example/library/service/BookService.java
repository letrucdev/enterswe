package com.example.library.service;

import com.example.library.domain.Book;
import com.example.library.dto.BookRequest;
import com.example.library.dto.BookResponse;
import com.example.library.dto.PageResponse;
import com.example.library.error.BusinessException;
import com.example.library.error.ErrorCode;
import com.example.library.repository.BookRepository;
import com.example.library.repository.LoanRepository;
import java.util.Locale;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class BookService {

    private static final Sort BY_TITLE = Sort.by("title", "id");

    private final BookRepository books;
    private final LoanRepository loans;

    public BookService(BookRepository books, LoanRepository loans) {
        this.books = books;
        this.loans = loans;
    }

    @Transactional
    public BookResponse create(BookRequest request) {
        if (books.existsByIsbn(request.isbn())) {
            throw new BusinessException(ErrorCode.ISBN_EXISTS);
        }
        Book book = books.save(
                new Book(request.isbn(), request.title(), request.author(), request.totalCopies()));
        return BookResponse.of(book, 0);
    }

    @Transactional
    public BookResponse update(Long id, BookRequest request) {
        Book book = books.findWithLockById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.BOOK_NOT_FOUND));
        if (books.existsByIsbnAndIdNot(request.isbn(), id)) {
            throw new BusinessException(ErrorCode.ISBN_EXISTS);
        }
        long borrowed = loans.countByBookIdAndReturnedAtIsNull(id);
        if (request.totalCopies() < borrowed) {
            throw new BusinessException(ErrorCode.COPIES_BELOW_BORROWED);
        }
        book.update(request.isbn(), request.title(), request.author(), request.totalCopies());
        return BookResponse.of(book, borrowed);
    }

    public BookResponse get(Long id) {
        Book book = books.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.BOOK_NOT_FOUND));
        return BookResponse.of(book, loans.countByBookIdAndReturnedAtIsNull(id));
    }

    public PageResponse<BookResponse> search(String keyword, int page, int size) {
        String normalized = keyword.strip().toLowerCase(Locale.ROOT);
        return PageResponse.of(books.search(normalized, PageRequest.of(page, size, BY_TITLE)));
    }
}
