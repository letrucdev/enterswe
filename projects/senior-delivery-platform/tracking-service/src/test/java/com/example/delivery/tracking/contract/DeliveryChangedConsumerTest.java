package com.example.delivery.tracking.contract;

import static org.assertj.core.api.Assertions.assertThat;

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
import com.example.delivery.tracking.DeliveryChanged;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

/** Writes down what this service needs from order-service. */
@PactConsumerTest
@PactDirectory("../pacts")
@PactTestFor(providerName = "order-service", providerType = ProviderType.ASYNCH, pactVersion = PactSpecVersion.V4)
class DeliveryChangedConsumerTest {

    private static final String UTC = "\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\d(\\.\\d+)?Z";
    private static final String TIME = "2027-03-01T03:00:00Z";

    @Pact(consumer = "tracking-service")
    V4Pact deliveryChanged(PactBuilder pact) {
        PactDslJsonBody body = new PactDslJsonBody()
                .integerType("deliveryId", 42)
                .integerType("version", 3)
                .stringType("code", "c0de")
                .stringMatcher("status", "PLACED|ASSIGNED|PICKED_UP|DELIVERED|CANCELLING|CANCELLED", "PICKED_UP")
                .stringType("courierName", "Driver A")
                .stringMatcher("placedAt", UTC, TIME)
                .stringMatcher("assignedAt", UTC, TIME)
                .stringMatcher("pickedUpAt", UTC, TIME)
                .nullValue("closedAt")
                .stringMatcher("changedAt", UTC, TIME);
        return pact.expectsToReceiveMessageInteraction("DeliveryChanged", interaction -> interaction.withContents(
                contents -> contents.withMetadata(Map.of("message-type", "DeliveryChanged")).withContent(body)))
                .toPact();
    }

    @Test
    void readsDeliveryChanged(AsynchronousMessage message) {
        DeliveryChanged event = JsonMapper.builder().build()
                .readValue(message.getContents().getContents().valueAsString(), DeliveryChanged.class);

        assertThat(event).hasNoNullFieldsOrPropertiesExcept("closedAt");
    }
}
