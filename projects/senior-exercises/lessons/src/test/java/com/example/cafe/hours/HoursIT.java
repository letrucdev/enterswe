package com.example.cafe.hours;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.cafe.ContainerInfrastructure;
import java.time.LocalTime;
import javax.sql.DataSource;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest(properties = {"spring.flyway.enabled=false", "spring.datasource.hikari.schema=hours"})
@Import(ContainerInfrastructure.class)
class HoursIT {

    private static final BranchHours EARLY = new BranchHours(LocalTime.of(7, 0), LocalTime.of(22, 0));
    private static final BranchHours LATE = new BranchHours(LocalTime.of(9, 30), LocalTime.of(23, 30));

    @Autowired
    private DataSource database;

    @Autowired
    private JdbcClient jdbc;

    private Branches old;
    private Branches current;

    @BeforeEach
    void startAgain() {
        jdbc.sql("DROP SCHEMA IF EXISTS hours CASCADE").update();
        old = new OldBranches(jdbc);
        current = new NewBranches(jdbc);
        migrateTo("1");
        old.save("Hàng Bài", EARLY);
    }

    // #region together
    /** During a rolling update both versions serve customers, and each reads what the other wrote. */
    @Test
    void bothVersionsWorkInTheMiddle() {
        migrateTo("3");

        assertThat(current.of("Hàng Bài")).isEqualTo(EARLY);

        current.save("Hàng Bài", LATE);
        assertThat(old.of("Hàng Bài")).isEqualTo(LATE);

        old.save("Hàng Bài", EARLY);
        assertThat(current.of("Hàng Bài")).isEqualTo(EARLY);

        current.save("Tràng Tiền", LATE);
        assertThat(old.of("Tràng Tiền")).isEqualTo(LATE);
        old.save("Lò Sũ", EARLY);
        assertThat(current.of("Lò Sũ")).isEqualTo(EARLY);
    }

    /** The first step is done, the copy is not. Saving a form without changing it is the case that is easy to forget. */
    @Test
    void theOldVersionMaySaveUnchangedHoursBeforeTheCopy() {
        migrateTo("2");

        old.save("Hàng Bài", EARLY);

        assertThat(old.of("Hàng Bài")).isEqualTo(EARLY);
        assertThat(current.of("Hàng Bài")).isEqualTo(EARLY);
    }

    @Test
    void theOldVersionMustBeGoneBeforeTheLastStep() {
        migrateTo("4");

        assertThat(current.of("Hàng Bài")).isEqualTo(EARLY);
        assertThatThrownBy(() -> old.of("Hàng Bài")).isInstanceOf(DataAccessException.class);
    }
    // #endregion together

    private void migrateTo(String version) {
        Flyway.configure()
                .dataSource(database)
                .schemas("hours")
                .locations("classpath:db/hours")
                .target(version)
                .load()
                .migrate();
    }
}
