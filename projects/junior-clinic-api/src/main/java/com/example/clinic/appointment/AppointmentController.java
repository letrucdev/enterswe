package com.example.clinic.appointment;

import com.example.clinic.account.Role;
import com.example.clinic.auth.CurrentUser;
import com.example.clinic.common.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.LocalDate;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/appointments")
public class AppointmentController {

    private final AppointmentService service;

    public AppointmentController(AppointmentService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize(Role.IS_PATIENT)
    AppointmentResponse book(@AuthenticationPrincipal Jwt token, @Valid @RequestBody BookingRequest request) {
        return service.book(CurrentUser.of(token), request);
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize(Role.IS_PATIENT_OR_RECEPTIONIST)
    AppointmentResponse cancel(@AuthenticationPrincipal Jwt token, @PathVariable Long id) {
        return service.cancel(CurrentUser.of(token), id);
    }

    @PostMapping("/{id}/move")
    @PreAuthorize(Role.IS_RECEPTIONIST)
    AppointmentResponse move(
            @AuthenticationPrincipal Jwt token, @PathVariable Long id, @Valid @RequestBody MoveRequest request) {
        return service.move(CurrentUser.of(token), id, request);
    }

    @PostMapping("/{id}/complete")
    @PreAuthorize(Role.IS_DOCTOR)
    AppointmentResponse complete(
            @AuthenticationPrincipal Jwt token, @PathVariable Long id, @Valid @RequestBody ResultRequest request) {
        return service.complete(CurrentUser.of(token), id, request);
    }

    @GetMapping("/{id}")
    AppointmentResponse get(@AuthenticationPrincipal Jwt token, @PathVariable Long id) {
        return service.get(CurrentUser.of(token), id);
    }

    @GetMapping
    PageResponse<AppointmentResponse> search(
            @AuthenticationPrincipal Jwt token,
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(PageResponse.MAX_SIZE) int size) {
        return service.search(CurrentUser.of(token), new AppointmentFilter(status, from, to), page, size);
    }
}
