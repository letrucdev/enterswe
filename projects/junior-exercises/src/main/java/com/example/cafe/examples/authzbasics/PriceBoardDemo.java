package com.example.cafe.examples.authzbasics;

import java.util.function.Supplier;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.context.SecurityContextHolder;

@EnableMethodSecurity
public class PriceBoardDemo {

    // #region main
    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(PriceBoardDemo.class, PriceBoard.class)) {
            PriceBoard board = context.getBean(PriceBoard.class);
            var an = new TestingAuthenticationToken("an", null, "ROLE_BARISTA");
            SecurityContextHolder.getContext().setAuthentication(an);

            attempt(() -> board.changePrices());
            tryTips(board);
        }
    }
    // #endregion main

    // #region tips
    static void tryTips(PriceBoard board) {
        attempt(() -> board.readTips("an"));
        attempt(() -> board.readTips("binh"));
    }
    // #endregion tips

    static void attempt(Supplier<String> call) {
        try {
            System.out.println(call.get());
        } catch (AccessDeniedException ex) {
            System.out.println(ex.getMessage());
        }
    }
}
