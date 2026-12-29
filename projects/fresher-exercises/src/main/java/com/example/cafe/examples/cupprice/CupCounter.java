package com.example.cafe.examples.cupprice;

import java.util.Map;
import org.springframework.stereotype.Component;

/** How many cups a customer has bought. A real application would ask a database. */
@Component
public class CupCounter {

    public int cupsOf(String phone) {
        return Map.of("0900000001", 9).getOrDefault(phone, 0);
    }
}
