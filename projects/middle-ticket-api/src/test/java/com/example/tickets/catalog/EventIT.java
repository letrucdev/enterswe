package com.example.tickets.catalog;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.tickets.IntegrationTest;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpMethod;

class EventIT extends IntegrationTest {

    @Autowired
    private StringRedisTemplate redis;

    @Test
    void onlyAnOrganizerCreatesEvents() {
        assertThat(call(HttpMethod.POST, "/api/v1/my-events", null, "{}")).hasStatus(401);
        assertThat(call(HttpMethod.POST, "/api/v1/my-events", issuer.token("an"), EVENT)).hasStatus(403);
    }

    @Test
    void aTokenForAnotherApplicationIsRejected() {
        assertThat(get("/api/v1/orders", issuer.tokenForAnotherApplication("an"))).hasStatus(401);
    }

    @Test
    void aDraftIsSeenOnlyByItsOwner() {
        long id = draftEvent("Music night", "Hanoi", NOW.plus(Duration.ofDays(1)), 10);

        assertThat(get("/api/v1/events/" + id, null)).hasStatus(404);
        assertThat(get("/api/v1/my-events/" + id, organizer())).hasStatusOk();
        assertThat(get("/api/v1/my-events/" + id, issuer.token("other", "ORGANIZER"))).hasStatus(404);
    }

    @Test
    void anEventIsPublishedOnce() {
        long id = draftEvent("Music night", "Hanoi", NOW.plus(Duration.ofDays(1)), 10);
        String publish = "/api/v1/my-events/" + id + "/publish";

        assertThat(call(HttpMethod.POST, publish, organizer(), "")).hasStatusOk();
        assertThat(call(HttpMethod.POST, publish, organizer(), ""))
                .hasStatus(409).bodyJson().extractingPath("$.code").isEqualTo("EVENT_PUBLISHED");
    }

    @Test
    void anEventInThePastIsRejected() {
        assertThat(call(HttpMethod.POST, "/api/v1/my-events", organizer(), EVENT.replace("2027-04", "2027-02")))
                .hasStatus(400).bodyJson().extractingPath("$.code").isEqualTo("EVENT_TIME_INVALID");
    }

    @Test
    void searchIgnoresAccentsAndCase() {
        publishEvent("Trinh music night", "Hà Nội Opera House", 10);
        publishEvent("Book fair", "Đà Nẵng", 10);

        assertThat(names("/api/v1/events?keyword=ha noi")).containsExactly("Trinh music night");
        assertThat(names("/api/v1/events?keyword=HÀ NỘI MUSIC")).containsExactly("Trinh music night");
        assertThat(names("/api/v1/events?keyword=da nang book")).containsExactly("Book fair");
        assertThat(names("/api/v1/events?keyword=\"')")).isEmpty();
    }

    // #region pages
    @Test
    void pagesNeitherRepeatNorSkipEventsAtTheSameTime() {
        for (int i = 1; i <= 5; i++) {
            publishEvent("Show " + i, "Hue", 10);
        }

        List<String> seen = new ArrayList<>();
        String next = "";
        do {
            var page = get("/api/v1/events?size=2" + (next.isEmpty() ? "" : "&after=" + next), null);
            seen.addAll(read(page, "$.items[*].name"));
            next = read(page, "$.next");
        } while (next != null);

        assertThat(seen).containsExactly("Show 1", "Show 2", "Show 3", "Show 4", "Show 5");
    }
    // #endregion pages

    @Test
    void anInvalidCursorIsABadRequest() {
        assertThat(get("/api/v1/events?after=today", null)).hasStatus(400);
        assertThat(get("/api/v1/events?after=x_1", null)).hasStatus(400);
    }

    // #region evict
    @Test
    void aNewVenueIsVisibleAtOnce() {
        publishEvent("Music night", "Hanoi", 10);
        assertThat(get("/api/v1/events/1", null)).bodyJson().extractingPath("$.venue").isEqualTo("Hanoi");

        // Proves that the page comes from the cache: a change behind its back stays invisible.
        jdbc.sql("UPDATE event SET venue = 'Hue' WHERE id = 1").update();
        assertThat(get("/api/v1/events/1", null)).bodyJson().extractingPath("$.venue").isEqualTo("Hanoi");

        assertThat(call(HttpMethod.PUT, "/api/v1/my-events/1", organizer(),
                "{\"name\": \"Music night\", \"venue\": \"Da Nang\"}")).hasStatusOk();
        assertThat(get("/api/v1/events/1", null)).bodyJson().extractingPath("$.venue").isEqualTo("Da Nang");
    }
    // #endregion evict

    /** A reader that loads any event locks the whole cache. The edit must wait for it, not leave the old entry. */
    @Test
    void anEditEndsAfterItsEntryIsGone() {
        publishEvent("Music night", "Hanoi", 10);
        get("/api/v1/events/1", null);
        assertThat(redis.hasKey("events::1")).isTrue();
        redis.opsForValue().set("events~lock", "", Duration.ofSeconds(1));

        assertThat(call(HttpMethod.PUT, "/api/v1/my-events/1", organizer(),
                "{\"name\": \"Music night\", \"venue\": \"Da Nang\"}")).hasStatusOk();

        assertThat(redis.hasKey("events::1")).isFalse();
    }

    private List<String> names(String uri) {
        return read(get(uri, null), "$.items[*].name");
    }

    private static final String EVENT = """
            {"name": "Music night", "venue": "Hanoi",
             "startsAt": "2027-04-01T12:00:00Z", "salesOpenAt": "2027-01-01T00:00:00Z",
             "ticketTypes": [{"name": "Standard", "price": 200000, "capacity": 10}]}
            """;
}
