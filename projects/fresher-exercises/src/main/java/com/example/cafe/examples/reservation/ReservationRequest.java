package com.example.cafe.examples.reservation;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;

// #region request
public record ReservationRequest(
        @NotBlank(message = "Tên người đặt là bắt buộc")
        String guestName,

        @Min(value = 1, message = "Cần ít nhất 1 khách")
        @Max(value = 12, message = "Tối đa 12 khách")
        int guests,

        @NotNull(message = "Giờ đến là bắt buộc")
        @Future(message = "Giờ đến phải ở tương lai")
        Instant arrivesAt) {
}
// #endregion request
