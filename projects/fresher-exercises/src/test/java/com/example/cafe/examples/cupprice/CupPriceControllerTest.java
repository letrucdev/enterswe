package com.example.cafe.examples.cupprice;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willThrow;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import org.springframework.web.server.ResponseStatusException;

// #region get
@WebMvcTest(CupPriceController.class)
class CupPriceControllerTest {

    @Autowired
    private MockMvcTester mvc;
    @MockitoBean
    private CupPrice price;
    @MockitoBean
    private CupOrders orders;

    @Test
    void returnsTheTotalAsJson() {
        given(price.total(2, 30_000)).willReturn(60_000L);

        assertThat(mvc.get().uri("/api/cup-price?cups=2&unitPrice=30000"))
                .hasStatusOk()
                .bodyJson().extractingPath("$.total").isEqualTo(60_000);
    }
    // #endregion get

    // #region post
    @Test
    void namesEveryInvalidField() {
        assertThat(order("""
                {"cups": 0, "phone": ""}
                """))
                .hasStatus(HttpStatus.BAD_REQUEST)
                .bodyJson().extractingPath("$.errors").asMap()
                .containsOnlyKeys("cups", "phone");
    }

    @Test
    void returns409WhenTheOrderIsRefused() {
        willThrow(new ResponseStatusException(HttpStatus.CONFLICT)).given(orders).place(any());

        assertThat(order("""
                {"cups": 1, "phone": "0900000001"}
                """)).hasStatus(HttpStatus.CONFLICT);
    }

    private MvcTestResult order(String body) {
        return mvc.post().uri("/api/cup-orders")
                .contentType(MediaType.APPLICATION_JSON).content(body).exchange();
    }
    // #endregion post
}
