# The tracking page is slow or out of date

**Impact:** customers do not see new states. Deliveries are still made.

1. `tracking_location_circuit_open` is 1: `dispatch-service` is slow or down. The page is still right, it only misses the location. Move on to fixing `dispatch-service`.
2. Slow although the circuit is closed: look at CPU and the number of pods. Has the HPA reached its maximum?
3. Old data: look at `platform_outbox_oldest_seconds` of `order-service`. A steady rise means messages cannot be sent to Kafka.
4. Wrong state although the message arrived: send everything again with `POST /api/v1/operations/deliveries/replay`. This command is safe to run many times.
