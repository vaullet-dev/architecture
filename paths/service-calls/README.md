# Calls between services

How a service knows who is calling, and what the caller may do.
[ADR 008](../../docs/adr/008-service-to-service-authentication.md) decided the three checks for the earlier version. We
took them over on 29 December 2026, and what we add is still a [proposal](#proposals). The new services don't have any
of it yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="service-checks-dark.svg">
  <img alt="A call from the transaction service to the wallet service passes the network rules, Linkerd and a Keycloak token. Services and our own staff sign in to our own realm, and users and the tenant's staff to one realm for each tenant" src="service-checks-light.svg">
</picture>

The [architecture page](../../arch.md) shows which services call each other.

## Three checks

| Check | What it does | Which calls |
|---|---|---|
| Network rules | Each service lists who may call it, and everyone else is shut out | All |
| Linkerd | Encrypts the call and proves which service made it | All |
| Keycloak token | Says what the caller may do | The [sensitive ones](#proposals) |

Each check works without the others, so one mistake in a setting doesn't open the wallets.

## Rules for tokens

- **Each service has its own login in Keycloak.** Its password is in OpenBao, never in Git.
- **A token lasts 5 minutes.** If Keycloak is down, a service carries on until its token runs out. After that, calls
  that need a token fail, and so do bets.
- **Each permission covers one job.** The one that holds money can't open or close a wallet.
- **A user's token stops at the first service.** That service passes on the user's ID, so nobody can reach the wallets
  with a stolen user token.
- **When Kafka replaces the [message relay](../relay/README.md),** services sign in to it with the same tokens.

**Linkerd's main certificate has an end date.** If we miss it, all calls between services fail. We get an alert 30 days
before, and practise the change.

## Proposals

In the earlier version each customer had its own cluster and realm. Now all tenants share the services, so we still have
to agree on these:

- **Services sign in to a realm of our own,** because they work for all tenants. Our own staff sign in there too.
- **Each call names the tenant,** next to the user's ID. A service refuses a call without one. It uses the name to pick
  the [tenant's schema](../tenant/README.md#how-we-keep-tenants-apart).
- **A call needs a token if it can move money or change an account:**

| Caller | What it may do |
|---|---|
| Transaction service | Move money in wallets, create a user |
| User service | Open and close wallets, report an account's state, start a payout |
| Promo, Fidelity, Referral | Start a transaction |
| Office backend | What staff do, with the name of the staff member |
| Tenant manager | Prepare a new tenant in each service |
| User and transaction services | Send news to the relay |

False news could make Promo give out money, so sending it needs a token. Reading it doesn't.

## Open questions

- **When we add each check.** The [step 1 plan](../../step-1-plan.md) doesn't say. The cluster has no network rules and
  no Linkerd today.
- **How a tenant's own system and game providers sign in.** We decide it together with the API.
- **Who can reach the servers and databases directly,** and how we log that.

[All paths](../../README.md#the-paths)
