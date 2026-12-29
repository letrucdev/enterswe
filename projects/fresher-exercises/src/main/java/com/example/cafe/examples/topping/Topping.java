package com.example.cafe.examples.topping;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

// #region entity
@Entity
public class Topping {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private long price;

    protected Topping() {} // JPA needs a constructor without parameters

    public Topping(String name, long price) {
        this.name = name;
        this.price = price;
    }
    // #endregion entity

    // #region many-to-one
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id")
    private ToppingGroup group;

    Topping(ToppingGroup group, String name, long price) {
        this(name, price);
        this.group = group;
    }
    // #endregion many-to-one

    public void changePrice(long newPrice) {
        price = newPrice;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public long getPrice() {
        return price;
    }
}
