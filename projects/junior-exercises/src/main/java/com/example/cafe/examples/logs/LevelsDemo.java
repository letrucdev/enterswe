package com.example.cafe.examples.logs;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;

public class LevelsDemo {

    private static final Logger log = LoggerFactory.getLogger(LevelsDemo.class);

    // #region levels
    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(LevelsDemo.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        app.setLogStartupInfo(false);
        try (var context = app.run(args)) {
            log.debug("Đang đọc đơn {}", 42);
            log.info("Đơn {} đã thanh toán", 42);
            log.warn("Máy in trả lời chậm");
            log.error("Không in được đơn {}", 42);
        }
    }
    // #endregion levels
}
