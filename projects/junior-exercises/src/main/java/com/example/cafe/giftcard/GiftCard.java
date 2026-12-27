package com.example.cafe.giftcard;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class GiftCard {

    @Id
    private String code;

    private String owner;

    private long balance;

    protected GiftCard() {
        // Required by JPA.
    }

    public GiftCard(String code, String owner, long balance) {
        this.code = code;
        this.owner = owner;
        this.balance = balance;
    }

    public String getCode() {
        return code;
    }

    public long getBalance() {
        return balance;
    }
}
