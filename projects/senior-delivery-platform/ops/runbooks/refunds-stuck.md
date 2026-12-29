# Deliveries stuck in cancelling

**Impact:** customers have cancelled but have not got their money back.

1. Is `dispatch-service` running? Once it runs again the deliveries finish by themselves, nothing else is needed.
2. Are there messages in `dispatch-commands-dlt`? If so, follow `dead-letters.md`.
3. Do not refund by hand while `dispatch-service` has not answered. The courier may be holding the parcel.
