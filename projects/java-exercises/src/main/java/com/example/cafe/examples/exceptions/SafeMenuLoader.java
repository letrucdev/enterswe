package com.example.cafe.examples.exceptions;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class SafeMenuLoader {

    // #region loader
    static int countDrinks(Path file) {
        try (BufferedReader reader = Files.newBufferedReader(file)) {
            int count = 0;
            String line = reader.readLine();
            while (line != null) {
                if (!line.isBlank()) {
                    count++;
                }
                line = reader.readLine();
            }
            return count;
        } catch (IOException exception) {
            throw new UncheckedIOException("Không đọc được menu " + file, exception);
        }
    }
    // #endregion loader
}
