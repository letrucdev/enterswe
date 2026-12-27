package com.example.cafe.examples.review;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component
public class ReviewAccess {

    private final ReviewRepository reviews;

    public ReviewAccess(ReviewRepository reviews) {
        this.reviews = reviews;
    }

    public boolean isAuthor(Long reviewId, Authentication user) {
        return reviews.existsByIdAndAuthor(reviewId, user.getName());
    }
}
