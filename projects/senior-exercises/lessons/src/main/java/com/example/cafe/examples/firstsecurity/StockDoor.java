package com.example.cafe.examples.firstsecurity;

import java.util.Set;

/** The checks of an internal API after the signature of the token was found to be right. */
public class StockDoor {

    // #region door
    record Token(String owner, String audience, Set<String> scopes) {
    }

    static int answer(Token token) {
        if (!token.audience().equals("stock-service")) {
            return 401;
        }
        return token.scopes().contains("stock.read") ? 200 : 403;
    }
    // #endregion door

    // #region main
    public static void main(String[] args) {
        System.out.println(answer(new Token("report-service", "stock-service", Set.of("stock.read"))));
        System.out.println(answer(new Token("customer An", "stock-service", Set.of())));
        System.out.println(answer(new Token("report-service", "mail-service", Set.of("stock.read"))));
    }
    // #endregion main
}
