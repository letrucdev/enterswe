package com.example.cafe.examples.remote;

import org.springframework.web.client.RestClient;

public class StatusDemo {

    // #region status
    public static void main(String[] args) {
        try (Supplier supplier = Supplier.start()) {
            RestClient.create(supplier.url()).get().uri("/beans/unknown")
                    .retrieve()
                    .onStatus(status -> status.value() == 404, (request, response) -> {
                        throw new IllegalStateException("Không có loại hạt này");
                    })
                    .body(String.class);
        } catch (IllegalStateException ex) {
            System.out.println(ex.getMessage());
        }
    }
    // #endregion status
}
