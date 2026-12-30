# Step 1 plan

Step 1 is a working demo of a betting platform on Vaullet. We build it to production standards, with test money and no
paying tenant. This plan is a draft, and we haven't built any of it yet.

## What it includes

- **Wallet and transactions.** Promo and the [message relay](paths/relay/README.md) come right after step 1, then
  Fidelity, Referral and [notifications](paths/notification/README.md).
- **Three tenants**, one for each [setup](business-rules.md#tenants), each with its own transaction types. The
  shop with its own history sends us completed transactions, and staff see them in the back office.
- **The [adapter](arch.md#how-the-services-talk).** The dice game and the stand-in for the bank connect to it like a
  real game provider and a real bank.
- **A dice game** as a separate service. It signs its calls: balance, bet, win and cancel.
- **A stand-in for the bank** that answers for test deposits and withdrawals, because a user can't confirm their own
  deposit.
- **A user app:** sign up, sign in, play, see balances per currency, add test money, withdraw, read the transaction
  history and close the account.
- **A [back office](paths/back-office/README.md)** with its own backend, for transactions, approvals, reversals, users,
  settings and reports, with a visual editor for workflows. Until milestone 6, staff use the API.
- **A command line tool for our own staff,** to create tenants.

## Milestones

We finish the user path before we start the others.

| # | Milestone | Done when |
|---|---|---|
| 1 | **Decisions** | Done on 22 December 2026, see the [architecture page](arch.md#decisions) |
| 2 | **Foundation:** repositories, build checks, local setup, deployment, network rules, monitoring, backups | An empty service reaches production from a merge, a service that isn't on its list can't call it, its traces show up, and a test restore works |
| 3 | **User path:** the [API gateway](paths/service-calls/README.md#the-api-gateway), a small [tenant manager](paths/tenant/README.md), sign up, sign in, personal details, wallet creation, balances, close and reopen an empty account | A new user in each tenant gets one empty wallet, a repeated request changes nothing, a closed account can't sign in, and no tenant sees another's users |
| 4 | **State machine:** the tenants' own types, statuses and transitions, money routes, the checks before a workflow goes live, the adapter, deposit and withdrawal with the stand-in for the bank, blocking an account, closing one that has money, a transaction that creates its user | Three tenants run different workflows on the same code, a workflow that could lose money can't go live, the money tests pass, a closing account pays out once, and two first transactions at once create one user |
| 5 | **Dice game** | A user plays in the app, and the load target holds |
| 6 | **Back office** and its backend, with screens for users and reports, and the tool for new tenants | Staff change a workflow on screen, running transactions finish under the old version, and a role that isn't allowed gets a 403 |
| 7 | **Demo ready** | Each target below has a passing test, and the old services are gone |

## Targets

We prove each one with tests:

- **Money:** retries, crashes and parallel bets never lose or double money.
- **Load:** 100 bets per second, with 95% answered within 200 ms.
- **Recovery:** restore from a backup within 1 hour and lose at most 5 minutes of data. This needs continuous backup of
  the database log.
- **Security:** no tenant can reach another tenant's data, a [sensitive
  call](paths/service-calls/README.md#which-calls-need-a-token) without a token fails, and we log each staff action.

## Where it runs

- **Server:** the existing Kubernetes cluster, deployed by Argo CD. Each old service stays until the new one replaces
  it.
- **Environments:** local with Docker Compose, and production.
- **Databases:** three PostgreSQL servers: one for money (transactions, wallets), one for accounts (users, logins,
  tenants) and one for the rest. Transactions and wallets share one, so a restore brings both back to the same moment.
  We can move a database to its own server later.
- **Monitoring:** Grafana, with Prometheus for metrics, Loki for logs and Tempo for traces.
- **Backups:** Hetzner storage, away from the server.

## Copies

The cluster is [three virtual servers on one machine](docs/adr/015-cluster-topology-three-servers-on-one-machine.md).

| What | With test money | With real money |
|---|---|---|
| What bets need: API gateway, adapter, user, transaction and wallet services, dice game | 2 | 2 or more, on separate machines |
| Keycloak, because bets fail [5 minutes after it stops](paths/service-calls/README.md#rules-for-tokens) | 2 | 2 or more, on separate machines |
| Message relay | 2 | 2 or more, on separate machines |
| Promo, Fidelity, Referral and notifications, which catch up from the relay | 1 | 2 |
| Office backend and tenant manager, which bets don't need | 1 | 2 |
| Each PostgreSQL server | 1, with backups | 3, on separate machines |

- **Two copies run on different virtual servers.** We can update a service, or lose one copy, without stopping bets.
- **If the machine stops, or the PostgreSQL server for money or accounts, bets stop too,** until it is back or we have
  restored the backup. Bets go on without the third one.
- **Only one copy of a service sends news** to the [relay](paths/relay/README.md#rules) at a time.

## Repositories

- `gitops`, renamed and reorganized into three groups: infra for the cluster basics, platform for Keycloak, databases,
  secrets and monitoring, and apps for our services.
- One for each service: API gateway, user, transaction, wallet, tenant manager, office backend, adapter and dice game.
- One for each frontend: user app and back office.
- A shared Java library, and this repository.

## Open questions

- Refunds, before milestone 4.
- The calls a game provider makes, before milestone 5.
