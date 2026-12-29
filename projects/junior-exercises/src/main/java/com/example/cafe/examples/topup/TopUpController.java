package com.example.cafe.examples.topup;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TopUpController {

    private final TopUpService service;

    public TopUpController(TopUpService service) {
        this.service = service;
    }

    @PostMapping("/top-ups")
    TopUpReceipt topUp(@RequestHeader("Idempotency-Key") UUID key, @Valid @RequestBody TopUpRequest request) {
        return service.topUp(key, request);
    }

    @ExceptionHandler(KeyReusedException.class)
    ProblemDetail handleReusedKey() {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.UNPROCESSABLE_CONTENT, "This key was already used for another request");
    }

    /** The only constraint a valid request can break is the foreign key to the card. */
    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail handleUnknownCard() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, "Card not found");
    }

    public record TopUpRequest(
            @NotBlank(message = "Card code is required") String cardCode,
            @Positive(message = "Amount must be greater than 0") long amount) {
    }

    public record TopUpReceipt(String cardCode, long amount, long balanceAfter) {
    }
}
