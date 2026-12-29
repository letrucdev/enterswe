package com.example.cafe.examples.cupprice;

import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CupPriceController {

    private final CupPrice price;
    private final CupOrders orders;

    public CupPriceController(CupPrice price, CupOrders orders) {
        this.price = price;
        this.orders = orders;
    }

    // #region endpoints
    @GetMapping("/api/cup-price")
    Map<String, Long> price(@RequestParam int cups, @RequestParam long unitPrice) {
        return Map.of("total", price.total(cups, unitPrice));
    }

    @PostMapping("/api/cup-orders")
    @ResponseStatus(HttpStatus.CREATED)
    void order(@Valid @RequestBody CupOrderRequest request) {
        orders.place(request);
    }
    // #endregion endpoints
}
