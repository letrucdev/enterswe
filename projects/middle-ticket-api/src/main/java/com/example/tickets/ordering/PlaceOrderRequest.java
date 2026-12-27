package com.example.tickets.ordering;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

record PlaceOrderRequest(
        @NotNull(message = "Loại vé là bắt buộc") Long ticketTypeId,
        @Min(value = 1, message = "Cần ít nhất 1 vé") int quantity) {
}
