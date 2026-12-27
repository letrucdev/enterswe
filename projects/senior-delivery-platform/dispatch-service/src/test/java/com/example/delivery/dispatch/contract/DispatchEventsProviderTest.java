package com.example.delivery.dispatch.contract;

import au.com.dius.pact.provider.MessageAndMetadata;
import au.com.dius.pact.provider.PactVerifyProvider;
import au.com.dius.pact.provider.junit5.MessageTestTarget;
import au.com.dius.pact.provider.junit5.PactVerificationContext;
import au.com.dius.pact.provider.junit5.PactVerificationInvocationContextProvider;
import au.com.dius.pact.provider.junitsupport.Provider;
import au.com.dius.pact.provider.junitsupport.loader.PactFolder;
import com.example.delivery.dispatch.message.DispatchEvent.CourierAssigned;
import com.example.delivery.dispatch.message.DispatchEvent.DispatchReleased;
import com.example.delivery.dispatch.message.DispatchEvent.ParcelDelivered;
import com.example.delivery.dispatch.message.DispatchEvent.ParcelPickedUp;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.TestTemplate;
import org.junit.jupiter.api.extension.ExtendWith;
import tools.jackson.databind.json.JsonMapper;

// #region provider
/** Checks our messages against what every receiver wrote down in the folder pacts (AC-10). */
@Provider("dispatch-service")
@PactFolder("../pacts")
class DispatchEventsProviderTest {

    private static final Instant TIME = Instant.parse("2027-03-01T03:00:00.123456Z");

    private final JsonMapper json = JsonMapper.builder().build();

    @BeforeEach
    void target(PactVerificationContext context) {
        context.setTarget(new MessageTestTarget(List.of(getClass().getPackageName())));
    }

    @TestTemplate
    @ExtendWith(PactVerificationInvocationContextProvider.class)
    void verify(PactVerificationContext context) {
        context.verifyInteraction();
    }

    @PactVerifyProvider("CourierAssigned")
    MessageAndMetadata courierAssigned() {
        return message(new CourierAssigned(42, "courier1", "Tài xế A", TIME));
    }
    // #endregion provider

    @PactVerifyProvider("ParcelPickedUp")
    MessageAndMetadata parcelPickedUp() {
        return message(new ParcelPickedUp(42, "courier1", "Tài xế A", TIME));
    }

    @PactVerifyProvider("ParcelDelivered")
    MessageAndMetadata parcelDelivered() {
        return message(new ParcelDelivered(42, "courier1", TIME));
    }

    @PactVerifyProvider("DispatchReleased")
    MessageAndMetadata dispatchReleased() {
        return message(new DispatchReleased(42, TIME));
    }

    private MessageAndMetadata message(Object message) {
        return new MessageAndMetadata(
                json.writeValueAsBytes(message), Map.of("message-type", message.getClass().getSimpleName()));
    }
}
