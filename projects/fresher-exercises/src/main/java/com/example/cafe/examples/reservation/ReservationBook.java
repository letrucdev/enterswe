package com.example.cafe.examples.reservation;

import java.time.Instant;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Service;

@Service
public class ReservationBook {

    private final Set<Instant> slots = ConcurrentHashMap.newKeySet();

    public void reserve(ReservationRequest request) {
        if (!slots.add(request.arrivesAt())) {
            throw new SlotTakenException();
        }
    }
}
