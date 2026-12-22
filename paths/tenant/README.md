# Tenant path

The tenant manager creates tenants. Only our staff use it, and it has no public address. We agreed this path on
22 December 2026, and we haven't built any of it yet.

## How a tenant is created

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="tenant-creation-dark.svg">
  <img alt="Our staff ask for a tenant. The tenant manager saves it, creates its Keycloak realm, has the three services prepare their data, saves its rules, creates API keys, checks the tenant and sets it active" src="tenant-creation-light.svg">
</picture>

1. The tenant manager saves the tenant as "setting up".
2. It creates the tenant's Keycloak realm from a template.
3. It asks the user, transaction and ledger services to prepare their data. Each one creates a schema for the tenant in
   its own database and runs its migrations there.
4. It saves a starter configuration and workflow for the tenant's [setup](../../business-rules.md#tenants), as
   version 1.
5. It creates the tenant's API keys and stores them in OpenBao.
6. It checks the tenant with a test user, then sets the tenant to "active".

These rules hold while it works, and after:

- **A retry is safe.** The tenant manager remembers each finished step and continues from there.
- **Users can sign up only after the tenant is active.** Later we can suspend or close it.
- **It never touches another service's database.** It logs each action our staff take.
- **The other services keep a copy of the tenant list,** so they work while the tenant manager is down.

## How we keep tenants apart

- **Logins:** one Keycloak server, with a realm for each tenant. The same email at two tenants gives two accounts.
- **Data:** one PostgreSQL schema for each tenant, in each service's database. The token names the tenant, and the
  service picks the schema at the start of each database transaction. If the code forgets, the query fails.
- **Sign-in at the shop:** the shop's login system connects to its realm through OpenID Connect or SAML.
- **Addresses:** a subdomain for each tenant, such as `bet.vaullet.dev`, so the browser keeps the apps apart.

A table change runs once for each tenant, so a check must confirm that all tenants are on the same version. We can
back up and restore one tenant alone.

## Open questions

- Certificates: one wildcard certificate for `*.vaullet.dev` needs access to the DNS provider's API.

[All paths](../../README.md#the-paths)
