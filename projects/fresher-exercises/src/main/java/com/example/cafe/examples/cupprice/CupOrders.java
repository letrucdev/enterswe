package com.example.cafe.examples.cupprice;

import java.util.Queue;
import java.util.concurrent.ConcurrentLinkedQueue;
import org.springframework.stereotype.Component;

@Component
public class CupOrders {

    private final Queue<CupOrderRequest> waiting = new ConcurrentLinkedQueue<>();

    public void place(CupOrderRequest request) {
        waiting.add(request);
    }
}
