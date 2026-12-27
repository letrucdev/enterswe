package com.example.cafe.loyalty;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;

/** Needs PostgreSQL: run "docker compose up -d" first. */
@SpringBootTest(webEnvironment = WebEnvironment.NONE)
class LoyaltyServiceIT {

    @Autowired
    private LoyaltyService service;

    @Autowired
    private LoyaltyAccountRepository accounts;

    @Test
    void rollsBackTheDepositWhenTheWithdrawalFails() {
        Long from = accounts.save(new LoyaltyAccount(10)).getId();
        Long to = accounts.save(new LoyaltyAccount(0)).getId();

        assertThatExceptionOfType(NotEnoughPointsException.class)
                .isThrownBy(() -> service.transfer(from, to, 50));

        assertThat(accounts.findById(to).orElseThrow().getPoints()).isZero();
    }
}
