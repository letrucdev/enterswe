package com.example.cafe.examples.menuboard;

public class LambdaDemo {

    // #region lambda
    interface Discount {
        long apply(long price);
    }

    static long tenPercentOff(long price) {
        return price * 90 / 100;
    }

    public static void main(String[] args) {
        Discount half = price -> price / 2;
        Discount member = LambdaDemo::tenPercentOff;
        System.out.println(half.apply(40_000));
        System.out.println(member.apply(40_000));
    }
    // #endregion lambda
}
