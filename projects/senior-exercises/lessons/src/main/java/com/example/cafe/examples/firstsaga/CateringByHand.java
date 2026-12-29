package com.example.cafe.examples.firstsaga;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

/** A saga in one method. In the real one, every line is a transaction in another service. */
public class CateringByHand {

    // #region book
    static List<String> book(boolean vanAvailable) {
        List<String> done = new ArrayList<>();
        Deque<String> undo = new ArrayDeque<>();
        done.add("Reserve kitchen");
        undo.push("Release kitchen");
        done.add("Take deposit");
        undo.push("Return deposit");
        if (vanAvailable) {
            done.add("Book van");
        } else {
            done.addAll(undo);
        }
        return done;
    }
    // #endregion book

    // #region main
    public static void main(String[] args) {
        System.out.println(book(true));
        System.out.println(book(false));
    }
    // #endregion main
}
