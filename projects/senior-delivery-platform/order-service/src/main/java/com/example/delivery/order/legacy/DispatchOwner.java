package com.example.delivery.order.legacy;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Who looks for couriers. One row in the database, so all instances change their mind at the same moment (ADR 0003). */
@Component
@ConditionalOnLegacyDispatch
@Transactional(propagation = Propagation.MANDATORY)
public class DispatchOwner {

    private final JdbcClient jdbc;

    DispatchOwner(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // #region owner
    /** The answer stays true until the transaction ends: the shared lock keeps {@link #handOver} waiting. */
    public boolean isLocal() {
        return jdbc.sql("SELECT owner FROM dispatch_owner FOR SHARE").query(String.class).single().equals("LOCAL");
    }

    /** Waits for every transaction that saw LOCAL. @return false when it was handed over before */
    public boolean handOver() {
        return jdbc.sql("UPDATE dispatch_owner SET owner = 'REMOTE' WHERE owner = 'LOCAL'").update() == 1;
    }
    // #endregion owner
}
