package com.example.cafe.examples.reservation;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

// #region advice
@RestControllerAdvice
public class ReservationExceptionHandler {

    @ExceptionHandler(SlotTakenException.class)
    ProblemDetail handleSlotTaken(SlotTakenException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
        problem.setProperty("code", "SLOT_TAKEN");
        return problem;
    }
}
// #endregion advice
