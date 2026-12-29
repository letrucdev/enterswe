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
        old.save("Hang Bai", EARLY);
    }

    // #region together
    /** During a rolling update both versions serve customers, and each reads what the other wrote. */
    @Test
    void bothVersionsWorkInTheMiddle() {
        migrateTo("3");

        assertThat(current.of("Hang Bai")).isEqualTo(EARLY);

        current.save("Hang Bai", LATE);
        assertThat(old.of("Hang Bai")).isEqualTo(LATE);

        old.save("Hang Bai", EARLY);
        assertThat(current.of("Hang Bai")).isEqualTo(EARLY);

        current.save("Trang Tien", LATE);
        assertThat(old.of("Trang Tien")).isEqualTo(LATE);
        old.save("Lo Su", EARLY);
        assertThat(current.of("Lo Su")).isEqualTo(EARLY);
    }

    /** The first step is done, the copy is not. Saving a form without changing it is the case that is easy to forget. */
    @Test
    void theOldVersionMaySaveUnchangedHoursBeforeTheCopy() {
        migrateTo("2");

        old.save("Hang Bai", EARLY);

        assertThat(old.of("Hang Bai")).isEqualTo(EARLY);
        assertThat(current.of("Hang Bai")).isEqualTo(EARLY);
    }

    @Test
    void theOldVersionMustBeGoneBeforeTheLastStep() {
        migrateTo("4");

        assertThat(current.of("Hang Bai")).isEqualTo(EARLY);
        assertThatThrownBy(() -> old.of("Hang Bai")).isInstanceOf(DataAccessException.class);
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
