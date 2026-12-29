package com.example.cafe.examples.jpabasics;

public class VersionCheck {

    private int milk = 10;
    private int version = 1;

    // #region save
    boolean save(int newMilk, int seenVersion) {
        if (seenVersion != version) {
            return false; // somebody saved after you read
        }
        milk = newMilk;
        version++;
        return true;
    }

    public static void main(String[] args) {
        VersionCheck row = new VersionCheck();
        int milk = row.milk;
        int version = row.version;                        // An and Binh both read this
        System.out.println(row.save(milk - 3, version));  // An
        System.out.println(row.save(milk - 5, version));  // Binh
        System.out.println("Left: " + row.milk);
    }
    // #endregion save
}
