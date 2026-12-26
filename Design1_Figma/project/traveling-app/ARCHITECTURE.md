# Tomotabi: tech stack and system design

What the app is made of, how the parts work together, and how a change gets to a phone.

## 1. In short

- One app for iPhone and Android, written once in TypeScript with Expo.
- It works **without a server** on sample trips, so anyone can try it in Expo Go today.
- With a Supabase project it becomes a real group app: accounts, live updates and files.
- The app always answers at once. It saves on the phone first and sends the change after that.
- The server decides. The app never sets a price, a role or a payment by itself.

## 2. Tech stack

| Part | Choice | Why |
|---|---|---|
| App | Expo SDK 58, React Native 0.88, React 19 | One code base. SDK 58 is the version that Expo Go in the stores can open |
| Language | TypeScript, strict | Mistakes show up while writing, not on a phone |
| Screens and links | Expo Router | A file is a screen. An invite link opens the right one |
| Movement | Reanimated 4, Gesture Handler 3 | Swipes and drags run outside the JavaScript thread, so they stay smooth |
| State | Zustand, Immer, AsyncStorage | Small, and the whole trip stays on the phone for offline use |
| Secrets on the phone | SecureStore | Keychain on iPhone, Keystore on Android |
| Server | Supabase: Postgres, Auth, Realtime, Storage | A trip is related data with strict access rules. Postgres is made for that, and the rules stand next to the data |
| Tests | Jest, Node test with PGlite, Playwright | Rules, database and whole journeys, all without a cloud account |
| Delivery | GitHub Actions, EAS Build, EAS Update, EAS Submit | Expo's own way to the stores, with signing done for us |

Not chosen: Firebase (split costs need real transactions and joins), a server of our own (more to run, nothing gained yet), Redux (more code for the same result).

## 3. The parts

```mermaid
flowchart LR
  subgraph Phone
    S[Screens<br/>src/app] --> A[Actions<br/>src/data/actions.ts]
    A --> R[Rules<br/>src/domain]
    A --> St[(Store on the phone)]
    St --> S
    A --> O[(Outbox)]
    O --> Y[Sync<br/>src/data/cloud]
    Y --> St
  end
  subgraph Supabase
    D[Doors<br/>public functions] --> L[Logic<br/>private functions]
    L --> P[(Postgres<br/>row level security)]
    P -- something changed --> T[Realtime]
    F[(Files)]
    Auth[Sign in by email code]
  end
  Y -- change --> D
  Y -- my_data --> P
  T -- ask again --> Y
  Y --> F
  Y --> Auth
```

| Folder | Holds | May use |
|---|---|---|
| `mobile/src/app` | One file for each screen | everything below |
| `mobile/src/features` | Parts of one topic, such as votes or paying | components, data, domain |
| `mobile/src/components` | The 42 Figma components in code | design |
| `mobile/src/design` | Tokens from Figma, text, icons, movement | nothing |
| `mobile/src/data` | Store, actions, payments, sync, sample trips | domain |
| `mobile/src/domain` | The rules: money, votes, routes, roles, dates | nothing. Lint stops other imports |
| `mobile/e2e` | Journeys in a browser | |
| `supabase/migrations` | Tables, access rules, server functions | |
| `supabase/tests` | Tests of those rules | |

`mobile/src/design/tokens.ts` is made from `tokens.json`. After an export from Figma run `npm run tokens`. CI fails when they differ.

## 4. What happens when someone taps

1. A screen calls an action, for example `saveExpense`.
2. The action checks the rules and changes the store. The screen shows it at once.
3. With an account, the action also puts one entry in the outbox.
4. Sync sends the entries in order. No internet: they wait, also when the app is closed.
5. The server checks again. If it says no, the entry is dropped, the person is told why, and the app loads the real state.
6. The database tells the others on the trip that something changed. It sends no content, only "ask again".
7. Their phones call `my_data()`, which returns only what that person may see.

Every row has an id made on the phone. A change that is sent twice counts once.

## 5. Data

```mermaid
erDiagram
  PROFILES ||--o{ MEMBERS : is
  TRIPS ||--o{ MEMBERS : has
  TRIPS ||--o{ INVITES : has
  TRIPS ||--o{ DAYS : has
  DAYS ||--o{ STOPS : has
  STOPS ||--o{ TICKETS : needs
  TRIPS ||--o{ VOTES : asks
  VOTES ||--o{ BALLOTS : gets
  TRIPS ||--o{ EXPENSES : has
  EXPENSES ||--o{ SHARES : "is split in"
  TRIPS ||--o{ PAYMENTS : settles
  TRIPS ||--o| CHATS : has
  CHATS ||--o{ MESSAGES : has
  PROFILES ||--o{ STAMPS : collects
  PROFILES ||--o{ NOTICES : gets
```

- Money is whole yen. The shares of an expense always add up to its total, on the phone and on the server.
- Who owes whom is never stored. It is worked out from expenses and payments, so it cannot be wrong.

## 6. Who may do what

| | Organizer | Traveler | Guest | Someone else |
|---|---|---|---|---|
| See plan and chat | yes | yes | yes | no |
| See costs, tickets, payments | yes | yes | no | no |
| Change the plan, vote, add costs, write | yes | yes | no | no |
| Name, dates, budget, roles, invites | yes | no | no | no |

How that is enforced:

- Every table has row level security. People who are not signed in can read and call nothing.
- The app may write only the few columns that are its own. Everything with a rule behind it goes through a server function.
- Functions with more rights live in the schema `private`, check the person first, and have a fixed search path.
- Trip codes have 6 characters. After 10 wrong ones in 15 minutes a person has to wait.
- A preview of a trip shows name, dates and people, but no plan and no costs.
- Card numbers are never stored, only the brand and the last 4 digits. Bank details and travel documents stay on the phone.
- The key in the app is public by design. The secret key is never in the app or in this repository.

## 7. Payments

`src/data/payments.ts` has one small interface: pay, cancel, check. Today `TestGateway` stands behind it and **no real money moves**. The confirm sheet says so.

Already built around it: a payment has one key, so it counts once. A lost connection ends in "We are still checking", never in a second payment.

For real money you need a company account at a payment provider such as Stripe, then:

1. a gateway class that uses the provider's own payment sheet,
2. a server function that receives the provider's signed message and calls `private.tickets_paid`,
3. `test_payments` set to `false` in `private.settings`. From then on the server refuses "I paid" from the app.

## 8. Backend

```bash
cd supabase
```

```bash
npm ci
```

```bash
npm test
```

The tests start a Postgres in memory and need no account. To use a real project, from `traveling-app`:

```bash
npx supabase@3.8.0 login
```

```bash
npx supabase@3.8.0 link --project-ref YOUR_PROJECT_ID
```

```bash
npx supabase@3.8.0 db push
```

Then set the sign in email: Authentication, Emails, "Magic link" and "Confirm signup". The text is in `supabase/templates/code.html`. It has to show `{{ .Token }}`, or people get a link and no code. Supabase's own mail service only sends to your team, so connect an email service before others join.

Copy `mobile/.env.example` to `mobile/.env.local` and fill in the address and the publishable key.

A migration that ran on a real project is never changed. Add a new file.

## 9. Environments

| | Data | How it gets to a phone |
|---|---|---|
| Local | Sample, or your own project | `npm run phone`, open in Expo Go |
| Preview | Preview project | Merge to `main`, then EAS Update on the branch `preview` |
| Production | Production project | Tag `mobile-v1.0.0`, then EAS Build to TestFlight and the Play internal test |

## 10. CI/CD

`.github/workflows/tomotabi-ci.yml` runs on every change:

| Job | Checks |
|---|---|
| Code and unit tests | Tokens match Figma, types, lint, format, unit tests, and the app's sync against the real database rules |
| Database rules | Access, votes, tickets, costs, joining, deleting an account |
| Bundle | The app builds for iPhone and for Android |
| Journeys | Whole journeys in a browser at phone size, light and dark |

`.github/workflows/tomotabi-release.yml` runs the same checks first, then sends out the database changes, the preview or the store builds. A step is skipped while its secret is missing.

| Name | Kind | For |
|---|---|---|
| `EXPO_TOKEN` | secret | Preview and store builds |
| `EXPO_OWNER`, `EAS_PROJECT_ID` | variable | Which Expo project |
| `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD` | secret | Database changes |
| `SUPABASE_PROJECT_ID` | variable | Which database |
| `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_KEY` | variable | The app's connection |

Put them in the GitHub environments `preview` and `production`, and add yourself as the reviewer of `production`.

## 11. What is not real yet

| Part | Today | Needed |
|---|---|---|
| Paying | Test payments | A payment provider, see section 7 |
| Apple and Google sign in | In the sample they open the sample. With a server they are hidden until turned on | Apple and Google developer accounts, then `EXPO_PUBLIC_SIGN_IN` |
| Push messages | The app asks for permission and shows notices inside the app | EAS credentials and a server function that sends |
| Places, hours, prices, directions | Written by hand as samples | A maps and places service |
| Maps | Our own drawing | The same service |
| Museum entry codes | Made by us, they open no door | A deal with a ticket seller |
| Support | With a server the message is stored | Someone who reads it |
| Crash reports | `src/lib/report.ts` is the one place for them | A service such as Sentry |
| Website | Designed in Figma | Not coded |

Limits to know: `my_data()` sends all trips of a person at once. That is quick for dozens of trips. For very long chats, load older messages in pages. When two people change the same day at the same moment, the last one wins.
