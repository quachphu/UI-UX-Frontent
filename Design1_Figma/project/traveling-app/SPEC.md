# Build spec

How Tomotabi behaves, for whoever builds it. The screens are in [SCREENS.md](SCREENS.md), the values are in [tokens.json](tokens.json), every button and where it leads is in [navigation.json](navigation.json), and the reasons are in [PROJECT.md](PROJECT.md).

Screen numbers such as `8.2` match the frame names on the Mobile page in Figma.

**Two kinds of rules.** Rules without a mark are visible in the design. Rules marked *(proposed)* fill a gap the design cannot show. Confirm those before you build them.

## 1. What to build

| Part | Size | Stack |
|---|---|---|
| Mobile app | 178 screens and sheets, light and dark | React Native, Expo and TypeScript *(Expo is proposed)* |
| Website | 21 pages plus a phone menu, in 3 widths | React, Vite and TypeScript *(proposed)* |
| Shared | `tokens.json` | One file, read by both |

Many of the 178 screens are the same screen with other data. For example, 21 place details screens are one `PlaceDetails` route.

## 2. App routes

Five tabs stay mounted: **Home, Explore, Plan, Chat, Profile**. **Back always returns to the screen the person came from.** A tab starts a new history, and a tab's first screen has no Back button. After a finished task (paid, sent, saved), Back skips the form. With no history, for example after opening a link, use `backDefault` in `navigation.json`. A tab tap on the active tab goes to its first screen *(proposed)*.

| Route | Screens |
|---|---|
| `/welcome`, `/sign-up/email`, `/sign-up/code`, `/sign-up/name`, `/sign-up/food`, `/sign-up/notifications` | 1.1 to 1.7 |
| `/join/:inviteToken`, `/join/code`, `/join/scan` | 2.1 to 2.6 |
| `/trips/new/where`, `/dates`, `/budget`, `/review`, `/done` | 3.1 to 3.5 |
| `/` (Home tab), `/today`, `/notifications` | 1.8, 4.1 to 4.13 |
| `/explore`, `/explore/search`, `/explore/saved`, `/destinations/:id` | 5.1 to 5.12 |
| `/trips/:id/vote` | 6.1 to 6.4 |
| `/trips`, `/trips/:id`, `/trips/:id/days/:n`, `/trips/:id/days/:n/map`, `/trips/:id/days/:n/edit`, `/trips/:id/add-stop`, `/stops/:id`, `/stops/:id/directions` | 7.1 to 7.45, 8.1 |
| `/stops/:id/tickets`, `/tickets`, `/tickets/:id`, `/cards/new` | 8.2 to 8.18 |
| `/trips/:id/budget`, `/budget/edit`, `/expenses/new`, `/expenses/:id`, `/settle/:personId` | 9.1 to 9.17 |
| `/chats`, `/chats/new`, `/chats/:id`, `/chats/:id/vote/new` | 10.1 to 10.12 |
| `/trips/:id/people`, `/people/add`, `/people/:id`, `/trips/:id/settings` | 11.1 to 11.11 |
| `/profile` and one route for each of its rows | 12.1 to 12.26 |

**Which home to show.** The Home tab is one route with four faces: 1.8 with no trip, 4.2 on a travel day, and 4.1 or 4.10 for a trip that is coming. With several trips, show the one that starts first, with a link to the next one.

**Movement.** Forward slides in from the right. Back slides out to the right. Tabs fade. A new task, such as starting a trip, rises from the bottom. Sheets open over the screen.

**Do not build** the "Jump to Sunday, April 4" button on 4.11. It only moves time in the prototype.

**Links from outside.** An invite link opens `/join/:inviteToken`. With no app installed it opens the website page Join a trip, and the link must still work after install. A message link opens the related screen.

**Sheets.** Screens that start with a dark layer over the last screen are sheets, not routes. They close on the cross, on a tap outside, on a swipe down and on the Android back button. Focus moves into the sheet and returns to the button that opened it.

## 3. Data

```ts
type Role = 'organizer' | 'traveler' | 'guest';
type Yen = number;              // whole yen, never a decimal

interface Person   { id; name; photoUrl?; foodNeeds: string[]; language; currency }
interface Trip     { id; code; name; nameJa; start; end; budgetEach?: Yen; warnAt: 0.8 | null;
                     status: 'choosing' | 'planned' | 'active' | 'done'; destinationId? }
interface Member   { tripId; personId; role: Role; joinedAt }
interface Invite   { token; tripId; invitedBy; expiresAt; status: 'waiting' | 'used' | 'ended' | 'canceled' }
interface Vote     { id; tripId; question; options[]; multiple; changesPlan; closesAt;
                     status: 'open' | 'decided' | 'tied' }
interface Ballot   { voteId; personId; optionIds[] }
interface Day      { id; tripId; number; date; area; areaJa }
interface Stop     { id; dayId; order; placeId; startsAt; minutes; note?; visitedAt? }
interface Leg      { fromStopId; toStopId; mode: 'walk' | 'train' | 'bus' | 'taxi'; minutes; meters }
interface Place    { id; name; nameJa; hours; closedDays; priceEach?: Yen; officialUrl?; ticketNeeded; checkedAt }
interface Ticket   { id; stopId; personId; price: Yen; paidBy; status: 'held' | 'paying' | 'paid' | 'failed' | 'canceled' | 'refunded'; freeCancelUntil; code }
interface Expense  { id; tripId; title; amount: Yen; paidBy; split: 'equal' | 'amount'; shares: { personId; amount: Yen }[]; receiptUrl? }
interface Payment  { id; from; to; amount: Yen; method: 'card' | 'bank' | 'cash'; status }
interface Message  { id; chatId; from; text?; card?: Vote | Stop | Expense | Location; state: 'waiting' | 'sent' | 'failed' }
interface Stamp    { personId; stopId; date }
```

`checkedAt` on a place matters. Hours and prices go out of date, so show when they were last checked and always link to the official page.

## 4. Rules

### Joining
- Sign in is by email code, Apple or Google. There is no password. A code has 6 digits, lasts 10 minutes and allows 5 tries. A new code can be sent after 60 seconds *(proposed, 1.3 shows the countdown)*.
- An invite link works for 7 days. A trip code has 6 letters and numbers and works until the last day of the trip.
- Someone who opens an invite and signs up lands in the trip, not on an empty home.

### Roles

| Can they… | Organizer | Traveler | Guest |
|---|---|---|---|
| See the plan and chat | yes | yes | yes |
| Add stops, vote, split costs | yes | yes | no |
| Change dates, budget and people | yes | no | no |

- Hide the actions a role cannot do *(proposed)*.
- A trip always has one organizer. The last one must pass on the role before they leave *(proposed)*.

### Voting
- One vote for each person. It can change until the vote closes, and others see it right away.
- A place over the budget stays in the list and shows how far over it is.
- If two places tie, organizers choose: vote again for 24 hours, take the cheaper one, or decide together.

### Best route
- Order the stops for the shortest travel time, inside opening hours and with booked times fixed. Show the minutes saved. Never move a booked or paid stop.
- Best food: on the route, open at that hour, inside the food budget, and right for everyone's food needs. Say why it was picked.
- When someone moves a stop, check three things before saving: is it open, does it overlap, can you get there in time. 7.30 shows the good result. Use the Warning banner for a bad one.

### Tickets
- Nobody is charged until they tap **Pay** and confirm (8.7 or 8.14).
- "Each pays their own" charges one person and sends the others a request in chat. "I pay for everyone" charges one card and adds one expense, split equally.
- **Decide later** is always there. The ticket stays on hold and the due date shows on the day.
- Use an idempotency key for each payment so that a second tap cannot charge twice. The button is locked while 8.13 shows.
- A payment can end in five ways: paid (8.8, 8.9, 9.8), failed (8.6), canceled by the person (8.16), on the way by bank (8.17), or not confirmed because the connection dropped (8.18). For 8.18, ask the server for the result before you allow a new payment.
- After a failure nothing changes on the trip. The screen says the card was not charged, why, and what to do.
- A refund goes back to the same card. A canceled ticket leaves its stop on the day.

### Money
- Count in whole yen. Never use decimals for money.
- Equal split: `floor(total / people)`. The person who paid takes the leftover yen *(proposed)*.
- Balance of a person = what they paid − their shares + payments sent − payments received.
- Settle up with the fewest payments: match the person who owes most with the person who is owed most, then repeat.
- Show another currency beside yen, never instead of it.

This example matches 9.1 and is a good first unit test:

| Person | Paid | Share | Balance |
|---|---|---|---|
| Kenji | 168,000 | 54,000 | +114,000 |
| Mai | 70,850 | 54,000 | +16,850 |
| Priya | 25,000 | 54,000 | −29,000 |
| Tomás | 6,150 | 54,000 | −47,850 |
| Elise | 0 | 54,000 | −54,000 |

Result: Elise pays Kenji 54,000. Tomás pays Kenji 47,850. Priya pays Kenji 12,150 and Mai 16,850.

- At 80 percent of the budget the whole group gets one message. Over 100 percent shows 9.10.

### Chat and location
- A message is waiting, sent or failed. Waiting messages send by themselves when the phone is online again.
- Location is shared only when the person starts it, only with that group, for 15 minutes, 1 hour or until tonight. A banner with **Stop** stays in the chat the whole time.

### Stamps
- A stop marked as done gives each member who was there one stamp with the date. A paid ticket shows the 済 stamp, which means settled.

### Leaving and deleting
- Leaving shows open money first and does not block. The ticket is refunded if it can be.
- Deleting an account needs the typed word DELETE. The name becomes "Former traveler" in old trips.

### What must carry over

One change shows everywhere at once. The prototype already works this way, so use it as the reference.

| When this happens | These change |
|---|---|
| The budget is set or edited | Review, vote filter and prices over budget, Home, Budget, trip overview |
| The vote closes | Plan, Home and Explore lead to the chosen place |
| Something is shared or someone runs late | The right chat, the chat list, and the new time on Home |
| Tickets are paid | Place, day, My tickets, Budget, Get ready, and the task leaves Home |
| A card is saved | Every payment screen and the profile |
| A stamp is collected | Stamp book, Home and the stop |
| Everyone has paid | Budget and Home, and the trip can be finished |
| Someone signs out | Nothing is lost. The same account finds its trips again |
| A new account is made | Everything is empty |

After the example in Money, paying ¥7,500 for all five museum tickets gives a second unit test: Elise pays Kenji 55,500. Tomás pays Kenji 49,350. Priya pays Kenji 7,650 and Mai 22,850.

## 5. States

| State | What to show | Example |
|---|---|---|
| Loading | `Loading row`, only after 300 ms *(proposed)* | 2.6, 4.5, 5.11, 8.13 |
| Empty | `Empty state` with one action | 1.8, 4.9, 5.4, 7.11, 9.11, 10.9 |
| No internet | `Banner` with the time of the saved copy, and what still works | 4.6, 5.12, 8.18, 10.7 |
| Our fault | `Empty state` with Try again and Get help | 4.7 |
| Form error | Red border, text under the field, focus moves to it | 1.4, 2.3 |
| Done | `Toast` for 2 seconds, or a full page for payments | 0.1, 8.8 |
| Canceled | A full page that says nothing was charged | 8.16 |
| Waiting | A full page that says when it arrives | 8.17 |
| Cannot be undone | A sheet that says what happens. The safe choice is the second button | 9.5, 11.4 |

**States by feature.** A dash means the feature does not need that state.

| Feature | Loading | Empty | Error | No internet | Done |
|---|---|---|---|---|---|
| Sign up and join | 2.6 | – | 1.4, 2.3, 2.5 | same as 4.7 *(proposed)* | 1.8, 4.1 |
| Home | 4.5 | 1.8 | 4.7 | 4.6 | – |
| Explore | 5.11 | 5.4, empty list in 5.8 | same as 4.7 *(proposed)* | 5.12 | 0.1 |
| Vote | – | – | 6.4 tie | live votes pause *(proposed)* | 6.3 |
| Plan | – | 7.11 | 7.19 | saved copy | 0.1 |
| Payment | 8.13 | – | 8.6, 8.16 | 8.18 | 8.8, 8.9, 8.17 |
| Budget | – | 9.11 | 9.10 over budget | saved copy | 9.8, 9.12, 9.13 |
| Chat | – | 10.9 | 10.7 | 10.7 | the message shows |
| Help | – | – | – | 12.23 | 12.20 |

**Works without internet:** all days, addresses, tickets with codes, and saved maps. **Needs internet:** payments, search and live votes.

**Sheets that save and close.** Filters (5.5), change vote (6.2), move a stop (7.30), mute messages (11.7) and file pickers (12.17) close and return to the screen below, then show a `Toast`. Suggested texts: "3 places found", "Vote changed", "Stop moved to 13:45", "Messages from Kenji are muted", "File added". Undo is offered where it is possible.

**Dark mode** follows the phone setting, and 12.26 Appearance can fix it to light or dark. Every color token has both values, so no screen needs its own dark code. 16 screens are drawn in dark as examples.

## 6. Components

All 42 are on the [Components page](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=11-3). Icons are 80 Phosphor icons, so the app can use `phosphor-react-native`.

| Component | Props |
|---|---|
| Button | `type` primary, secondary, tertiary, error, warning. `state` default, hover, pressed, focus, disabled. `label`, `icon` |
| Button/Small | `type` primary, secondary, tertiary. Same states |
| Button/Round | `icon`, `selected`. State default, pressed. Sits on a photo |
| Chip | `label`, `icon`, `selected` |
| Input | `label`, `value`, `helper`. `state` default, focus, filled, error, disabled |
| Search bar, Code digit, Stepper | `value`, state |
| Switch, Switch row, Radio, Checkbox, Choice | `checked`, `title`, `detail`, `trailing` |
| Calendar day | `number`. `state` default, selected, in range, today, past |
| List row | `icon`, `title`, `subtitle`, `trailing`, `caret` |
| Avatar | `initial`, `size` 24, 32, 40, 56 |
| Station marker | `line`, `number`, `day` 1 to 5 |
| Station sign | `japanese`, `name`, `date`, `previous`, `current`, `next`, `day` |
| Route/Stop, Route/Leg | `name`, `time`, `detail`, `note`, `day`. `mode`, `text`, `day` |
| Stamp, Stamp landing | `place`, `kanji`, `date`, `ink`. Landing adds the movement |
| Ticket | `name`, `japanese`, `when`, `price`, `count`, `unit` |
| Card/Destination | `image`, `name`, `detail` |
| Message | `name`, `text`, `side` in or out |
| Banner | `kind` info, success, warning, error. `title`, `detail` |
| Toast | `kind` done or problem. `text`, `action` |
| Paying dots | none, runs until the result is known |
| Empty state, Loading row, Progress | `icon`, `title`, `text`. Step 1 to 4 |
| Top bar, Tab bar | `title`, `subtitle`, icons. `active` |
| Web/Header, Web/Header small, Web/Footer, Web/Footer small, Store button | `page`, `menu` open or closed, `size`, `store` |

Do not build **Status bar**, **Home indicator** and **Keyboard**. They stand in for the phone's own.

## 7. Size, touch and access

- Design width is 390. Content fills the width with 16 on each side. On tablets keep the content at 600 wide and centered *(proposed)*.
- Buttons are 48 high. `Button/Small` is 36 high and `Chip` is 38, so give both a `hitSlop` that makes 44. Website footer links are 24 high on a computer. That is fine for a mouse.
- The top bar, tab bar and bottom buttons stay fixed. The middle scrolls.
- Text contrast is at least 4.5 to 1, or 3 to 1 for large text, in light and dark.
- Never use color alone. Day lines also carry a number, and errors also carry text.
- Let text grow with the phone setting, up to 200 percent. Rows grow taller and do not cut text.
- Screen readers: read a station marker as "Day 2, stop 3". Read a stamp as "Paid" or "Visited, Nov 2026". Read prices with the currency name.
- Announce toasts and banners. Turn off movement when the phone asks for less motion.

**Movement.** Movement shows what changed. It never makes people wait.

| What | How | Time |
|---|---|---|
| Forward, Back | slide from or to the right, curve `cubic-bezier(.32, .72, 0, 1)` | 400 ms, 350 ms |
| Tabs, changes in place | fade | 150 ms |
| New task | rises, then drops away | 400 ms, 300 ms |
| Sheet | fades in. In code, slide it up *(proposed)* | 200 ms |
| Short message | slides in from the bottom, leaves after 2 s | 300 ms |
| Button | presses in | 100 ms |
| Progress line in 3.1 to 3.4 | moves on to the next stop | with the screen |
| Loading row, Paying dots | soft pulse, running dots | until done |
| Stamp | waits, lifts, presses onto the page once, with a light vibration *(proposed)* | 250, 220 and 160 ms |

With reduced motion, replace slides with a fade and show the stamp already landed.

## 8. Website

Breakpoints: phone under 768, tablet 768 to 1199, computer from 1200 *(proposed)*. Frames are drawn at 390, 834 and 1440.

| Page | Path |
|---|---|
| Home, About, Press, Careers | `/`, `/about`, `/press`, `/careers` |
| Articles | `/press/:slug` |
| Jobs, and after sending | `/careers/:slug`, `/careers/:slug/sent` |
| Get the app | `/app` |
| Join a trip, Invite ended | `/join/:token` |
| Contact, errors, sent | `/contact` |
| Privacy, Terms | `/privacy`, `/terms` |
| Not found | any other path, with status 404 |

- The website has no login and no trip planning. Every page leads to **Get the app**.
- Forms check on send, then after each change. The error banner counts the problems, and focus moves to the first one.
- Join a trip opens the app when it is installed.

## 9. Needs a decision before launch

| Topic | What is open |
|---|---|
| Name | Tomotabi is a working name. Check trademarks, domains and store names |
| Payments | Partner, fees, refunds, and whether paying friends back needs a license in each country |
| Tickets | Which places allow resale. If a place does not, show the official link only |
| Maps and routes | Provider, offline use and cost |
| Place data | Source for hours and prices, and how often it is checked |
| Legal text | Privacy and Terms are drafts for a lawyer. Both pages say so |
| Store badges | Use the official Apple and Google badges and links |
| Website content | News, jobs, office, email addresses and reply times are drafts |
| Sample data | Prices, distances and restaurants in the screens are invented, except the Kyoto Railway Museum and the emergency numbers |
| Languages | English is drawn. Japanese and Spanish are offered in 12.7 but not drawn |

Emergency numbers used in 12.16: police 110, ambulance and fire 119, Japan Visitor Hotline 050-3816-2787 ([source](https://www.japan.travel/en/plan/hotline/)). Check them again before launch.

## 10. Build order

1. Tokens, font and icons, with light and dark.
2. Components, each with its states, in a preview screen.
3. Tabs, routes and sheets with fixed sample data.
4. One full path: Home, day 4, museum, get tickets, paid.
5. Money rules with unit tests, starting with the table in section 4.
6. Accounts, trips and invites. Then votes, plan, chat and budget.
7. Payments last, in test mode.
8. The website can be built at any time. It shares only the tokens.
