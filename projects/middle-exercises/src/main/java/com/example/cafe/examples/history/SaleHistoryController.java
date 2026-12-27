package com.example.cafe.examples.history;

import com.example.cafe.examples.history.SaleHistory.Position;
import com.example.cafe.examples.history.SaleHistory.Sale;
import java.time.Instant;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
class SaleHistoryController {

    private static final int SIZE = 20;

    private final SaleHistory history;

    SaleHistoryController(SaleHistory history) {
        this.history = history;
    }

    @GetMapping("/sales")
    List<Sale> after(
            @RequestParam String branch,
            @RequestParam(required = false) Instant paidAt,
            @RequestParam(defaultValue = "0") long id) {
        return history.after(branch, paidAt == null ? null : new Position(paidAt, id), SIZE);
    }

    @GetMapping("/sales/pages/{page}")
    List<Sale> page(@RequestParam String branch, @PathVariable int page) {
        return history.page(branch, page, SIZE);
    }
}
