package com.example.cafe.examples.menu;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
class MenuController {

    private final MenuService menu;

    MenuController(MenuService menu) {
        this.menu = menu;
    }

    @GetMapping("/drinks/{id}")
    Drink get(@PathVariable Long id) {
        return menu.get(id);
    }

    /** The same answer without the cache. Lesson 11 compares the two. */
    @GetMapping("/drinks/{id}/uncached")
    Drink getWithoutCache(@PathVariable Long id) {
        return menu.getWithoutCache(id);
    }
}
