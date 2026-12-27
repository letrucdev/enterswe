package com.example.tickets;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ModuleStructureTest {

    // #region verify
    @Test
    void modulesDependOnlyOnWhatTheyDeclare() {
        ApplicationModules.of(TicketApplication.class).verify();
    }
    // #endregion verify
}
