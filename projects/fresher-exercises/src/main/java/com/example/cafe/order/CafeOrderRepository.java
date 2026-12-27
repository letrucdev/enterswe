package com.example.cafe.order;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CafeOrderRepository extends JpaRepository<CafeOrder, Long> {

    /** Loads the lines in the same query, so reading them later sends no extra SQL. */
    @EntityGraph(attributePaths = "lines")
    List<CafeOrder> findByCustomerNameOrderById(String customerName);
}
