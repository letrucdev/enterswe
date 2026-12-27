package com.example.delivery.order.contract;

import au.com.dius.pact.provider.MessageAndMetadata;
import au.com.dius.pact.provider.PactVerifyProvider;
import au.com.dius.pact.provider.junit5.MessageTestTarget;
import au.com.dius.pact.provider.junit5.PactVerificationContext;
import au.com.dius.pact.provider.junit5.PactVerificationInvocationContextProvider;
import au.com.dius.pact.provider.junitsupport.Provider;
import au.com.dius.pact.provider.junitsupport.loader.PactFolder;
import com.example.delivery.order.legacy.CourierHandedOver;
import com.example.delivery.order.legacy.CourierHandedOver.HandedOverJob;
import com.example.delivery.order.message.DeliveryChanged;
import com.example.delivery.order.message.DispatchCancelled;
import com.example.delivery.order.message.DispatchRequested;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.TestTemplate;
import org.junit.jupiter.api.extension.ExtendWith;
import tools.jackson.databind.json.JsonMapper;

/** Checks our messages against what every receiver wrote down in the folder pacts. */
@Provider("order-service")
@PactFolder("../pacts")
class OrderMessagesProviderTest {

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

    @PactVerifyProvider("DeliveryChanged")
    MessageAndMetadata deliveryChanged() {
        return message(new DeliveryChanged(
                42, 3, "c0de", "PICKED_UP", null, "courier1", "Tài xế A", TIME, TIME, TIME, null, TIME));
    }

    @PactVerifyProvider("DispatchRequested")
    MessageAndMetadata dispatchRequested() {
        return message(new DispatchRequested(42, "c0de", "HOAN_KIEM", "1 Hàng Bài", "2 Tràng Tiền", TIME));
    }

    @PactVerifyProvider("DispatchCancelled")
    MessageAndMetadata dispatchCancelled() {
        return message(new DispatchCancelled(42));
    }

    @PactVerifyProvider("CourierHandedOver")
    MessageAndMetadata courierHandedOver() {
        return message(new CourierHandedOver("courier1", "Tài xế A", "HOAN_KIEM", true, 21.03, 105.85, TIME,
                new HandedOverJob(42, "c0de", "HOAN_KIEM", "1 Hàng Bài", "2 Tràng Tiền", TIME, "ASSIGNED")));
    }

    private MessageAndMetadata message(Object message) {
        return new MessageAndMetadata(
                json.writeValueAsBytes(message), Map.of("message-type", message.getClass().getSimpleName()));
    }
}
