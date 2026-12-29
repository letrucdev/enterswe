package com.example.cafe.examples.tray;

import java.util.ArrayList;
import java.util.List;

// #region tray
public class Tray {

    private final long id;
    private final List<Cup> cups = new ArrayList<>();

    public Tray(long id) {
        this.id = id;
    }

    public void add(Cup cup) {
        if (cups.size() == 4) {
            throw new IllegalStateException("A tray holds at most 4 cups");
        }
        cups.add(cup);
    }
    // #endregion tray

    // #region hand-over
    public TrayHandedOver handOver() {
        if (cups.isEmpty()) {
            throw new IllegalStateException("The tray is empty");
        }
        return new TrayHandedOver(id, cups.size());
    }
    // #endregion hand-over
}
