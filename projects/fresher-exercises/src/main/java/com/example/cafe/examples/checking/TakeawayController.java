package com.example.cafe.examples.checking;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TakeawayController {

    // #region order
    @PostMapping("/api/takeaway")
    String order(@Valid @RequestBody TakeawayOrder order) {
        if (order.drink().equals("White coffee")) {
            throw new SoldOutException(order.drink());
        }
        return "Order received";
    }
    // #endregion order

    // #region handler
    @ExceptionHandler(SoldOutException.class)
    ProblemDetail handleSoldOut(SoldOutException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
    }
    // #endregion handler
}
