# Vaullet

Vaullet is a wallet core that apps and game servers call directly. Every cent is a typed, double-entry posting: cash,
bonus, or held. Retried calls never double-post. Rules decide spend order and when bonus becomes cash. No balance goes
below zero.

One core serves several domains. We start with iGaming.

> **Status, December 2026:** we are redesigning Vaullet from the ground up. The high-level design on this page is a draft,
> and we haven't built it yet. The earlier version still runs at [vaullet.dev](https://vaullet.dev).

## The system in one picture

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/system-design-dark.svg">
  <img alt="System design: end user, web app, Keycloak, API gateway, and the user, ledger and transaction services, each with its own database" src="docs/design/system-design-light.svg">
</picture>

[The architecture page](arch.md) explains the picture and shows which service does each step.

## The paths

We design Vaullet one path at a time, and each path has its own page.

| Path | What it covers | State |
|---|---|---|
| [User](paths/user/README.md) | From registration to a closed account | Draft |
| Transaction | Top up, pay, see the history | Next |
| Ledger | What a wallet holds and how money moves | Next |

## The earlier version

These documents describe the version we are replacing. Use them as reference, since the new design may drop any of it.

- [Architecture](docs/earlier-version.md)
- [Decision records](docs/adr/README.md)
- [Database schemas](docs/schema/README.md)

## Licence

**© 2026 Predrag Arsić. All rights reserved.** Published for reading and evaluation, see [LICENSE](LICENSE). Brief
quotation with attribution is fine; reproducing these documents, or building from them commercially, is not. The same
terms apply across every repository in this project.

Ask if you want to do something the licence does not cover.
