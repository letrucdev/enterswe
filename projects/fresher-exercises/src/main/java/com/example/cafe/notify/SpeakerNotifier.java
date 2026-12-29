package com.example.cafe.notify;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class SpeakerNotifier implements Notifier {

    private static final Logger log = LoggerFactory.getLogger(SpeakerNotifier.class);

    @Override
    public void send(String message) {
        log.info("Speaker: {}", message);
    }
}
