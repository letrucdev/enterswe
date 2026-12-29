## Technology

| Part | Choice | Reason |
|---|---|---|
| Base | Java 21, Spring Boot 4.2.1, PostgreSQL 17, Flyway | Same as the two earlier projects |
| Login | OIDC, the application is a resource server | No passwords to keep, and the provider can change without code changes |
| Cache | Redis through Spring Cache | Several servers share one cache |
| Messages | Kafka | Keeps the order per key, and can be read again |
| Module checks | Spring Modulith | A wrong dependency makes a test fail |
| Circuit breaking | Resilience4j | Spring Framework has retries but no circuit breaker yet |
| Monitoring | Micrometer, OpenTelemetry | Built into Spring Boot |
| Load testing | Gatling | Scenarios are written in Java |

## Design decisions

**D-01. One application split into modules, not several services.** The modules `catalog`, `inventory`, `ordering`, `payment` and `ticketing` are deployed together. An order must take from the inventory and create the order in the same transaction, and separate services would lose that.

**D-02. Modules depend in one direction.** `payment` calls `ordering` to learn whether an order can be paid. The other direction goes through messages. Each side declares the JSON it reads and shares no class.

**D-03. The inventory is a number lowered by a conditional `UPDATE`.** `available >= quantity` is in the `WHERE`, so no read is needed first. This statement runs last in the transaction, so that the inventory row is locked for the shortest time.

**D-04. The limit of 4 tickets uses an advisory lock per buyer.** The rule counts several rows, so no constraint can express it. A lock per buyer only blocks that buyer, not others.

**D-05. A transactional outbox of our own.** The data and the message are written in the same transaction, and a background job sends them to Kafka in order. The Spring Modulith documentation says its built-in mechanism lacks important features of an outbox. If you need more, look at Namastack Outbox or Debezium.

**D-06. Getting the same message twice is normal for a consumer.** Each consumer records the message id in `processed_message`, in the same transaction as its work.

**D-07. Event details are cached for 10 minutes, ticket inventory for 2 seconds.** The details are removed from the cache after the commit. The inventory is only shown, so it may be 2 seconds old. The decision to sell always uses the database. When an entry expires under load, only one request asks the database, and the others wait for its result.

**D-08. The payment gateway is called outside a transaction.** A slow gateway must not hold a database connection.

**D-09. Late money is refunded, and the system does not try to get the tickets again.** Getting them again may or may not work, and buyers would get two kinds of results that are hard to explain.

**D-10. Virtual threads are on.** The application mostly waits for the database and the network. The number of database connections is still the real limit.

## Open questions

- The inventory row of a ticket type is a hot spot: all orders of that type take turns. When one row is not fast enough, split the inventory over several rows.
- Old rows in `outbox_message` and `processed_message` are not cleaned up yet.
- When a batch is sent to Kafka and a message in the middle fails, the messages after it are sent again. Consumers can see the order reversed for a while, so they check the order status and do not rely on the order of messages.
- There is no daily reconciliation with the payment gateway yet.
- There is no rate limit per user yet.
