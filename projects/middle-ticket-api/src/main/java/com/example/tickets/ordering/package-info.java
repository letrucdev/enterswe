/** Holds seats and follows an order until it is paid, expired or refunded. */
@ApplicationModule(allowedDependencies = {"shared", "messaging", "catalog", "inventory"})
package com.example.tickets.ordering;

import org.springframework.modulith.ApplicationModule;
