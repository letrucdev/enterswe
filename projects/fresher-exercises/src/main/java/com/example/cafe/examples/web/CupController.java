package com.example.cafe.examples.web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

// #region controller
@RestController
public class CupController {

    @GetMapping("/api/cups/{size}")
    String cup(@PathVariable String size, @RequestParam(defaultValue = "0") int sugar) {
        return "Cup " + size + ", " + sugar + " sugar cubes";
    }
}
// #endregion controller
