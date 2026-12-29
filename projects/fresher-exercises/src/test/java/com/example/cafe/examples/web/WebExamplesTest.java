package com.example.cafe.examples.web;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest({HelloController.class, CupController.class, NoteController.class})
class WebExamplesTest {

    @Autowired
    private MockMvcTester mvc;

    @Test
    void saysHello() {
        assertThat(mvc.get().uri("/api/hello")).hasStatusOk().bodyText().isEqualTo("Hello");
    }

    @Test
    void readsThePathAndTheQueryString() {
        assertThat(mvc.get().uri("/api/cups/M?sugar=2")).bodyText().isEqualTo("Cup M, 2 sugar cubes");
        assertThat(mvc.get().uri("/api/cups/M")).bodyText().isEqualTo("Cup M, 0 sugar cubes");
    }

    @Test
    void createsReadsAndRemovesANote() {
        var created = mvc.post().uri("/api/notes")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"text\": \"Buy milk\"}")
                .exchange();
        assertThat(created).hasStatus(HttpStatus.CREATED);
        String location = created.getResponse().getHeader("Location");

        assertThat(mvc.get().uri(location)).bodyJson().extractingPath("$.text").isEqualTo("Buy milk");
        assertThat(mvc.delete().uri(location)).hasStatus(HttpStatus.NO_CONTENT);
        assertThat(mvc.get().uri(location)).hasStatus(HttpStatus.NOT_FOUND);
        assertThat(mvc.delete().uri(location)).hasStatus(HttpStatus.NOT_FOUND);
    }
}
