package com.example.tickets.shared;

import java.util.List;
import java.util.function.Function;

/** One page of a list. {@code next} is null on the last page, otherwise it is sent back to get the next one. */
public record Page<T>(List<T> items, String next) {

    public static final int MAX_SIZE = 50;

    /** Expects one row more than the page size, which tells whether there is a next page without counting. */
    public static <T> Page<T> of(List<T> rows, int size, Function<T, String> cursor) {
        if (rows.size() <= size) {
            return new Page<>(rows, null);
        }
        List<T> items = List.copyOf(rows.subList(0, size));
        return new Page<>(items, cursor.apply(items.getLast()));
    }
}
