# Transaction path

How a tenant defines its own transactions, and what happens when one moves on. We agreed the state machine on
24 December 2026, and we haven't built any of it yet.

Transactions are the source of truth. Each one is a state machine, and the Wallet, Promo, Fidelity and Referral parts
follow it. Our code knows no transaction type by name. Each tenant creates its own, such as a deposit, a bet or an
order.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="example-workflow-dark.svg">
  <img alt="A withdrawal: created, in review, sent to bank and completed, with the endings refused, cancelled, expired and failed, and what the wallet does at each step" src="example-workflow-light.svg">
</picture>

This is a withdrawal, as one tenant could build it.

## What a tenant defines

**Statuses.** A tenant keeps one list of statuses for all its types, with any names. A status stays open, closes the
transaction as done, or closes it as stopped. Every transaction starts in "created", which is ours. A new tenant has
that one and "completed".

**Types.** A type has a name, a [money route](#money-routes), a list of who can start it, and its transitions. If it
holds or takes money, it also names the status for "not enough money".

**Transitions.** A transition joins the status before to the status after. It says:

- **What the wallet does:** hold, release, take, add or nothing.
- **Who can make it:** one or more of the user, the tenant's system, staff, a second member of staff, an outside
  provider such as the bank, or a timer. It can also happen right away.
- **An amount, if the tenant sets one.** Up to that amount it happens by itself, so small withdrawals can skip the
  review.

## Money routes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="money-routes-dark.svg">
  <img alt="Money routes between the cash wallet, the bonus wallet and the tenant's bank, house, corrections and bonus budget. Bonus money never reaches the bank" src="money-routes-light.svg">
</picture>

Each type picks one route from our list, and the route's rules always apply.

| Route | Example | Rule |
|---|---|---|
| bank → cash | Deposit | We need the user's personal details before the first one |
| cash → bank | Withdrawal, reversed deposit | Never bonus money |
| wallet → house | Bet, purchase | Cash first, then bonus. The tenant can choose cash only or bonus only |
| house → wallet | Win | It names the type it pays back, and is split the same way |
| house → cash | Prize | It belongs to no earlier payment |
| corrections → cash, cash → corrections | Correction | Only staff start it, with a written reason. Above the tenant's limit, a second person approves |
| record only | Purchase copied from a shop with its own history | The wallet does nothing |

We left out four routes. Bonus → bank would pay out bonus money, bank → bonus and cash → bonus would lock a user's real
money, and a correction already covers cash → bonus budget.

## Example types

| Type | Who starts it | Statuses when all goes well |
|---|---|---|
| Deposit | The user | created → waiting for payment → completed |
| Withdrawal | The user | created → in review → sent to bank → completed |
| Bet | The game provider | created → placed → completed |
| Purchase | The user | created → packing → picked up |
| Correction | Staff | created → waiting for approval → completed |
| Win, reversed deposit, copied purchase | The game provider, the bank, the shop's system | created → completed |

## Before a workflow goes live

We walk every path from "created", and refuse the workflow unless:

- it reaches each status, each transition can happen, and each path ends in a status that closes the transaction;
- no money stays held at the end, and money moves once at most;
- "done" means that money moved, except on the record only route, and "stopped" means that it didn't;
- the wallet's part fits the route.

We also refuse two choices that lose money:

- **A user adds money to their own wallet.** Someone else has to confirm it, such as the bank.
- **A user or a timer ends a payout that is at the bank.** The user could get the money twice. Staff can end it, once
  they have checked with the bank.

## Rules for every tenant

- **The first transition wins.** If staff approve just before the user cancels, the status before no longer matches. We
  refuse the cancel and show the current status.
- **The amount and currency never change** after the start.
- **Each change to a workflow is a new version.** A transaction finishes under the version it started with.
- **A crash never moves money twice.** The transaction service saves a transition with an ID, then asks the wallet
  service until it gets an answer. A repeated request gets the [first answer](../wallet/README.md#rules).

## Who follows a transition

The wallet does its part during the transition, and refuses if there isn't enough money. After it, Promo grants offers
and counts wagering, Fidelity adds and spends points, and Referral counts commission for the user's affiliate.

These three read the type's route, and whether the transaction closed as done or stopped. A new type needs no new code.

## Open questions

- **The API,** which we design next.
- **Refunds,** for the whole amount or a part, and what the first transaction shows after a refund or a reversal.
- **The calls a game provider makes** in each round: check the balance, place a bet, pay a win, cancel a bet.
- **The format** a tenant uses to write its workflow.
- **Before real money:** what happens when the bank confirms a deposit that has already expired.

[All paths](../../README.md#the-paths)
