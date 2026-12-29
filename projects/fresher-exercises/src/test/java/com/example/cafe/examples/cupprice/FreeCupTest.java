package com.example.cafe.examples.cupprice;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

// #region mock
@ExtendWith(MockitoExtension.class)
class FreeCupTest {

    @Mock
    private CupCounter counter;

    @InjectMocks
    private FreeCup freeCup;

    @Test
    void theTenthCupIsFree() {
        given(counter.cupsOf("0911111111")).willReturn(9);

        assertThat(freeCup.nextCupIsFree("0911111111")).isTrue();
    }
}
// #endregion mock
