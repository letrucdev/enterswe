package com.example.cafe.examples.firstsecurity;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;

/** Kubernetes does the first two lines of main, the application only reads the folder. */
public class SecretFromFile {

    // #region main
    public static void main(String[] args) throws IOException {
        Path folder = Files.createTempDirectory("secrets");
        Files.writeString(folder.resolve("cafe.partner.password"), "one-two-three");

        try (var context = start(folder)) {
            String password = context.getEnvironment().getProperty("cafe.partner.password");
            System.out.println("The password has " + password.length() + " characters");
        }
    }
    // #endregion main

    // #region start
    static ConfigurableApplicationContext start(Path folder) {
        return new SpringApplicationBuilder(SecretFromFile.class)
                .web(WebApplicationType.NONE)
                .run("--spring.config.import=configtree:" + folder.toString().replace('\\', '/') + "/");
    }
    // #endregion start
}
