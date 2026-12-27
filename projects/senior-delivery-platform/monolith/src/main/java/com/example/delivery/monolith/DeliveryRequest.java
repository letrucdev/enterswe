package com.example.delivery.monolith;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

record DeliveryRequest(
        @NotBlank(message = "Khu vực là bắt buộc") @Size(max = 20) String zone,
        @NotBlank(message = "Nơi lấy là bắt buộc") @Size(max = 300) String pickupAddress,
        @NotBlank(message = "Nơi giao là bắt buộc") @Size(max = 300) String dropoffAddress) {
}
