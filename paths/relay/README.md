# Message relay

How Promo, Fidelity and Referral hear what happened. We agreed this on 24 December 2026, and we haven't built any of it
yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="message-relay-dark.svg">
  <img alt="The transaction service sends transitions and the user service sends new users, sign-ins and birthdays to the message relay, which keeps one list for each tenant. Promo, Fidelity and Referral ask it what's new" src="message-relay-light.svg">
</picture>

The relay is a small service of ours with its own database. It does a part of what Kafka does, and Kafka replaces it
later. The names in the picture stand in for user IDs.

## How news travels

1. The transaction service saves a transition and the news about it in the same database transaction. The user service
   does the same for a new user and their referrer, a sign-in and a birthday.
2. It sends the news to the relay, and tries again until the relay answers. A bet doesn't wait for this.
3. The relay adds the news to the tenant's list.
4. Promo, Fidelity and Referral each ask what's new, and work at their own speed.
5. Each one saves its result and the number of the news in the same database transaction.

## Rules

- **Each piece of news has a number,** counted for each user by the service that sends it. News can arrive twice, so
  Promo, Fidelity and Referral skip a number they have handled.
- **The order holds for one user.** News about two users can arrive in any order.
- **One copy of a service sends at a time.** Two copies could send one user's news in the wrong order.
- **The relay saves news before it gives it a place in the list.** A slow save can't slip in behind a reader.
- **News stays for 7 days,** which is Kafka's default. After an outage, each service catches up by itself.
- **News holds IDs, amounts, statuses and the terms of a promo,** and no names or emails. Each tenant has its own
  schema, and the relay has no public address.
- **The relay does less than Kafka, never more.** It can't search, and it carries no replies.

## What the three services do

- **[Promo](../promo/README.md)** gives promos and counts bets, **[Fidelity](../fidelity/README.md)** adds up points,
  and **[Referral](../referral/README.md)** adds up what referrers earn.
- **They never touch a wallet.** To move promo money or points, they start a transaction with a type that the
  tenant picked, and wait for the answer.
- **They never call each other.**
- **They use the rule that was valid when the transaction started.** Each one keeps the tenant's rules for its part, in
  all versions.

## When Kafka replaces the relay

We change the code that sends news and the code that asks for it. Each service remembers its own numbers, so it loses
nothing and repeats nothing in the change.

## Open questions

- **A service that starts late.** Promo needs to know each user's first deposit, even from years ago, and the relay
  keeps 7 days. Proposal: a new service first reads the past from the user and transaction services, then follows the
  relay. The numbers show where one ends and the other begins.
- **What a piece of news looks like.** We decide it together with the API.

[All paths](../../README.md#the-paths)
