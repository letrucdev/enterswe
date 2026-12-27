package com.example.cafe.examples.history;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import com.example.cafe.examples.history.SaleHistory.Position;
import com.example.cafe.examples.history.SaleHistory.Sale;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class HistoryIT extends IntegrationTest {

    @Autowired
    private SaleHistory history;

    @Autowired
    private RecipeSearch recipes;

    // #region shift
    @Test
    void aNewSaleDoesNotShiftThePages() {
        addSale("A", "08:00");
        addSale("B", "09:00");
        addSale("C", "09:00");
        List<Sale> first = history.after("q1", null, 2);
        assertThat(first).extracting(Sale::drink).containsExactly("C", "B");

        addSale("D", "10:00");

        Sale last = first.getLast();
        assertThat(history.after("q1", new Position(last.paidAt(), last.id()), 2))
                .extracting(Sale::drink).containsExactly("A");
        // With an offset, B moved to the second page and is shown twice.
        assertThat(history.page("q1", 1, 2)).extracting(Sale::drink).containsExactly("B", "A");
    }
    // #endregion shift

    @Test
    void searchFindsWordsWithoutAccents() {
        jdbc.sql("""
                INSERT INTO recipe (name, content) VALUES
                    ('Cà phê trứng', 'Đánh lòng đỏ với sữa đặc'),
                    ('Bạc xỉu', 'Nhiều sữa, ít cà phê'),
                    ('Trà đào', 'Đào ngâm và sả')
                """).update();

        assertThat(recipes.find("ca phe")).containsExactlyInAnyOrder("Cà phê trứng", "Bạc xỉu");
        assertThat(recipes.find("ca phe -trung")).containsExactly("Bạc xỉu");
        assertThat(recipes.find("\"sua dac\"")).containsExactly("Cà phê trứng");
        assertThat(recipes.find("' & | (")).isEmpty();
    }

    private void addSale(String drink, String time) {
        jdbc.sql("INSERT INTO sale (branch, drink, amount, paid_at) VALUES ('q1', ?, 1, CAST(? AS timestamptz))")
                .params(drink, "2027-03-01 " + time + "+00")
                .update();
    }
}
