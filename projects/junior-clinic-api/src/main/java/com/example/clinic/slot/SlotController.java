package com.example.clinic.slot;

import com.example.clinic.account.Role;
import com.example.clinic.auth.CurrentUser;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/slots")
public class SlotController {

    private final SlotService service;

    public SlotController(SlotService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize(Role.IS_DOCTOR)
    SlotResponse open(@AuthenticationPrincipal Jwt token, @Valid @RequestBody SlotRequest request) {
        return service.open(CurrentUser.of(token), request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize(Role.IS_DOCTOR)
    void delete(@AuthenticationPrincipal Jwt token, @PathVariable Long id) {
        service.delete(CurrentUser.of(token), id);
    }

    @GetMapping
    List<SlotResponse> findFree(@RequestParam Long doctorId, @RequestParam LocalDate date) {
        return service.findFree(doctorId, date);
    }
}
