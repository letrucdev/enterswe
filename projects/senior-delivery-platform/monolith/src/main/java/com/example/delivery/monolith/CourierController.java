package com.example.delivery.monolith;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/couriers/me")
@PreAuthorize("hasRole('COURIER')")
class CourierController {

    private final CourierService service;

    CourierController(CourierService service) {
        this.service = service;
    }

    @PutMapping("/shift")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void start(@AuthenticationPrincipal Jwt user, @Valid @RequestBody ShiftRequest request) {
        service.start(user.getSubject(), request.name(), request.zone());
    }

    @DeleteMapping("/shift")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void end(@AuthenticationPrincipal Jwt user) {
        service.end(user.getSubject());
    }

    @PutMapping("/location")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void locate(@AuthenticationPrincipal Jwt user, @Valid @RequestBody LocationRequest request) {
        service.locate(user.getSubject(), request.latitude(), request.longitude());
    }

    /** 204 while there is nothing to deliver. */
    @GetMapping("/job")
    ResponseEntity<CourierService.Job> job(@AuthenticationPrincipal Jwt user) {
        return service.job(user.getSubject())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PostMapping("/jobs/{deliveryId}/pick-up")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void pickUp(@AuthenticationPrincipal Jwt user, @PathVariable Long deliveryId) {
        service.pickUp(user.getSubject(), deliveryId);
    }

    @PostMapping("/jobs/{deliveryId}/deliver")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deliver(@AuthenticationPrincipal Jwt user, @PathVariable Long deliveryId) {
        service.deliver(user.getSubject(), deliveryId);
    }

    record ShiftRequest(@NotBlank @Size(max = 100) String name, @NotBlank @Size(max = 20) String zone) {
    }

    record LocationRequest(
            @DecimalMin("-90") @DecimalMax("90") double latitude,
            @DecimalMin("-180") @DecimalMax("180") double longitude) {
    }
}
