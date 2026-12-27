package com.example.library.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verifyNoInteractions;

import com.example.library.dto.BookRequest;
import com.example.library.dto.BookResponse;
import com.example.library.error.BusinessException;
import com.example.library.error.ErrorCode;
import com.example.library.service.BookService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(BookController.class)
class BookControllerTest {

    private static final String VALID_BOOK = """
            {"isbn": "9780134685991", "title": "Effective Java", "author": "Joshua Bloch", "totalCopies": 2}
            """;

    @Autowired
    private MockMvcTester mvc;

    @MockitoBean
    private BookService service;

    @Test
    void createReturns201WithLocation() {
        given(service.create(any(BookRequest.class)))
                .willReturn(new BookResponse(7L, "9780134685991", "Effective Java", "Joshua Bloch", 2, 2));

        assertThat(mvc.post().uri("/api/books").contentType(MediaType.APPLICATION_JSON).content(VALID_BOOK))
                .hasStatus(HttpStatus.CREATED)
                .hasHeader("Location", "/api/books/7")
                .bodyJson()
                .extractingPath("$.availableCopies")
                .isEqualTo(2);
    }

    @Test
    void createReturns400WithTheInvalidFields() {
        String invalid = """
                {"isbn": "123", "title": " ", "author": "Joshua Bloch", "totalCopies": 0}
                """;

        assertThat(mvc.post().uri("/api/books").contentType(MediaType.APPLICATION_JSON).content(invalid))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson()
                .extractingPath("$.errors")
                .asMap()
                .containsOnlyKeys("isbn", "title", "totalCopies");
        verifyNoInteractions(service);
    }

    @Test
    void getReturns404WithErrorCode() {
        given(service.get(99L)).willThrow(new BusinessException(ErrorCode.BOOK_NOT_FOUND));

        assertThat(mvc.get().uri("/api/books/99"))
                .hasStatus(HttpStatus.NOT_FOUND)
                .bodyJson()
                .extractingPath("$.code")
                .isEqualTo("BOOK_NOT_FOUND");
    }

    @Test
    void searchRejectsPageSizeAbove50() {
        assertThat(mvc.get().uri("/api/books?size=51")).hasStatus(HttpStatus.BAD_REQUEST);
    }
}
