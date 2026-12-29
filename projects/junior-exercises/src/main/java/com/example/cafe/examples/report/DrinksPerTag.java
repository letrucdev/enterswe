package com.example.cafe.examples.report;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
public class DrinksPerTag {

    public record TagCount(String tag, long drinks) {
    }

    private final JdbcClient jdbc;

    public DrinksPerTag(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region count
    public List<TagCount> atLeast(int minimum) {
        return jdbc.sql("""
                SELECT t.name AS tag, count(*) AS drinks
                FROM tag t JOIN drink_tag dt ON dt.tag_id = t.id
                GROUP BY t.id, t.name
                HAVING count(*) >= :minimum
                ORDER BY t.name
                """)
                .param("minimum", minimum)
                .query(TagCount.class)
                .list();
    }
    // #endregion count
}
