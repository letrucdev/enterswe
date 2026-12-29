package com.example.cafe.examples.tray;

public class TrayDemo {

    public static void main(String[] args) {
        // #region equal
        Cup first = new Cup("White coffee", 350);
        Cup second = new Cup("White coffee", 350);
        System.out.println(first.equals(second));
        // #endregion equal

        // #region event
        Tray tray = new Tray(7);
        tray.add(first);
        tray.add(second);
        System.out.println(tray.handOver());
        // #endregion event

        // #region rules
        for (int i = 0; i < 3; i++) {
            tray.add(new Cup("Peach tea", 500));
        }
        // #endregion rules
    }
}
