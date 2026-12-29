package com.example.cafe.examples.handover;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cafe.IntegrationTest;
import java.util.Map;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.common.serialization.StringSerializer;
import org.junit.jupiter.api.Test;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;
import org.springframework.kafka.core.KafkaTemplate;

class RiskyPickupIT extends IntegrationTest {

    // #region lost
    @Test
    void theOrderStaysAndTheMessageIsLost() {
        KafkaTemplate<String, String> kafka = kafkaIsAway();
        RiskyPickup pickups = new RiskyPickup(jdbc, kafka);

        assertThatThrownBy(() -> pickups.place("q1", "Peach tea")).hasMessageContaining("Send failed");
        kafka.getProducerFactory().reset();

        assertThat(jdbc.sql("SELECT count(*) FROM pickup_order").query(Long.class).single()).isEqualTo(1);
    }
    // #endregion lost

    private static KafkaTemplate<String, String> kafkaIsAway() {
        return new KafkaTemplate<>(new DefaultKafkaProducerFactory<>(
                Map.<String, Object>of(
                        ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, "localhost:1",
                        ProducerConfig.MAX_BLOCK_MS_CONFIG, 300),
                new StringSerializer(),
                new StringSerializer()));
    }
}
