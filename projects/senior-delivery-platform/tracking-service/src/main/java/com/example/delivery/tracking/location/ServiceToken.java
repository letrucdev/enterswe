package com.example.delivery.tracking.location;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import org.springframework.security.oauth2.client.OAuth2AuthorizeRequest;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientManager;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;

/** The token of this service. Visitors never wait for the identity provider, only for a short moment at most. */
class ServiceToken {

    /** Together with the 200 ms deadline of the call this stays below the 500 ms of AC-07. */
    private static final Duration LONGEST_WAIT = Duration.ofMillis(100);
    /** The manager asks for a new token this long before the old one expires. */
    private static final Duration RENEW_BEFORE = Duration.ofSeconds(60);

    private final OAuth2AuthorizedClientManager manager;
    private final OAuth2AuthorizedClientService clients;
    private final OAuth2AuthorizeRequest request;
    private CompletableFuture<String> renewal = CompletableFuture.completedFuture(null);

    ServiceToken(OAuth2AuthorizedClientManager manager, OAuth2AuthorizedClientService clients, String registration,
            String principal) {
        this.manager = manager;
        this.clients = clients;
        this.request = OAuth2AuthorizeRequest.withClientRegistrationId(registration).principal(principal).build();
    }

    // #region value
    String value() {
        OAuth2AuthorizedClient known =
                clients.loadAuthorizedClient(request.getClientRegistrationId(), request.getPrincipal().getName());
        Instant now = Instant.now();
        if (known == null || !now.isBefore(known.getAccessToken().getExpiresAt())) {
            // A copy, because the renewal goes on for the next visitors when this one gives up.
            return renew().copy().orTimeout(LONGEST_WAIT.toMillis(), TimeUnit.MILLISECONDS).join();
        }
        if (now.isAfter(known.getAccessToken().getExpiresAt().minus(RENEW_BEFORE))) {
            renew();
        }
        return known.getAccessToken().getTokenValue();
    }

    /** One request to the identity provider at a time, on its own thread, for everybody who waits. */
    private synchronized CompletableFuture<String> renew() {
        if (renewal.isDone()) {
            renewal = CompletableFuture.supplyAsync(
                    () -> manager.authorize(request).getAccessToken().getTokenValue(), Thread::startVirtualThread);
        }
        return renewal;
    }
    // #endregion value
}
