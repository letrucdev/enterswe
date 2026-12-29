package com.example.library.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record BookRequest(
        @NotNull(message = "ISBN is required")
        @Pattern(regexp = "\\d{13}", message = "ISBN must have exactly 13 digits")
        String isbn,

        @NotBlank(message = "Title is required")
        @Size(max = 200, message = "Title can have at most 200 characters")
        String title,

        @NotBlank(message = "Author is required")
        @Size(max = 120, message = "Author can have at most 120 characters")
        String author,

        @NotNull(message = "Number of copies is required")
        @Min(value = 1, message = "At least 1 copy")
        @Max(value = 1000, message = "At most 1000 copies")
        Integer totalCopies) {
}
