package com.example.cafe.examples.supply;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.util.ArrayList;
import java.util.List;

// #region entity
@Entity
public class Supplier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @OneToMany(mappedBy = "supplier")
    private List<Ingredient> ingredients = new ArrayList<>();

    protected Supplier() {
        // Required by JPA.
    }

    public Supplier(String name) {
        this.name = name;
    }
    // #endregion entity

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public List<Ingredient> getIngredients() {
        return List.copyOf(ingredients);
    }
}
