package com.example.cafe.examples.lot;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.SequenceGenerator;
import jakarta.persistence.Version;

@Entity
public class BeanLot {

    // #region id
    /** Hibernate takes 50 ids at a time from the sequence, so it can send the inserts as one batch. */
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "bean_lot_seq")
    @SequenceGenerator(name = "bean_lot_seq", sequenceName = "bean_lot_seq", allocationSize = 50)
    private Long id;
    // #endregion id

    private String origin;

    private int grams;

    // #region version
    @Version
    private int version;

    public void take(int amount) {
        if (amount > grams) {
            throw new IllegalArgumentException("Not enough beans");
        }
        grams -= amount;
    }
    // #endregion version

    protected BeanLot() {
        // Required by JPA.
    }

    public BeanLot(String origin, int grams) {
        this.origin = origin;
        this.grams = grams;
    }

    public Long getId() {
        return id;
    }

    public int getGrams() {
        return grams;
    }
}
