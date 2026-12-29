package com.example.cafe.menu;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@WebMvcTest(DrinkController.class)
@Import(DrinkCatalog.class)
class DrinkControllerTest {

    @Autowired
    private MockMvcTester mvc;

    @Test
    void createdDrinkCanBeReadThenRemoved() {
        var created = mvc.post().uri("/api/drinks")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\": \"Peach tea\", \"price\": 45000}")
                .exchange();
        assertThat(created).hasStatus(HttpStatus.CREATED);
        String location = created.getResponse().getHeader("Location");

        assertThat(mvc.get().uri(location)).hasStatusOk().bodyJson().extractingPath("$.price").isEqualTo(45000);
        assertThat(mvc.delete().uri(location)).hasStatus(HttpStatus.NO_CONTENT);
        assertThat(mvc.get().uri(location)).hasStatus(HttpStatus.NOT_FOUND);
    }
}
