package com.example.cafe.examples.jpabasics;

public class LostUpdate {

    // #region main
    public static void main(String[] args) {
        int milk = 10;          // the row in the database

        int seenByAn = milk;    // An reads 10
        int seenByBinh = milk;  // Binh reads 10
        milk = seenByAn - 3;    // An takes 3 cartons and saves 7
        milk = seenByBinh - 5;  // Binh takes 5 cartons and saves 5

        System.out.println("Left: " + milk);
    }
    // #endregion main
}
