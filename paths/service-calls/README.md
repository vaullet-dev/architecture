# Calls between services

How a service knows who is calling, and what the caller may do.
[ADR 008](../../docs/adr/008-service-to-service-authentication.md) decided the three checks for the earlier version. We
took them over on 29 December 2026 and adapted them, because all tenants now share the services. The new services
don't have any of it yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="service-checks-dark.svg">
  <img alt="A call from the transaction service to the wallet service passes the network rules, Linkerd and a Keycloak token. Services and our own staff sign in to our own realm, and users and the tenant's staff to one realm for each tenant" src="service-checks-light.svg">
</picture>

The [architecture page](../../arch.md) shows which services call each other.

## Three checks

| Check | What it does | Which calls | When we add it |
|---|---|---|---|
| Network rules | Each service lists who may call it, and everyone else is shut out | All | Step 1, with the foundation |
| Linkerd | Encrypts the call and proves which service made it | All | Before real money |
| Keycloak token | Says what the caller may do | The [sensitive ones](#which-calls-need-a-token) | Step 1, with each service |

Each check works without the others, so one mistake in a setting doesn't open the wallets. Until we add
Linkerd, calls inside the cluster aren't encrypted.

## Rules for tokens

- **Each service has its own login in Keycloak.** Its password is in OpenBao, never in Git.
- **A token lasts 5 minutes.** If Keycloak is down, a service carries on until its token runs out. After that, calls
  that need a token fail, and so do bets.
- **Each permission covers one job.** The one that holds money can't open or close a wallet.
- **A user's token stops at the [API gateway](#the-api-gateway).** The gateway passes on the user's ID, so nobody can
  reach the wallets with a stolen user token. A staff member's token stops at the office backend.
- **When Kafka replaces the [message relay](../relay/README.md),** services sign in to it with the same tokens.

**Linkerd's main certificate has an end date.** If we miss it, all calls between services fail. We get an alert 30 days
before, and practise the change.

## Realms and tenants

- **Services sign in to a realm of our own,** because they work for all tenants. Our own staff sign in there too.
- **Each call names the tenant,** next to the user's ID. A service refuses a call without one. It uses the name to pick
  the [tenant's schema](../tenant/README.md#how-we-keep-tenants-apart).

## Which calls need a token

A call needs one if it can move money, change an account or read an email address:

| Caller | What it may do |
|---|---|
| API gateway | What a user or a tenant's own system asks for, with the user's ID |
| Transaction service | Move money in wallets, create a user, send a payout to the adapter |
| Adapter | Start or change a transaction |
| User service | Open and close wallets, report an account's state, start a payout, take back promo money and points |
| Promo, Fidelity, Referral | Start a transaction |
| Notification service | Read a user's address, language and agreement to offers |
| Office backend | What staff do, with the name of the staff member |
| Tenant manager | Prepare a new tenant in each service |
| User service, transaction service, Promo, Fidelity, Referral | Send news to the relay |

False news could make Promo give out money, so sending it needs a token. Reading it doesn't.

## The API gateway

A call from the user app or a tenant's own system reaches the API gateway first. The gateway checks who is calling,
picks the service, and passes on the user's ID and the tenant. Staff go through the office backend instead, and game
providers and banks through the [adapter](../../arch.md#how-the-services-talk).

It is a small Java service of ours, built on Spring Cloud Gateway. **It holds no business logic and has no database,**
so we can swap it without touching the services behind it.

### Why not Kong

We compared the two on 29 December 2026. Each tenant has its own Keycloak realm, and each realm signs its tokens with
its own keys. So with each new tenant, the gateway has to accept new keys.

| | Spring Cloud Gateway | Kong, free version |
|---|---|---|
| A new tenant | It reads our tenant list and [accepts the new realm without a restart](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/multitenancy.html) | We [upload the realm's key](https://developer.konghq.com/support/configure-kong-to-handle-public-key-rotation-for-consumer-credentials-without-hardcoding-the-public-key/) |
| A realm changes its key | It fetches the new one | We upload the new one |
| What we look after | A small service in Java, like our others | One more product, with settings for each tenant |
| New versions | Free | [Stops at 3.9](https://github.com/docker-library/official-images/blob/master/library/kong), and only the paid version goes on |
| Limits and API keys | We build what we need | Ready to use |

Kong has a plugin that fetches the keys, but
[only in the paid version](https://developer.konghq.com/plugins/openid-connect/reference/). Traefik is already our way
in, and its [token check](https://doc.traefik.io/traefik/reference/routing-configuration/http/middlewares/jwt/) is also
only in the paid product.

We look at Kong again if outside developers use our API with keys, plans and quotas.

## Open questions

- **How a tenant's own system and game providers sign in.** We decide it together with the API.
- **Who can reach the servers and databases directly,** and how we log that.

[All paths](../../README.md#the-paths)
