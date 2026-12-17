# User path

From registration to a closed account. This page is a draft, and we haven't built any of it yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="user-path-dark.svg">
  <img alt="The user path: for register, sign in, reset password or change details, and close account, the numbered steps that Keycloak, the user service and the ledger service do" src="user-path-light.svg">
</picture>

Read each column from 1 to 3. Keycloak does everything about the login, on its own pages. The user service opens and
closes accounts, and has the ledger open and close the wallet.

## How an account and its wallet open

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="wallet-creation-dark.svg">
  <img alt="How an account and its wallet open: Keycloak, web app, API gateway, then the user service finds the account or creates the user and has the ledger open an empty wallet" src="wallet-creation-light.svg">
</picture>

- **Register and sign in end in the same request.** If a user leaves before the wallet opens, the next sign-in opens it.
- **The user ID comes from the token.** Nobody can open or read a wallet for someone else.
- **Each step is safe to repeat.** The ledger allows one owner for each user ID, so nobody gets two wallets.

## What this path still needs

| When | What |
|---|---|
| First version | Account states, a record of the accepted terms, a log of what staff did, and a place for identity checks (KYC) with a test provider |
| Before real money | Real identity checks, an extra sign-in step for risky actions, data export, rules for what we keep after closing |
| Only for iGaming | Age check, deposit limits, self-exclusion |

**To fix first:** a user can delete the login on Keycloak's page and leave the wallet open. The user service should disable
the login itself, after the ledger closes the wallet.

## Open questions

- Who keeps the legal name and birth date: Keycloak or the user service?
- Does the first version need a support screen?
- How long do we keep records after an account closes?

[All paths](../../README.md#the-paths)
