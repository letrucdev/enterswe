package com.example.cafe.reservation;

import jakarta.persistence.Embeddable;
import java.time.Instant;

// #region window
/** The end does not belong to the window, so one guest may leave at 9:00 and the next come at 9:00. */
@Embeddable
public record TimeWindow(Instant startsAt, Instant endsAt) {

    public TimeWindow {
        if (!startsAt.isBefore(endsAt)) {
            throw new IllegalArgumentException("A window must end after it starts");
        }
    }

    public boolean overlaps(TimeWindow other) {
        return startsAt.isBefore(other.endsAt) && other.startsAt.isBefore(endsAt);
    }
}
// #endregion window
