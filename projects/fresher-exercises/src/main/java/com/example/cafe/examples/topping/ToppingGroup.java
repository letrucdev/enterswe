package com.example.cafe.examples.topping;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.util.ArrayList;
import java.util.List;

@Entity
public class ToppingGroup {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    // #region one-to-many
    @OneToMany(mappedBy = "group", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Topping> toppings = new ArrayList<>();

    public void add(String toppingName, long price) {
        toppings.add(new Topping(this, toppingName, price));
    }

    public void remove(String toppingName) {
        toppings.removeIf(topping -> topping.getName().equals(toppingName));
    }
    // #endregion one-to-many

    protected ToppingGroup() {}

    public ToppingGroup(String name) {
        this.name = name;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public List<Topping> getToppings() {
        return List.copyOf(toppings);
    }
}
