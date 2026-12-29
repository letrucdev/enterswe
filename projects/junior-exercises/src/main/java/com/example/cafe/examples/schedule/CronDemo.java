package com.example.cafe.examples.schedule;

import java.time.LocalDateTime;
import org.springframework.scheduling.support.CronExpression;

public class CronDemo {

    // #region cron
    public static void main(String[] args) {
        LocalDateTime now = LocalDateTime.parse("2027-03-01T09:15:00");

        System.out.println(CronExpression.parse("0 0 8 * * *").next(now));
        System.out.println(CronExpression.parse("0 */30 * * * *").next(now));
        System.out.println(CronExpression.parse("0 0 8 * * MON").next(now));
    }
    // #endregion cron
}
