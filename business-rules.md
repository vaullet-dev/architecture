# Business rules

These rules apply to all tenants and their users. This page is a draft, and we haven't built any of it yet.

Vaullet has four parts: **Wallet** for money, **Promo** for promo money, **Fidelity** for loyalty points and
**Referral** for users who bring other users.

## Tenants

Vaullet is multi-tenant, with one tenant for each brand. A tenant is a shop or a betting platform. A company with both
runs them as separate tenants. Each tenant owns its users, its money and its licences.

| Setup | Who keeps the transactions | What Vaullet runs |
|---|---|---|
| Shop with its own history | The shop, which sends us a copy of each transaction | Fidelity, Promo and Referral |
| Shop on our backend | Vaullet | The shop's whole backend, plus Fidelity, Promo and Referral. The shop chooses where its users sign in: with us, or with the shop. |
| Betting platform | Vaullet | Everything, through our API. First we build a demo frontend where online game providers plug in. |

## Tenant configuration

Our staff pick a tenant's setup when they create it. The tenant sets the rest itself, in the
[back office](paths/back-office/README.md):

- where its users sign in, for a shop on our backend;
- the currencies its users can hold, and the default one;
- its time zone, which decides when a day starts in reports and promo rules;
- the amount above which a second person must approve a correction;
- how long we keep a closed account's records, 5 years if it sets nothing;
- its languages, the address for its emails, and its messages;
- its promo rules, and its fidelity and referral definitions;
- its game providers, and later its payment providers;
- its transaction types, statuses, transitions and time limits, as the
  [transaction path](paths/transaction/README.md) describes;
- which of those types pays out a closing account.

We store each change as a new version. A transaction runs to the end under the version it started with, and its promos,
points and referral percentage follow the rules of that same moment.

All tenants share these rules: the money routes, what the wallet can do, the checks before a workflow goes live, no
balance below zero, and no names or emails in the wallet service.

## Users

A user is a tenant's customer. The wallet service stores only an ID for each user, and the user service keeps the legal
name and birth date. If a tenant blocks a user, we refuse that user's new transactions, and open bets still settle. What
the user earns meanwhile [waits](paths/user/README.md#account-states).

A tenant can send a transaction for a user we don't know. We [create the
user](paths/user/README.md#a-user-who-arrives-with-a-transaction) first, with a wallet.

A user who closes an account gets the cash paid out. Promo money and points go back to the tenant. The
[user path](paths/user/README.md#how-an-account-closes) shows the steps.

## Money

- A user can hold several currencies, with a cash wallet and a promo wallet for each. Points have
  one wallet, without a currency.
- Bets and payments use cash first, then promo money. A tenant can choose cash only or promo only for a type. A win is
  split the same way as its bet.
- If a bank takes back a deposit that the user has spent, we refuse the reversal and staff settle it.
- The real money stays with the tenant and its payment provider. Vaullet keeps the record.

## Promo

A promo is promo money that the tenant gives a user, for a birthday, a deposit or a new referred user, for example. Each
tenant builds its own rules in a wizard, and we hard-code none. A user can have several promos at once.

Once the user has bet a promo often enough, it becomes cash. The tenant picks how much can become cash, and what cancels
a promo, such as a withdrawal. The [promo path](paths/promo/README.md) shows how a rule works.

## Fidelity

Users earn points on completed transactions, at the tenant's rate. In the app they turn points into promo money, or ask
for a gift from the tenant's list. Points expire after the time that the tenant sets. The tenant sets this up in a
wizard, and the [fidelity path](paths/fidelity/README.md) shows how it works. Tiers come later.

## Referral

A user can bring other users to the same tenant. The **referrer** sends a referral link, and the **referred user** signs
up with it. Both are normal users with their own wallets. The tenant's system can also name the referrer, in the
transaction that creates the user. Who referred whom never changes.

The referrer is paid in promo money, not in cash: once when the referred user joins, a percentage of that user's
transactions, or both. The tenant sets this up in a wizard, and the [referral path](paths/referral/README.md) shows how
it works.

## Messages

A user hears from the tenant in the app and by email, for example about a new promo or a paid withdrawal. Offers go out
by email only if the user agreed to them. The [notifications page](paths/notification/README.md) shows the rules.

## Reports

Each tenant sees all its transactions, its balances, the promos and points it still owes, and what its
referrers earned. The [back office](paths/back-office/README.md#reports) shows how reports work.

## Open questions

- Can a user move money between their own currencies, or send it to another user? Each needs a new money route.
  Proposal: not yet, and each transaction moves one currency.
- When does a closing account lose its promo money and points? Proposal: when the payout starts, so a user who cancels
  keeps them. The user service starts that transaction, so closing doesn't wait for Promo or Fidelity. What we haven't
  paid the user yet ends too, and nothing comes back if staff reopen the account. If Promo is down for the 24 hours
  before, a promo that was about to become cash is lost.

[All paths](README.md#the-paths)
