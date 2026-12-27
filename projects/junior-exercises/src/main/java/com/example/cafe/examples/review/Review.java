package com.example.cafe.examples.review;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String author;

    private String content;

    protected Review() {
        // Required by JPA.
    }

    public Review(String author, String content) {
        this.author = author;
        this.content = content;
    }

    public void rewrite(String newContent) {
        content = newContent;
    }

    public Long getId() {
        return id;
    }

    public String getContent() {
        return content;
    }
}
