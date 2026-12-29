package com.example.delivery.monolith;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

record DeliveryRequest(
        @NotBlank(message = "Zone is required") @Size(max = 20) String zone,
        @NotBlank(message = "Pickup address is required") @Size(max = 300) String pickupAddress,
        @NotBlank(message = "Drop-off address is required") @Size(max = 300) String dropoffAddress) {
}
