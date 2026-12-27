package com.example.tickets.payment;

import com.example.tickets.shared.BusinessException;
import com.example.tickets.shared.ErrorCode;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

@RestController
@RequestMapping("/api/v1")
class PaymentController {

    private final PaymentService service;
    private final NotificationSignature signature;
    private final JsonMapper json;

    PaymentController(PaymentService service, NotificationSignature signature, JsonMapper json) {
        this.service = service;
        this.signature = signature;
        this.json = json;
    }

    @PostMapping("/orders/{id}/payment")
    PaymentResponse start(@AuthenticationPrincipal Jwt user, @PathVariable Long id) {
        return new PaymentResponse(service.start(user.getSubject(), id));
    }

    // #region webhook
    /** Takes the raw bytes: parsing and writing the JSON again could change it, and the signature with it. */
    @PostMapping("/payment-notifications")
    ResponseEntity<Void> notify(
            @RequestHeader(name = "X-Signature", defaultValue = "") String given, @RequestBody byte[] body) {
        if (!signature.matches(body, given)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        service.handle(parse(body));
        return ResponseEntity.noContent().build();
    }
    // #endregion webhook

    private PaymentNotification parse(byte[] body) {
        try {
            return json.readValue(body, PaymentNotification.class);
        } catch (JacksonException ex) {
            throw new BusinessException(ErrorCode.VALIDATION_FAILED);
        }
    }

    record PaymentResponse(String payUrl) {
    }
}
