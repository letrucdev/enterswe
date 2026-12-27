package com.example.cafe.stocktake;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.cafe.examples.profiling.HotSpots;
import com.example.cafe.examples.profiling.StockReport;
import com.example.cafe.examples.profiling.StockReport.Line;
import com.sun.management.ThreadMXBean;
import java.lang.management.ManagementFactory;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.IntStream;
import jdk.jfr.Recording;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class StockReportTest {

    private static final int ROUNDS = 30;
    private static final List<Line> LINES = IntStream.range(0, 5_000)
            .mapToObj(i -> new Line("Chi nhánh " + i % 40, "ITEM-" + i, i))
            .toList();

    // #region record
    @Test
    void theRecordingNamesTheMethodThatAllocates(@TempDir Path folder) throws Exception {
        Path file = folder.resolve("report.jfr");
        try (Recording recording = new Recording()) {
            recording.enable("jdk.ObjectAllocationSample").withStackTrace();
            recording.start();
            // The JVM takes samples, so one short run says little.
            for (int i = 0; i < ROUNDS; i++) {
                new StockReport().print(LINES);
            }
            recording.stop();
            recording.dump(file);
        }

        assertThat(HotSpots.allocations(file, "com.example.cafe").getFirst().method())
                .isEqualTo("com.example.cafe.examples.profiling.StockReport.print");
    }
    // #endregion record

    // #region compare
    @Test
    void theFastReportSaysTheSameWithAFractionOfTheMemory() {
        assertThat(new FastStockReport().print(LINES)).isEqualTo(new StockReport().print(LINES));

        long slow = allocatedBy(() -> new StockReport().print(LINES));
        long fast = allocatedBy(() -> new FastStockReport().print(LINES));
        System.out.printf("Slow: %,d KB, fast: %,d KB%n", slow / 1024, fast / 1024);
        assertThat(fast).isLessThan(slow / 50);
    }

    private static long allocatedBy(Runnable work) {
        ThreadMXBean threads = (ThreadMXBean) ManagementFactory.getThreadMXBean();
        long before = threads.getCurrentThreadAllocatedBytes();
        work.run();
        return threads.getCurrentThreadAllocatedBytes() - before;
    }
    // #endregion compare
}
