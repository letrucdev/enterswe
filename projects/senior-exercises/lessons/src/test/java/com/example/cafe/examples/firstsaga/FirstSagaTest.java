package com.example.cafe.examples.firstsaga;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class FirstSagaTest {

    @Test
    void withoutAVanTheLastStepIsUndoneFirst() {
        assertThat(CateringByHand.book(false))
                .containsExactly("Giữ lịch bếp", "Thu cọc", "Trả cọc", "Nhả lịch bếp");
        assertThat(CateringByHand.book(true)).containsExactly("Giữ lịch bếp", "Thu cọc", "Đặt xe");
    }

    @Test
    void anAnswerAfterTheTimeoutChangesNothing() {
        assertThat(DepositState.WAITING.on("DEPOSIT_TAKEN")).isEqualTo(DepositState.TAKEN);
        assertThat(DepositState.WAITING.on("TIMEOUT").on("DEPOSIT_TAKEN")).isEqualTo(DepositState.GIVING_BACK);
        assertThat(DepositState.WAITING.on("KITCHEN_FULL")).isEqualTo(DepositState.WAITING);
    }
}
