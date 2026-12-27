package com.example.cafe.examples.supply;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IngredientRepository extends JpaRepository<Ingredient, Long> {

    List<Ingredient> findByStockLessThanOrderByName(int stock);
}
