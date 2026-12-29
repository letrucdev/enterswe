package com.example.cafe.examples.flow;

public class TipBox {

    // #region sum
    static long sum(long[] tips) {
        long total = 0;
        for (long tip : tips) {
            if (tip <= 0) {
                continue;
            }
            total += tip;
        }
        return total;
    }
    // #endregion sum

    // #region shares
    static void printShares(long[] tips, int staff) {
        if (staff <= 0) {
            System.out.println("No staff to share with");
            return;
        }
        long total = sum(tips);
        System.out.println("Each gets " + total / staff + ", remainder " + total % staff);
    }
    // #endregion shares

    public static void main(String[] args) {
        printShares(new long[] {10_000, -1, 15_000}, 3);
        printShares(new long[] {10_000}, 0);
    }
}
