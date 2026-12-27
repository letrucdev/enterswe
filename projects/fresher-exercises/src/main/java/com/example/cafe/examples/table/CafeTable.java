package com.example.cafe.examples.table;

public record CafeTable(long id, int seats, boolean occupied) {

    CafeTable withOccupied(boolean value) {
        return new CafeTable(id, seats, value);
    }
}
