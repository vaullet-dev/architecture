# Referral path

How a user earns promo money by bringing other users. We agreed this on 25 December 2026, except for the
[proposals](#proposals), and we haven't built any of it yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="referral-path-dark.svg">
  <img alt="The referral paths, one per row: a user meets the condition, a referred user signs up, a referred user makes a transaction, and the period ends, with the numbered steps that Referral and the user, transaction and wallet services do" src="referral-path-light.svg">
</picture>

Read each row from left to right. The colour shows which service does the step.

## Who is who

The **referrer** sends a referral link, and the **referred user** signs up with it. Both are normal users of the same
tenant, with their own wallets.

- **A user has one referrer,** and that never changes.
- **Only one level counts.** If Ana brings Marko and Marko brings Iva, Ana earns nothing for Iva.

## The referral link

The tenant has two settings for all its links:

- **When a user gets a link.** The user has to meet a condition first.
- **How many days a link counts** after someone opens it. We start with 30. The browser remembers the link, so the
  person has to sign up in the same one.

Referral signs each link, and the user service checks the signature by itself. So signing up works while Referral is
down. A tenant's system can also name the referrer in the [transaction that creates the
user](../user/README.md#a-user-who-arrives-with-a-transaction), without a link.

## What a referrer earns

A referrer is paid in promo money, not in cash:

- **Once,** when the referred user joins, if the tenant has a [promo rule](../promo/README.md#what-can-start-a-rule) for
  it.
- **A percentage of the referred user's transactions,** if the tenant has a referral definition.

The tenant builds a referral definition in the [back office](../back-office/README.md):

| What the tenant sets | Example |
|---|---|
| Which of its own transaction types count, and the percentage | 2% of bets |
| The period | A month |
| How long the referrer earns from each referred user. A new definition starts with 12 months | 12 months |
| The end date, bets and limit on cash, as in a [promo rule](../promo/README.md#the-wizard) | It ends after 30 days, and the user must bet it 5 times |

If Marko bets €1,000 in a month, Ana gets €20.

## How we pay it

1. When a referred user's transaction closes as done, Referral adds it to the period. One that is stopped doesn't count.
2. At the end of the period, in the tenant's time zone, Referral works out the total for each referrer.
3. Referral starts a transaction, which puts the total into the referrer's promo wallet as one amount.
4. From there it's like any [promo](../promo/README.md). Promo hears about it through the [message
   relay](../relay/README.md) and counts the bets.

These rules hold:

- **We pay once for each referrer, definition and period.** A retry pays nothing twice.
- **A definition keeps all its versions.** Referral uses the one that was valid when the transaction started.
- **Referral never touches a wallet or calls Promo.** Its transaction carries the end date and the betting settings, and
  Promo reads them there.

## Proposals

We still have to agree on these:

- **The condition for a link** is a transaction of a type and status that the tenant picks, such as a completed deposit.
- **The last link counts,** if someone opened links from two users.
- **A tenant can have several definitions,** and each one pays separately.
- **Promo money doesn't count.** We leave out the promos that the referred user gets, and the part of a bet that promo
  money paid.

## Open questions

- **Misuse, in the risk module.** Marko can deposit and withdraw the same €100 many times, and Ana earns a percentage of
  each deposit. One person can also be both of them.
- **A percentage that costs too much, also in the risk module.** In a game that pays back 96%, the tenant keeps 4% of
  the bets. A higher percentage loses money.
- **A referrer who is blocked,** or who closes the account before the period ends.
- **Starting late.** Referral has to [learn the past](../relay/README.md#open-questions) too.

[All paths](../../README.md#the-paths)
