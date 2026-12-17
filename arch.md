# Vaullet architecture

This is the high-level design of the new Vaullet, on one page. It is a draft, and we haven't built any of it yet. Each
[path](README.md#the-paths) has its own page with the details.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/system-design-dark.svg">
  <img alt="System design: end user, web app, Keycloak, API gateway, and the user, ledger and transaction services, each with its own database" src="docs/design/system-design-light.svg">
</picture>

Each box is something you run, and a request goes left to right. The web app signs the user in through Keycloak, our IAM
(identity and access management), and sends a token with each request. The gateway checks it. The user service opens and
closes accounts, and only the ledger changes balances.

**Later, tokens won't reach the browser.** In the first version the web app holds the token. After that, a Backend for
Frontend keeps it on the server and gives the browser a session cookie.

## Features per service

Each action the end user takes follows a path of steps. Steps that do the same job belong to one service, and a service
has the same colour in each picture.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/features-per-service-dark.svg">
  <img alt="Features per service: the steps for register, sign in, reset password or change details, close account, top up, pay, and see balance and history, coloured by the service that does each step" src="docs/design/features-per-service-light.svg">
</picture>

In the first version the end user pays a shop or app. A payment holds the money first, and the ledger takes it when the
shop confirms. Top-ups use test money.

These actions have no steps yet: withdraw, ask for a refund, use a bonus, subscribe.

The [user path](paths/user/README.md) shows registration, sign-in and closing an account in detail.

## What a wallet holds

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/wallet-dark.svg">
  <img alt="An owner has a wallet, and the wallet holds cash, held money and later a bonus" src="docs/design/wallet-light.svg">
</picture>

- **Held money stays in the wallet,** and the user can't spend it.
- **The ledger writes each movement twice:** where money leaves and where it arrives.
- **It never edits what it wrote.** To fix a mistake, it adds new lines.
- **It stores no names or emails.** The money records stay when a user deletes the login, or when we replace Keycloak.

## Planned after the first version

- **A payment provider** for top-ups with real money.
- **A data warehouse** for reports across all services.

## Open questions

- How does the shop confirm or cancel a payment, and when does a hold run out?
- Which other actions does the end user need?
- Do we need more than one currency?
- Which technology goes in each box?
