# Wallet path

What a wallet is, and how money moves through it. We agreed this path on 23 December 2026, and we haven't built any of
it yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="wallet-path-dark.svg">
  <img alt="The wallet paths, one per row: deposit, bet, cancelled bet, win, withdrawal, reversed deposit, correction and promo, with the numbered steps that the transaction service, the wallet service and later Promo do" src="wallet-path-light.svg">
</picture>

Read each row from left to right. The transaction service decides what should happen. The wallet service decides one
thing: is there enough money?

## What a wallet is

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../docs/design/wallet-dark.svg">
  <img alt="A user with three wallets: euro cash, dinar cash and a euro promo wallet made of two promos" src="../../docs/design/wallet-light.svg">
</picture>

A wallet is one row for a user, a currency and a type: cash, promo or, later, points. A points wallet has no currency.
The database allows only one row for each combination, so two requests at the same moment can't create it twice.

| Wallet | We create it |
|---|---|
| Cash, in the tenant's default currency | With the account: at sign-up, or with the user's [first transaction](../user/README.md#a-user-who-arrives-with-a-transaction) |
| Cash, in another currency | When the user first uses that currency |
| Promo | When the user gets the first promo in that currency |
| Points, later | When the user gets the first points |

- **A wallet has a balance and a held amount.** The user can spend the balance minus the held amount.
- **A wallet is open or closed.** Blocking a user is the [user service's job](../user/README.md#account-states).
- **It stores a user ID, and no names or emails.**

## Where the money goes

Each movement has two sides. We write both: where the money leaves and where it arrives. One side is the user's wallet,
and the other belongs to the tenant:

| Other side | Used for |
|---|---|
| Bank | Deposits and withdrawals |
| House | Bets, wins and purchases |
| Corrections | Changes that staff make |
| Promo budget, later | Promos the tenant gives |
| Points budget, later | Points the tenant gives |

Each transaction type picks a [money route](../transaction/README.md#money-routes) between the user's wallets and one of
these sides.

All sides together add up to zero, in each currency and in points. The tenant's sides have no balance row. We add them
up from the entries, because all bets would queue for one house balance.

## Rules

- **We check and hold in one step,** with the user's wallets locked. Two bets at once can't spend the same money.
- **No balance goes below zero.** If the money isn't there, the wallet refuses the whole request.
- **A hold ends once.** We take all of it or release all of it. To charge less, take it all and refund the difference.
- **A hold keeps its parts.** A €10 bet can use €6 cash and €4 promo money, and a cancelled bet returns exactly those.
- **Each request has its own ID.** Sending it again returns the first answer. The same ID with other details is an
  error.
- **We never edit an entry.** To fix a mistake, we add new ones. A regular check confirms that balances match entries.
- **Only cash goes to the bank.** Promo money can't be withdrawn.

## Reversals and corrections

**A reversed deposit** takes the full amount from cash. If the user has spent the money, the wallet refuses, the
reversal fails and the deposit stays completed. Staff see it in the back office and settle the difference with the bank.

**A correction** needs a written reason, and the user sees it in their history. Each tenant sets a limit, and above it a
second person must approve. A limit of zero means two people each time. Staff correct
[points](../fidelity/README.md#points-routes) in the same way, with a limit in points.

## Promo money

Step 1 has no [promos](../promo/README.md), but we store holds in parts from the start, so they fit in later.

- **A user can have several promos at once.** The wallet service tracks what is left of each one and when it ends.
  Promo counts the bets and decides when a promo becomes cash.
- **A payment uses cash first,** then the promo that ends first. If two end together, the older rule's promo goes first,
  and Promo sends that order. It skips a promo that has ended. A tenant can choose cash only or promo only for a type.
- **A win is split the way its bet was paid.** If that €10 bet wins €25, €15 goes to cash and €10 to the promo. A
  leftover cent goes to cash.
- **A promo can end while a bet is open.** The bet carries on. If it is then cancelled or wins, the promo part goes to
  the tenant. If the promo became cash, that part goes to cash.

## Points

Step 1 has no [points](../fidelity/README.md) either. A points wallet works like a promo wallet:

- **It holds several amounts,** one for each period, and tracks what is left of each one and when it ends.
- **The oldest points go first.**
- **A gift holds points,** and a refused gift returns exactly those. They then last at least the
  [extra days](../fidelity/README.md#how-points-end) that the tenant set.

## Before real money

- **Compare our records with the payment provider's.** Our own check only confirms that balances match our entries.
- **Decide what a refused reversal does to the account.** The user can still withdraw what is left, and staff can block
  the account by hand. Should that happen automatically?

[All paths](../../README.md#the-paths)
