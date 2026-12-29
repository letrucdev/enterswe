package com.example.cafe.review;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import com.example.cafe.review.ReviewList.Position;
import com.example.cafe.review.ReviewList.Review;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

class ReviewIT extends IntegrationTest {

    @Autowired
    private ReviewList reviews;

    @BeforeEach
    void addReviews() {
        jdbc.sql("""
                INSERT INTO review (drink, rating, comment) VALUES
                    ('White coffee', 5, 'Rich brûlée smell'), ('White coffee', 3, 'A bit too much crème'),
                    ('White coffee', 5, 'Brûlée smell, nice crème'), ('White coffee', 5, 'Tasty'),
                    ('White coffee', 1, 'Cold'), ('Peach tea', 5, 'Smells like brûlée')
                """).update();
    }

    // #region walk
    @Test
    void everyReviewAppearsOnceAcrossThePages() {
        List<Long> seen = new ArrayList<>();
        Position last = null;
        List<Review> page;
        while (!(page = reviews.best("White coffee", "", last, 2)).isEmpty()) {
            page.forEach(review -> seen.add(review.id()));
            last = page.getLast().position();
        }

        assertThat(seen).containsExactly(4L, 3L, 1L, 2L, 5L);
    }
    // #endregion walk

    @Test
    void searchKeepsTheOrder() {
        assertThat(reviews.best("White coffee", "creme", null, 10)).extracting(Review::id).containsExactly(3L, 2L);
        assertThat(reviews.best("White coffee", "brulee", new Position(5, 3), 10))
                .extracting(Review::id).containsExactly(1L);
    }
}
