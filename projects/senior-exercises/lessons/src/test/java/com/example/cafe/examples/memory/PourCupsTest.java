package com.example.cafe.examples.memory;

import static org.assertj.core.api.Assertions.assertThat;

import com.sun.management.ThreadMXBean;
import java.lang.management.ManagementFactory;
import org.junit.jupiter.api.Test;

class PourCupsTest {

    @Test
    void almostEverythingIsGarbage() {
        ThreadMXBean threads = (ThreadMXBean) ManagementFactory.getThreadMXBean();
        long before = threads.getCurrentThreadAllocatedBytes();

        assertThat(PourCups.pour(10_000)).hasSize(20);
        assertThat(threads.getCurrentThreadAllocatedBytes() - before).isGreaterThan(1_000_000_000);
    }
}
