package com.example.cafe.examples.jpabasics;

import com.example.cafe.examples.lot.BeanLot;
import org.springframework.data.jpa.domain.Specification;

public final class LotSpecs {

    private LotSpecs() {
    }

    // #region specs
    static Specification<BeanLot> from(String origin) {
        return (lot, query, cb) -> cb.equal(lot.get("origin"), origin);
    }

    static Specification<BeanLot> atLeast(int grams) {
        return (lot, query, cb) -> cb.greaterThanOrEqualTo(lot.get("grams"), grams);
    }
    // #endregion specs
}
