package com.example.tickets.ticketing;

import java.util.Base64;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.keygen.Base64StringKeyGenerator;
import org.springframework.security.crypto.keygen.StringKeyGenerator;
import org.springframework.stereotype.Repository;

@Repository
class Tickets {

    /** 128 random bits. A code opens the door, so nobody may guess the next one. */
    private final StringKeyGenerator codes = codeGenerator(16);
    private final JdbcClient jdbc;

    Tickets(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    void issue(Long orderId, int seat, String customerId) {
        jdbc.sql("INSERT INTO ticket (code, order_id, seat_no, customer_id) VALUES (?, ?, ?, ?)")
                .params(codes.generateKey(), orderId, seat, customerId)
                .update();
    }

    List<Ticket> find(Long orderId, String customerId) {
        return jdbc.sql("""
                SELECT code, seat_no
                FROM ticket
                WHERE order_id = ? AND customer_id = ?
                ORDER BY seat_no
                """).params(orderId, customerId).query(Ticket.class).list();
    }

    private static StringKeyGenerator codeGenerator(int bytes) {
        // The generator refuses fewer than 32 bytes, so the code keeps the first 128 of its 256 random bits.
        StringKeyGenerator generator = new Base64StringKeyGenerator(Base64.getUrlEncoder().withoutPadding(), 32);
        int length = (bytes * 8 + 5) / 6;
        return () -> generator.generateKey().substring(0, length);
    }

    record Ticket(String code, int seatNo) {
    }
}
