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
                .containsExactly("Số ly: 2", "Đóng đơn", "Không phải số: hai", "Đóng đơn");
        assertThat(of(() -> ThrowDemo.main(null))).containsExactly("Số ly phải từ 1: 0");
        assertThat(of(() -> CheckedDemo.main(null))).containsExactly("Không đọc được menu.txt");
        assertThat(of(() -> OutOfStockDemo.main(null))).containsExactly("Hết món: latte");
        assertThat(of(() -> ResourceDemo.main(null)))
                .containsExactly("Bật máy", "Pha cà phê", "Tắt máy", "Hết nước");
    }

    @Test
    void countsDrinksOfAMenuFile(@TempDir Path folder) throws IOException {
        Path menu = Files.writeString(folder.resolve("menu.txt"), "latte\n\ntrà\n");
        assertThat(SafeMenuLoader.countDrinks(menu)).isEqualTo(2);
        assertThatThrownBy(() -> SafeMenuLoader.countDrinks(folder.resolve("missing.txt")))
                .isInstanceOf(UncheckedIOException.class);
    }
}
