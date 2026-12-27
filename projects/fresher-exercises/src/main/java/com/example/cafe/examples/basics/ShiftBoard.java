package com.example.cafe.examples.basics;

import java.time.Duration;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

public final class ShiftBoard {

    private final List<Shift> shifts;

    public ShiftBoard(List<Shift> shifts) {
        this.shifts = List.copyOf(shifts);
    }

    // #region streams
    public List<String> workingAt(LocalTime time) {
        return shifts.stream()
                .filter(shift -> !time.isBefore(shift.start()) && time.isBefore(shift.end()))
                .map(Shift::employee)
                .toList();
    }

    public Map<Role, Long> headCount() {
        return shifts.stream().collect(Collectors.groupingBy(Shift::role, Collectors.counting()));
    }

    public Duration totalHours() {
        return shifts.stream().map(Shift::length).reduce(Duration.ZERO, Duration::plus);
    }
    // #endregion streams

    // #region optional
    public Optional<Shift> findByEmployee(String employee) {
        return shifts.stream()
                .filter(shift -> shift.employee().equals(employee))
                .findFirst();
    }
    // #endregion optional
}
