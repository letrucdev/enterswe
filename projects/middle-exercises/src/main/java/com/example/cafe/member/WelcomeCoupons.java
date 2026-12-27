package com.example.cafe.member;

import com.example.cafe.member.MemberService.MemberJoined;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
class WelcomeCoupons {

    private final JdbcClient jdbc;

    WelcomeCoupons(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region listen
    /** Needs no table of processed messages: a member has at most one welcome coupon, and the database knows it. */
    @KafkaListener(topics = "members", groupId = "welcome-coupons")
    void on(MemberJoined joined) {
        jdbc.sql("INSERT INTO coupon (member_id, kind) VALUES (?, 'WELCOME') ON CONFLICT DO NOTHING")
                .param(joined.memberId())
                .update();
    }
    // #endregion listen
}
