package com.example.cafe.examples.supply;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

// #region entity
@Entity
public class Ingredient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "supplier_id")
    private Supplier supplier;

    private String name;

    private int stock;

    protected Ingredient() {
        // Required by JPA.
    }

    public Ingredient(Supplier supplier, String name, int stock) {
        this.supplier = supplier;
        this.name = name;
        this.stock = stock;
    }

    public void receive(int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Received quantity must be greater than 0");
        }
        stock += quantity;
    }
    // #endregion entity

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public int getStock() {
        return stock;
    }
}
