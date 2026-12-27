package com.example.cafe.examples.menu;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class MenuService {

    private final DrinkTable drinks;

    MenuService(DrinkTable drinks) {
        this.drinks = drinks;
    }

    // #region cached
    /** sync: when many threads miss, one asks the database and the others wait for its answer. See CacheConfig. */
    @Cacheable(cacheNames = "drinks", key = "#id", sync = true)
    public Drink get(Long id) {
        return drinks.find(id).orElseThrow();
    }

    /** Removes the entry instead of writing the new one, so two parallel changes cannot leave the older value. */
    @Transactional
    @CacheEvict(cacheNames = "drinks", key = "#id")
    public void changePrice(Long id, long price) {
        drinks.changePrice(id, price);
    }
    // #endregion cached

    Drink getWithoutCache(Long id) {
        return drinks.find(id).orElseThrow();
    }
}
