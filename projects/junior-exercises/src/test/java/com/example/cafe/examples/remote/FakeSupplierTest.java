package com.example.cafe.examples.remote;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class FakeSupplierTest {

    // #region fake
    @Test
    void answersWithoutANetwork() {
        RestClient.Builder builder = RestClient.builder().baseUrl("http://supplier.test");
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("http://supplier.test/stock"))
                .andRespond(withSuccess("12", MediaType.APPLICATION_JSON));

        Integer stock = builder.build().get().uri("/stock").retrieve().body(Integer.class);

        assertThat(stock).isEqualTo(12);
        server.verify();
    }
    // #endregion fake
}
