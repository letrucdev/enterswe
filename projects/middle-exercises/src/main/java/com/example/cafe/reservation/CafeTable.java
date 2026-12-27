package com.example.cafe.reservation;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Version;
import java.util.ArrayList;
import java.util.List;

// #region table
/** The rule "no two reservations overlap" needs all reservations of a table, so the table is the aggregate root. */
@Entity
public class CafeTable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int seats;

    @ElementCollection
    @CollectionTable(name = "reservation", joinColumns = @JoinColumn(name = "table_id"))
    private List<Reservation> reservations = new ArrayList<>();

    /** Two parallel reservations both change this number, so the second one fails. */
    @Version
    private int version;

    protected CafeTable() {
        // Required by JPA.
    }

    public CafeTable(int seats) {
        this.seats = seats;
    }

    public void reserve(String guest, int people, TimeWindow window) {
        if (people > seats) {
            throw new IllegalStateException("The table has only " + seats + " seats");
        }
        if (reservations.stream().anyMatch(reservation -> reservation.window().overlaps(window))) {
            throw new IllegalStateException("The table is taken at that time");
        }
        reservations.add(new Reservation(guest, window));
    }

    public Long getId() {
        return id;
    }
}
// #endregion table
