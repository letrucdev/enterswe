package com.example.cafe.examples.table;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentSkipListMap;
import org.springframework.stereotype.Component;

@Component
public class FloorPlan {

    private final Map<Long, CafeTable> tables = new ConcurrentSkipListMap<>(Map.of(
            1L, new CafeTable(1, 2, false),
            2L, new CafeTable(2, 4, false),
            3L, new CafeTable(3, 6, true)));

    public List<CafeTable> freeTables(int guests) {
        return tables.values().stream()
                .filter(table -> !table.occupied() && table.seats() >= guests)
                .toList();
    }

    public Optional<CafeTable> find(long id) {
        return Optional.ofNullable(tables.get(id));
    }

    public Optional<CafeTable> setOccupied(long id, boolean occupied) {
        return Optional.ofNullable(tables.computeIfPresent(id, (key, table) -> table.withOccupied(occupied)));
    }
}
