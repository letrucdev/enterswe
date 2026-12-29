package com.example.delivery.order.contract;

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
import com.example.delivery.order.message.DispatchEvent;
import com.example.delivery.order.message.DispatchEvent.CourierAssigned;
import com.example.delivery.order.message.DispatchEvent.DispatchReleased;
import com.example.delivery.order.message.DispatchEvent.ParcelDelivered;
import com.example.delivery.order.message.DispatchEvent.ParcelPickedUp;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

// #region consumer
/** Writes down what this service needs from dispatch-service, and checks that it can read exactly that. */
@PactConsumerTest
@PactDirectory("../pacts")
@PactTestFor(
        providerName = "dispatch-service", providerType = ProviderType.ASYNCH, pactVersion = PactSpecVersion.V4)
class DispatchEventsConsumerTest {

    private static final String UTC = "\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\d(\\.\\d+)?Z";
    private static final String TIME = "2027-03-01T03:00:00Z";

    private final JsonMapper json = JsonMapper.builder().build();

    @Pact(consumer = "order-service")
    V4Pact courierAssigned(PactBuilder pact) {
        return message(pact, "CourierAssigned", new PactDslJsonBody()
                .integerType("deliveryId", 42)
                .stringType("courierId", "courier1")
                .stringType("courierName", "Driver A")
                .stringMatcher("at", UTC, TIME));
    }

    @Test
    @PactTestFor(pactMethod = "courierAssigned")
    void readsCourierAssigned(AsynchronousMessage message) {
        assertThat(read(message, CourierAssigned.class)).hasNoNullFieldsOrProperties();
    }
    // #endregion consumer

    @Pact(consumer = "order-service")
    V4Pact parcelPickedUp(PactBuilder pact) {
        return message(pact, "ParcelPickedUp", new PactDslJsonBody()
                .integerType("deliveryId", 42)
                .stringType("courierId", "courier1")
                .stringType("courierName", "Driver A")
                .stringMatcher("at", UTC, TIME));
    }

    @Test
    @PactTestFor(pactMethod = "parcelPickedUp")
    void readsParcelPickedUp(AsynchronousMessage message) {
        assertThat(read(message, ParcelPickedUp.class)).hasNoNullFieldsOrProperties();
    }

    @Pact(consumer = "order-service")
    V4Pact parcelDelivered(PactBuilder pact) {
        return message(pact, "ParcelDelivered", new PactDslJsonBody()
                .integerType("deliveryId", 42)
                .stringMatcher("at", UTC, TIME));
    }

    @Test
    @PactTestFor(pactMethod = "parcelDelivered")
    void readsParcelDelivered(AsynchronousMessage message) {
        assertThat(read(message, ParcelDelivered.class)).hasNoNullFieldsOrProperties();
    }

    @Pact(consumer = "order-service")
    V4Pact dispatchReleased(PactBuilder pact) {
        return message(pact, "DispatchReleased", new PactDslJsonBody().integerType("deliveryId", 42));
    }

    @Test
    @PactTestFor(pactMethod = "dispatchReleased")
    void readsDispatchReleased(AsynchronousMessage message) {
        assertThat(read(message, DispatchReleased.class).deliveryId()).isEqualTo(42);
    }

    private static V4Pact message(PactBuilder pact, String type, DslPart body) {
        return pact.expectsToReceiveMessageInteraction(type, interaction -> interaction.withContents(contents ->
                contents.withMetadata(Map.of("message-type", type)).withContent(body))).toPact();
    }

    private <T extends DispatchEvent> T read(AsynchronousMessage message, Class<T> type) {
        return json.readValue(message.getContents().getContents().valueAsString(), type);
    }
}
