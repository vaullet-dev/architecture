# Transaction path

Transactions are the source of truth. Each transaction is a state machine, and the Wallet, Promo, Fidelity and Referral
parts follow its moves. This page is a draft, and we haven't built any of it yet.

## Workflows

Each tenant defines its own transaction workflow: the transaction types it uses, their states and the moves between
them. We fix three lists, so any workflow runs on the same core:

- **A state has one kind:** waiting, done, stopped or undone.
- **A move has one money effect:** hold, release, take, add or none.
- **A type has one other side:** the bank, the house or corrections. It says where taken money goes and where added
  money comes from.

The Wallet applies the money effects. Promo, Fidelity and Referral read the transaction type and the kind of its state,
so a new workflow needs no new code. Only the Wallet can stop a move: if the user's balance can't cover a hold or a
take, the transaction fails.

We store each workflow change as a new version. Vaullet runs a transaction to the end under the version it started with.

## An example workflow

| State | Kind | Meaning |
|---|---|---|
| created | waiting | We recorded the transaction and checked it. |
| pending | waiting | The transaction waits for an outcome. Money going out stays held. |
| completed | done | The money moved. |
| failed | stopped | We refused the transaction, or a provider declined it. |
| cancelled | stopped | The caller stopped it while it was pending. |
| expired | stopped | Its time limit ran out. |
| reversed | undone | A later transaction, linked to this one, undid it. |

| Move | Money effect |
|---|---|
| created → pending | hold, for money going out |
| pending → completed | take, or add for money coming in |
| created → completed | add, or take for money going out |
| pending → failed, cancelled or expired | release |
| completed → reversed | none: the linked transaction moves the money back |

| Type | Other side | Path |
|---|---|---|
| Deposit | bank | created → completed |
| Bet | house | created → pending → completed or cancelled |
| Win | house | created → completed, linked to its bet |
| Withdrawal | bank | created → pending → completed, failed, cancelled or expired |
| Purchase | house | created → pending → completed, cancelled or expired |
| Correction | corrections | created → completed, or pending first when it needs a second person |

Bets have no time limit, because some events are weeks away. Withdrawals and purchases expire after the tenant's time
limit.

If the linked transaction fails, the first one stays completed. This happens when a bank takes back a deposit that the
user has already spent.

## If a service crashes

The transaction service saves a move before it asks the wallet service, with an ID for the request. It asks again until
it gets an answer. The [wallet service](../wallet/README.md#rules) returns the first answer to a repeated request, so
asking twice moves the money once.

## After a move

| Part | Job | Timing |
|---|---|---|
| Wallet | Applies the money effect, and can stop the move | During the move |
| Promo | Grants offers and counts wagering | After the move |
| Fidelity | Adds and spends points | After the move |
| Referral | Counts commission for the user's affiliate | After the move |

A shop with its own history sends transactions that have already completed. Vaullet records them as completed, and
reverses one when the shop reports a refund. The Wallet ignores them, and Promo, Fidelity and Referral treat them like
any other transaction.

## Open questions

- The steps of a refund, for the whole amount or a part of it.
- The calls a game provider makes in each round: check the balance, place a bet, pay a win, cancel a bet. Each call
  needs its move in the workflow.
- The format a tenant uses to write its workflow, and the checks before a new version goes live.

[All paths](../../README.md#the-paths)
