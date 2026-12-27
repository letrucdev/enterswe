package com.example.delivery.order;

import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/deliveries")
class DeliveryController {

    private final DeliveryService service;

    DeliveryController(DeliveryService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    DeliveryResponse place(
            @AuthenticationPrincipal Jwt user,
            @RequestHeader("Idempotency-Key") UUID key,
            @Valid @RequestBody DeliveryRequest request) {
        return DeliveryResponse.of(service.place(user.getSubject(), key, request));
    }

    @GetMapping("/{id}")
    DeliveryResponse get(@AuthenticationPrincipal Jwt user, @PathVariable long id) {
        return DeliveryResponse.of(service.get(user.getSubject(), id));
    }

    @GetMapping
    List<DeliveryResponse> list(
            @AuthenticationPrincipal Jwt user, @RequestParam(defaultValue = "" + Long.MAX_VALUE) long before) {
        return service.list(user.getSubject(), before).stream().map(DeliveryResponse::of).toList();
    }

    @PostMapping("/{id}/cancel")
    DeliveryResponse cancel(@AuthenticationPrincipal Jwt user, @PathVariable long id) {
        return DeliveryResponse.of(service.cancel(user.getSubject(), id));
    }

    /** The same fields the old application answered. New columns of the table do not leak into the API. */
    record DeliveryResponse(
            Long id,
            String code,
            String customerId,
            String zone,
            String pickupAddress,
            String dropoffAddress,
            long fee,
            DeliveryStatus status,
            CloseReason closeReason,
            String courierName,
            Instant createdAt) {

        static DeliveryResponse of(Delivery delivery) {
            return new DeliveryResponse(
                    delivery.id(),
                    delivery.code(),
                    delivery.customerId(),
                    delivery.zone(),
                    delivery.pickupAddress(),
                    delivery.dropoffAddress(),
                    delivery.fee(),
                    delivery.status(),
                    delivery.closeReason(),
                    delivery.courierName(),
                    delivery.createdAt());
        }
    }
}
