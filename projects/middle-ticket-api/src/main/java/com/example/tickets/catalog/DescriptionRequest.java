package com.example.tickets.catalog;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

record DescriptionRequest(
        @NotBlank(message = "Tên sự kiện là bắt buộc") @Size(max = 200, message = "Tên dài tối đa 200 ký tự")
        String name,
        @NotBlank(message = "Địa điểm là bắt buộc") @Size(max = 200, message = "Địa điểm dài tối đa 200 ký tự")
        String venue) {
}
