package com.example.cafe.examples.schedule;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.event.EventListener;

public class EventDemo {

    // #region event
    record CupBroken(String table) {
    }

    public static class Cleaner {
        @EventListener
        public void clean(CupBroken event) {
            System.out.println("Dọn " + event.table());
        }
    }

    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(Cleaner.class)) {
            context.publishEvent(new CupBroken("bàn 3"));
            System.out.println("Đã báo xong");
        }
    }
    // #endregion event
}
