package com.example.cafe.examples.receipt;

public class ReceiptPrinter {

    private final ReceiptProperties properties;

    public ReceiptPrinter(ReceiptProperties properties) {
        this.properties = properties;
    }

    public String print(String line) {
        return line + System.lineSeparator() + "-".repeat(properties.width())
                + System.lineSeparator() + properties.footer();
    }
}
