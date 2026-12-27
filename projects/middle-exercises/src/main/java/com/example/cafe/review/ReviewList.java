package com.example.cafe.review;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class ReviewList {

    private static final Position START = new Position(Integer.MAX_VALUE, Long.MAX_VALUE);

    private final JdbcClient jdbc;

    ReviewList(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region best
    /** Best first. Many reviews have the same rating, so the id decides between them. */
    List<Review> best(String drink, String words, Position last, int size) {
        Position start = last == null ? START : last;
        return jdbc.sql("""
                SELECT id, rating, comment
                FROM review
                WHERE drink = :drink
                  AND (rating, id) < (:rating, :id)
                  AND (:words = '' OR search @@ websearch_to_tsquery('simple', unaccent(:words)))
                ORDER BY rating DESC, id DESC
                LIMIT :size
                """)
                .param("drink", drink)
                .param("rating", start.rating())
                .param("id", start.id())
                .param("words", words)
                .param("size", size)
                .query(Review.class)
                .list();
    }
    // #endregion best

    record Position(int rating, long id) {
    }

    record Review(long id, int rating, String comment) {

        Position position() {
            return new Position(rating, id);
        }
    }
}
