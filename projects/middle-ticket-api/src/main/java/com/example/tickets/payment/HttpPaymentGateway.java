package com.example.tickets.payment;

import com.example.tickets.shared.BusinessException;
import com.example.tickets.shared.ErrorCode;
import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

class HttpPaymentGateway implements PaymentGateway {

    private static final String KEY_HEADER = "Idempotency-Key";

    private final RestClient client;
    private final CircuitBreaker breaker;

    HttpPaymentGateway(RestClient client, CircuitBreaker breaker) {
        this.client = client;
        this.breaker = breaker;
    }

    // #region breaker
    /** A buyer is waiting: no retry here, and an open breaker answers at once. */
    @Override
    public Session createSession(Long orderId, long amount) {
        try {
            return breaker.executeSupplier(() -> client.post()
                    .uri("/sessions")
                    .header(KEY_HEADER, "session-" + orderId)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("orderId", orderId, "amount", amount))
                    .retrieve()
                    .body(Session.class));
        } catch (CallNotPermittedException | RestClientException ex) {
            throw new BusinessException(ErrorCode.PAYMENT_UNAVAILABLE);
        }
    }
    // #endregion breaker

    /** Nobody is waiting: a failure goes back to Kafka, which delivers the message again. */
    @Override
    public void refund(Long orderId, String paymentRef, long amount) {
        breaker.executeRunnable(() -> client.post()
                .uri("/refunds")
                .header(KEY_HEADER, "refund-" + orderId)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("paymentRef", paymentRef, "amount", amount))
                .retrieve()
                .toBodilessEntity());
    }
}
