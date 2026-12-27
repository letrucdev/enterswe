package com.example.cafe.loyalty;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LoyaltyService {

    private final LoyaltyAccountRepository accounts;

    public LoyaltyService(LoyaltyAccountRepository accounts) {
        this.accounts = accounts;
    }

    @Transactional
    public void transfer(Long fromId, Long toId, int points) {
        LoyaltyAccount from = accounts.findById(fromId).orElseThrow();
        LoyaltyAccount to = accounts.findById(toId).orElseThrow();
        to.deposit(points);
        from.withdraw(points);
    }
}
