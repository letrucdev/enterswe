package com.example.cafe.menu;

import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/drinks")
public class DrinkController {

    private final DrinkCatalog catalog;

    public DrinkController(DrinkCatalog catalog) {
        this.catalog = catalog;
    }

    @PostMapping
    ResponseEntity<Drink> add(@RequestBody DrinkRequest request) {
        Drink drink = catalog.add(request);
        return ResponseEntity.created(URI.create("/api/drinks/" + drink.id())).body(drink);
    }

    @GetMapping
    List<Drink> list(@RequestParam(defaultValue = "1000000") long maxPrice) {
        return catalog.findCheaperThan(maxPrice);
    }

    @GetMapping("/{id}")
    ResponseEntity<Drink> get(@PathVariable long id) {
        return ResponseEntity.of(catalog.find(id));
    }

    @DeleteMapping("/{id}")
    ResponseEntity<Void> remove(@PathVariable long id) {
        return catalog.remove(id)
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }
}
