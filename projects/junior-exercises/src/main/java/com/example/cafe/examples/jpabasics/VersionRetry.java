package com.example.cafe.examples.jpabasics;

/** The solution of the warm-up: the loser reads again before saving. */
public class VersionRetry {

    private int milk = 10;
    private int version = 1;

    boolean save(int newMilk, int seenVersion) {
        if (seenVersion != version) {
            return false;
        }
        milk = newMilk;
        version++;
        return true;
    }

    public static void main(String[] args) {
        VersionRetry row = new VersionRetry();
        int milk = row.milk;
        int version = row.version;
        row.save(milk - 3, version); // An
        // #region retry
        if (!row.save(milk - 5, version)) {
            row.save(row.milk - 5, row.version); // read again, then take 5
        }
        // #endregion retry
        System.out.println("Left: " + row.milk);
    }
}
