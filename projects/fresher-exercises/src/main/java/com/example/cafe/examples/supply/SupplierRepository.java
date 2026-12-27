package com.example.cafe.examples.supply;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface SupplierRepository extends JpaRepository<Supplier, Long> {

    @Query("select distinct s from Supplier s left join fetch s.ingredients order by s.id")
    List<Supplier> findAllWithIngredients();
}
