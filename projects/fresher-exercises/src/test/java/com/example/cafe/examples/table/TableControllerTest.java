package com.example.cafe.examples.table;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

// #region web
@WebMvcTest(TableController.class)
class TableControllerTest {

    @Autowired
    private MockMvcTester mvc;

    @MockitoBean
    private FloorPlan floorPlan;

    @Test
    void listsFreeTables() {
        given(floorPlan.freeTables(4)).willReturn(List.of(new CafeTable(2, 4, false)));

        assertThat(mvc.get().uri("/api/tables?guests=4"))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$[0].id")
                .isEqualTo(2);
    }

    @Test
    void returns404WhenTheTableDoesNotExist() {
        given(floorPlan.setOccupied(9, true)).willReturn(Optional.empty());

        assertThat(mvc.put().uri("/api/tables/9/occupancy")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"occupied\": true}"))
                .hasStatus(HttpStatus.NOT_FOUND);
    }
}
// #endregion web
