package com.example.cafe.badge;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BadgeController {

    private final RevokedBadges revoked;

    public BadgeController(RevokedBadges revoked) {
        this.revoked = revoked;
    }

    @PostMapping("/shifts/leave")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void leave(@AuthenticationPrincipal Jwt token) {
        revoked.revoke(token);
    }
}
