package com.example.cafe.examples.reservation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.willThrow;
import static org.mockito.Mockito.verifyNoInteractions;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@WebMvcTest(ReservationController.class)
class ReservationControllerTest {

    @Autowired
    private MockMvcTester mvc;

    @MockitoBean
    private ReservationBook book;

    @Test
    void invalidRequestNeverReachesTheService() {
        assertThat(reserve("""
                {"guestName": " ", "guests": 0, "arrivesAt": "2999-01-01T12:00:00Z"}
                """)).hasStatus(HttpStatus.BAD_REQUEST);
        verifyNoInteractions(book);
    }

    @Test
    void takenSlotBecomes409WithACode() {
        willThrow(new SlotTakenException()).given(book).reserve(any());

        assertThat(reserve("""
                {"guestName": "Customer A", "guests": 2, "arrivesAt": "2999-01-01T12:00:00Z"}
                """))
                .hasStatus(HttpStatus.CONFLICT)
                .bodyJson()
                .extractingPath("$.code")
                .isEqualTo("SLOT_TAKEN");
    }

    private MvcTestResult reserve(String body) {
        return mvc.post().uri("/api/reservations")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body)
                .exchange();
    }
}
