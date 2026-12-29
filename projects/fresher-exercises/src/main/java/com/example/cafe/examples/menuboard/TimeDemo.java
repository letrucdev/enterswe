package com.example.cafe.examples.menuboard;

import java.time.Duration;
import java.time.LocalTime;
import java.util.List;

public class TimeDemo {

    // #region main
    enum Station { BAR, COUNTER }

    public static void main(String[] args) {
        LocalTime open = LocalTime.of(7, 0);
        System.out.println(open.isBefore(LocalTime.NOON));
        System.out.println(Duration.between(open, LocalTime.NOON));
        List<Duration> shifts = List.of(Duration.ofHours(5), Duration.ofHours(6));
        System.out.println(shifts.stream().reduce(Duration.ZERO, Duration::plus));
        System.out.println(Station.BAR);
    }
    // #endregion main
}
