package com.example.cafe.examples.tray;

/** Domain event: something that already happened. */
public record TrayHandedOver(long trayId, int cups) {
}
