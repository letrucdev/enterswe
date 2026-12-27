package com.example.idp;

import java.util.List;
import java.util.Map;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("idp")
record IdpProperties(List<String> audiences, Map<String, List<String>> users) {
}
