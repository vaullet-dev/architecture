# Tenant path

The tenant manager creates tenants and keeps their basics. It has no public address, and only our own staff can create a
tenant, with a command line tool. A web page can follow when there are more tenants. We agreed this path on 22 December
2026 and updated it on 29 December. We haven't built any of it yet.

## How a tenant is created

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="tenant-creation-dark.svg">
  <img alt="Our staff ask for a tenant. The tenant manager saves it, creates its Keycloak realm, has the three services prepare their data, saves its basics, creates API keys, checks the tenant, sets it active and invites its first super admin" src="tenant-creation-light.svg">
</picture>

1. The tenant manager saves the tenant as "setting up".
2. It creates the tenant's Keycloak realm from a template.
3. It asks the user, transaction and wallet services to prepare their data. Each one creates a schema for the tenant in
   its own database and runs its migrations there. The transaction service also saves a starter workflow for the
   tenant's [setup](../../business-rules.md#tenants).
4. It saves the tenant's basics as version 1.
5. It creates the tenant's API keys and stores them in OpenBao.
6. It checks the tenant with a test user, then sets the tenant to "active".
7. It invites the tenant's first super admin by email. Our staff name that person when they ask for the tenant.

These rules hold while it works, and after:

- **A retry is safe.** The tenant manager remembers each finished step and continues from there.
- **Users can sign up only after the tenant is active.** Later we can suspend or close it.
- **If the only super admin leaves,** our staff invite a new one with the same tool.
- **It never touches another service's database.** It logs each action our staff take.
- **The other services keep a copy of the tenant list and the basics,** so they work while the tenant manager is down.
  The API gateway and the adapter have no database, so they keep it in memory.

## Who keeps which settings

Each service keeps its own settings, next to the code that uses them. Our staff pick the setup. The tenant's staff
change the rest in the [back office](../back-office/README.md).

| Service | Settings |
|---|---|
| Tenant manager | The basics: setup, where users sign in, currencies, languages, time zone, the address that emails come from, how long we keep records, game providers |
| Transaction service | Types, statuses, transitions, time limits, the limits for corrections in money and in points, the types that close an account |
| Promo, Fidelity, Referral | Promo rules, the fidelity and referral definitions |
| Notification service | Texts, which messages are on, the hours for offers, how long the app shows a message |

The tenant manager also sets the languages and the email address in the tenant's realm, because
[Keycloak sends emails](../notification/README.md) too.

## How we keep tenants apart

- **Logins:** one Keycloak server, with a realm for each tenant. Its users and its
  [staff](../back-office/README.md#roles) share the realm. The same email at two tenants gives two accounts.
- **Data:** one PostgreSQL schema for each tenant, in each service's database. Each call
  [names the tenant](../service-calls/README.md#realms-and-tenants), which the API gateway reads from the user's token,
  and the service picks the schema at the start of each database transaction. If the code forgets, the query fails.
- **Sign-in at the shop:** the shop's login system connects to its realm through OpenID Connect or SAML.
- **Addresses:** a subdomain for each tenant, such as `bet.vaullet.dev`, so the browser keeps the apps apart.

A table change runs once for each tenant, so a check must confirm that all tenants are on the same version. We can
back up and restore one tenant alone.

## Open questions

- **How the command line tool reaches the tenant manager.** We check this again later. One way is an SSH tunnel, as we
  reach our other internal services today.
- **Certificates:** one wildcard certificate for `*.vaullet.dev` needs access to the DNS provider's API.

[All paths](../../README.md#the-paths)
