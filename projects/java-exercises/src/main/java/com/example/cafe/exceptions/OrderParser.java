package com.example.cafe.exceptions;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.Reader;
import java.io.UncheckedIOException;
import java.util.ArrayList;
import java.util.List;

public class OrderParser {

    // #region parser
    public static List<OrderItem> parse(Reader source) {
        try (BufferedReader reader = new BufferedReader(source)) {
            List<OrderItem> items = new ArrayList<>();
            int number = 0;
            String line = reader.readLine();
            while (line != null) {
                number++;
                if (!line.isBlank()) {
                    items.add(parseLine(line, number));
                }
                line = reader.readLine();
            }
            return List.copyOf(items);
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not read the order", exception);
        }
    }

    private static OrderItem parseLine(String line, int number) {
        String[] parts = line.split(";");
        if (parts.length != 2) {
            throw new InvalidOrderException("Line " + number + " must have the form drink;quantity", null);
        }
        try {
            int quantity = Integer.parseInt(parts[1].strip());
            return new OrderItem(parts[0].strip(), quantity);
        } catch (NumberFormatException exception) {
            throw new InvalidOrderException("Line " + number + " has an invalid quantity", exception);
        }
    }
    // #endregion parser
}
