package com.example.cafe.examples.lot;

import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.resilience.annotation.Retryable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RoastingService {

    private final BeanLotRepository lots;

    public RoastingService(BeanLotRepository lots) {
        this.lots = lots;
    }

    // #region roast
    /** Each retry starts a new transaction and reads the lot again. */
    @Retryable(includes = OptimisticLockingFailureException.class, maxRetries = 5, delay = 20, jitter = 20)
    @Transactional
    public void roast(Long lotId, int grams) {
        lots.findById(lotId).orElseThrow().take(grams);
    }
    // #endregion roast
}
