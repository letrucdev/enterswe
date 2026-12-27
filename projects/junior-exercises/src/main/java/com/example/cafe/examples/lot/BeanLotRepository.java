package com.example.cafe.examples.lot;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface BeanLotRepository extends JpaRepository<BeanLot, Long> {

    @Query("""
            select new com.example.cafe.examples.lot.LotSummary(l.origin, count(l), sum(l.grams))
            from BeanLot l
            group by l.origin
            order by l.origin
            """)
    List<LotSummary> summarize();
}
