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
        jdbc.sql("INSERT INTO drink (name) VALUES ('Peach tea'), ('Iced coffee')").update();
        jdbc.sql("INSERT INTO tag (name) VALUES ('cold'), ('less sugar')").update();
        jdbc.sql("INSERT INTO drink_tag (drink_id, tag_id) VALUES (1, 1), (1, 2), (2, 1)").update();
    }

    @Test
    void countsTheDrinksOfEachTag() {
        assertThat(perTag.atLeast(2)).containsExactly(new TagCount("cold", 2));
        assertThat(perTag.atLeast(1)).containsExactly(new TagCount("cold", 2), new TagCount("less sugar", 1));
    }

    @Test
    void findsTheNamesByTag() {
        assertThat(names.withTag("cold")).containsExactly("Iced coffee", "Peach tea");
    }
}
