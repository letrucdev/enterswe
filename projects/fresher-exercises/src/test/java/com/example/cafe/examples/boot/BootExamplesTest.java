package com.example.cafe.examples.boot;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatException;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class BootExamplesTest {

    @Test
    void clockBeanUsesUtc(CapturedOutput output) {
        ClockDemo.main(new String[0]);
        assertThat(output.getOut().lines()).contains("Z");
    }

    // #region fixed-clock
    @Test
    void aTestCanUseAClockThatNeverMoves() {
        Clock clock = Clock.fixed(Instant.parse("2026-12-29T00:00:00Z"), ZoneOffset.UTC);
        assertThat(clock.instant()).isEqualTo("2026-12-29T00:00:00Z");
    }
    // #endregion fixed-clock

    @Test
    void greetingFallsBackToTheValueInCode(CapturedOutput output) {
        GreetingDemo.main(new String[0]);
        assertThat(output.getOut().lines()).contains("Xin chào");
    }

    @Test
    void profileFileIsReadWhenTheProfileIsActive(CapturedOutput output) {
        GreetingDemo.main(new String[] {"--spring.profiles.active=weekend"});
        assertThat(output.getOut().lines()).contains("Chào cuối tuần");
    }

    @Test
    void commandLineBeatsTheProfileFile(CapturedOutput output) {
        GreetingDemo.main(new String[] {"--spring.profiles.active=weekend", "--shop.greeting=Hello"});
        assertThat(output.getOut().lines()).contains("Hello");
    }

    @Test
    void propertiesAreTyped(CapturedOutput output) {
        ShopDemo.main(new String[] {"--shop.seats=8"});
        assertThat(output.getOut().lines()).contains("ShopProperties[name=Góc Phố, seats=8]");
    }

    @Test
    void invalidPropertyStopsTheStartup() {
        assertThatException().isThrownBy(() -> ShopDemo.main(new String[] {"--shop.seats=0"}));
    }

    @Test
    void beanExistsOnlyWhenTheConditionMatches(CapturedOutput output) {
        MusicDemo.main(new String[0]);
        MusicDemo.main(new String[] {"--shop.music=true"});
        assertThat(output.getOut().lines()).containsSubsequence("false", "true");
    }

    @Test
    void cafeValuesComeFromApplicationYml(CapturedOutput output) {
        CafeHoursDemo.main(new String[0]);
        assertThat(output.getOut()).contains("opensAt=07:00, closesAt=22:00");
    }
}
