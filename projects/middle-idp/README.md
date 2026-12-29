# Dev IdP

A small identity provider for the Middle and Senior levels, built with Spring Authorization Server. For development only: the users are kept in memory, each password is the user name, and the signing key changes on every start.

## Run

Needs JDK 21 or later and Maven 3.9 or later.

```bash
mvn spring-boot:run
```

Open http://localhost:9000, log in and press "Get token".

| User | Password | Role |
|---|---|---|
| `an` | `an` | |
| `binh` | `binh` | |
| `organizer` | `organizer` | `ORGANIZER` |
| `manager` | `manager` | `MANAGER` |
| `courier1`, `courier2` | same as the name | `COURIER` |
| `operator` | `operator` | `OPERATOR` |

The client `tracking-service` (its secret is the same as its name) gets a token for itself with `client_credentials`, scope `couriers.read`.

## Use another provider

An API only knows the address of the issuer. With Keycloak, Auth0 or another service, the token needs an `aud` that is the name of the API and a `roles` claim that lists the roles. Then set the `OIDC_ISSUER` variable of the API.
