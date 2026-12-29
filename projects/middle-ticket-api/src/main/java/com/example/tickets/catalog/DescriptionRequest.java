package com.example.tickets.catalog;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

record DescriptionRequest(
        @NotBlank(message = "Event name is required") @Size(max = 200, message = "Name can have at most 200 characters")
        String name,
        @NotBlank(message = "Venue is required") @Size(max = 200, message = "Venue can have at most 200 characters")
        String venue) {
}
