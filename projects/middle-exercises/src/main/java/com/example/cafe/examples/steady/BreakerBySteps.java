package com.example.cafe.examples.steady;

import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig;

class BreakerBySteps {

    // #region steps
    public static void main(String[] args) {
        CircuitBreaker breaker = CircuitBreaker.of("milk", CircuitBreakerConfig.custom()
                .slidingWindowSize(4).minimumNumberOfCalls(4).failureRateThreshold(50).build());
        for (int i = 1; i <= 6; i++) {
            try {
                breaker.executeSupplier(BreakerBySteps::askSupplier);
            } catch (CallNotPermittedException ex) {
                System.out.println(i + ": bị chặn, " + breaker.getState());
            } catch (IllegalStateException ex) {
                System.out.println(i + ": " + ex.getMessage() + ", " + breaker.getState());
            }
        }
    }

    private static String askSupplier() {
        throw new IllegalStateException("nhà cung cấp lỗi");
    }
    // #endregion steps
}
