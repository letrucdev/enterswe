package com.example.cafe.examples.remote;

import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

public class ErrorDemo {

    // #region calls
    public static void main(String[] args) {
        try (Supplier supplier = Supplier.start()) {
            RestClient client = RestClient.create(supplier.url());
            ask(client, "/beans/unknown");
            ask(client, "/beans/broken");
        }
        ask(RestClient.create("http://127.0.0.1:1"), "/beans/arabica");
    }

    // #endregion calls

    // #region errors
    private static void ask(RestClient client, String path) {
        try {
            client.get().uri(path).retrieve().body(String.class);
        } catch (RestClientException ex) {
            System.out.println(ex.getClass().getSimpleName());
        }
    }
    // #endregion errors
}
