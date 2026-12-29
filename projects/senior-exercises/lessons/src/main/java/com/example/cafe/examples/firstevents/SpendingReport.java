package com.example.cafe.examples.firstevents;

import com.example.cafe.examples.firstevents.CardHistory.Event;
import com.example.cafe.examples.firstevents.CardHistory.Loaded;
import com.example.cafe.examples.firstevents.CardHistory.Spent;
import java.util.List;

/** A projection: it reads the history once and remembers how far it came. */
public class SpendingReport {

    // #region project
    private int position;
    private long total;

    long catchUp(List<Event> events) {
        for (Event event : events.subList(position, events.size())) {
            if (event instanceof Spent spent) {
                total += spent.amount();
            }
            position++;
        }
        return total;
    }
    // #endregion project

    // #region main
    public static void main(String[] args) {
        List<Event> events = List.of(new Loaded(200_000), new Spent(45_000), new Spent(50_000));
        SpendingReport report = new SpendingReport();

        System.out.println(report.catchUp(events));
        System.out.println(report.catchUp(events));
    }
    // #endregion main
}
