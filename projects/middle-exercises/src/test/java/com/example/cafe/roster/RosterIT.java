package com.example.cafe.roster;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

import com.example.cafe.IntegrationTest;
import java.util.List;
import java.util.concurrent.Callable;
import org.junit.jupiter.api.RepeatedTest;
import org.springframework.beans.factory.annotation.Autowired;

class RosterIT extends IntegrationTest {

    @Autowired
    private RosterService service;

    // #region skew
    @RepeatedTest(20)
    void twoBaristasCannotBothLeave() throws Exception {
        jdbc.sql("INSERT INTO barista VALUES ('An', true), ('Binh', true)").update();

        List<Boolean> left = together(List.of(leaves("An"), leaves("Binh")));

        assertThat(left).containsExactlyInAnyOrder(true, false);
        assertThat(jdbc.sql("SELECT count(*) FROM barista WHERE on_duty").query(Long.class).single()).isEqualTo(1);
    }
    // #endregion skew

    @RepeatedTest(1)
    void theLastOneStays() {
        jdbc.sql("INSERT INTO barista VALUES ('An', true), ('Binh', false)").update();

        assertThatIllegalStateException().isThrownBy(() -> service.leave("An"));
    }

    private Callable<Boolean> leaves(String name) {
        return () -> {
            try {
                service.leave(name);
                return true;
            } catch (IllegalStateException ex) {
                return false;
            }
        };
    }
}
