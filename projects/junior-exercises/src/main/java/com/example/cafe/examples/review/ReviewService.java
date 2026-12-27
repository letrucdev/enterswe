package com.example.cafe.examples.review;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReviewService {

    private final ReviewRepository reviews;

    public ReviewService(ReviewRepository reviews) {
        this.reviews = reviews;
    }

    // #region rules
    /** Only the author may change the words. Not even the manager. */
    @PreAuthorize("@reviewAccess.isAuthor(#id, authentication)")
    @Transactional
    public void rewrite(Long id, String content) {
        reviews.findById(id).orElseThrow().rewrite(content);
    }

    @PreAuthorize("hasRole('MANAGER') or @reviewAccess.isAuthor(#id, authentication)")
    @Transactional
    public void delete(Long id) {
        reviews.deleteById(id);
    }
    // #endregion rules
}
