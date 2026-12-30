# Vaullet architecture

This is the high-level design of the new Vaullet. It is a draft, and we haven't built any of it yet. Each
[path](README.md#the-paths) has its own page with the details.

<a href="https://vaullet-dev.github.io/architecture/">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/system-design-dark.svg">
  <img alt="The whole system, from the apps through the API gateway, office backend and adapter to the core services, three PostgreSQL servers and shared tools. Opens the whiteboard" src="docs/design/system-design-light.svg">
</picture>
</a>

Click the picture to move around and zoom. A request goes from left to right. The user app signs the user in through
Keycloak, our IAM (identity and access management), and sends a token with each request. The
[API gateway](paths/service-calls/README.md#the-api-gateway) checks it and picks the service. The user service opens and
closes accounts and tells the transaction service each account's state. Only the wallet service changes balances. The
[tenant manager](paths/tenant/README.md) creates tenants and keeps their basics, such as the currencies.

**Later, tokens won't reach the browser.** In the first version the user app holds the token. After that, the gateway
keeps it and gives the browser a session cookie.

## How the services talk

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/service-calls-dark.svg">
  <img alt="Game providers and banks reach the transaction service through the adapter. The user and transaction services call each other and the wallet service, and Referral, Fidelity, Promo and notifications use the message relay" src="docs/design/service-calls-light.svg">
</picture>

The user and transaction services call each other and the wallet service over REST and wait, because each step needs the
one before. Promo, Fidelity, Referral and notifications read the news from the [message relay](paths/relay/README.md),
so nobody waits for them.

Game providers and banks go through the adapter, which translates both ways and never touches a wallet. So the
transaction service works the same for every provider.

## Decisions

We decided these on 21 December 2026:

- **Product:** Vaullet is a wallet, promo, fidelity and referral system for betting platforms and online shops.
- **Core:** transactions are the source of truth. Each transaction is a state machine, and the Wallet, Promo, Fidelity
  and Referral parts follow its transitions.
- **Tenants:** one tenant per brand, a shop or a betting platform, in one of three
  [setups](business-rules.md#tenants).
- **Configuration:** each tenant keeps its own configuration and transaction workflow. We store each change as a
  version, and a transaction finishes under the version it started with.
- **Money:** a user can hold several currencies, and cash pays before promo money.

We decided these on 22 December 2026, for [step 1](step-1-plan.md):

- **Tenants apart:** each tenant has its own Keycloak realm, its own PostgreSQL schema in each service's database, and
  its own subdomain.
- **Backend:** Java and Spring Boot, with our own wallet service on PostgreSQL.
- **Frontends:** the user app in React, the back office in Angular.
- **Calls between services:** REST, with [three checks](paths/service-calls/README.md) of who is calling.
- **Closing an account:** a "closing" state lets open bets settle, then we pay out the cash and close the wallet.
- **After closing:** we disable the login and keep the records for a time the tenant sets. Staff can reopen the account.
- **Personal details:** the user service keeps the legal name and birth date, and Keycloak keeps only the login.

On 23 December 2026 we decided that a [wallet](paths/wallet/README.md) is one row for a user, a currency and a type,
cash or promo.

We decided these on 24 December 2026, for [transactions](paths/transaction/README.md):

- **Each tenant defines its own** types, statuses and transitions. Only the first status, "created", is ours.
- **A type picks a money route** from our list, such as cash → bank, and the route's rules always apply.
- **A transition** says what the wallet does and who can make it.
- **We refuse a workflow** in which a user adds money to their own wallet, or a user or a timer ends a payout that is at
  the bank.

And on the same day, for the parts around them:

- **Unknown user:** a transaction for a user we don't know creates the
  [user and the wallet](paths/user/README.md#a-user-who-arrives-with-a-transaction) first.
- **Promo, Fidelity and Referral** are three services. None of them touches a wallet or calls another one.
- **Settings:** a tenant sets everything itself, and each service keeps its own settings.
- **[Back office](paths/back-office/README.md):** one app and one backend.

We decided these on 25, 28 and 29 December 2026:

- **[Promo](paths/promo/README.md):** a tenant builds the rules in a wizard, and we hard-code none.
- **[Referral](paths/referral/README.md):** a user earns promo money by bringing others with a link.
- **[Fidelity](paths/fidelity/README.md):** a user earns points on transactions, and turns them into promo money or a
  gift.
- **[Staff](paths/back-office/README.md#roles):** five fixed roles, in the same realm as the tenant's users.
- **[Notifications](paths/notification/README.md):** messages in the app and by email, with texts the tenant can change.
- **Adapter:** one service with a part for each provider, and no database. A tenant's own system calls our API instead.
- **API gateway:** our own, on Spring Cloud Gateway ([why not Kong](paths/service-calls/README.md#why-not-kong)).
- **Databases:** [three PostgreSQL servers](step-1-plan.md#where-it-runs) for money, accounts and the rest, and more
  when we need them.
- **Monitoring:** Grafana, with Prometheus, Loki and Tempo.
- **Copies:** [two of each service](step-1-plan.md#copies) that bets need, and one of each database at first.

## Features per service

Each action follows a path of steps. Steps that do the same job belong to one service, which has the same colour in each
picture.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/features-per-service-dark.svg">
  <img alt="Features per service: the steps for register, sign in, reset password or change login, close account, top up, pay, and see balance and history, coloured by the service that does each step" src="docs/design/features-per-service-light.svg">
</picture>

The [transaction path](paths/transaction/README.md) shows a withdrawal from start to end. How a
[refund](paths/transaction/README.md#open-questions) works is still open.

## Planned after the first version

- **A payment provider** for top-ups with real money, and Linkerd before that.
- **The message relay and Promo,** then Fidelity, Referral and notifications. With them, users can see their
  [promos](paths/promo/README.md#what-a-promo-is), spend [points](paths/fidelity/README.md#how-a-user-spends-points),
  [invite friends](paths/referral/README.md#the-referral-link) and read
  [messages](paths/notification/README.md#messages).
