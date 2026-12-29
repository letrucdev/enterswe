package com.example.cafe.examples.remote;

import java.time.Duration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

public class TimeoutDemo {

    // #region timeout
    public static void main(String[] args) {
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory();
        factory.setReadTimeout(Duration.ofMillis(100));

        try (Supplier supplier = Supplier.start()) {
            RestClient client = RestClient.builder().requestFactory(factory).baseUrl(supplier.url()).build();
            client.get().uri("/beans/slow").retrieve().body(String.class);
        } catch (ResourceAccessException ex) {
            System.out.println("Hết thời gian chờ: " + ex.getClass().getSimpleName());
        }
    }
    // #endregion timeout
}
