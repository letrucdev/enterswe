package com.example.delivery.order.wallet;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
class WalletController {

    private final Wallets wallets;

    WalletController(Wallets wallets) {
        this.wallets = wallets;
    }

    @GetMapping("/api/v1/wallet")
    WalletResponse own(@AuthenticationPrincipal Jwt user) {
        return new WalletResponse(wallets.balance(user.getSubject()));
    }

    @PostMapping("/api/v1/wallets/{customerId}/top-ups")
    @PreAuthorize("hasRole('OPERATOR')")
    WalletResponse topUp(
            @PathVariable String customerId,
            @RequestHeader("Idempotency-Key") UUID key,
            @Valid @RequestBody TopUpRequest request) {
        return new WalletResponse(wallets.topUp(customerId, key, request.amount()));
    }

    record TopUpRequest(@Min(1000) @Max(100_000_000) long amount) {
    }

    record WalletResponse(long balance) {
    }
}
