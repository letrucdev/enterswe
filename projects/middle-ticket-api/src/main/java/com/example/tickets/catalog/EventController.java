package com.example.tickets.catalog;

import com.example.tickets.catalog.EventSearch.EventCursor;
import com.example.tickets.shared.Page;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
class EventController {

    private static final String IS_ORGANIZER = "hasRole('ORGANIZER')";

    private final EventService service;
    private final EventSearch search;

    EventController(EventService service, EventSearch search) {
        this.service = service;
        this.search = search;
    }

    @GetMapping("/events")
    Page<EventSummary> upcoming(
            @RequestParam(defaultValue = "") @Size(max = 100) String keyword,
            @RequestParam(required = false) EventCursor after,
            @RequestParam(defaultValue = "20") @Min(1) @Max(Page.MAX_SIZE) int size) {
        return search.upcoming(keyword, after, size);
    }

    @GetMapping("/events/{id}")
    EventDetails get(@PathVariable Long id) {
        return service.getPublished(id);
    }

    @GetMapping("/events/{id}/availability")
    Availability availability(@PathVariable Long id) {
        return service.availability(id);
    }

    @GetMapping("/my-events/{id}")
    @PreAuthorize(IS_ORGANIZER)
    EventDetails getOwn(@AuthenticationPrincipal Jwt user, @PathVariable Long id) {
        return service.getOwn(user.getSubject(), id);
    }

    @PostMapping("/my-events")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize(IS_ORGANIZER)
    EventDetails create(@AuthenticationPrincipal Jwt user, @Valid @RequestBody EventRequest request) {
        return service.create(user.getSubject(), request);
    }

    @PutMapping("/my-events/{id}")
    @PreAuthorize(IS_ORGANIZER)
    EventDetails describe(
            @AuthenticationPrincipal Jwt user, @PathVariable Long id, @Valid @RequestBody DescriptionRequest request) {
        return service.describe(user.getSubject(), id, request);
    }

    @PostMapping("/my-events/{id}/publish")
    @PreAuthorize(IS_ORGANIZER)
    EventDetails publish(@AuthenticationPrincipal Jwt user, @PathVariable Long id) {
        return service.publish(user.getSubject(), id);
    }
}
