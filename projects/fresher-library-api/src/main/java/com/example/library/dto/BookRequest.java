package com.example.library.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record BookRequest(
        @NotNull(message = "ISBN là bắt buộc")
        @Pattern(regexp = "\\d{13}", message = "ISBN phải gồm đúng 13 chữ số")
        String isbn,

        @NotBlank(message = "Tên sách là bắt buộc")
        @Size(max = 200, message = "Tên sách tối đa 200 ký tự")
        String title,

        @NotBlank(message = "Tác giả là bắt buộc")
        @Size(max = 120, message = "Tác giả tối đa 120 ký tự")
        String author,

        @NotNull(message = "Số bản là bắt buộc")
        @Min(value = 1, message = "Số bản tối thiểu là 1")
        @Max(value = 1000, message = "Số bản tối đa là 1000")
        Integer totalCopies) {
}
