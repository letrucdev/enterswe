package com.example.cafe.order;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.util.ArrayList;
import java.util.List;

@Entity
public class CafeOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String customerName;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderLine> lines = new ArrayList<>();

    protected CafeOrder() {
        // Required by JPA.
    }

    public CafeOrder(String customerName) {
        this.customerName = customerName;
    }

    /** Keeps both sides of the relation in step. */
    public void addLine(String drinkName, int quantity, long unitPrice) {
        lines.add(new OrderLine(this, drinkName, quantity, unitPrice));
    }

    public long total() {
        return lines.stream().mapToLong(OrderLine::total).sum();
    }

    public Long getId() {
        return id;
    }

    public String getCustomerName() {
        return customerName;
    }

    public List<OrderLine> getLines() {
        return List.copyOf(lines);
    }
}
