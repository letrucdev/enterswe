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
                    ('Bạc xỉu', 5, 'Rất thơm'), ('Bạc xỉu', 3, 'Hơi ngọt'), ('Bạc xỉu', 5, 'Thơm, vừa ngọt'),
                    ('Bạc xỉu', 5, 'Ngon'), ('Bạc xỉu', 1, 'Nguội'), ('Trà đào', 5, 'Thơm mùi sả')
                """).update();
    }

    // #region walk
    @Test
    void everyReviewAppearsOnceAcrossThePages() {
        List<Long> seen = new ArrayList<>();
        Position last = null;
        List<Review> page;
        while (!(page = reviews.best("Bạc xỉu", "", last, 2)).isEmpty()) {
            page.forEach(review -> seen.add(review.id()));
            last = page.getLast().position();
        }

        assertThat(seen).containsExactly(4L, 3L, 1L, 2L, 5L);
    }
    // #endregion walk

    @Test
    void searchKeepsTheOrder() {
        assertThat(reviews.best("Bạc xỉu", "ngot", null, 10)).extracting(Review::id).containsExactly(3L, 2L);
        assertThat(reviews.best("Bạc xỉu", "thom", new Position(5, 3), 10)).extracting(Review::id).containsExactly(1L);
    }
}
