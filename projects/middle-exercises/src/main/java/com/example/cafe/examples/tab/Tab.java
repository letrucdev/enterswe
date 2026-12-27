package com.example.cafe.examples.tab;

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
import org.springframework.data.domain.AbstractAggregateRoot;

// #region tab
/** Aggregate root: what one table has ordered. Lines change only through these methods. */
@Entity
public class Tab extends AbstractAggregateRoot<Tab> {

    private static final int MAX_LINES = 30;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int tableNo;

    private boolean closed;

    @ElementCollection
    @CollectionTable(name = "tab_line", joinColumns = @JoinColumn(name = "tab_id"))
    private List<TabLine> lines = new ArrayList<>();

    @Version
    private int version;

    protected Tab() {
        // Required by JPA.
    }

    public Tab(int tableNo) {
        this.tableNo = tableNo;
    }

    public void add(String drink, Money price, int quantity) {
        requireOpen();
        if (lines.size() == MAX_LINES) {
            throw new IllegalStateException("A tab holds at most " + MAX_LINES + " lines");
        }
        lines.add(new TabLine(drink, price, quantity));
    }

    public void close() {
        requireOpen();
        if (lines.isEmpty()) {
            throw new IllegalStateException("Nothing was ordered");
        }
        closed = true;
        registerEvent(new TabClosed(id, tableNo, total()));
    }

    public Money total() {
        return lines.stream().map(TabLine::total).reduce(Money.ZERO, Money::plus);
    }

    private void requireOpen() {
        if (closed) {
            throw new IllegalStateException("The tab is closed");
        }
    }

    public Long getId() {
        return id;
    }
}
// #endregion tab
