package com.example.clinic.account;

import com.example.clinic.account.StaffRequest.StaffRole;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.validation.annotation.Validated;

/** Someone has to create the first staff account. Set both properties once, then remove them. */
@Component
@ConditionalOnProperty("clinic.first-receptionist.email")
class FirstReceptionist implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(FirstReceptionist.class);

    private final AccountRepository accounts;
    private final StaffCreator creator;
    private final StaffRequest request;

    FirstReceptionist(
            AccountRepository accounts,
            StaffCreator creator,
            @Value("${clinic.first-receptionist.email}") String email,
            @Value("${clinic.first-receptionist.password}") String password) {
        this.accounts = accounts;
        this.creator = creator;
        this.request = new StaffRequest(email, password, "Receptionist", StaffRole.RECEPTIONIST);
    }

    @Override
    public void run(ApplicationArguments args) {
        if (accounts.existsByEmail(Account.normalizeEmail(request.email()))) {
            return;
        }
        creator.create(request);
        log.info("Created the first receptionist account");
    }

    /** Applies the same rules as the endpoint. */
    @Component
    @Validated
    static class StaffCreator {

        private final AccountService service;

        StaffCreator(AccountService service) {
            this.service = service;
        }

        void create(@Valid StaffRequest request) {
            service.createStaff(request);
        }
    }
}
