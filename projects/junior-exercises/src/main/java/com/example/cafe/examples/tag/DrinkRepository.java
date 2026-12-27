package com.example.cafe.examples.tag;

import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface DrinkRepository extends JpaRepository<Drink, Long> {

    /** Counting the matches keeps the drinks that carry all the tags, not just one of them. */
    @Query("""
            select d
            from Drink d join d.tags t
            where t.name in :names
            group by d
            having count(t) = :#{#names.size()}
            order by d.name
            """)
    List<Drink> findWithAllTags(Collection<String> names);
}
