/** Issues tickets for paid orders. Learns about them only from messages. */
@ApplicationModule(allowedDependencies = {"shared", "messaging"})
package com.example.tickets.ticketing;

import org.springframework.modulith.ApplicationModule;
