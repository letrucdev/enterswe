package com.example.cafe.exceptions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.io.StringReader;
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.Test;

class OrderParserTest {

    @Test
    void readsEveryLineAndSkipsBlankOnes() {
        assertThat(OrderParser.parse(new StringReader("latte;2\n\n tea ; 1 \n")))
                .containsExactly(new OrderItem("latte", 2), new OrderItem("tea", 1));
    }

    @Test
    void reportsTheLineAndKeepsTheCause() {
        assertThatThrownBy(() -> OrderParser.parse(new StringReader("latte;2\ntea;two")))
                .isInstanceOf(InvalidOrderException.class)
                .hasMessage("Line 2 has an invalid quantity")
                .hasCauseInstanceOf(NumberFormatException.class);
        assertThatThrownBy(() -> OrderParser.parse(new StringReader("latte")))
                .isInstanceOf(InvalidOrderException.class)
                .hasMessage("Line 1 must have the form drink;quantity");
    }

    @Test
    void closesTheReaderEvenWhenALineIsWrong() {
        AtomicBoolean closed = new AtomicBoolean();
        StringReader reader = new StringReader("latte") {
            @Override
            public void close() {
                closed.set(true);
                super.close();
            }
        };
        assertThatThrownBy(() -> OrderParser.parse(reader)).isInstanceOf(InvalidOrderException.class);
        assertThat(closed).isTrue();
    }

    @Test
    void wrapsIoErrors() throws IOException {
        StringReader reader = new StringReader("latte;1");
        reader.close();
        assertThatThrownBy(() -> OrderParser.parse(reader)).isInstanceOf(java.io.UncheckedIOException.class);
    }
}
