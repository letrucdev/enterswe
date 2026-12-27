package com.example.cafe.examples.tag;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import java.util.HashSet;
import java.util.Set;

@Entity
public class Drink {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    // #region tags
    @ManyToMany
    @JoinTable(
            name = "drink_tag",
            joinColumns = @JoinColumn(name = "drink_id"),
            inverseJoinColumns = @JoinColumn(name = "tag_id"))
    private Set<Tag> tags = new HashSet<>();
    // #endregion tags

    protected Drink() {
        // Required by JPA.
    }

    public Drink(String name, Set<Tag> tags) {
        this.name = name;
        this.tags.addAll(tags);
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Set<Tag> getTags() {
        return Set.copyOf(tags);
    }
}
