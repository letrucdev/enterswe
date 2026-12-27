package com.example.cafe.sale;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.Instant;

@Entity
public class Sale {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Instant soldAt;

    @Enumerated(EnumType.STRING)
    private SaleStatus status;

    private long total;

    protected Sale() {
        // Required by JPA.
    }

    public Sale(Instant soldAt, SaleStatus status, long total) {
        this.soldAt = soldAt;
        this.status = status;
        this.total = total;
    }

    public Long getId() {
        return id;
    }

    public Instant getSoldAt() {
        return soldAt;
    }

    public SaleStatus getStatus() {
        return status;
    }

    public long getTotal() {
        return total;
    }
}
