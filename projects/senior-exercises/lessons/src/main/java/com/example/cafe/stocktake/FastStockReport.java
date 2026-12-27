package com.example.cafe.stocktake;

import com.example.cafe.examples.profiling.StockReport.Line;
import java.util.List;
import java.util.regex.Pattern;

/** The same text as StockReport. */
class FastStockReport {

    private static final Pattern SPACES = Pattern.compile("\\s+");
    private static final int USUAL_LENGTH = 40;

    // #region fast
    String print(List<Line> lines) {
        StringBuilder report = new StringBuilder(lines.size() * USUAL_LENGTH);
        for (Line line : lines) {
            report.append(SPACES.matcher(line.branch()).replaceAll("_"))
                    .append(';')
                    .append(line.item())
                    .append(';')
                    .append(line.grams())
                    .append('\n');
        }
        return report.toString();
    }
    // #endregion fast
}
