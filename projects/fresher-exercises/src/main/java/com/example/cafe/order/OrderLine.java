package com.example.cafe.order;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class OrderLine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id")
    private CafeOrder order;

    private String drinkName;

    private int quantity;

    private long unitPrice;

    protected OrderLine() {
        // Required by JPA.
    }

    OrderLine(CafeOrder order, String drinkName, int quantity, long unitPrice) {
        this.order = order;
        this.drinkName = drinkName;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
    }

    public long total() {
        return quantity * unitPrice;
    }

    public String getDrinkName() {
        return drinkName;
    }
}
