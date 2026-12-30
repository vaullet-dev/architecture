# Vaullet

Vaullet is a wallet, promo, fidelity and referral system for betting platforms and online shops. Transactions are the
source of truth. Each transaction is a state machine, and the Wallet, Promo, Fidelity and Referral parts follow its
transitions. The wallet service writes down both sides of each movement, and no balance goes below zero. A retried call
never posts twice.

Many tenants share one platform, and each tenant sets its own configuration and transaction workflow. We start with
betting platforms.

> **Status, December 2026:** we are redesigning Vaullet from the ground up. The high-level design on this page is a
> draft, and we haven't built it yet. The earlier version still runs at [vaullet.dev](https://vaullet.dev).

## The system in two pictures

The services, and how they talk to each other and to the outer world:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/service-calls-dark.svg">
  <img alt="Game providers and banks reach the transaction service through the adapter. The user and transaction services call each other and the wallet service, and Referral, Fidelity, Promo and notifications use the message relay" src="docs/design/service-calls-light.svg">
</picture>

Everything that runs, with the apps on the left and the databases below. Click it to move around and zoom:

<a href="https://vaullet-dev.github.io/architecture/">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/system-design-dark.svg">
  <img alt="The whole system, from the apps through the API gateway, office backend and adapter to the core services, three PostgreSQL servers and shared tools. Opens the whiteboard" src="docs/design/system-design-light.svg">
</picture>
</a>

[The architecture page](arch.md) explains both and shows which service does each step. The
[business rules](business-rules.md) say what each tenant runs and what it can set. The [step 1 plan](step-1-plan.md)
lists what we build first.

## The paths

We design Vaullet one path at a time, and each path has its own page.

| Path | What it covers | State |
|---|---|---|
| [Tenant](paths/tenant/README.md) | How the tenant manager creates a tenant | Agreed |
| [User](paths/user/README.md) | From registration to a closed account | Agreed |
| [Transaction](paths/transaction/README.md) | How a tenant defines its transactions, and what follows them | State machine agreed, API later |
| [Wallet](paths/wallet/README.md) | What a wallet is and how money moves through it | Agreed |
| [Promo](paths/promo/README.md) | How a user gets promo money, and what happens to it | Agreed |
| [Fidelity](paths/fidelity/README.md) | How a user earns points, and turns them into promo money or a gift | Agreed |
| [Referral](paths/referral/README.md) | How a user earns promo money by bringing other users | Agreed |
| [Message relay](paths/relay/README.md) | How the services hear what happened | Agreed |
| [Notifications](paths/notification/README.md) | How a user hears from a tenant, in the app and by email | Agreed |
| [Calls between services](paths/service-calls/README.md) | How a service knows who is calling, what the caller may do, and which API gateway we use | Agreed |
| [Back office](paths/back-office/README.md) | What a tenant's staff see and set, their roles, and how reports work | Agreed |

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
