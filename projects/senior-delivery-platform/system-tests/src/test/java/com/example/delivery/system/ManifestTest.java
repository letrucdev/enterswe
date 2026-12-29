package com.example.delivery.system;

import static org.assertj.core.api.Assertions.assertThat;

import io.fabric8.kubernetes.api.model.Container;
import io.fabric8.kubernetes.api.model.EnvVar;
import io.fabric8.kubernetes.api.model.HasMetadata;
import io.fabric8.kubernetes.api.model.PodSpec;
import io.fabric8.kubernetes.api.model.Quantity;
import io.fabric8.kubernetes.api.model.Service;
import io.fabric8.kubernetes.api.model.ServicePort;
import io.fabric8.kubernetes.api.model.apps.Deployment;
import io.fabric8.kubernetes.api.model.autoscaling.v2.HorizontalPodAutoscaler;
import io.fabric8.kubernetes.api.model.autoscaling.v2.HorizontalPodAutoscalerSpec;
import io.fabric8.kubernetes.api.model.networking.v1.NetworkPolicy;
import io.fabric8.kubernetes.api.model.policy.v1.PodDisruptionBudget;
import io.fabric8.kubernetes.client.utils.KubernetesSerialization;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

/** Checks what a cluster would only show at the wrong moment. It does not replace a try in a real cluster. */
class ManifestTest {

    private static final Path FOLDER = Path.of("../k8s");
    private static final long SPRING_SHUTDOWN_SECONDS = 20;
    /** What PostgreSQL leaves for applications by default: 100 without the 3 for administrators. */
    private static final int CONNECTIONS = 97;
    /** The default of DB_POOL in every application.yml. */
    private static final int DEFAULT_POOL = 10;

    private static final KubernetesSerialization YAML = new KubernetesSerialization();
    private static final List<HasMetadata> RESOURCES = load();

    // #region typo
    /** The API server only warns about a misspelled field unless the client asks for strict validation, as kubectl does. The model remembers fields it does not know. */
    @Test
    void noFieldIsMisspelled() throws IOException {
        List<String> unknown = new ArrayList<>();
        for (Path file : files()) {
            for (String document : Files.readString(file).split("(?m)^---$")) {
                collectUnknown(YAML.unmarshal(document), file.getFileName().toString(), unknown);
            }
        }
        assertThat(unknown).isEmpty();
    }
    // #endregion typo

    // #region deployment
    @ParameterizedTest
    @MethodSource("deployments")
    void aRolloutLosesNoRequest(Deployment deployment) {
        assertThat(replicas(deployment, HorizontalPodAutoscalerSpec::getMinReplicas)).isGreaterThanOrEqualTo(2);
        assertThat(deployment.getSpec().getStrategy().getRollingUpdate().getMaxUnavailable().getIntVal()).isZero();

        PodSpec pod = pod(deployment);
        Container app = app(deployment);
        assertThat(app.getReadinessProbe().getHttpGet().getPath()).isEqualTo("/actuator/health/readiness");
        assertThat(app.getLivenessProbe().getHttpGet().getPath()).isEqualTo("/actuator/health/liveness");
        long pause = app.getLifecycle().getPreStop().getSleep().getSeconds();
        assertThat(pause).isPositive();
        assertThat(pod.getTerminationGracePeriodSeconds()).isGreaterThan(pause + SPRING_SHUTDOWN_SECONDS);
    }

    @ParameterizedTest
    @MethodSource("deployments")
    void memoryIsExactAndTheCpuIsNotThrottled(Deployment deployment) {
        Map<String, Quantity> requests = app(deployment).getResources().getRequests();
        Map<String, Quantity> limits = app(deployment).getResources().getLimits();

        assertThat(requests).containsKeys("cpu", "memory");
        assertThat(limits).containsOnlyKeys("memory").containsEntry("memory", requests.get("memory"));
    }
    // #endregion deployment

    @ParameterizedTest
    @MethodSource("deployments")
    void aContainerHasNoMoreRightsThanItNeeds(Deployment deployment) {
        PodSpec pod = pod(deployment);
        Container app = app(deployment);

        assertThat(pod.getSecurityContext().getRunAsNonRoot()).isTrue();
        assertThat(pod.getSecurityContext().getSeccompProfile().getType()).isEqualTo("RuntimeDefault");
        assertThat(pod.getAutomountServiceAccountToken()).isFalse();
        assertThat(app.getSecurityContext().getAllowPrivilegeEscalation()).isFalse();
        assertThat(app.getSecurityContext().getReadOnlyRootFilesystem()).isTrue();
        assertThat(app.getSecurityContext().getCapabilities().getDrop()).containsExactly("ALL");
        assertThat(app.getImage()).matches(".+:\\d+\\.\\d+\\.\\d+");
        assertThat(app.getEnv())
                .noneMatch(variable -> variable.getName().matches(".*(PASSWORD|SECRET|TOKEN).*"));
    }

    @ParameterizedTest
    @MethodSource("deployments")
    void everythingAroundADeploymentPointsAtIt(Deployment deployment) {
        String name = deployment.getMetadata().getName();
        Map<String, String> labels = deployment.getSpec().getTemplate().getMetadata().getLabels();
        List<String> portNames = app(deployment).getPorts().stream().map(port -> port.getName()).toList();

        Service service = find(Service.class, name);
        assertThat(labels).containsAllEntriesOf(service.getSpec().getSelector());
        assertThat(service.getSpec().getPorts())
                .allMatch(port -> portNames.contains(port.getTargetPort().getStrVal()));
        assertThat(labels).containsAllEntriesOf(
                find(PodDisruptionBudget.class, name).getSpec().getSelector().getMatchLabels());

        NetworkPolicy policy = find(NetworkPolicy.class, name);
        assertThat(labels).containsAllEntriesOf(policy.getSpec().getPodSelector().getMatchLabels());
        assertThat(policy.getSpec().getIngress())
                .allSatisfy(rule -> assertThat(rule.getPorts())
                        .allMatch(port -> portNames.contains(port.getPort().getStrVal())));
    }

    /** "kubectl apply" would set the number back in the middle of a busy hour. */
    @ParameterizedTest
    @MethodSource("deployments")
    void onlyOneSideDecidesHowManyInstancesRun(Deployment deployment) {
        assertThat(autoscaler(deployment).isPresent()).isEqualTo(deployment.getSpec().getReplicas() == null);
    }

    /** All services share one database server, so their pools must fit together, also during a rollout. */
    @Test
    void theDatabaseHasEnoughConnections() {
        int connections = deployments()
                .filter(deployment -> variable(deployment, "DB_URL").isPresent())
                .mapToInt(deployment -> {
                    int surge = deployment.getSpec().getStrategy().getRollingUpdate().getMaxSurge().getIntVal();
                    int pool = variable(deployment, "DB_POOL").map(Integer::parseInt).orElse(DEFAULT_POOL);
                    return (replicas(deployment, HorizontalPodAutoscalerSpec::getMaxReplicas) + surge) * pool;
                })
                .sum();

        assertThat(connections).isPositive().isLessThanOrEqualTo(CONNECTIONS);
    }

    /** HTTP clients keep the address of a pod for a while. Only the gRPC client spreads its calls by itself. */
    @Test
    void onlyGrpcSeesTheAddressesOfThePods() {
        assertThat(RESOURCES).filteredOn(Service.class::isInstance).map(Service.class::cast)
                .filteredOn(service -> "None".equals(service.getSpec().getClusterIP()))
                .isNotEmpty()
                .allSatisfy(service -> assertThat(service.getSpec().getPorts())
                        .extracting(ServicePort::getName).containsExactly("grpc"));
        String target = variable(find(Deployment.class, "tracking-service"), "DISPATCH_GRPC").orElseThrow();
        String name = target.substring(target.lastIndexOf('/') + 1, target.lastIndexOf(':'));
        assertThat(find(Service.class, name).getSpec().getClusterIP()).isEqualTo("None");
    }

    @Test
    void whatIsNotAllowedIsForbidden() {
        NetworkPolicy policy = find(NetworkPolicy.class, "default-deny");
        assertThat(policy.getSpec().getPodSelector().getMatchLabels()).isNullOrEmpty();
        assertThat(policy.getSpec().getIngress()).isEmpty();
    }

    static Stream<Deployment> deployments() {
        return RESOURCES.stream().filter(Deployment.class::isInstance).map(Deployment.class::cast);
    }

    private static int replicas(Deployment deployment, Function<HorizontalPodAutoscalerSpec, Integer> limit) {
        return autoscaler(deployment).map(limit).orElseGet(() -> deployment.getSpec().getReplicas());
    }

    private static Optional<HorizontalPodAutoscalerSpec> autoscaler(Deployment deployment) {
        return RESOURCES.stream()
                .filter(HorizontalPodAutoscaler.class::isInstance)
                .map(resource -> ((HorizontalPodAutoscaler) resource).getSpec())
                .filter(spec -> spec.getScaleTargetRef().getName().equals(deployment.getMetadata().getName()))
                .findFirst();
    }

    private static Optional<String> variable(Deployment deployment, String name) {
        return app(deployment).getEnv().stream()
                .filter(variable -> variable.getName().equals(name))
                .map(EnvVar::getValue)
                .findFirst();
    }

    private static PodSpec pod(Deployment deployment) {
        return deployment.getSpec().getTemplate().getSpec();
    }

    private static Container app(Deployment deployment) {
        return pod(deployment).getContainers().getFirst();
    }

    private static <T extends HasMetadata> T find(Class<T> type, String name) {
        return RESOURCES.stream()
                .filter(type::isInstance)
                .map(type::cast)
                .filter(resource -> resource.getMetadata().getName().equals(name))
                .findFirst()
                .orElseThrow(() -> new AssertionError("No " + type.getSimpleName() + " named " + name));
    }

    /** The model keeps fields it does not know in "additionalProperties" of the object they were found in. */
    private static void collectUnknown(Object value, String path, List<String> unknown) {
        if (value instanceof List<?> list) {
            for (int i = 0; i < list.size(); i++) {
                collectUnknown(list.get(i), path + "[" + i + "]", unknown);
            }
        } else if (value != null && value.getClass().getPackageName().startsWith("io.fabric8.kubernetes.api.model")) {
            for (var method : value.getClass().getMethods()) {
                if (method.getParameterCount() != 0 || !method.getName().startsWith("get")
                        || method.getName().equals("getClass")) {
                    continue;
                }
                try {
                    Object child = method.invoke(value);
                    if (method.getName().equals("getAdditionalProperties")) {
                        ((Map<?, ?>) child).keySet().forEach(key -> unknown.add(path + "." + key));
                    } else {
                        collectUnknown(child, path + "." + method.getName().substring(3), unknown);
                    }
                } catch (ReflectiveOperationException ex) {
                    throw new IllegalStateException(ex);
                }
            }
        }
    }

    private static List<HasMetadata> load() {
        try {
            List<HasMetadata> resources = new ArrayList<>();
            for (Path file : files()) {
                for (String document : Files.readString(file).split("(?m)^---$")) {
                    resources.add(YAML.unmarshal(document));
                }
            }
            return resources;
        } catch (IOException ex) {
            throw new IllegalStateException(ex);
        }
    }

    private static List<Path> files() throws IOException {
        try (Stream<Path> files = Files.list(FOLDER)) {
            return files.filter(file -> !file.endsWith("kustomization.yaml")).sorted().toList();
        }
    }
}
