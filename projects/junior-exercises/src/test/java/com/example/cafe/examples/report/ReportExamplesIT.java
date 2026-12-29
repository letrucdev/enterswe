package com.example.cafe.examples.report;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import com.example.cafe.examples.report.DrinksPerTag.TagCount;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class ReportExamplesIT extends IntegrationTest {

    @Autowired
    private DrinksPerTag perTag;

    @Autowired
    private DrinkNames names;

    @BeforeEach
    void createDrinks() {
        jdbc.sql("INSERT INTO drink (name) VALUES ('Trà đào'), ('Cà phê đá')").update();
        jdbc.sql("INSERT INTO tag (name) VALUES ('lạnh'), ('ít đường')").update();
        jdbc.sql("INSERT INTO drink_tag (drink_id, tag_id) VALUES (1, 1), (1, 2), (2, 1)").update();
    }

    @Test
    void countsTheDrinksOfEachTag() {
        assertThat(perTag.atLeast(2)).containsExactly(new TagCount("lạnh", 2));
        assertThat(perTag.atLeast(1)).containsExactly(new TagCount("lạnh", 2), new TagCount("ít đường", 1));
    }

    @Test
    void findsTheNamesByTag() {
        assertThat(names.withTag("lạnh")).containsExactly("Cà phê đá", "Trà đào");
    }
}
