package com.example.cafe.member;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.awaitility.Awaitility.await;

import com.example.cafe.IntegrationTest;
import com.example.cafe.examples.outbox.OutboxRelay;
import com.example.cafe.member.MemberService.MemberJoined;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DuplicateKeyException;

class MemberIT extends IntegrationTest {

    @Autowired
    private MemberService members;

    @Autowired
    private WelcomeCoupons coupons;

    @Autowired
    private OutboxRelay relay;

    // #region coupon
    @Test
    void aNewMemberGetsOneCoupon() {
        long id = members.join("an@example.com");
        relay.relay();
        await().untilAsserted(() -> assertThat(couponsOf(id)).isEqualTo(1));

        // The same message once more.
        coupons.on(new MemberJoined(id));

        assertThat(couponsOf(id)).isEqualTo(1);
    }

    @Test
    void aFailedSignUpSendsNothing() {
        members.join("an@example.com");
        assertThatThrownBy(() -> members.join("an@example.com")).isInstanceOf(DuplicateKeyException.class);

        assertThat(jdbc.sql("SELECT count(*) FROM outbox_message").query(Long.class).single()).isEqualTo(1);
    }
    // #endregion coupon

    private long couponsOf(long memberId) {
        return jdbc.sql("SELECT count(*) FROM coupon WHERE member_id = ?").param(memberId).query(Long.class).single();
    }
}
