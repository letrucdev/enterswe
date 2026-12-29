# Messages were given up

**Impact:** a delivery may stop halfway.

When the database is away for a while, messages are not given up: the consumer retries until the database is back. A message is here because the message itself cannot be processed.

1. Read the `kafka_dlt-exception-message` header of the message in the `...-dlt` topic.
2. Caused by code: fix it, deploy, then send the message again to the original topic with all its headers. The consumer skips messages it has already processed.
3. Caused by data: fix the delivery through the business API, do not edit the database directly.
