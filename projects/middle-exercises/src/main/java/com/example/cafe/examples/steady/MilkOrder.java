package com.example.cafe.examples.steady;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.resilience.annotation.EnableResilientMethods;
import org.springframework.resilience.annotation.Retryable;
import org.springframework.web.client.ResourceAccessException;

/** Calls a supplier that cannot be reached three times, and answers the fourth time. */
@EnableResilientMethods
class MilkOrder {

    private final long start = System.currentTimeMillis();
    private int attempts;

    // #region retry
    @Retryable(includes = ResourceAccessException.class,
            maxRetries = 3, delay = 200, multiplier = 2, jitter = 50)
    public String order() {
        attempts++;
        System.out.println("Attempt " + attempts + " after " + (System.currentTimeMillis() - start) + " ms");
        if (attempts < 4) {
            throw new ResourceAccessException("Could not connect");
        }
        return "Milk ordered";
    }
    // #endregion retry

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(MilkOrder.class)) {
            System.out.println(context.getBean(MilkOrder.class).order());
        }
    }
}
