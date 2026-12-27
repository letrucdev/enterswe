package com.example.cafe.examples.reservation;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

// #region controller
@RestController
public class ReservationController {

    private final ReservationBook book;

    public ReservationController(ReservationBook book) {
        this.book = book;
    }

    @PostMapping("/api/reservations")
    @ResponseStatus(HttpStatus.CREATED)
    void reserve(@Valid @RequestBody ReservationRequest request) {
        book.reserve(request);
    }
}
// #endregion controller
