package com.example.delivery.test;

import com.jayway.jsonpath.JsonPath;
import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/** Short calls to the API under test. */
public record Api(MockMvcTester mvc) {

    public MvcTestResult get(String uri, String token) {
        return call(HttpMethod.GET, uri, token, null);
    }

    public MvcTestResult post(String uri, String token, String body, String... headers) {
        return call(HttpMethod.POST, uri, token, body, headers);
    }

    public MvcTestResult put(String uri, String token, String body) {
        return call(HttpMethod.PUT, uri, token, body);
    }

    public MvcTestResult delete(String uri, String token) {
        return call(HttpMethod.DELETE, uri, token, null);
    }

    private MvcTestResult call(HttpMethod method, String uri, String token, String body, String... headers) {
        var request = mvc.method(method).uri(uri);
        if (token != null) {
            request.header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        }
        if (body != null) {
            request.contentType(MediaType.APPLICATION_JSON).content(body);
        }
        for (int i = 0; i < headers.length; i += 2) {
            request.header(headers[i], headers[i + 1]);
        }
        return request.exchange();
    }

    public static <T> T read(MvcTestResult result, String path) {
        try {
            return JsonPath.read(result.getResponse().getContentAsString(StandardCharsets.UTF_8), path);
        } catch (UnsupportedEncodingException ex) {
            throw new IllegalStateException(ex);
        }
    }
}
