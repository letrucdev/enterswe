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
        Tag cold = tags.save(new Tag("lạnh"));
        Tag decaf = tags.save(new Tag("không caffeine"));
        drinks.save(new Drink("Trà đào", Set.of(cold, decaf)));
        drinks.save(new Drink("Cà phê đá", Set.of(cold)));
        drinks.flush();
    }

    @Test
    void findsTheDrinksThatHaveEveryTag() {
        assertThat(drinks.findWithAllTags(List.of("lạnh"))).extracting(Drink::getName)
                .containsExactlyInAnyOrder("Trà đào", "Cà phê đá");
        assertThat(drinks.findWithAllTags(List.of("lạnh", "không caffeine"))).extracting(Drink::getName)
                .containsExactly("Trà đào");
    }
}
// #endregion slice
