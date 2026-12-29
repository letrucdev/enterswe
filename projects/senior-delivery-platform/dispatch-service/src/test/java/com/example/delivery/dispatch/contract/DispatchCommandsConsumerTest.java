package com.example.delivery.dispatch.contract;

import static org.assertj.core.api.Assertions.assertThat;

import au.com.dius.pact.consumer.dsl.DslPart;
import au.com.dius.pact.consumer.dsl.PactBuilder;
import au.com.dius.pact.consumer.dsl.PactDslJsonBody;
import au.com.dius.pact.consumer.junit5.PactConsumerTest;
import au.com.dius.pact.consumer.junit5.PactTestFor;
import au.com.dius.pact.consumer.junit5.ProviderType;
import au.com.dius.pact.core.model.PactSpecVersion;
import au.com.dius.pact.core.model.V4Interaction.AsynchronousMessage;
import au.com.dius.pact.core.model.V4Pact;
import au.com.dius.pact.core.model.annotations.Pact;
import au.com.dius.pact.core.model.annotations.PactDirectory;
import com.example.delivery.dispatch.message.DispatchCommand;
import com.example.delivery.dispatch.message.DispatchCommand.CourierHandedOver;
import com.example.delivery.dispatch.message.DispatchCommand.DispatchCancelled;
import com.example.delivery.dispatch.message.DispatchCommand.DispatchRequested;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

/** Writes down what this service needs from order-service. */
@PactConsumerTest
@PactDirectory("../pacts")
@PactTestFor(providerName = "order-service", providerType = ProviderType.ASYNCH, pactVersion = PactSpecVersion.V4)
class DispatchCommandsConsumerTest {

    private static final String UTC = "\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\d(\\.\\d+)?Z";
    private static final String TIME = "2027-03-01T03:00:00Z";

    private final JsonMapper json = JsonMapper.builder().build();

    @Pact(consumer = "dispatch-service")
    V4Pact dispatchRequested(PactBuilder pact) {
        return message(pact, "DispatchRequested", details(new PactDslJsonBody()));
    }

    @Test
    @PactTestFor(pactMethod = "dispatchRequested")
    void readsDispatchRequested(AsynchronousMessage message) {
        assertThat(read(message, DispatchRequested.class)).hasNoNullFieldsOrProperties();
    }

    @Pact(consumer = "dispatch-service")
    V4Pact dispatchCancelled(PactBuilder pact) {
        return message(pact, "DispatchCancelled", new PactDslJsonBody().integerType("deliveryId", 42));
    }

    @Test
    @PactTestFor(pactMethod = "dispatchCancelled")
    void readsDispatchCancelled(AsynchronousMessage message) {
        assertThat(read(message, DispatchCancelled.class).deliveryId()).isEqualTo(42);
    }

    @Pact(consumer = "dispatch-service")
    V4Pact courierHandedOver(PactBuilder pact) {
        PactDslJsonBody body = new PactDslJsonBody()
                .stringType("courierId", "courier1")
                .stringType("name", "Driver A")
                .stringType("zone", "HOAN_KIEM")
                .booleanType("online", true)
                .decimalType("latitude", 21.03)
                .decimalType("longitude", 105.85)
                .stringMatcher("locatedAt", UTC, TIME);
        DslPart withJob = details(body.object("job"))
                .stringMatcher("status", "ASSIGNED|PICKED_UP", "ASSIGNED")
                .closeObject();
        return message(pact, "CourierHandedOver", withJob);
    }

    @Test
    @PactTestFor(pactMethod = "courierHandedOver")
    void readsCourierHandedOver(AsynchronousMessage message) {
        CourierHandedOver command = read(message, CourierHandedOver.class);
        assertThat(command).hasNoNullFieldsOrProperties();
        assertThat(command.job()).hasNoNullFieldsOrProperties();
    }

    private static PactDslJsonBody details(PactDslJsonBody body) {
        return body.integerType("deliveryId", 42)
                .stringType("code", "c0de")
                .stringType("zone", "HOAN_KIEM")
                .stringType("pickupAddress", "1 Hang Bai")
                .stringType("dropoffAddress", "2 Trang Tien")
                .stringMatcher("placedAt", UTC, TIME);
    }

    private static V4Pact message(PactBuilder pact, String type, DslPart body) {
        return pact.expectsToReceiveMessageInteraction(type, interaction -> interaction.withContents(contents ->
                contents.withMetadata(Map.of("message-type", type)).withContent(body))).toPact();
    }

    private <T extends DispatchCommand> T read(AsynchronousMessage message, Class<T> type) {
        return json.readValue(message.getContents().getContents().valueAsString(), type);
    }
}
