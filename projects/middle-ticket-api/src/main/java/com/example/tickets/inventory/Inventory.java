package com.example.tickets.inventory;

import com.example.tickets.shared.BusinessException;
import com.example.tickets.shared.ErrorCode;
import java.util.Collection;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Component
public class Inventory {

    private final JdbcClient jdbc;

    Inventory(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void open(Long ticketTypeId, int capacity) {
        jdbc.sql("INSERT INTO ticket_stock (ticket_type_id, available) VALUES (?, ?)")
                .params(ticketTypeId, capacity)
                .update();
    }

    // #region reserve
    /** The condition and the change are one statement, so nothing can happen between them. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void reserve(Long ticketTypeId, int quantity) {
        int changed = jdbc.sql("""
                UPDATE ticket_stock
                SET available = available - :quantity
                WHERE ticket_type_id = :id AND available >= :quantity
                """)
                .param("id", ticketTypeId)
                .param("quantity", quantity)
                .update();
        if (changed == 0) {
            throw new BusinessException(ErrorCode.SOLD_OUT);
        }
    }
    // #endregion reserve

    @Transactional(propagation = Propagation.MANDATORY)
    public void release(Long ticketTypeId, int quantity) {
        jdbc.sql("UPDATE ticket_stock SET available = available + ? WHERE ticket_type_id = ?")
                .params(quantity, ticketTypeId)
                .update();
    }

    public Map<Long, Integer> available(Collection<Long> ticketTypeIds) {
        return jdbc.sql("SELECT ticket_type_id, available FROM ticket_stock WHERE ticket_type_id IN (:ids)")
                .param("ids", ticketTypeIds)
                .query(Stock.class)
                .list()
                .stream()
                .collect(Collectors.toMap(Stock::ticketTypeId, Stock::available));
    }

    record Stock(Long ticketTypeId, int available) {
    }
}
