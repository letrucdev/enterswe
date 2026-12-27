package com.example.cafe;

import static org.assertj.core.api.Assertions.assertThat;

import io.fabric8.kubernetes.api.model.Container;
import io.fabric8.kubernetes.api.model.PodSpec;
import io.fabric8.kubernetes.api.model.apps.Deployment;
import io.fabric8.kubernetes.client.utils.KubernetesSerialization;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class ManifestTest {

    // #region manifests
    @Test
    void theOldManifestHasEightProblems() throws IOException {
        assertThat(problems("before.yaml")).containsExactlyInAnyOrder(
                "one instance", "floating image tag", "password in the manifest", "no readiness probe",
                "liveness depends on other systems", "CPU limit", "no pause before stopping", "may run as root");
    }

    @Test
    void theNewManifestHasNone() throws IOException {
        assertThat(problems("after.yaml")).isEmpty();
    }
    // #endregion manifests

    private static List<String> problems(String file) throws IOException {
        Deployment deployment =
                new KubernetesSerialization().unmarshal(Files.readString(Path.of("../k8s", file)), Deployment.class);
        PodSpec pod = deployment.getSpec().getTemplate().getSpec();
        Container app = pod.getContainers().getFirst();
        List<String> problems = new ArrayList<>();
        if (deployment.getSpec().getReplicas() < 2) {
            problems.add("one instance");
        }
        if (app.getImage().endsWith(":latest")) {
            problems.add("floating image tag");
        }
        if (app.getEnv().stream().anyMatch(variable -> variable.getName().contains("PASSWORD"))) {
            problems.add("password in the manifest");
        }
        if (app.getReadinessProbe() == null) {
            problems.add("no readiness probe");
        }
        if (!app.getLivenessProbe().getHttpGet().getPath().endsWith("/liveness")) {
            problems.add("liveness depends on other systems");
        }
        if (app.getResources().getLimits().containsKey("cpu")) {
            problems.add("CPU limit");
        }
        if (app.getLifecycle() == null) {
            problems.add("no pause before stopping");
        }
        if (pod.getSecurityContext() == null || !Boolean.TRUE.equals(pod.getSecurityContext().getRunAsNonRoot())) {
            problems.add("may run as root");
        }
        return problems;
    }
}
