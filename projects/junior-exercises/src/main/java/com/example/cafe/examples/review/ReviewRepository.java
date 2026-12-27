package com.example.cafe.examples.review;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    boolean existsByIdAndAuthor(Long id, String author);
}
