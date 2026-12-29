package com.example.cafe.menu;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cafe.IntegrationTest;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.orm.ObjectOptimisticLockingFailureException;

class MenuServiceIT extends IntegrationTest {

    @Autowired
    private MenuService service;

    @Autowired
    private MenuItemRepository items;

    private MenuItem latte;

    @BeforeEach
    void createItems() {
        latte = items.save(new MenuItem("Latte", 45_000));
        items.saveAll(List.of(new MenuItem("Milk coffee", 30_000), new MenuItem("Black coffee", 25_000)));
    }

    @Test
    void theSecondEditorOfTheSameVersionIsStopped() {
        service.changePrice(latte.getId(), 49_000, latte.getVersion());

        assertThatThrownBy(() -> service.changePrice(latte.getId(), 39_000, latte.getVersion()))
                .isInstanceOf(ObjectOptimisticLockingFailureException.class);
        assertThat(items.findById(latte.getId()).orElseThrow().getPrice()).isEqualTo(49_000);
    }

    @Test
    void everyFilterIsOptionalAndTheyCombine() {
        assertNames(new MenuFilter(null, null, null), "Milk coffee", "Black coffee", "Latte");
        assertNames(new MenuFilter("COFFEE", null, null), "Milk coffee", "Black coffee");
        assertNames(new MenuFilter("coffee", 26_000L, 45_000L), "Milk coffee");
        assertNames(new MenuFilter(null, 45_000L, null), "Latte");
    }

    private void assertNames(MenuFilter filter, String... names) {
        assertThat(service.search(filter)).extracting(MenuItem::getName).containsExactlyInAnyOrder(names);
    }
}
