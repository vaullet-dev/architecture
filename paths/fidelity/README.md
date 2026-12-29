# Fidelity path

How a user earns points, and turns them into promo money or a gift. We agreed this on 28 December 2026 and updated it on
29 December. We haven't built any of it yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="fidelity-path-dark.svg">
  <img alt="The fidelity paths, one per row: a user makes a transaction, the period ends, a user wants promo money, a user wants a gift, staff send the gift, and points expire or are taken back, with the numbered steps that Fidelity and the transaction and wallet services do" src="fidelity-path-light.svg">
</picture>

Read each row from left to right. The colour shows which service does the step.

## The fidelity wizard

The tenant builds one fidelity definition in a wizard in the [back office](../back-office/README.md). Only one is active
at a time.

| What the tenant sets | Example |
|---|---|
| Which of its own transaction types earn points, and the rate for each type and currency | 1 point for each €1 bet, or for each 120 dinars |
| The period | A day |
| When points expire | After 12 months |
| The extra days for points that run out while staff arrange a gift, if they then refuse it | 30 days |
| The price of promo money in each currency, and the fewest points a user can turn in | 100 points for €1, from 500 points |
| The end date, bets and limit on cash for that promo money, as in a [promo rule](../promo/README.md#the-wizard) | It ends after 30 days, and the user must bet it 5 times |
| The gifts, with the price of each and how many there are | 40 T-shirts, for 500 points each |

## How a user earns points

1. When a transaction closes as done, Fidelity adds its points to the period. One that is stopped earns nothing.
2. At the end of the period, in the tenant's time zone, Fidelity starts a transaction. It puts the points into the
   user's points wallet as one amount.

Only transactions earn points. For a birthday or a sign-in, the tenant can build a [promo
rule](../promo/README.md#what-can-start-a-rule). These rules hold:

- **Only cash earns points.** For a €10 bet paid with €6 cash and €4 promo money, the €6 count. A purchase copied from a
  shop counts in full.
- **Parts of a point carry over** to the next period.
- **The app shows the points that are on their way** before the period ends.

A user has **one points wallet** for all currencies. The [wallet service](../wallet/README.md#points) keeps it.

## How a user spends points

The user decides in the app when to use points, and how many:

- **Promo money.** The user picks the currency. One transaction takes the points and adds the promo money, so nobody
  loses points without getting the money. From there it's like any [promo](../promo/README.md), and Promo counts the
  bets.
- **A gift.** We hold the points while staff arrange pickup or delivery with the user. Staff then mark the gift as sent,
  and we take the points. If they refuse, the user gets the points back. We store no address.
  Fidelity counts the stock down with each request, and up again if staff refuse.

The oldest points go first.

## How points end

- **They expire** after the time that the tenant set, counting from the day they reach the wallet. The user [hears about
  it](../notification/README.md#messages) before.
- **Points held for a gift stay good for it,** even if their time runs out. If staff refuse the gift, the user gets them
  back for the extra days that the tenant set.
- **They go back to the tenant** when the user [closes the account](../user/README.md#how-an-account-closes).
- **If staff [block](../user/README.md#account-states) the user,** points keep their end dates. New ones wait until
  staff unblock the account.
- **We take them back** if the deposit that earned them is reversed. If the user has spent some, we take what's left of
  that period's points. The wallet never goes below zero, so the tenant loses the rest.

## Rules

- **Fidelity never touches a wallet.** It starts a transaction with a type that the tenant picked.
- **We add points once for each user and period.** A retry adds nothing twice.
- **The definition keeps all its versions.** Fidelity uses the rate that was valid when the transaction started, and the
  price at the moment the user turns in the points.
- **Our code knows no type by name.** Fidelity finds a reversed deposit by its [money
  route](../transaction/README.md#money-routes).

## Points routes

| Route | When |
|---|---|
| points budget → points wallet | The period ends |
| points wallet → points budget | Staff send a gift, points expire or are taken back, or the user closes the account |
| points wallet → points budget, with promo budget → promo wallet | The user turns points into promo money |
| corrections → points wallet, points wallet → corrections | Finance corrects points, in the same way as [cash](../wallet/README.md#reversals-and-corrections) |

## Open questions

- **Misuse, in the risk module.** Someone can deposit and withdraw the same €100 many times to collect points.
- **The total cost, also in the risk module.** At 1 point for €1 and 100 points for €1, points cost 1% of bets, on top
  of promos and referral. In a game that pays back 96%, the tenant keeps 4%.
- **The limit for correcting points.** Proposal: the tenant sets one in points, next to the one for cash.
- **The extra days after a refused gift.** Proposal: a new definition starts with 30, and points with less time left get
  them too.
- **Starting late.** Fidelity has to [learn the past](../relay/README.md#open-questions) too.
- **Tiers** come later.

[All paths](../../README.md#the-paths)
