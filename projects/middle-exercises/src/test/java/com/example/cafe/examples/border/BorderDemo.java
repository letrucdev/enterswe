package com.example.cafe.examples.border;

import org.springframework.modulith.core.ApplicationModules;

public class BorderDemo {

    // #region main
    public static void main(String[] args) {
        ApplicationModules modules = ApplicationModules.of("com.example.cafe.examples.border");

        modules.forEach(module -> System.out.println(module.getDisplayName()));
        modules.detectViolations().getMessages().forEach(System.out::println);
    }
    // #endregion main
}
