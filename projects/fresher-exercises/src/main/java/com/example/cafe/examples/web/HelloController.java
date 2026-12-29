package com.example.cafe.examples.web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

// #region controller
@RestController
public class HelloController {

    @GetMapping("/api/hello")
    String hello() {
        return "Xin chào";
    }
}
// #endregion controller
