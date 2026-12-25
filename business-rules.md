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

Our staff pick a tenant's setup when they create it. The tenant sets the rest itself, in the
[back office](paths/back-office/README.md):

- where its users sign in, for a shop on our backend;
- the currencies its users can hold, and the default one;
- its time zone, which decides when a day starts in reports and promo rules;
- the amount above which a second person must approve a correction;
- how long we keep a closed account's records, 5 years if it sets nothing;
- its promo rules, fidelity rate and referral commission;
- its game providers, and later its payment providers;
- its transaction types, statuses, transitions and time limits, as the
  [transaction path](paths/transaction/README.md) describes;
- which of those types pays out a closing account.

We store each change as a new version. A transaction runs to the end under the version it started with, and its bonus,
points and commission follow the rules of that same moment. So a tenant can change its rules without touching
transactions in progress.

All tenants share these rules: the money routes, what the wallet can do, the checks before a workflow goes live, no
balance below zero, and no names or emails in the wallet service.

## Users

A user is a tenant's customer. The wallet service stores only an ID for each user, and the user service keeps the legal
name and birth date. If a tenant blocks a user, we refuse that user's new transactions, and open bets still settle.

A tenant can send a transaction for a user we don't know. We [create the
user](paths/user/README.md#a-user-who-arrives-with-a-transaction) first, with a wallet.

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

Each tenant builds its own promo rules, and we hard-code none. A rule has four parts:

| Part | What it says | Example: a welcome bonus |
|---|---|---|
| When | A transaction reaches a status, or a user joins | A deposit is completed |
| If | What has to be true | It's the user's first, and at least €20 |
| Then | The bonus, how long it lasts, and how often the user must bet it, if at all | 100% of the amount, up to €100, for 30 days, to bet 10 times |
| Limits | How often a user can get it, and how much it can give in total | Once, and €5,000 in total |

- **We refuse a rule that reacts to bonuses,** because each bonus would trigger the next one.
- **Each rule needs a limit in total,** so a typing mistake can't cost more than that.
- **If a rule looks risky, we warn,** and the tenant decides.
- **Promo counts each user's transactions from day one.** A rule made later still knows which deposit was the first.

A user can have several bonuses at once. Once the user has bet a bonus often enough, it becomes cash. If the user
withdraws before that, we cancel it.

## Fidelity

Users earn points on completed transactions, at the tenant's rate. Points expire. Users spend them on bonuses, or as a
discount in a shop. Tiers come later.

## Referral

An affiliate is a partner who brings users to a tenant. The tenant names the affiliate when the user signs up, or in the
transaction that creates the user, and the link never changes. The affiliate earns a share of the tenant's revenue from
that user, a fixed amount for the first deposit or purchase, or both, counted each month. Affiliates can also receive
promo and fidelity awards.

## Reports

Each tenant sees all its transactions, its balances, the bonuses and points it still owes, and its affiliate
commissions. The [back office](paths/back-office/README.md#reports) shows how reports work.

## Open questions

- Can a user move money between their own currencies, or send it to another user? Each needs a new money route.
  Proposal: not yet, and each transaction moves one currency.
- Roles in the back office. Proposal: tenant staff set rules, approve withdrawals and correct balances, and our own
  staff only read.

[All paths](README.md#the-paths)
