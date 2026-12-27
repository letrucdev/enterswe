package com.example.platform;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.platform.messaging.MessagingAutoConfiguration;
import com.example.platform.messaging.Outbox;
import com.example.platform.time.ClockAutoConfiguration;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.FilteredClassLoader;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.kafka.core.KafkaTemplate;

class StarterTest {

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(ClockAutoConfiguration.class, MessagingAutoConfiguration.class));

    // #region conditions
    @Test
    void anApplicationWithoutKafkaStartsWithoutAnOutbox() {
        runner.withClassLoader(new FilteredClassLoader(KafkaTemplate.class))
                .run(context -> assertThat(context).hasNotFailed().doesNotHaveBean(Outbox.class));
    }

    @Test
    void theClockOfTheApplicationWins() {
        Clock own = Clock.fixed(Instant.EPOCH, ZoneOffset.UTC);
        runner.withBean(Clock.class, () -> own).run(context -> assertThat(context.getBean(Clock.class)).isSameAs(own));
    }
    // #endregion conditions

    @Test
    void theClockHasTheSamePrecisionAsTheDatabase() {
        runner.run(context -> assertThat(context.getBean(Clock.class).instant().getNano() % 1000).isZero());
    }
}
