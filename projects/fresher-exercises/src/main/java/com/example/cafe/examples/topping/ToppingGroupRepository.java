package com.example.cafe.examples.topping;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ToppingGroupRepository extends JpaRepository<ToppingGroup, Long> {

    // #region fetch
    @Query("select distinct g from ToppingGroup g left join fetch g.toppings order by g.id")
    List<ToppingGroup> findAllWithToppings();

    @EntityGraph(attributePaths = "toppings")
    List<ToppingGroup> findByName(String name);
    // #endregion fetch
}
