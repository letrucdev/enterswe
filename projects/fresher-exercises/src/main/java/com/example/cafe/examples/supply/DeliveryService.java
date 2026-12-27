package com.example.cafe.examples.supply;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeliveryService {

    private final IngredientRepository ingredients;

    public DeliveryService(IngredientRepository ingredients) {
        this.ingredients = ingredients;
    }

    // #region broken
    /** Broken on purpose: "this.receive" does not go through the proxy, so no transaction starts. */
    public void receiveWithoutTransaction(List<DeliveryLine> lines) {
        this.receive(lines);
    }
    // #endregion broken

    // #region receive
    @Transactional
    public void receive(List<DeliveryLine> lines) {
        for (DeliveryLine line : lines) {
            Ingredient ingredient = ingredients.findById(line.ingredientId()).orElseThrow();
            ingredient.receive(line.quantity());
            ingredients.save(ingredient);
        }
    }
    // #endregion receive
}
