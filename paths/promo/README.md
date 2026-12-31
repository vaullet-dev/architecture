# Promo path

How a user gets promo money, and what happens to it. We agreed this on 25 December 2026 and updated it on 30 December.
We haven't built any of it yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="promo-path-dark.svg">
  <img alt="The promo paths, one per row: something happens, a user places a bet, a promo is bet often enough, and a promo runs out or is cancelled, with the numbered steps that Promo and the transaction and wallet services do" src="promo-path-light.svg">
</picture>

Read each row from left to right. The colour shows which service does the step.

## What a promo is

A promo is promo money in the user's promo wallet, to spend in the platform. Nobody has to accept it first.

- **Each promo has its own amount and end date.** A user can have several at once, and a payment uses [the one that ends
  first](../wallet/README.md#promo-money).
- **Every active rule that matches gives its own promo.** With two birthday rules, a user gets two.
- **The app shows each promo:** what's left, how much the user still has to bet, and when it ends. We
  [tell the user](../notification/README.md#messages) when one arrives or ends soon.
- **What's left goes back to the tenant** when a promo runs out or is cancelled, or when the user
  [closes the account](../user/README.md#how-an-account-closes).
- **If staff [block](../user/README.md#account-states) the user,** promos keep their end dates. New ones wait until
  staff unblock the account.
- **Promo money from [Referral](../referral/README.md) or [Fidelity](../fidelity/README.md) is a promo too,** and Promo
  counts its bets.

## The wizard

We hard-code no promo. Each tenant builds its own rules in a wizard in the [back office](../back-office/README.md). A
rule has four parts:

| Part | What the tenant picks | Example |
|---|---|---|
| When | [What starts the rule](#what-can-start-a-rule) | The user has a birthday |
| If | What has to be true | They made a deposit this year |
| Then | The amount, for how long and what cancels it. For a new referred user, also who gets it. If the user must bet it before it becomes cash: how often, which bets count and how much can become cash | €10 for 7 days, to bet 5 times. Up to €30 can become cash |
| Limits | How often a user can get it, and how much the rule can give in total | Once a year, and €2,000 in total |

**Which bets count.** The tenant has two choices:

- **Only promo money,** which a new rule starts with. Each promo counts the part of the bet that it paid.
- **The whole bet.** It counts toward one promo, the one that ends first. A user who bets only cash can then get the
  promo as cash too, so we warn the tenant if the user has to bet it only a few times.

**What cancels a promo.** The tenant picks from its own types and statuses. A new rule starts with a withdrawal, and a
reversal of the deposit that earned the promo. We find both by their [money
route](../transaction/README.md#money-routes), because our code knows no type by name.

**How much becomes cash.** The tenant picks everything, or up to a number of times the promo, and the rest goes back to
the tenant. A new rule starts with 3 times. This matters because the limit in total counts only the promos given, and a
user can win much more than that with them.

## What can start a rule

| What happens | The tenant picks | Who tells Promo |
|---|---|---|
| A transaction reaches a status | One of its own types, and the status | Transaction service |
| A user joins | | User service |
| A referred user joins | Who gets the promo: the referrer, the referred user or both | User service |
| A user signs in | A date, or certain days | User service |
| A user has a birthday | | User service |
| A day comes | A date, or a day of each week or month | Promo's own clock, in the tenant's time zone |

The news travels through the [message relay](../relay/README.md). The user service only says that it's a user's
birthday, so Promo stores no birth dates. A user who hasn't entered one gets no birthday promo.

**Only a real sign-in counts.** A user who stayed signed in overnight has to sign in again that day to get the promo.

## Rules

- **Promo never touches a wallet.** It starts a transaction with a type that the tenant picked.
- **We refuse a rule that reacts to promos,** because each promo would trigger the next one.
- **Each rule needs a limit in total,** so a typing mistake can't cost more than that.
- **If a rule looks risky, we warn,** and the tenant decides. One example is a promo for each referred user who joins,
  because one person can open several accounts.
- **Promo counts each user's transactions from day one.** A rule made later still knows which deposit was the first.
- **A rule keeps all its versions.** Promo uses the one that was valid when the transaction started, or on the day of
  the birthday, sign-in or set date.

## Money routes

The [picture on the transaction page](../transaction/README.md#money-routes) shows these too. Promo starts them, and the
user service the last one when an account closes. Referral uses the first one to
[pay a referrer](../referral/README.md#how-we-pay-it), and Fidelity to
[turn points into promo money](../fidelity/README.md#points-routes):

| Route | When |
|---|---|
| promo budget → promo wallet | Promo gives a promo |
| promo wallet → cash | The user has bet the promo often enough |
| promo wallet → promo budget | The promo runs out or is cancelled, or the account closes |

## Open questions

- **Starting late.** The relay page says how Promo could [learn the past](../relay/README.md#open-questions).

[All paths](../../README.md#the-paths)
