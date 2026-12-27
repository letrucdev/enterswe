package com.example.cafe.member;

import com.example.cafe.examples.outbox.Outbox;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class MemberService {

    private final JdbcClient jdbc;
    private final Outbox outbox;

    MemberService(JdbcClient jdbc, Outbox outbox) {
        this.jdbc = jdbc;
        this.outbox = outbox;
    }

    // #region join
    @Transactional
    public long join(String email) {
        long id = jdbc.sql("INSERT INTO member (email) VALUES (?) RETURNING id")
                .param(email)
                .query(Long.class)
                .single();
        // No email address in the message: whoever needs it can ask for it.
        outbox.add("members", id, new MemberJoined(id));
        return id;
    }
    // #endregion join

    record MemberJoined(long memberId) {
    }
}
