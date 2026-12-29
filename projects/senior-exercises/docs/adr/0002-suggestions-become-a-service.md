# 2. Drink suggestions are a service of their own

Date: 2026-11-16. Status: accepted.

## Context

The data team writes the drink suggestions in Python and changes the model every day. The sales application is written in Java and is deployed every two weeks. Customers can still buy when there are no suggestions.

## Decision

Drink suggestions are a service of the data team, with a REST API. The sales application calls it with a deadline of 150 ms. When the deadline passes or the call fails, it shows the five best sellers, taken from the application's own table.

## Options considered

- **Rewrite it in Java inside the application.** The data team would have to wait for another team's deploy schedule, which is exactly what slows them down now.
- **Compute every night and write into a table.** Much simpler, and good enough if the suggestions did not need to know the current cart. The requirement is that they do.

## Consequences

- The two teams deploy independently.
- The sales page makes one more call over the network, so it needs a deadline, a circuit breaker and a fallback answer.
- The cart travels to another service. Only drink codes are sent, no customer codes.

## When to look again

Numbers after three months show that suggestions based on the cart sell no more than the list of best sellers.
