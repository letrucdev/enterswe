package com.example.cafe.examples.profiling;

import java.io.IOException;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import jdk.jfr.consumer.RecordedEvent;
import jdk.jfr.consumer.RecordedFrame;
import jdk.jfr.consumer.RecordingFile;

/** Reads a recording of the JDK Flight Recorder: which of our methods allocates how much? */
public final class HotSpots {

    private static final String ALLOCATION = "jdk.ObjectAllocationSample";

    private HotSpots() {
    }

    public record Spot(String method, long bytes) {
    }

    // #region read
    /** Blames the first method of our own code, not the class of the JDK that did the work for it. */
    public static List<Spot> allocations(Path recording, String ownPackage) throws IOException {
        Map<String, Long> bytes = new HashMap<>();
        for (RecordedEvent event : RecordingFile.readAllEvents(recording)) {
            if (!event.getEventType().getName().equals(ALLOCATION) || event.getStackTrace() == null) {
                continue;
            }
            event.getStackTrace().getFrames().stream()
                    .map(RecordedFrame::getMethod)
                    .filter(method -> method.getType().getName().startsWith(ownPackage))
                    .findFirst()
                    .ifPresent(method -> bytes.merge(
                            method.getType().getName() + "." + method.getName(), event.getLong("weight"), Long::sum));
        }
        return bytes.entrySet().stream()
                .map(entry -> new Spot(entry.getKey(), entry.getValue()))
                .sorted(Comparator.comparingLong(Spot::bytes).reversed())
                .toList();
    }
    // #endregion read
}
