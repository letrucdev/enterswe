package com.example.cafe.notify;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;

public class AnnouncerDemo {

    // #region main
    public static void main(String[] args) {
        var context = new AnnotationConfigApplicationContext("com.example.cafe.notify");

        context.getBean(OrderAnnouncer.class).ready(12);
        context.close();
    }
    // #endregion main
}
