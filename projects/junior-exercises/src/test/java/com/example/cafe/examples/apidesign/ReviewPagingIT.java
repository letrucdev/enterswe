package com.example.cafe.examples.apidesign;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.IntegrationTest;
import com.example.cafe.examples.review.Review;
import com.example.cafe.examples.review.ReviewRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class ReviewPagingIT extends IntegrationTest {

    @Autowired
    private ReviewRepository reviews;

    @Test
    void printsTheNewestTwoAndTheTotals(CapturedOutput output) {
        reviews.save(new Review("an", "Ngon"));
        reviews.save(new Review("binh", "Hơi ngọt"));
        reviews.save(new Review("chi", "Sẽ quay lại"));

        ReviewPaging.printNewestTwo(reviews);

        assertThat(output).contains("Tổng: 3 đánh giá, 2 trang").containsSubsequence("Sẽ quay lại", "Hơi ngọt");
    }
}
