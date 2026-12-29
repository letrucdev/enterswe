package com.example.cafe.examples.exceptions;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class CheckedDemo {

    // #region main
    static String readMenu(Path file) throws IOException {
        return Files.readString(file);
    }

    public static void main(String[] args) {
        try {
            System.out.println(readMenu(Path.of("menu.txt")));
        } catch (IOException exception) {
            System.out.println("Không đọc được " + exception.getMessage());
        }
    }
    // #endregion main
}
