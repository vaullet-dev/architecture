# Vaullet

Vaullet is a wallet core that apps and game servers call directly. Every cent is a typed, double-entry posting: cash,
bonus, or held. Retried calls never double-post. Rules decide spend order and when bonus becomes cash. No balance goes
below zero.

One core serves several domains. We start with iGaming.

> **Status, December 2026:** we are redesigning Vaullet from the ground up, and we haven't built the design on this page
> yet. The earlier version still runs at [vaullet.dev](https://vaullet.dev).

## The design

```mermaid
flowchart LR
    user([End user]) -->|opens the app| web[Web app]
    web -->|signs in, gets a token| keycloak[Keycloak]
    web -->|request + token| gateway[API gateway]
    gateway -->|gets public keys| keycloak
    gateway -->|open, read wallet| ledger[Ledger service]
    gateway -->|top up, pay, list| transaction[Transaction service]
    transaction -->|hold, take or add money| ledger
    provider([Game provider]) -->|bet, win, rollback| ledger
    ledger --> ledgerdb[(Ledger)]
    transaction --> transactiondb[(Transactions)]
```

- **Keycloak holds the users, roles and logins.** We build no account service.
- **The ledger gives each owner its own ID** and links it to the Keycloak user. If we replace Keycloak, the money records
  stay as they are.
- **Only the ledger changes balances.** The transaction service asks it to hold, take or add money.
- **The ledger books a bet or a win in one step.** Game providers call it without going through the transaction service.

[arch.md](arch.md#the-new-design) shows the steps of each action and the service that does them.

## Planned after the first version

- **Tokens stay out of the browser.** The web app holds the token at first. A Backend for Frontend will keep it on the
  server, so a malicious script on the page has no token to steal.
- **A data warehouse** for reports across all services.

## Open questions

- Which part receives the game provider's calls and checks their signature?
- Does a payment hold money first, or take it at once?
- Where does top-up money come from?
- Which technology goes in each box?

## The earlier version

These documents describe the version we are replacing. Use them as reference, since the new design may drop any of it.

- [Architecture](arch.md#the-earlier-version)
- [Decision records](docs/adr/README.md)
- [Database schemas](docs/schema/README.md)

## Licence

**© 2026 Predrag Arsić. All rights reserved.** Published for reading and evaluation, see [LICENSE](LICENSE). Brief
quotation with attribution is fine; reproducing these documents, or building from them commercially, is not. The same
terms apply across every repository in this project.

Ask if you want to do something the licence does not cover.
