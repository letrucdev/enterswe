package com.example.cafe.menu;

import java.util.Locale;
import org.springframework.data.jpa.domain.Specification;

/** A null part does not filter. */
public record MenuFilter(String keyword, Long minPrice, Long maxPrice) {

    Specification<MenuItem> toSpecification() {
        return Specification.allOf(nameContains(), priceAtLeast(), priceAtMost());
    }

    private Specification<MenuItem> nameContains() {
        return keyword == null
                ? Specification.unrestricted()
                : (item, query, cb) ->
                        cb.like(cb.lower(item.get("name")), "%" + keyword.toLowerCase(Locale.ROOT) + "%");
    }

    private Specification<MenuItem> priceAtLeast() {
        return minPrice == null
                ? Specification.unrestricted()
                : (item, query, cb) -> cb.greaterThanOrEqualTo(item.get("price"), minPrice);
    }

    private Specification<MenuItem> priceAtMost() {
        return maxPrice == null
                ? Specification.unrestricted()
                : (item, query, cb) -> cb.lessThanOrEqualTo(item.get("price"), maxPrice);
    }
}
