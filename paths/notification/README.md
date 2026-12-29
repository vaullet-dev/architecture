# Notifications

How a user hears from a tenant, in the app and by email. We agreed the messages and the rules on 29 December 2026, and
the rest is still a [proposal](#proposals). We haven't built any of it yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="notification-path-dark.svg">
  <img alt="The notification paths, one per row: money moves or an account changes, a user gets an offer, and staff change a text, with the numbered steps for each" src="notification-path-light.svg">
</picture>

A new service, the notification service, sends the messages. Emails with a link, to pick a new password or confirm an
address, still come from Keycloak.

## Messages

| Message | Example | Offer |
|---|---|---|
| The user can invite friends | Ana meets the condition for a [referral link](../referral/README.md#the-referral-link) | Yes |
| The user got a promo | It's Ana's birthday | Yes |
| Something ends soon | Ana's promo or points run out in a week | Yes, [proposed](#proposals) |
| Money moved | Ana's withdrawal was paid or refused | No |
| The account changed | Staff blocked Ana's account | No |

## Rules

- **Each message shows up in the app.** A tenant with its own app gets it through our API.
- **An offer goes out by email only if the user agreed to offers.** Emails about money and the account always go out.
- **We write a first text for each message,** and the tenant's staff can change it.
- **The user picks the language.** The tenant sets which ones it offers, and a default.
- **The tenant can switch off any message,** for example if it sends its own. Then the app doesn't show it either.
- **Offers go out only in the hours that the tenant sets,** in its time zone, and bit by bit. Money and account emails
  never wait.
- **Emails come from our address, with the tenant's name,** until the tenant has set up its own domain for them.

## Proposals

- **It hears the news from the [message relay](../relay/README.md).** Promo, Fidelity and Referral only read there
  today. They would also send news, such as "Ana's promo ends soon".
- **The tenant picks which of its types and statuses send "money moved",** because it defines them itself.
- **"Ends soon" counts as an offer.** The tenant sets how many days before the end it goes out.
- **It stores no email address.** Right before it sends, it asks the user service for the address, the language and the
  agreement. Its log holds the user's ID, the message and the time.
- **The user service keeps the agreement and its date.** The address and the language stay in Keycloak.
- **It writes only to a confirmed address.** A user without one, such as one who arrived with a transaction, sees the
  message in the app.
- **Each offer email has a link to stop them.**
- **A config admin changes the texts, switches and hours,** and we log each change. They can send themselves a test
  first.
- **It has its own mail account.** Keycloak sends password resets through our free Mailjet plan. One round of offers
  could use up its daily limit, and then nobody could reset a password. We need a paid plan before the first offer.
- **An email can arrive twice** if the service crashes right after sending it. We accept that, so that none gets lost.

## Open questions

- **Keycloak's own emails.** They could also come from the tenant's address, in the user's language.
- **How long the app shows a message.**
- **Text messages and phone notifications.** The earlier version planned them, and we leave them for later.

[All paths](../../README.md#the-paths)
