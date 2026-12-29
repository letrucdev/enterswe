package com.example.cafe.examples.collections;

import static com.example.cafe.Output.of;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class CollectionsExamplesTest {

    @Test
    void printsValues() {
        assertThat(of(() -> BoxDemo.main(null))).containsExactly("LATTE", "4");
        assertThat(of(() -> ListBasics.main(null))).containsExactly("[latte, tea, latte]", "tea, 3");
        assertThat(of(() -> SetBasics.main(null)))
                .containsExactly("true", "true", "false", "[latte, tea] true");
        assertThat(of(() -> MapBasics.main(null))).containsExactly("{latte=4, tea=8}", "null", "0");
        assertThat(of(() -> HashKeys.main(null))).containsExactly("null", "latte");
        assertThat(of(() -> Iterating.main(null))).containsExactly("Making latte", "Making mocha", "latte: 5 left");
        assertThat(of(() -> StaffSchedule.main(null))).containsExactly("[An, Binh] []");
    }

    @Test
    void copyCannotChange() {
        assertThatThrownBy(() -> of(() -> ImmutableList.main(null)))
                .isInstanceOf(UnsupportedOperationException.class);
    }
}
