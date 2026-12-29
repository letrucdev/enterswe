package com.example.cafe.loyalty;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class LoyaltyAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int points;

    protected LoyaltyAccount() {
        // Required by JPA.
    }

    public LoyaltyAccount(int points) {
        this.points = points;
    }

    public void deposit(int amount) {
        requirePositive(amount);
        points += amount;
    }

    public void withdraw(int amount) {
        requirePositive(amount);
        if (amount > points) {
            throw new NotEnoughPointsException();
        }
        points -= amount;
    }

    public Long getId() {
        return id;
    }

    public int getPoints() {
        return points;
    }

    private static void requirePositive(int amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("Points must be greater than 0");
        }
    }
}
