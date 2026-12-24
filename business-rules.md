# Business rules

These rules apply to all tenants and their users. This page is a draft, and we haven't built any of it yet.

Vaullet has four parts: **Wallet** for money, **Promo** for bonuses, **Fidelity** for loyalty points and **Referral**
for affiliates.

## Tenants

Vaullet is multi-tenant, with one tenant for each brand. A tenant is a shop or a betting platform. A company with both
runs them as separate tenants. Each tenant owns its users, its money and its licences.

| Setup | Who keeps the transactions | What Vaullet runs |
|---|---|---|
| Shop with its own history | The shop, which sends us a copy of each transaction | Fidelity, Promo and Referral |
| Shop on our backend | Vaullet | The shop's whole backend, plus Fidelity, Promo and Referral. The shop chooses where its users sign in: with us, or with the shop. |
| Betting platform | Vaullet | Everything, through our API. First we build a demo frontend where online game providers plug in. |

## Tenant configuration

Each tenant sets:

- its setup, and for a shop on our backend, where users sign in;
- the currencies its users can hold, and the default one;
- the amount above which a second person must approve a correction;
- how long we keep a closed account's records, 5 years if it sets nothing;
- its promo offers, fidelity rate and referral commission;
- its game providers, and later its payment providers;
- its transaction types, statuses, transitions and time limits, as the
  [transaction path](paths/transaction/README.md) describes;
- which of those types pays out a closing account.

We store each change as a new version of the configuration. Vaullet runs each transaction to the end under the version
it started with, so a tenant can change its rules without touching transactions in progress.

All tenants share these rules: the money routes, what the wallet can do, the checks before a workflow goes live, no
balance below zero, and no names or emails in the wallet service.

## Users

A user is a tenant's customer. The wallet service stores only an ID for each user, and the user service keeps the legal
name and birth date. If a tenant blocks a user, we refuse that user's new transactions, and open bets still settle.

A user who closes an account gets the balance paid out. The [user path](paths/user/README.md#how-an-account-closes)
shows the steps.

## Money

- A user can hold several currencies, with a cash wallet and a bonus wallet for each. Points get their own type of
  wallet.
- Bets and payments use cash first, then bonus money. A tenant can choose cash only or bonus only for a type. A win is
  split the same way as its bet.
- If a bank takes back a deposit that the user has spent, we refuse the reversal and staff settle it.
- The real money stays with the tenant and its payment provider. Vaullet keeps the record.

## Promo

The tenant defines offers, such as a deposit bonus or a free bet. Each bonus has an amount, a wagering target and an end
date. A user can have several at once. Once the user meets the target, the bonus becomes cash. If the user withdraws
before that, we cancel the bonus.

## Fidelity

Users earn points on completed transactions, at the tenant's rate. Points expire. Users spend them on bonuses, or as a
discount in a shop. Tiers come later.

## Referral

An affiliate is a partner who brings users to a tenant. The tenant names the affiliate when the user signs up, and the
link never changes. The affiliate earns a share of the tenant's revenue from that user, a fixed amount for the first
deposit or purchase, or both, counted each month. Affiliates can also receive promo and fidelity awards.

## Reports

Each tenant sees its balances, the bonuses and points it still owes, and its affiliate commissions.

## Open questions

- Can a user move money between their own currencies, or send it to another user? Each needs a new money route.
  Proposal: not yet, and each transaction moves one currency.
- Roles in the back office. Proposal: tenant staff set rules, approve withdrawals and correct balances, and our own
  staff only read.

[All paths](README.md#the-paths)
