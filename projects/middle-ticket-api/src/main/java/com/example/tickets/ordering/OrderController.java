package com.example.tickets.ordering;

import com.example.tickets.shared.Page;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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
@RequestMapping("/api/v1/orders")
class OrderController {

    private final OrderService service;

    OrderController(OrderService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    OrderResponse place(
            @AuthenticationPrincipal Jwt user,
            @RequestHeader("Idempotency-Key") UUID key,
            @Valid @RequestBody PlaceOrderRequest request) {
        return service.place(user.getSubject(), key, request);
    }

    @PostMapping("/{id}/cancel")
    OrderResponse cancel(@AuthenticationPrincipal Jwt user, @PathVariable Long id) {
        return service.cancel(user.getSubject(), id);
    }

    @GetMapping("/{id}")
    OrderResponse get(@AuthenticationPrincipal Jwt user, @PathVariable Long id) {
        return service.get(user.getSubject(), id);
    }

    @GetMapping
    Page<OrderResponse> list(
            @AuthenticationPrincipal Jwt user,
            @RequestParam(defaultValue = "" + Long.MAX_VALUE) long before,
            @RequestParam(defaultValue = "20") @Min(1) @Max(Page.MAX_SIZE) int size) {
        return service.list(user.getSubject(), before, size);
    }
}
