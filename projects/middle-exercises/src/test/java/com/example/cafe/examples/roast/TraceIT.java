package com.example.cafe.examples.roast;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.example.cafe.IntegrationTest;
import io.micrometer.observation.Observation;
import io.micrometer.observation.ObservationRegistry;
import io.micrometer.tracing.Tracer;
import java.util.concurrent.atomic.AtomicReference;
import org.apache.kafka.clients.admin.NewTopic;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;

@Import(TraceIT.Listening.class)
class TraceIT extends IntegrationTest {

    @Autowired
    private KafkaTemplate<String, String> kafka;

    @Autowired
    private ObservationRegistry observations;

    @Autowired
    private Tracer tracer;

    @Autowired
    private Listener listener;

    // #region kafka
    @Test
    void theTraceContinuesOnTheOtherSideOfKafka() {
        String sent = Observation.createNotStarted("cafe.test", observations).observe(() -> {
            kafka.send("roasts", "\"Arabica\"").join();
            return tracer.currentSpan().context().traceId();
        });

        await().untilAsserted(() -> assertThat(listener.traceId).hasValue(sent));
    }
    // #endregion kafka

    static class Listener {

        final AtomicReference<String> traceId = new AtomicReference<>();
        private final Tracer tracer;

        Listener(Tracer tracer) {
            this.tracer = tracer;
        }

        @KafkaListener(topics = "roasts", groupId = "trace-test")
        void on(String message) {
            traceId.set(tracer.currentSpan().context().traceId());
        }
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class Listening {

        @Bean
        Listener listener(Tracer tracer) {
            return new Listener(tracer);
        }

        @Bean
        NewTopic roasts() {
            return TopicBuilder.name("roasts").build();
        }
    }
}
