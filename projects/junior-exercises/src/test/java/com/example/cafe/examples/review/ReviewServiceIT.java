package com.example.cafe.examples.review;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cafe.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.test.context.support.WithMockUser;

class ReviewServiceIT extends IntegrationTest {

    @Autowired
    private ReviewService service;

    @Autowired
    private ReviewRepository reviews;

    private Long id;

    @BeforeEach
    void createReview() {
        id = reviews.save(new Review("an", "Ngon")).getId();
    }

    // #region rules
    @Test
    @WithMockUser("an")
    void theAuthorRewritesAReview() {
        service.rewrite(id, "Rất ngon");

        assertThat(reviews.findById(id).orElseThrow().getContent()).isEqualTo("Rất ngon");
    }

    @Test
    @WithMockUser(username = "boss", roles = "MANAGER")
    void theManagerDeletesButDoesNotRewrite() {
        assertThatThrownBy(() -> service.rewrite(id, "Tuyệt vời")).isInstanceOf(AccessDeniedException.class);

        service.delete(id);

        assertThat(reviews.existsById(id)).isFalse();
    }

    @Test
    @WithMockUser("binh")
    void anotherCustomerDoesNeither() {
        assertThatThrownBy(() -> service.rewrite(id, "Dở")).isInstanceOf(AccessDeniedException.class);
        assertThatThrownBy(() -> service.delete(id)).isInstanceOf(AccessDeniedException.class);
    }
    // #endregion rules
}
