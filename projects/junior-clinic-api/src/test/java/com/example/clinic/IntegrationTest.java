package com.example.clinic;

import com.example.clinic.account.Account;
import com.example.clinic.account.AccountRepository;
import com.example.clinic.account.Role;
import com.example.clinic.auth.AccessTokens;
import com.example.clinic.reminder.Reminder;
import com.example.clinic.reminder.ReminderGateway;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Consumer;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/** Real HTTP layer, real security, real PostgreSQL. Only time and the message service are replaced. */
@SpringBootTest
@AutoConfigureMockMvc
@Import({TestcontainersConfiguration.class, IntegrationTest.Fakes.class})
public abstract class IntegrationTest {

    protected static final ZoneId CLINIC_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    protected static final LocalDate TODAY = LocalDate.of(2027, 3, 1);
    protected static final LocalDate TOMORROW = TODAY.plusDays(1);

    @Autowired
    protected MockMvcTester mvc;

    @Autowired
    protected JdbcClient jdbc;

    @Autowired
    protected MutableClock clock;

    @Autowired
    protected FakeReminderGateway gateway;

    @Autowired
    private AccountRepository accounts;

    @Autowired
    private AccessTokens tokens;

    @BeforeEach
    void reset() {
        jdbc.sql("TRUNCATE appointment, time_slot, login_session, account RESTART IDENTITY").update();
        clock.set(at(TODAY, "08:00"));
        gateway.reset();
    }

    protected static Instant at(LocalDate day, String time) {
        return day.atTime(LocalTime.parse(time)).atZone(CLINIC_ZONE).toInstant();
    }

    protected TestUser user(String name, Role role) {
        return new TestUser(accounts.save(new Account(name + "@example.com", "{noop}unused", name, role)));
    }

    protected Long openSlot(TestUser doctor, LocalDate day, String from, String to) {
        return jdbc.sql("""
                INSERT INTO time_slot (doctor_id, starts_at, ends_at)
                VALUES (:doctor, CAST(:from AS timestamptz), CAST(:to AS timestamptz))
                RETURNING id
                """)
                .param("doctor", doctor.id())
                .param("from", at(day, from).toString())
                .param("to", at(day, to).toString())
                .query(Long.class)
                .single();
    }

    protected Long book(TestUser patient, Long slotId) {
        return jdbc.sql("INSERT INTO appointment (slot_id, patient_id, reason) VALUES (?, ?, 'Headache') RETURNING id")
                .params(slotId, patient.id())
                .query(Long.class)
                .single();
    }

    protected MvcTestResult postAnonymously(String uri, String json) {
        return mvc.post().uri(uri).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
    }

    /** An account together with the calls made on its behalf. */
    protected class TestUser {

        private final Account account;

        TestUser(Account account) {
            this.account = account;
        }

        public Long id() {
            return account.getId();
        }

        public MvcTestResult get(String uri) {
            return mvc.get().uri(uri).header(HttpHeaders.AUTHORIZATION, bearer()).exchange();
        }

        public MvcTestResult delete(String uri) {
            return mvc.delete().uri(uri).header(HttpHeaders.AUTHORIZATION, bearer()).exchange();
        }

        public MvcTestResult post(String uri, String json) {
            return mvc.post()
                    .uri(uri)
                    .header(HttpHeaders.AUTHORIZATION, bearer())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(json)
                    .exchange();
        }

        private String bearer() {
            return "Bearer " + tokens.issueFor(account);
        }
    }

    public static class FakeReminderGateway implements ReminderGateway {

        private final List<Reminder> sent = new CopyOnWriteArrayList<>();
        private volatile Consumer<Reminder> behaviour;

        @Override
        public void send(Reminder reminder) {
            behaviour.accept(reminder);
            sent.add(reminder);
        }

        public void behave(Consumer<Reminder> newBehaviour) {
            behaviour = newBehaviour;
        }

        public List<Reminder> sent() {
            return sent;
        }

        void reset() {
            sent.clear();
            behaviour = reminder -> {};
        }
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class Fakes {

        @Bean
        @Primary
        MutableClock mutableClock() {
            return new MutableClock(at(TODAY, "08:00"), CLINIC_ZONE);
        }

        @Bean
        @Primary
        FakeReminderGateway fakeReminderGateway() {
            return new FakeReminderGateway();
        }
    }
}
