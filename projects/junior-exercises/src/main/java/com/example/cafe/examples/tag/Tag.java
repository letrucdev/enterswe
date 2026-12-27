package com.example.cafe.examples.tag;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Tag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    protected Tag() {
        // Required by JPA.
    }

    public Tag(String name) {
        this.name = name;
    }

    public String getName() {
        return name;
    }
}
