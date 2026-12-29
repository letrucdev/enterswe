package com.example.cafe.examples.exceptions;

import static com.example.cafe.Output.of;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class ExceptionsExamplesTest {

    @Test
    void uncaughtExceptionStopsTheMethods() {
        assertThatThrownBy(() -> of(() -> BadQuantity.main(null))).isInstanceOf(NumberFormatException.class);
    }

    @Test
    void printsValues() {
        assertThat(of(() -> TryCatch.main(null)))
                .containsExactly("Cups: 2", "Order closed", "Not a number: two", "Order closed");
        assertThat(of(() -> ThrowDemo.main(null))).containsExactly("Cups must be at least 1: 0");
        assertThat(of(() -> CheckedDemo.main(null))).containsExactly("Could not read menu.txt");
        assertThat(of(() -> OutOfStockDemo.main(null))).containsExactly("Sold out: latte");
        assertThat(of(() -> ResourceDemo.main(null)))
                .containsExactly("Machine on", "Making coffee", "Machine off", "Out of water");
    }

    @Test
    void countsDrinksOfAMenuFile(@TempDir Path folder) throws IOException {
        Path menu = Files.writeString(folder.resolve("menu.txt"), "latte\n\ntea\n");
        assertThat(SafeMenuLoader.countDrinks(menu)).isEqualTo(2);
        assertThatThrownBy(() -> SafeMenuLoader.countDrinks(folder.resolve("missing.txt")))
                .isInstanceOf(UncheckedIOException.class);
    }
}
