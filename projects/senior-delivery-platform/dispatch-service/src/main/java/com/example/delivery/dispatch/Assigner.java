package com.example.delivery.dispatch;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class Assigner {

    private static final int MAX_PER_RUN = 500;

    private final JobService jobs;

    Assigner(JobService jobs) {
        this.jobs = jobs;
    }

    /** One short transaction per job. A long one would keep customers from cancelling. */
    @Scheduled(fixedDelayString = "${dispatch.assign-interval:500ms}")
    public void run() {
        for (int i = 0; i < MAX_PER_RUN; i++) {
            try {
                if (!jobs.assignNext()) {
                    return;
                }
            } catch (DuplicateKeyException ex) {
                // Another instance gave this courier a job a moment ago. Look again.
            }
        }
    }
}
