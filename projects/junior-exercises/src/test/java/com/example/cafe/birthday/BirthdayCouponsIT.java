package com.example.cafe.birthday;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import java.time.Duration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class BirthdayCouponsIT extends IntegrationTest {

    @Autowired
    private BirthdayCoupons coupons;

    @BeforeEach
    void createCustomers() {
        jdbc.sql("""
                INSERT INTO customer (name, birthday)
                VALUES ('An', '1999-03-01'), ('Binh', '2001-03-01'), ('Chi', '2000-03-02')
                """).update();
    }

    @Test
    void twoRunsAtOnceGiveEachCustomerOneCoupon() throws Exception {
        assertThat(twice(coupons::giveToday)).containsExactlyInAnyOrder(2, 0);
        assertThat(coupons.giveToday()).isZero();
    }

    @Test
    void nextYearBringsANewCoupon() {
        coupons.giveToday();
        clock.set(at("2028-03-01T08:00"));

        assertThat(coupons.giveToday()).isEqualTo(2);
    }

    @Test
    void remembersWhenItLastRan() {
        clock.advance(Duration.ofDays(1));

        coupons.giveToday();

        assertThat(coupons.lastRun()).isEqualTo(clock.instant());
    }

    @Test
    void theHealthCheckNoticesAJobThatStopped() {
        coupons.giveToday();
        clock.advance(Duration.ofHours(25));
        assertThat(mvc.get().uri("/actuator/health/birthdayCoupons")).hasStatusOk();

        clock.advance(Duration.ofSeconds(1));

        assertThat(mvc.get().uri("/actuator/health/birthdayCoupons"))
                .hasStatus(503)
                .bodyJson()
                .extractingPath("$.status")
                .isEqualTo("DOWN");
        // A stopped job must not take the server out of rotation.
        assertThat(mvc.get().uri("/actuator/health/readiness")).hasStatusOk();
    }
}
