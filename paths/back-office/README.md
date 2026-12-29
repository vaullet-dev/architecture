# Back office

Where a tenant's staff follow everything and set their own rules. We agreed this on 24 December 2026 and added the
[roles](#roles) on 28 December. We haven't built any of it yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="office-dark.svg">
  <img alt="One back office, and the pages each of the five roles opens. All of them go through one office backend, which checks the role and calls the services" src="office-light.svg">
</picture>

It is one app with a page for each area, and it loads a page when someone opens it.

## One backend

All pages share one backend, because few people use a back office at the same time.

- **It signs staff in and checks the role for each action.** Someone who isn't signed in gets a 401, and a role that
  doesn't allow the action gets a 403. The app hides the pages that a role can't open, but the backend decides.
- **It logs each action** and tells the service who did it. That's how the transaction service knows that a second
  person approved.
- **It keeps no settings.** Each service keeps its own, next to the code that uses them.

## Pages

| Page | What staff do there | Service behind it |
|---|---|---|
| Transactions | See all of the tenant's transactions, approve, reverse and correct | Transaction service |
| Workflows | Build types, statuses and transitions | Transaction service |
| Users | See an account with its wallets, promos and points, block it or reopen it | User service, and the others for their part |
| Promo | Build [promo rules](../promo/README.md#the-wizard) in a wizard, see the running promos and what each rule has cost | Promo |
| Fidelity | Build the [fidelity definition](../fidelity/README.md#the-fidelity-wizard) in a wizard, send or refuse gifts, see the points that users still have | Fidelity |
| Referral | Build the [referral definition](../referral/README.md#the-referral-wizard) in a wizard, see each referrer's users and what they earned | Referral |
| Messages | Change [texts and languages](../notification/README.md#rules), switch messages off, set the hours for offers | Notification service |
| Reports | Pick what to count and how to split it | All of them |
| Staff | Add staff, give them roles, turn off an account | User service, with Keycloak |
| Settings | Set the currencies, the time zone and how long we keep records | Tenant manager |

A tenant does all of this without us. Our own staff create tenants in a [separate tool](../tenant/README.md).

## Roles

Each tenant has the same five roles, and one person can have several. We took them over from the [earlier
version](../../docs/adr/006-authentication-and-identity.md#roles).

| Role | What they do |
|---|---|
| Support | See users, their wallets and transactions. Change nothing, unless the tenant gives them a step |
| Fraud reviewer | See the same, block and unblock users. Reviewing cases waits for the risk module |
| Finance | See the same, approve withdrawals and corrections, send or refuse gifts, see reports |
| Config admin | Change workflows, settings, messages, promo rules, and the fidelity and referral definitions, see reports |
| Super admin | Manage staff and their roles. Reopen a user's account or reset a password |

- **Staff sign in to the tenant's Keycloak realm,** the same one as its users. A group called "staff" marks them. They
  sign in with us, even if a shop's users sign in at the shop.
- **Each staff member needs an authenticator app.** They set it up when they first sign in.
- **Nobody changes their own roles,** or turns off their own account.
- **A correction above the tenant's limit needs two different people from Finance.** A super admin can't approve it.
- **The tenant picks the role for each step that staff do in a
  [workflow](../transaction/README.md#what-a-tenant-defines).** A new step starts with Finance. A shop can let Support
  mark an order as picked up, for example. Corrections always stay with Finance.
- **A config admin changes rules alone,** and we log each change.
- **Staff have no wallet.**
- **Our own staff can only read** a tenant's back office. They sign in to a [realm of our
  own](../service-calls/README.md#realms-and-tenants).

## Reports

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="reports-dark.svg">
  <img alt="The reports page asks the office backend. It uses its cached answers and asks the six services for what's missing" src="reports-light.svg">
</picture>

A report counts the types and statuses that the tenant picks, and splits them by day, promo rule or referrer. Each
service calculates its part. The office backend puts the parts together and caches them.

- **A day starts in the tenant's time zone.** If the tenant changes it, we calculate the days again.
- **A finished day stays in the cache for good,** and today's numbers for a minute. So a report over a month only has to
  calculate today.
- **A transaction counts on the day it reached the status.** A withdrawal made on Monday and completed on Wednesday
  leaves Monday's numbers as they were.
- **A day is finished when the counts match.** Promo, Fidelity and Referral hear about a transition later, and one that
  was down at midnight is still behind. Each one says how many transitions it has counted, and we compare that with the
  transaction service.
- **We never add up users from days.** Someone who plays on three days is one user, so the service counts users for the
  whole period.
- **Each cached number belongs to one tenant,** and we check the role before we show it.
- **If a service is down,** staff see its last numbers, with the time.

## Later

Two pages in the user app: one where each referrer sees their link, the users they brought and what they earned, and one
where users see and use their points.

## Open questions

- **The first super admin.** Proposal: our staff add one when they create the tenant.

[All paths](../../README.md#the-paths)
