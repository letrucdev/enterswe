package com.example.cafe.examples.apidesign;

import com.example.cafe.examples.review.Review;
import com.example.cafe.examples.review.ReviewRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

public final class ReviewPaging {

    private ReviewPaging() {
    }

    // #region page
    static void printNewestTwo(ReviewRepository reviews) {
        PageRequest request = PageRequest.of(0, 2, Sort.by(Sort.Direction.DESC, "id"));
        Page<Review> page = reviews.findAll(request);

        page.getContent().forEach(review -> System.out.println(review.getContent()));
        System.out.println("Tổng: " + page.getTotalElements() + " đánh giá, " + page.getTotalPages() + " trang");
    }
    // #endregion page
}
