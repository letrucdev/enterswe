package com.example.cafe.warehouse;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/warehouse/items")
public class WarehouseController {

    private final List<String> items = new CopyOnWriteArrayList<>(List.of("Coffee beans"));

    @GetMapping
    List<String> list() {
        return items;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    void add(@RequestBody String item) {
        items.add(item);
    }

    /** Nobody was given a rule for this one, so the chain must deny it. */
    @DeleteMapping
    void clear() {
        items.clear();
    }
}
