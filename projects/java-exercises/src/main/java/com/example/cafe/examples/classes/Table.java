package com.example.cafe.examples.classes;

import java.util.Objects;

public class Table {
    private final int number;

    Table(int number) {
        this.number = number;
    }

    // #region object-methods
    @Override
    public boolean equals(Object other) {
        return other instanceof Table table && number == table.number;
    }

    @Override
    public int hashCode() {
        return Objects.hash(number);
    }

    @Override
    public String toString() {
        return "Table " + number;
    }
    // #endregion object-methods
}
