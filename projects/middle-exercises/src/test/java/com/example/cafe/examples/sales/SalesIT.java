package com.example.cafe.examples.sales;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.example.cafe.IntegrationTest;
import java.time.Duration;
import java.util.List;
import java.util.UUID;
import org.apache.kafka.common.TopicPartition;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.ConsumerFactory;
import org.springframework.kafka.core.KafkaTemplate;

/** Both consumers of the topic: the example adds up the sales, the solution takes beans out of the stock. */
class SalesIT extends IntegrationTest {

    @Autowired
    private SaleProducer producer;

    @Autowired
    private KafkaTemplate<String, String> kafka;

    @Autowired
    private ConsumerFactory<String, String> consumers;

    @BeforeEach
    void addBeans() {
        jdbc.sql("INSERT INTO bean_stock VALUES ('Arabica', 1000)").update();
    }

    // #region repeat
    @Test
    void aRepeatedSaleCountsOnce() {
        SalePaid sale = sale("Arabica", 20, 35_000);
        producer.send(sale).join();
        producer.send(sale).join();
        // The same branch means the same partition, so this one is handled last.
        producer.send(sale("Arabica", 20, 45_000)).join();

        await().untilAsserted(() -> {
            assertThat(number("SELECT amount FROM branch_total WHERE branch = 'q1'")).isEqualTo(80_000);
            assertThat(number("SELECT grams FROM bean_stock")).isEqualTo(960);
        });
    }
    // #endregion repeat

    // #region poison
    @Test
    void brokenMessagesMoveAsideAndTheNextOneContinues() {
        long before = deadLetters();
        kafka.send(SaleProducer.TOPIC, "q1", "not json").join();
        producer.send(sale("Robusta", 20, 1000)).join();
        producer.send(sale("Arabica", 20, 35_000)).join();

        await().atMost(Duration.ofSeconds(20)).untilAsserted(() -> {
            assertThat(number("SELECT grams FROM bean_stock")).isEqualTo(980);
            assertThat(number("SELECT amount FROM branch_total WHERE branch = 'q1'")).isEqualTo(36_000);
        });
        // Both consumers gave up on the broken text. Only the stock has no Robusta.
        assertThat(deadLetters()).isEqualTo(before + 3);
        assertThat(number("SELECT count(*) FROM processed_message WHERE consumer = 'bean-stock'")).isEqualTo(1);
    }
    // #endregion poison

    private static SalePaid sale(String bean, int grams, long amount) {
        return new SalePaid(UUID.randomUUID(), "q1", bean, grams, amount);
    }

    private long number(String sql) {
        return jdbc.sql(sql).query(Long.class).optional().orElse(0L);
    }

    private long deadLetters() {
        try (var consumer = consumers.createConsumer("dead-letters", "")) {
            var partitions = consumer.partitionsFor("sales-dlt").stream()
                    .map(info -> new TopicPartition(info.topic(), info.partition()))
                    .toList();
            return List.copyOf(consumer.endOffsets(partitions).values()).stream().mapToLong(Long::longValue).sum();
        }
    }
}
