package com.example.cafe.signing;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.Configuration;

class SigningTest {

    private static final String BODY = "{\"order\": 42}";

    // #region rotation
    /** We and the partner never restart at the same moment. After each step, both directions still work. */
    @Test
    void noMessageIsRefusedWhileTheKeyChanges() {
        Signatures onlyOld = new Signatures(new SigningKeys("k1", Map.of("k1", "old")));
        Signatures knowsBoth = new Signatures(new SigningKeys("k1", Map.of("k1", "old", "k2", "new")));
        Signatures signsNew = new Signatures(new SigningKeys("k2", Map.of("k1", "old", "k2", "new")));
        Signatures onlyNew = new Signatures(new SigningKeys("k2", Map.of("k2", "new")));

        assertUnderstandEachOther(onlyOld, knowsBoth);
        assertUnderstandEachOther(knowsBoth, signsNew);
        assertUnderstandEachOther(signsNew, onlyNew);
        assertThat(onlyNew.isValid(BODY, onlyOld.sign(BODY))).isFalse();
    }
    // #endregion rotation

    @Test
    void aForgedSignatureIsRefused() {
        Signatures ours = new Signatures(new SigningKeys("k1", Map.of("k1", "old")));

        assertThat(ours.isValid(BODY + " ", ours.sign(BODY))).isFalse();
        assertThat(ours.isValid(BODY, "k1=00")).isFalse();
        assertThat(ours.isValid(BODY, "nonsense")).isFalse();
    }

    // #region files
    /** Kubernetes shows every entry of a secret as a file. */
    @Test
    void theKeysComeFromFiles(@TempDir Path folder) throws Exception {
        Files.writeString(folder.resolve("cafe.signing.active"), "k2");
        Files.writeString(folder.resolve("cafe.signing.keys.k1"), "old");
        Files.writeString(folder.resolve("cafe.signing.keys.k2"), "new");

        try (ConfigurableApplicationContext context = start(folder)) {
            SigningKeys keys = context.getBean(SigningKeys.class);
            assertThat(keys.keys()).containsOnlyKeys("k1", "k2");
            assertThat(keys.toString()).doesNotContain("old", "new");
        }
    }
    // #endregion files

    @Test
    void aMissingActiveKeyStopsTheStart(@TempDir Path folder) throws Exception {
        Files.writeString(folder.resolve("cafe.signing.active"), "k3");
        Files.writeString(folder.resolve("cafe.signing.keys.k1"), "old");

        assertThatThrownBy(() -> start(folder)).hasRootCauseMessage("No key named k3");
    }

    private static void assertUnderstandEachOther(Signatures one, Signatures other) {
        assertThat(one.isValid(BODY, other.sign(BODY))).isTrue();
        assertThat(other.isValid(BODY, one.sign(BODY))).isTrue();
    }

    private static ConfigurableApplicationContext start(Path folder) {
        return new SpringApplicationBuilder(Keys.class)
                .web(WebApplicationType.NONE)
                .run("--spring.config.import=configtree:" + folder.toString().replace('\\', '/') + "/");
    }

    @Configuration(proxyBeanMethods = false)
    @EnableConfigurationProperties(SigningKeys.class)
    static class Keys {
    }
}
