package com.example.cafe.examples.modular.ordering.internal;

import java.util.Map;
import org.springframework.stereotype.Component;

/** Public for Java, because OrderDesk is in another package. Closed for other modules, because of "internal". */
@Component
public class PriceList {

    private static final Map<String, Long> PRICES = Map.of("White coffee", 35_000L, "Peach tea", 45_000L);

    public long of(String drink) {
        return PRICES.get(drink);
    }
}
