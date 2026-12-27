package com.example.cafe.menu;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Version;

@Entity
public class MenuItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private long price;

    @Version
    private int version;

    protected MenuItem() {
        // Required by JPA.
    }

    public MenuItem(String name, long price) {
        this.name = name;
        this.price = price;
    }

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

    public int getVersion() {
        return version;
    }
}
