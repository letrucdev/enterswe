package com.example.tickets.payment;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.tickets.IntegrationTest;
import com.example.tickets.messaging.Topics;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.UUID;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.common.TopicPartition;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpMethod;
import org.springframework.kafka.core.ConsumerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@Import(PaymentFlowIT.Gateway.class)
class PaymentFlowIT extends IntegrationTest {

    private static final int PRICE = 200_000;

    @Autowired
    private RecordingGateway gateway;

    @Autowired
    private NotificationSignature signature;

    @Autowired
    private KafkaTemplate<String, String> kafka;

    @Autowired
    private ConsumerFactory<String, String> consumers;

    private long type;

    @BeforeEach
    void createEvent() {
        gateway.refunds.clear();
        gateway.refundFailures.set(0);
        type = publishEvent("Music night", "Hanoi", 50);
    }

    // #region twice
    @Test
    void aNotificationSentTwiceIssuesTheTicketsOnce() {
        long id = orderWaitingForMoney(3);

        assertThat(notifySuccess("n-1", id, 3 * PRICE)).hasStatus(204);
        assertThat(notifySuccess("n-1", id, 3 * PRICE)).hasStatus(204);
        assertThat(notifySuccess("n-2", id, 3 * PRICE)).hasStatus(204);
        assertThat(unsent()).isEqualTo(1);

        eventually(() -> assertThat(codes(id, "an")).hasSize(3).doesNotHaveDuplicates());
        assertThat(statusOf(id)).isEqualTo("PAID");
        assertThat(codes(id, "binh")).isEmpty();
    }
    // #endregion twice

    // #region repeat
    @Test
    void aRepeatedMessageIsSkipped() {
        long id = orderWaitingForMoney(2);
        notifySuccess("n-1", id, 2 * PRICE);
        eventually(() -> assertThat(codes(id, "an")).hasSize(2));
        long broken = deadLetters();

        // As if the relay had crashed after sending and before its commit.
        jdbc.sql("UPDATE outbox_message SET sent_at = NULL").update();
        eventually(() -> assertThat(unsent()).isZero());
        // The same key means the same partition: when this one is done, the repeat before it is done too.
        UUID last = UUID.randomUUID();
        send(Topics.PAYMENTS, String.valueOf(id), "Marker", "{}", last);
        eventually(() -> assertThat(isProcessed(last)).isTrue());

        assertThat(codes(id, "an")).hasSize(2);
        assertThat(statusOf(id)).isEqualTo("PAID");
        assertThat(deadLetters()).isEqualTo(broken);
    }
    // #endregion repeat

    @Test
    void aWrongSignatureChangesNothing() {
        long id = orderWaitingForMoney(1);
        String body = body("n-1", id, PRICE);

        assertThat(call(HttpMethod.POST, "/api/v1/payment-notifications", null, body)).hasStatus(401);
        assertThat(call(HttpMethod.POST, "/api/v1/payment-notifications", null, body.replace("n-1", "n-2"),
                "X-Signature", signature.sign(body.getBytes(StandardCharsets.UTF_8)))).hasStatus(401);

        assertThat(statusOf(id)).isEqualTo("PENDING");
        assertThat(unsent()).isZero();
    }

    @Test
    void aWrongAmountIsRefusedAndCanBeCorrected() {
        long id = orderWaitingForMoney(1);

        assertThat(notifySuccess("n-1", id, 1000))
                .hasStatus(409).bodyJson().extractingPath("$.code").isEqualTo("PAYMENT_MISMATCH");
        assertThat(unsent()).isZero();
        assertThat(notifySuccess("n-1", id, PRICE)).hasStatus(204);
        assertThat(unsent()).isEqualTo(1);
    }

    @Test
    void aSignedButUnreadableNotificationIsABadRequest() {
        for (String body : List.of("nope", "{}", "{\"amount\": 1}")) {
            assertThat(call(HttpMethod.POST, "/api/v1/payment-notifications", null, body,
                    "X-Signature", signature.sign(body.getBytes(StandardCharsets.UTF_8)))).hasStatus(400);
        }
    }

    @Test
    void anUnknownPaymentMakesTheGatewayTryAgain() {
        assertThat(notifySuccess("n-1", 99, PRICE)).hasStatus(404);
    }

    // #region late
    @Test
    void moneyForAnExpiredOrderIsRefundedOnce() {
        long id = orderWaitingForMoney(1);
        jdbc.sql("UPDATE ticket_order SET status = 'EXPIRED' WHERE id = ?").param(id).update();
        gateway.refundFailures.set(2);

        assertThat(notifySuccess("n-1", id, PRICE)).hasStatus(204);

        eventually(() -> assertThat(statusOf(id)).isEqualTo("REFUNDED"));
        assertThat(gateway.refunds).containsExactly(id);
        assertThat(codes(id, "an")).isEmpty();
    }
    // #endregion late

    // #region trace
    @Test
    void oneTraceFollowsTheOrderThroughKafka() {
        long id = orderWaitingForMoney(1);
        String traceId = "4bf92f3577b34da6a3ce929d0e0e4736";
        String body = body("n-1", id, PRICE);

        call(HttpMethod.POST, "/api/v1/payment-notifications", null, body,
                "X-Signature", signature.sign(body.getBytes(StandardCharsets.UTF_8)),
                "traceparent", "00-" + traceId + "-00f067aa0ba902b7-01");
        eventually(() -> assertThat(codes(id, "an")).hasSize(1));

        // The second message was written by a consumer, in another thread, after a trip through Kafka.
        assertThat(jdbc.sql("SELECT type || ' ' || split_part(traceparent, '-', 2) FROM outbox_message ORDER BY id")
                        .query(String.class).list())
                .containsExactly("PaymentSucceeded " + traceId, "OrderPaid " + traceId);
    }
    // #endregion trace

    // #region poison
    @Test
    void aBrokenMessageDoesNotBlockTheOnesBehindIt() {
        long before = deadLetters();
        long id = orderWaitingForMoney(1);
        send(Topics.PAYMENTS, String.valueOf(id), "PaymentSucceeded", "not json", UUID.randomUUID());

        notifySuccess("n-1", id, PRICE);

        eventually(() -> assertThat(statusOf(id)).isEqualTo("PAID"));
        assertThat(deadLetters()).isEqualTo(before + 1);
    }
    // #endregion poison

    private long orderWaitingForMoney(int quantity) {
        long id = orderId(order("an", type, quantity));
        assertThat(call(HttpMethod.POST, "/api/v1/orders/" + id + "/payment", issuer.token("an"), ""))
                .bodyJson().extractingPath("$.payUrl").isEqualTo("https://pay.example.com/ref-" + id);
        return id;
    }

    private static String body(String notificationId, long orderId, long amount) {
        return """
                {"id": "%s", "paymentRef": "ref-%d", "status": "SUCCEEDED", "amount": %d}"""
                .formatted(notificationId, orderId, amount);
    }

    private MvcTestResult notifySuccess(String notificationId, long orderId, long amount) {
        String body = body(notificationId, orderId, amount);
        return call(HttpMethod.POST, "/api/v1/payment-notifications", null, body,
                "X-Signature", signature.sign(body.getBytes(StandardCharsets.UTF_8)));
    }

    private List<String> codes(long orderId, String customer) {
        return read(get("/api/v1/orders/" + orderId + "/tickets", issuer.token(customer)), "$[*].code");
    }

    private long unsent() {
        return jdbc.sql("SELECT count(*) FROM outbox_message WHERE sent_at IS NULL").query(Long.class).single();
    }

    private boolean isProcessed(UUID messageId) {
        return jdbc.sql("SELECT EXISTS (SELECT FROM processed_message WHERE message_id = ?)")
                .param(messageId)
                .query(Boolean.class)
                .single();
    }

    private long deadLetters() {
        try (var consumer = consumers.createConsumer("dead-letters-" + UUID.randomUUID(), "")) {
            var partitions = consumer.partitionsFor(Topics.PAYMENTS + "-dlt").stream()
                    .map(info -> new TopicPartition(info.topic(), info.partition()))
                    .toList();
            return consumer.endOffsets(partitions, Duration.ofSeconds(5)).values().stream()
                    .mapToLong(Long::longValue)
                    .sum();
        }
    }

    private void send(String topic, String key, String type, String payload, UUID messageId) {
        ProducerRecord<String, String> record = new ProducerRecord<>(topic, key, payload);
        record.headers().add("message-id", messageId.toString().getBytes(StandardCharsets.UTF_8));
        record.headers().add("message-type", type.getBytes(StandardCharsets.UTF_8));
        kafka.send(record).join();
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class Gateway {

        @Bean
        @Primary
        RecordingGateway recordingGateway() {
            return new RecordingGateway();
        }
    }
}
