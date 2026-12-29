package com.example.cafe.examples.classes;

import static com.example.cafe.Output.of;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class ClassesExamplesTest {

    @Test
    void printsValues() {
        assertThat(of(() -> CupDemo.main(null))).containsExactly("latte 2", "null 0");
        assertThat(of(() -> DrinkDemo.main(null)))
                .containsExactly("Creating latte", "Creating tea", "latte 35000", "tea 20000");
        assertThat(of(() -> TableDemo.main(null))).containsExactly("false", "false", "true", "true", "Table 5");
        assertThat(of(() -> RecordDemo.main(null))).containsExactly("Seat[table=5, chair=1]", "true", "5");
        assertThat(of(() -> MemberCard.main(null))).containsExactly("An: 5 points");
    }

    @Test
    void ticketsAreNumbered() {
        int before = Ticket.issued();
        assertThat(new Ticket().number()).isEqualTo(before + 1);
        assertThat(Ticket.issued()).isEqualTo(before + 1);
        assertThat(of(() -> TicketDemo.main(null))).containsExactly((before + 2) + " " + (before + 3), "" + (before + 3));
    }

    @Test
    void memberNeedsAName() {
        assertThatThrownBy(() -> new MemberCard(" ")).isInstanceOf(IllegalArgumentException.class);
    }
}
