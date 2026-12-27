package com.example.delivery.dispatch;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.delivery.dispatch.message.DispatchCommand;
import com.example.delivery.dispatch.message.DispatchCommand.DispatchRequested;
import com.example.delivery.dispatch.message.DispatchCommandListener;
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
abstract class DispatchTestBase {

    @Autowired
    protected JdbcClient jdbc;

    @Autowired
    protected TestIssuer issuer;

    @Autowired
    protected Assigner assigner;

    @Autowired
    protected JsonMapper json;

    @Autowired
    private DispatchCommandListener listener;

    @Autowired
    private MockMvcTester mvc;

    protected Api api;

    @BeforeEach
    void resetData() {
        jdbc.sql("TRUNCATE job, courier, outbox_message, processed_message RESTART IDENTITY").update();
        api = new Api(mvc);
    }

    protected void startShift(String courier) {
        assertThat(api.put("/api/v1/couriers/me/shift", token(courier),
                "{\"name\": \"Tài xế A\", \"zone\": \"HOAN_KIEM\"}")).hasStatus(204);
    }

    protected MvcTestResult step(String courier, long deliveryId, String step) {
        return api.post("/api/v1/couriers/me/jobs/" + deliveryId + "/" + step, token(courier), "");
    }

    protected String token(String courier) {
        return issuer.token(courier, "COURIER");
    }

    protected void request(long deliveryId) {
        receive(new DispatchRequested(deliveryId, "code" + deliveryId, "HOAN_KIEM", "1 Hàng Bài", "2 Tràng Tiền",
                MutableClock.START.plusSeconds(deliveryId)));
    }

    protected void receive(DispatchCommand command) {
        listener.handle(new IncomingMessage(
                UUID.randomUUID(), command.getClass().getSimpleName(), json.writeValueAsString(command)));
    }

    protected String statusOf(long deliveryId) {
        return jdbc.sql("SELECT status FROM job WHERE delivery_id = ?").param(deliveryId).query(String.class).single();
    }

    protected List<String> sent() {
        return jdbc.sql("SELECT type FROM outbox_message ORDER BY id").query(String.class).list();
    }
}
