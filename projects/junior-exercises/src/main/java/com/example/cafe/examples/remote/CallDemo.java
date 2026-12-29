package com.example.cafe.examples.remote;

import org.springframework.web.client.RestClient;

public class CallDemo {

    record Bean(long gramPrice) {
    }

    // #region call
    public static void main(String[] args) {
        try (Supplier supplier = Supplier.start()) {
            RestClient client = RestClient.create(supplier.url());

            Bean bean = client.get()
                    .uri("/beans/{name}", "arabica")
                    .retrieve()
                    .body(Bean.class);

            System.out.println(bean);
        }
    }
    // #endregion call
}
