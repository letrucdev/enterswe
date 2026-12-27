package com.example.cafe.examples.history;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class RecipeSearch {

    private final JdbcClient jdbc;

    RecipeSearch(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region search
    /** websearch_to_tsquery never fails on what people type, unlike to_tsquery. */
    List<String> find(String words) {
        return jdbc.sql("""
                SELECT name
                FROM recipe, websearch_to_tsquery('simple', unaccent(:words)) AS query
                WHERE search @@ query
                ORDER BY ts_rank(search, query) DESC, id
                LIMIT 20
                """).param("words", words).query(String.class).list();
    }
    // #endregion search
}
