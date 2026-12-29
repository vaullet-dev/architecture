# Message relay

How Promo, Fidelity, Referral and the notification service hear what happened. We agreed this on 24 December 2026 and
updated it on 29 December. We haven't built any of it yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="message-relay-dark.svg">
  <img alt="The transaction service, the user service, Promo, Fidelity and Referral send news to the message relay, which keeps one list for each tenant. Promo, Fidelity, Referral and the notification service ask it what's new" src="message-relay-light.svg">
</picture>

The relay is a small service of ours with its own database. It does a part of what Kafka does, and Kafka replaces it
later. The names in the picture stand in for user IDs.

## How news travels

1. The transaction service saves a transition and the news about it in the same database transaction. The user service
   does the same for a new user and their referrer, a sign-in, a birthday and a change of the account's state. Promo,
   Fidelity and Referral do it when something ends soon or a user can invite friends.
2. Each of them sends its news to the relay, and tries again until the relay answers. A bet doesn't wait for this.
3. The relay adds the news to the tenant's list.
4. Promo, Fidelity, Referral and the notification service each ask what's new, and work at their own speed.
5. Each one saves its result and the number of the news in the same database transaction.

## Rules

- **Each piece of news has a number,** counted for each user by the service that sends it. News can arrive twice, so
  each reader skips a number it has handled.
- **The order holds for one user.** News about two users can arrive in any order.
- **One copy of a service sends at a time.** Two copies could send one user's news in the wrong order.
- **The relay saves news before it gives it a place in the list.** A slow save can't slip in behind a reader.
- **News stays for 7 days,** which is Kafka's default. After an outage, each service catches up by itself.
- **News holds IDs, amounts, statuses and the terms of a promo,** and no names or emails. Each tenant has its own
  schema, and the relay has no public address.
- **The relay does less than Kafka, never more.** It can't search, and it carries no replies.

## What the readers do

- **[Promo](../promo/README.md)** gives promos and counts bets, **[Fidelity](../fidelity/README.md)** adds up points,
  and **[Referral](../referral/README.md)** adds up what referrers earn. The **[notification
  service](../notification/README.md)** tells users.
- **They never touch a wallet.** To move promo money or points, Promo, Fidelity and Referral start a transaction with a
  type that the tenant picked, and wait for the answer.
- **They never call each other.**
- **Promo, Fidelity and Referral use the rule that was valid when the transaction started.** Each one keeps the tenant's
  rules for its part, in all versions.

## When Kafka replaces the relay

We change the code that sends news and the code that asks for it. Each service remembers its own numbers, so it loses
nothing and repeats nothing in the change.

## Open questions

- **A service that starts late.** Promo needs to know each user's first deposit, even from years ago, and the relay
  keeps 7 days. Proposal: a new service first reads the past from the user and transaction services, then follows the
  relay. The numbers show where one ends and the other begins.
- **What a piece of news looks like.** We decide it together with the API.

[All paths](../../README.md#the-paths)
