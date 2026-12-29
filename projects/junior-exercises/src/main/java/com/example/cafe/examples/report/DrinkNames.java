package com.example.cafe.examples.report;

import com.example.cafe.examples.tag.Drink;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

// #region query
public interface DrinkNames extends Repository<Drink, Long> {

    @Query("select d.name from Drink d join d.tags t where t.name = :tag order by d.name")
    List<String> withTag(String tag);
}
// #endregion query
