package com.example.cafe.examples.login;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/shifts")
class ShiftController {

    private final Map<String, List<String>> shifts = new ConcurrentHashMap<>();

    // #region endpoints
    @GetMapping("/mine")
    List<String> mine(@AuthenticationPrincipal Jwt user) {
        return shifts.getOrDefault(user.getSubject(), List.of());
    }

    @PutMapping("/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('MANAGER')")
    void assign(@PathVariable String userId, @RequestBody List<String> days) {
        shifts.put(userId, List.copyOf(days));
    }
    // #endregion endpoints
}
