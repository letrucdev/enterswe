package com.example.cafe.roster;

import org.springframework.dao.ConcurrencyFailureException;
import org.springframework.resilience.annotation.Retryable;
import org.springframework.stereotype.Service;

@Service
class RosterService {

    private final Roster roster;

    RosterService(Roster roster) {
        this.roster = roster;
    }

    // #region retry
    /** Outside the transaction: every attempt needs a new one, which reads the data again. */
    @Retryable(includes = ConcurrencyFailureException.class, maxRetries = 3, delay = 20, jitter = 10)
    public void leave(String name) {
        roster.leave(name);
    }
    // #endregion retry
}
