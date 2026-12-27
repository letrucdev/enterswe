package com.example.tickets.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

record EventRequest(
        @NotBlank(message = "Tên sự kiện là bắt buộc") @Size(max = 200, message = "Tên dài tối đa 200 ký tự")
        String name,
        @NotBlank(message = "Địa điểm là bắt buộc") @Size(max = 200, message = "Địa điểm dài tối đa 200 ký tự")
        String venue,
        @NotNull(message = "Giờ diễn là bắt buộc") Instant startsAt,
        @NotNull(message = "Giờ mở bán là bắt buộc") Instant salesOpenAt,
        @NotNull(message = "Loại vé là bắt buộc") @Size(min = 1, max = 10, message = "Cần từ 1 đến 10 loại vé")
        List<@Valid TicketTypeRequest> ticketTypes) {

    record TicketTypeRequest(
            @NotBlank(message = "Tên loại vé là bắt buộc") @Size(max = 100, message = "Tên dài tối đa 100 ký tự")
            String name,
            @Min(value = 1000, message = "Giá từ 1.000 đồng") long price,
            @Min(value = 1, message = "Cần ít nhất 1 vé") @Max(value = 100_000, message = "Tối đa 100.000 vé")
            int capacity) {
    }
}
