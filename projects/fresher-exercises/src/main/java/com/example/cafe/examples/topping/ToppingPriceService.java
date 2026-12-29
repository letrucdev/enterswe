package com.example.cafe.examples.topping;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ToppingPriceService {

    private final ToppingRepository toppings;

    public ToppingPriceService(ToppingRepository toppings) {
        this.toppings = toppings;
    }

    // #region raise
    @Transactional
    public void raise(Long id, long amount) {
        Topping topping = toppings.findById(id).orElseThrow();
        topping.changePrice(topping.getPrice() + amount);
    }
    // #endregion raise
}
