package com.example.cafe.examples.tag;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.TestcontainersConfiguration;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;

// #region slice
/** Starts only JPA, Flyway and the database. Each test runs in a transaction that is rolled back. */
@DataJpaTest
@Import(TestcontainersConfiguration.class)
class DrinkRepositoryIT {

    @Autowired
    private DrinkRepository drinks;

    @Autowired
    private TagRepository tags;

    @BeforeEach
    void createDrinks() {
        Tag cold = tags.save(new Tag("cold"));
        Tag decaf = tags.save(new Tag("no caffeine"));
        drinks.save(new Drink("Peach tea", Set.of(cold, decaf)));
        drinks.save(new Drink("Iced coffee", Set.of(cold)));
        drinks.flush();
    }

    @Test
    void findsTheDrinksThatHaveEveryTag() {
        assertThat(drinks.findWithAllTags(List.of("cold"))).extracting(Drink::getName)
                .containsExactlyInAnyOrder("Peach tea", "Iced coffee");
        assertThat(drinks.findWithAllTags(List.of("cold", "no caffeine"))).extracting(Drink::getName)
                .containsExactly("Peach tea");
    }
}
// #endregion slice
