/** Talks to the payment gateway. Reports results to ordering by message, never by a call. */
@ApplicationModule(allowedDependencies = {"shared", "messaging", "ordering"})
package com.example.tickets.payment;

import org.springframework.modulith.ApplicationModule;
