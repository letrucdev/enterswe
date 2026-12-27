package com.example.cafe.sale;

import org.springframework.data.domain.Sort;

/** The only orders a client may ask for. The id at the end keeps the pages stable when values are equal. */
public enum SaleSort {
    NEWEST(Sort.by(Sort.Direction.DESC, "soldAt", "id")),
    HIGHEST_TOTAL(Sort.by(Sort.Direction.DESC, "total", "id"));

    private final Sort sort;

    SaleSort(Sort sort) {
        this.sort = sort;
    }

    Sort toSort() {
        return sort;
    }
}
