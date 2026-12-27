package com.example.delivery.order;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** For operators inside the cluster. The gateway has no route to it. */
@RestController
@PreAuthorize("hasRole('OPERATOR')")
class OperationsController {

    private static final int BATCH = 500;

    private final Deliveries deliveries;

    OperationsController(Deliveries deliveries) {
        this.deliveries = deliveries;
    }

    /** Fills a new read model, or an old one after a mistake. Call it again with "next" until "next" is missing. */
    @PostMapping("/api/v1/operations/deliveries/replay")
    @Transactional
    public Replayed replay(@RequestParam(defaultValue = "0") long after) {
        List<Long> ids = deliveries.replay(after, BATCH);
        return new Replayed(ids.size(), ids.size() < BATCH ? null : ids.getLast());
    }

    record Replayed(int count, Long next) {
    }
}
