package com.example.cafe.examples.menu;

import static org.assertj.core.api.Assertions.assertThat;

import io.fabric8.kubernetes.api.model.Container;
import io.fabric8.kubernetes.api.model.Pod;
import io.fabric8.kubernetes.api.model.PodTemplateSpec;
import io.fabric8.kubernetes.api.model.Service;
import io.fabric8.kubernetes.api.model.apps.Deployment;
import io.fabric8.kubernetes.client.utils.KubernetesSerialization;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;

/** A misspelled field would be null here. */
class MenuManifestTest {

    private static final long SPRING_SHUTDOWN_SECONDS = 30;

    @Test
    void everyPartOfTheDeploymentIsRead() throws IOException {
        Deployment deployment = read("deployment.yaml", Deployment.class);
        PodTemplateSpec pod = deployment.getSpec().getTemplate();
        Container app = pod.getSpec().getContainers().getFirst();

        assertThat(deployment.getSpec().getReplicas()).isEqualTo(3);
        assertThat(pod.getMetadata().getLabels()).isEqualTo(deployment.getSpec().getSelector().getMatchLabels());
        assertThat(app.getImage()).endsWith("cafe-menu:1.0.0");
        assertThat(app.getReadinessProbe().getHttpGet().getPath()).isEqualTo("/actuator/health/readiness");
        assertThat(app.getLivenessProbe().getHttpGet().getPath()).isEqualTo("/actuator/health/liveness");
        assertThat(app.getLivenessProbe().getPeriodSeconds() * app.getLivenessProbe().getFailureThreshold())
                .isEqualTo(60);
        assertThat(app.getResources().getRequests()).containsKeys("cpu", "memory");
        assertThat(app.getResources().getLimits()).containsOnlyKeys("memory");
        assertThat(pod.getSpec().getTerminationGracePeriodSeconds())
                .isGreaterThan(app.getLifecycle().getPreStop().getSleep().getSeconds() + SPRING_SHUTDOWN_SECONDS);
    }

    @Test
    void theServiceFindsThePods() throws IOException {
        Deployment deployment = read("deployment.yaml", Deployment.class);
        Service service = read("service.yaml", Service.class);

        assertThat(service.getSpec().getSelector())
                .isEqualTo(deployment.getSpec().getTemplate().getMetadata().getLabels());
        assertThat(service.getSpec().getPorts().getFirst().getPort()).isEqualTo(80);
        assertThat(service.getSpec().getPorts().getFirst().getTargetPort().getIntVal()).isEqualTo(8080);
    }

    @Test
    void theSecretBecomesAFolder() throws IOException {
        Pod pod = read("pod.yaml", Pod.class);
        Container app = pod.getSpec().getContainers().getFirst();

        assertThat(pod.getSpec().getSecurityContext().getRunAsNonRoot()).isTrue();
        assertThat(app.getVolumeMounts().getFirst().getName())
                .isEqualTo(pod.getSpec().getVolumes().getFirst().getName());
        assertThat(app.getEnv().getFirst().getValue())
                .isEqualTo("configtree:" + app.getVolumeMounts().getFirst().getMountPath() + "/");
        assertThat(pod.getSpec().getVolumes().getFirst().getSecret().getSecretName()).isEqualTo("cafe-menu");
    }

    /** What Spring Boot does with that folder: the name of a file is the name of a property. */
    @Test
    void aFileInTheFolderIsAProperty(@TempDir Path folder) throws IOException {
        Files.writeString(folder.resolve("spring.datasource.password"), "secret");

        try (var context = new SpringApplicationBuilder(MenuManifestTest.class)
                .web(WebApplicationType.NONE)
                .run("--spring.config.import=configtree:" + folder.toString().replace('\\', '/') + "/")) {
            assertThat(context.getEnvironment().getProperty("spring.datasource.password")).isEqualTo("secret");
        }
    }

    private static <T> T read(String file, Class<T> type) throws IOException {
        return new KubernetesSerialization().unmarshal(Files.readString(Path.of("../k8s/menu", file)), type);
    }
}
