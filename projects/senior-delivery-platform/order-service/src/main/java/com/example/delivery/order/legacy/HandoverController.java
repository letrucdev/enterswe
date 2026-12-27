package com.example.delivery.order.legacy;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@PreAuthorize("hasRole('OPERATOR')")
@ConditionalOnLegacyDispatch
class HandoverController {

    private final Handover handover;

    HandoverController(Handover handover) {
        this.handover = handover;
    }

    @PostMapping("/api/v1/operations/dispatch-handover")
    Handover.Result handOver() {
        return handover.run();
    }
}
