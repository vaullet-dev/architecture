# Referral path

How a user earns promo money by bringing other users. We agreed this on 25 December 2026 and updated it on 29 December.
We haven't built any of it yet.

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

## The referral wizard

The tenant builds one referral definition in a wizard in the [back office](../back-office/README.md). Only one is active
at a time.

| What the tenant sets | Example |
|---|---|
| The condition a user has to meet before they can invite others | A completed deposit |
| How many days a link counts after someone opens it. A new definition starts with 30 | 30 days |
| Which of its own transaction types count, and the percentage for each | 2% of bets |
| The period | A month |
| How long the referrer earns from each referred user. A new definition starts with 12 months | 12 months |
| The end date, bets and limit on cash, as in a [promo rule](../promo/README.md#the-wizard) | It ends after 30 days, and the user must bet it 5 times |

## The referral link

- **We tell a user when they meet the condition,** in the app and by email, and say what they can earn. They can then
  send their link to friends. Users who met it before the tenant built the definition hear about it too.
- **The app shows the referrer** their link, the users they brought and what they earned.
- **The [notification service](../notification/README.md) sends the email,** if the user has agreed to get emails. A
  tenant with its own app gets the message through our API and shows it there.
- **The first link counts.** If Marko opens Ana's link and then Iva's, he is Ana's referred user, unless Ana's link has
  run out.
- **The browser remembers the link,** so Marko has to sign up in the same one.
- **Each link carries a key that Referral signs.** The user service checks it by itself, so signing up works while
  Referral is down.

A tenant's system can also name the referrer without a link, in the [transaction that creates the
user](../user/README.md#a-user-who-arrives-with-a-transaction).

## What a referrer earns

A referrer is paid in promo money, not in cash:

- **Once,** when the referred user joins, if the tenant has a [promo rule](../promo/README.md#what-can-start-a-rule) for
  it.
- **A percentage of the referred user's transactions,** from the referral definition. If Marko bets €1,000 in a month,
  2% gives Ana €20.

Only cash counts toward the percentage. If Marko pays a €10 bet with €6 cash and €4 promo money, Ana earns from the €6.
The promos that Marko gets don't count.

## How we pay it

1. When a referred user's transaction closes as done, Referral adds it to the period. One that is stopped doesn't count.
2. At the end of the period, in the tenant's time zone, Referral works out the total for each referrer.
3. Referral starts a transaction, which puts the total into the referrer's promo wallet as one amount.
4. From there it's like any [promo](../promo/README.md). Promo hears about it through the [message
   relay](../relay/README.md) and counts the bets.

These rules hold:

- **We pay once for each referrer and period.** A retry pays nothing twice.
- **The definition keeps all its versions.** Referral uses the one that was valid when the transaction started.
- **If staff [block](../user/README.md#account-states) the referrer,** we keep counting, and pay once they unblock the
  account.
- **If the referrer [closes the account](../user/README.md#how-an-account-closes),** what we haven't paid yet ends.
- **Referral never touches a wallet or calls Promo.** Its transaction carries the end date and the betting settings, and
  Promo reads them there.

## Open questions

- **Misuse, in the risk module.** Marko can deposit and withdraw the same €100 many times, and Ana earns a percentage of
  each deposit. One person can also be both of them.
- **A percentage that costs too much, also in the risk module.** In a game that pays back 96%, the tenant keeps 4% of
  the bets. A higher percentage loses money.
- **Starting late.** Referral has to [learn the past](../relay/README.md#open-questions) too.

[All paths](../../README.md#the-paths)
