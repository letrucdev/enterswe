package com.example.delivery.order.legacy;

import com.example.delivery.order.legacy.LegacyCouriers.DispatchMovedException;
import com.example.delivery.order.legacy.LegacyCouriers.Job;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** The API couriers used before the split. dispatch-service answers the same paths. */
@RestController
@RequestMapping("/api/v1/couriers/me")
@PreAuthorize("hasRole('COURIER')")
@ConditionalOnLegacyDispatch
class LegacyCourierController {

    private final LegacyCouriers couriers;

    LegacyCourierController(LegacyCouriers couriers) {
        this.couriers = couriers;
    }

    @PutMapping("/shift")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void start(@AuthenticationPrincipal Jwt user, @Valid @RequestBody ShiftRequest request) {
        couriers.start(user.getSubject(), request.name(), request.zone());
    }

    @DeleteMapping("/shift")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void end(@AuthenticationPrincipal Jwt user) {
        couriers.end(user.getSubject());
    }

    @PutMapping("/location")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void locate(@AuthenticationPrincipal Jwt user, @Valid @RequestBody LocationRequest request) {
        couriers.locate(user.getSubject(), request.latitude(), request.longitude());
    }

    @GetMapping("/job")
    ResponseEntity<Job> job(@AuthenticationPrincipal Jwt user) {
        return couriers.job(user.getSubject())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PostMapping("/jobs/{deliveryId}/pick-up")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void pickUp(@AuthenticationPrincipal Jwt user, @PathVariable long deliveryId) {
        couriers.pickUp(user.getSubject(), deliveryId);
    }

    @PostMapping("/jobs/{deliveryId}/deliver")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deliver(@AuthenticationPrincipal Jwt user, @PathVariable long deliveryId) {
        couriers.deliver(user.getSubject(), deliveryId);
    }

    /** Between the handover and the new route in the gateway. The app of the courier tries again. */
    @ExceptionHandler(DispatchMovedException.class)
    ResponseEntity<Void> moved() {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).header(HttpHeaders.RETRY_AFTER, "5").build();
    }

    record ShiftRequest(@NotBlank @Size(max = 100) String name, @NotBlank @Size(max = 20) String zone) {
    }

    record LocationRequest(
            @DecimalMin("-90") @DecimalMax("90") double latitude,
            @DecimalMin("-180") @DecimalMax("180") double longitude) {
    }
}
