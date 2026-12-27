package com.example.cafe.examples.profiling;

import java.util.List;

/** Prints the stock of all branches. Correct, but slow with many lines. */
public class StockReport {

    public record Line(String branch, String item, int grams) {
    }

    // #region slow
    public String print(List<Line> lines) {
        String report = "";
        for (Line line : lines) {
            report += format(line);
        }
        return report;
    }

    private String format(Line line) {
        return line.branch().replaceAll("\\s+", "_") + ";" + line.item() + ";" + line.grams() + "\n";
    }
    // #endregion slow
}
