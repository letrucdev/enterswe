package com.example.cafe.points;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cafe.IntegrationTest;
import com.example.cafe.examples.points.PointsService;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;

class PointsIT extends IntegrationTest {

    private static final String PHONE = "0900000001";

    @Autowired
    private Points points;

    @Autowired
    private PointsService inReview;

    @BeforeEach
    void members() {
        jdbc.sql("INSERT INTO member_points (phone, branch) VALUES ('0900000001', 'HANG_BAI'), ('0900000002', 'LO_SU')")
                .update();
    }

    // #region points
    @Test
    void receiptsAtTheSameMomentAllCount() throws Exception {
        List<Callable<?>> calls = new ArrayList<>();
        for (int i = 0; i < 20; i++) {
            String receipt = "R-" + i;
            calls.add(() -> {
                points.add(PHONE, receipt, 10);
                return null;
            });
        }
        together(calls);

        assertThat(balance()).isEqualTo(200);
    }

    @Test
    void aReceiptSentAgainCountsOnce() {
        points.add(PHONE, "R-1", 10);
        points.add(PHONE, "R-1", 10);

        assertThat(balance()).isEqualTo(10);
    }

    @Test
    void aFailureIsNotHidden() {
        assertThatThrownBy(() -> points.add("unknown", "R-1", 10))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void theSearchStaysInItsBranch() {
        String attack = "' OR '1%'='1";

        assertThat(inReview.search("HANG_BAI", attack)).hasSize(2);
        assertThat(points.search("HANG_BAI", attack)).isEmpty();
        assertThat(points.search("HANG_BAI", "0001")).containsExactly(PHONE);
    }
    // #endregion points

    private int balance() {
        return jdbc.sql("SELECT points FROM member_points WHERE phone = ?")
                .param(PHONE)
                .query(Integer.class)
                .single();
    }
}
