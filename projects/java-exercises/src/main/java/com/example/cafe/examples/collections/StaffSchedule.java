package com.example.cafe.examples.collections;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class StaffSchedule {

    // #region schedule
    private final Map<String, List<String>> staffByDay = new LinkedHashMap<>();

    public void assign(String day, String name) {
        List<String> names = staffByDay.computeIfAbsent(day, key -> new ArrayList<>());
        if (!names.contains(name)) {
            names.add(name);
        }
    }

    public List<String> staffOn(String day) {
        return List.copyOf(staffByDay.getOrDefault(day, List.of()));
    }
    // #endregion schedule

    public static void main(String[] args) {
        StaffSchedule schedule = new StaffSchedule();
        schedule.assign("Mon", "An");
        schedule.assign("Mon", "Binh");
        schedule.assign("Mon", "An");
        System.out.println(schedule.staffOn("Mon") + " " + schedule.staffOn("Tue"));
    }
}
