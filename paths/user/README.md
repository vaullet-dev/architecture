# User path

From registration to a closed account. We agreed this path on 22 December 2026 and updated it on 29 December. We haven't
built any of it yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="user-path-dark.svg">
  <img alt="The user paths, one per row: register, sign in, add details, reset password or change login, close account, reopen account and block account, with the numbered steps that Keycloak and the user, transaction and wallet services do" src="user-path-light.svg">
</picture>

The colour shows which service does the step. Keycloak does everything about the login, on its own pages.

## How an account and its wallet open

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="wallet-creation-dark.svg">
  <img alt="How an account and its wallet open: Keycloak, web app, API gateway, then the user service finds the account or creates the user and has the wallet service open an empty wallet" src="wallet-creation-light.svg">
</picture>

- **Register and sign in end in the same request.** If a user leaves before the wallet opens, the next sign-in opens it.
- **The first wallet holds cash in the tenant's default currency.** The [wallet
  path](../wallet/README.md#what-a-wallet-is) shows when the others open.
- **A [referral link](../referral/README.md) names the referrer.** The user service saves it with the new user, and it
  never changes.
- **The user ID comes from the token.** Nobody can open or read a wallet for someone else. Only the tenant's own system
  can, for that tenant's users.
- **Each step is safe to repeat.** The database allows one cash wallet for each user and currency, so nobody gets two.

## A user who arrives with a transaction

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="first-transaction-dark.svg">
  <img alt="A tenant sends a transaction. If we don't know the user, we create the user, open the wallet and then create the transaction, and the tenant gets one answer" src="first-transaction-light.svg">
</picture>

A tenant's system can send a transaction for a user we don't know, such as a customer who never signed up with us:

- **We always create the user.** If we then refuse the transaction, the user and the wallet stay. A mistyped ID gets an
  account too, and staff move the money with two corrections.
- **One ID is one user.** Two first transactions at once create one account. The tenant's login must send the same ID,
  so that a later sign-in finds this account.
- **We refuse a blocked or closed user,** who gets no second account.
- **A deposit still needs the personal details.** Without them we refuse it.
- **The transaction can name the referrer,** because this user never signs up with us.

## Personal details

The user service keeps the legal name and birth date, because we need them after Keycloak deletes the login. The web app
asks for them before the first deposit. Once we have verified the name, the user can't change it. We also keep when the
user agreed to [offers by email](../notification/README.md#rules).

## Account states

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="account-states-dark.svg">
  <img alt="Account states: open, closing, closed, blocked and deleted, and the moves between them" src="account-states-light.svg">
</picture>

The user service owns the state and sends each change to the transaction service, which keeps a copy. Each change has a
number, so an older one can't replace a newer one. Bets still work while the user service is down.

**Blocked:** the user can sign in and see their history, but can't start a transaction. Open bets still settle. Promos
and points keep their end dates, and new earnings wait until staff unblock the account.

## How an account closes

1. The user signs in again and sees where the money will go: their last withdrawal method, or another one they have used
   before. A thief with a stolen session can't add a new one. They also see the promo money and points they will lose.
2. The account is "closing". We refuse new money from the bank and new payments to the house. Open transactions finish,
   and wins still arrive.
3. After 24 hours with nothing held, not even points for a gift, we pay out the cash: one payout for each currency, with
   the [transaction type](../transaction/README.md#what-a-tenant-defines) that the tenant picked for this. A win can
   arrive after its bet has settled, so we don't start sooner. Promo money and points
   [go back to the tenant](../../business-rules.md#open-questions).
4. The wallet service closes all the user's wallets together. It refuses if anything is left or held.
5. The user service disables the login, and the account is "closed".

While it runs:

- **The user can cancel** until the payout starts.
- **If a payout fails,** or the user has no withdrawal method, the account stays in "closing" and the tenant's staff
  handle it. The money stays the user's.
- **If staff block the account,** the payout waits. When they unblock it, closing continues.
- **A retry is safe.** The user service remembers each finished step. Asking again for the same payout returns the first
  one.

## After closing

- **Staff can reopen the account.** The user gets the same ID, history and verified name back. The email stays taken, so
  nobody can collect a second welcome promo with it.
- **We keep the records for 5 years,** unless the tenant sets another limit. The legal minimum differs by country, so
  each tenant must check it with a lawyer.
- **Then we delete the login and the personal details.** The wallet service keeps its entries, which hold only an ID.

**To fix first:** a user can delete the login on Keycloak's page and leave the wallet open. We must switch that off.

## What this path still needs

| When | What |
|---|---|
| First version | A record of the accepted terms, a log of what staff did, and a place for identity checks (KYC) with a test provider |
| Before real money | Real identity checks, an extra sign-in step for other risky actions, data export |
| Only for iGaming | Age check, deposit limits, self-exclusion |

[All paths](../../README.md#the-paths)
