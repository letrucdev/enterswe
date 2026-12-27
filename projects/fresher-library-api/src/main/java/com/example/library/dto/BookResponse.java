package com.example.library.dto;

import com.example.library.domain.Book;

public record BookResponse(
        Long id, String isbn, String title, String author, int totalCopies, long availableCopies) {

    public static BookResponse of(Book book, long borrowedCopies) {
        return new BookResponse(
                book.getId(),
                book.getIsbn(),
                book.getTitle(),
                book.getAuthor(),
                book.getTotalCopies(),
                book.getTotalCopies() - borrowedCopies);
    }
}
