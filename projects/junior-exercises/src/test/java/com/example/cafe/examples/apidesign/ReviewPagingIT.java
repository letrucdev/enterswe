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
        reviews.save(new Review("an", "Tasty"));
        reviews.save(new Review("binh", "A bit sweet"));
        reviews.save(new Review("chi", "Will come back"));

        ReviewPaging.printNewestTwo(reviews);

        assertThat(output).contains("Total: 3 reviews, 2 pages").containsSubsequence("Will come back", "A bit sweet");
    }
}
