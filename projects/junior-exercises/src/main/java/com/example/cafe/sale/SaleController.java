package com.example.cafe.sale;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SaleController {

    private static final int MAX_SIZE = 100;

    private final SaleRepository sales;

    public SaleController(SaleRepository sales) {
        this.sales = sales;
    }

    @GetMapping("/sales")
    SalePage search(
            @RequestParam(required = false) SaleStatus status,
            @RequestParam(defaultValue = "NEWEST") SaleSort sort,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(MAX_SIZE) int size) {
        PageRequest request = PageRequest.of(page, size, sort.toSort());
        return SalePage.of(status == null ? sales.findAll(request) : sales.findByStatus(status, request));
    }

    record SaleItem(Long id, Instant soldAt, SaleStatus status, long total) {
    }

    record SalePage(List<SaleItem> items, long totalItems, int totalPages) {

        static SalePage of(Page<Sale> page) {
            List<SaleItem> items = page.map(
                            sale -> new SaleItem(sale.getId(), sale.getSoldAt(), sale.getStatus(), sale.getTotal()))
                    .getContent();
            return new SalePage(items, page.getTotalElements(), page.getTotalPages());
        }
    }
}
