package com.example.cafe.loyalty;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.mockito.BDDMockito.given;

import java.util.NoSuchElementException;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class LoyaltyServiceTest {

    @Mock
    private LoyaltyAccountRepository accounts;

    @InjectMocks
    private LoyaltyService service;

    @Test
    void movesPointsBetweenAccounts() {
        LoyaltyAccount from = new LoyaltyAccount(100);
        LoyaltyAccount to = new LoyaltyAccount(5);
        given(accounts.findById(1L)).willReturn(Optional.of(from));
        given(accounts.findById(2L)).willReturn(Optional.of(to));

        service.transfer(1L, 2L, 40);

        assertThat(from.getPoints()).isEqualTo(60);
        assertThat(to.getPoints()).isEqualTo(45);
    }

    @Test
    void failsWhenPointsAreNotEnough() {
        given(accounts.findById(1L)).willReturn(Optional.of(new LoyaltyAccount(10)));
        given(accounts.findById(2L)).willReturn(Optional.of(new LoyaltyAccount(0)));

        assertThatExceptionOfType(NotEnoughPointsException.class)
                .isThrownBy(() -> service.transfer(1L, 2L, 11));
    }

    @Test
    void failsWhenAccountDoesNotExist() {
        given(accounts.findById(1L)).willReturn(Optional.empty());

        assertThatExceptionOfType(NoSuchElementException.class)
                .isThrownBy(() -> service.transfer(1L, 2L, 10));
    }

    @ParameterizedTest
    @ValueSource(ints = {0, -5})
    void rejectsPointsThatAreNotPositive(int points) {
        given(accounts.findById(1L)).willReturn(Optional.of(new LoyaltyAccount(10)));
        given(accounts.findById(2L)).willReturn(Optional.of(new LoyaltyAccount(0)));

        assertThatExceptionOfType(IllegalArgumentException.class)
                .isThrownBy(() -> service.transfer(1L, 2L, points));
    }
}
