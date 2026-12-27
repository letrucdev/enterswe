package com.example.cafe.menu;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class MenuService {

    private final MenuItemRepository items;

    public MenuService(MenuItemRepository items) {
        this.items = items;
    }

    /**
     * The version the user saw on the screen may be hours old, so it is compared here. {@code @Version} then covers the
     * moment between this check and the commit.
     */
    @Transactional
    public void changePrice(Long id, long newPrice, int seenVersion) {
        MenuItem item = items.findById(id).orElseThrow();
        if (item.getVersion() != seenVersion) {
            throw new ObjectOptimisticLockingFailureException(MenuItem.class, id);
        }
        item.changePrice(newPrice);
    }

    public List<MenuItem> search(MenuFilter filter) {
        return items.findAll(filter.toSpecification(), Sort.by("name", "id"));
    }
}
