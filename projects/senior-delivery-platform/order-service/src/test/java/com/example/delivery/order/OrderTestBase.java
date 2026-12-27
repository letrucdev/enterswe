package com.example.delivery.order;

import static com.example.delivery.test.Api.read;
import static org.assertj.core.api.Assertions.assertThat;

import com.example.delivery.order.message.DispatchEvent;
import com.example.delivery.order.message.DispatchEventListener;
import com.example.delivery.test.Api;
import com.example.delivery.test.Infrastructure;
import com.example.delivery.test.MutableClock;
import com.example.delivery.test.TestIssuer;
import com.example.platform.messaging.IncomingMessage;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest
@AutoConfigureMockMvc
@Import(Infrastructure.class)
public abstract class OrderTestBase {

    protected static final long FEE = 20_000;

    @Autowired
    protected JdbcClient jdbc;

    @Autowired
    protected TestIssuer issuer;

    @Autowired
    protected MutableClock clock;

    @Autowired
    protected DeliveryExpiry expiry;

    @Autowired
    private MockMvcTester mvc;

    @Autowired
    private DispatchEventListener listener;

    @Autowired
    private JsonMapper json;

    protected Api api;

    @BeforeEach
    void resetData() {
        jdbc.sql("""
                TRUNCATE delivery, wallet_entry, wallet, outbox_message, processed_message RESTART IDENTITY
                """).update();
        clock.set(MutableClock.START);
        api = new Api(mvc);
    }

    protected void topUp(String customer, long amount) {
        assertThat(topUp(customer, amount, UUID.randomUUID().toString())).hasStatusOk();
    }

    protected MvcTestResult topUp(String customer, long amount, String key) {
        return api.post("/api/v1/wallets/" + customer + "/top-ups", operator(),
                "{\"amount\": %d}".formatted(amount), "Idempotency-Key", key);
    }

    protected MvcTestResult place(String customer, UUID key) {
        return api.post("/api/v1/deliveries", issuer.token(customer), """
                {"zone": "HOAN_KIEM", "pickupAddress": "1 Hàng Bài", "dropoffAddress": "2 Tràng Tiền"}
                """, "Idempotency-Key", key.toString());
    }

    /** Tops up exactly the fee, so a balance of zero means charged and the fee means refunded. */
    protected long placePaid(String customer) {
        topUp(customer, FEE);
        MvcTestResult placed = place(customer, UUID.randomUUID());
        assertThat(placed).hasStatus(201);
        return ((Number) read(placed, "$.id")).longValue();
    }

    protected MvcTestResult cancel(String customer, long id) {
        return api.post("/api/v1/deliveries/" + id + "/cancel", issuer.token(customer), "");
    }

    protected String statusOf(long id) {
        return jdbc.sql("SELECT status FROM delivery WHERE id = ?").param(id).query(String.class).single();
    }

    protected long balance(String customer) {
        return ((Number) read(api.get("/api/v1/wallet", issuer.token(customer)), "$.balance")).longValue();
    }

    protected String operator() {
        return issuer.token("operator", "OPERATOR");
    }

    protected List<String> sent(String topic) {
        return jdbc.sql("SELECT type FROM outbox_message WHERE topic = ? ORDER BY id")
                .param(topic)
                .query(String.class)
                .list();
    }

    protected void receive(DispatchEvent event) {
        receive(UUID.randomUUID(), event);
    }

    protected void receive(UUID messageId, DispatchEvent event) {
        listener.handle(new IncomingMessage(
                messageId, event.getClass().getSimpleName(), json.writeValueAsString(event)));
    }
}
