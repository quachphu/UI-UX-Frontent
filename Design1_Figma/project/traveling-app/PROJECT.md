# Travel Planning App: project log

Claude reads this at the start of each session. Keep it current.

## Status

**Phase:** 5, the mobile app is built in code from the v1.2 design (2026-12-26)
**Next step:** the user tries the app in Expo Go and says what feels wrong. Then a Supabase project, so friends can really join. How to start it: [mobile/README.md](mobile/README.md). Open points for launch: [ARCHITECTURE.md, section 11](ARCHITECTURE.md#11-what-is-not-real-yet) and [SPEC.md, section 9](SPEC.md#9-needs-a-decision-before-launch).

| Part | Amount |
|---|---|
| App | 178 screens and sheets, 16 dark examples |
| Website | 21 pages in 3 sizes and a phone menu, 64 frames |
| Library | 42 components, 80 icons, light and dark tokens |
| Mobile app | Expo SDK 58, every designed journey, sample trips built in, light and dark |
| Server | 4 migrations, access rules on every table, 35 database tests. Not connected to a real project yet |
| Checks | 64 unit and sync tests, 19 browser journeys, CI on every change |

**Files:** [SCREENS.md](SCREENS.md) lists every screen with its link. [SPEC.md](SPEC.md) says how it behaves. [navigation.json](navigation.json) holds every button and where it leads, for code and AI. [tokens.json](tokens.json) holds the values.

## Figma

| Item | Value |
|---|---|
| File | [Travel-Planning-App](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App) |
| File key | `2GXPRMNjRs6gipi75OTIpS` |
| Account | Student (education) Figma account (the personal account can't open this file) |
| Pages | Cover with the [route map](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=91-6), [Foundations](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=25-2), Components, Mobile ([Start here board](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=300-9990), then one section per journey with arrows), Website, Playground |

## Prototype

- [App in Figma, from sign up](https://www.figma.com/proto/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=38-1565&starting-point-node-id=38-1565&page-id=11-4&scaling=scale-down). This is the one to test. It runs from sign up to a finished trip without going back to the start.
- Two more starting points: [a friend opens an invite link](https://www.figma.com/proto/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=40-2031&starting-point-node-id=40-2031&page-id=11-4&scaling=scale-down) and [someone who already uses the app](https://www.figma.com/proto/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=18-357&starting-point-node-id=18-357&page-id=11-4&scaling=scale-down).
- [Click-through page with a Play button](https://claude.ai/artifact/3aiGQsfvVxB2aErsyAwykN) (private to the user). It plays one run of 74 steps with pictures from v1.2, from sign up to signing back in, and says what the app remembers at each step.
- [Website in Figma](https://www.figma.com/proto/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=22-2&starting-point-node-id=22-2&page-id=11-5&scaling=scale-down), with 12 starting points for the three sizes.
- Test it by clicking the buttons on the phone screen. **The arrow keys and the arrows in Figma's bottom bar move by page order**, so they jump to screens that do not follow each other.
- The top bar, tab bar and bottom buttons stay fixed while the page scrolls. Sheets open over the screen.

**What the prototype remembers.** Figma variables in the collection "App memory" hold it, and it lasts until someone restarts the prototype or makes a new account.

- Which trips the person has, and which one they are looking at. Kyoto and the Summer trip never mix.
- The budget they chose, their vote, the closed vote and the planned day.
- Tickets, the saved card, shared places, chat messages, running late, stamps and settled money.
- The last ten screens, so Back returns to the one the person came from.
- The day: before the trip, day 2, or after the trip. The countdown follows it.

**How screens move.** One set of movements for the whole app: forward slides in from the right, back slides out to the right, tabs and changes in place fade, a new task rises from the bottom, and sheets open over the screen. Small movements mark a moment: buttons press in, loading rows pulse, the paying dots run, the progress line moves on while a trip is made, short messages slide in, and seven kinds of stamp press onto the page.

## Brief

From the user, 2026-12-20.

- **Mobile app (React Native):** holds all the main functions. Several people join the same session and plan a trip together.
  - Recommend and choose destinations; best route and best food for each day; information for every place.
  - If a place needs a ticket, show the link and price, and let each user decide whether to pay.
  - Split the budget equally and manage the trip.
  - Chat with friends and add people.
  - Profile with payment setup and personal information.
- **Website:** information only (about us, mission, vision, press, careers) and sends people to the app.
- **Look:** Japanese in color and theme. The user left the direction to Claude.

## Direction

Working name **Tomotabi** (友旅, friend + journey). It can change, and nobody has checked trademarks or domains.

The idea comes from Japanese railways. A day is a train line, a place is a numbered station, a day header is a platform name sign, a ticket is an old card ticket, and a paid ticket or visited place gets an eki stamp (済 = settled).

| Color | Value | Use |
|---|---|---|
| Ai 藍, indigo | `#165E83` | Main actions, day 1 |
| Shu 朱, vermilion | `#CC3D2A` | Stamps, tickets, day 2 |
| Matsuba 松葉, pine | `#5F7F4A` | Day 3 |
| Yamabuki 山吹, gold | `#F0AE00` | Warnings, day 4 |
| Edo murasaki 江戸紫, purple | `#745399` | Day 5 |
| Canvas | `#F3F7F9` | Page background |

- **Type:** Zen Maru Gothic only (Regular, Medium, Bold). It covers Latin and Japanese.
- **Images:** woodblock print style, made with Figma AI. They are in the [image library](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=25-1504).

## Mobile screens

All 178 are in [SCREENS.md](SCREENS.md). They are numbered by part of the app:

| No. | Part | Screens |
|---|---|---|
| 1 | Sign up | 8 |
| 2 | Join a trip | 6 |
| 3 | Start a trip | 5 |
| 4 | Home and travel day | 13 |
| 5 | Explore | 12 |
| 6 | Vote | 4 |
| 7 | Plan and places | 45 |
| 8 | Tickets and payment | 18 |
| 9 | Budget and paying back | 17 |
| 10 | Chat | 12 |
| 11 | People and trip settings | 11 |
| 12 | Profile, settings and help | 26 |
| 0 | Short message, shared by every screen | 1 |

## Website pages

Drawn at 1440, 834 and 390 wide. Links are in [SCREENS.md](SCREENS.md).

Home, About, Press with 3 articles, Careers with 4 jobs, Job sent, Get the app, Join a trip, Invite ended, Contact with an error and a sent state, Privacy, Terms, Not found, and the phone menu.

## Components

| Component | Variants |
|---|---|
| [Icon/* (Phosphor, 80)](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=12-2) | swapped into other components |
| [Button](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-103) | 5 types × 5 states, icon |
| [Button/Small](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-164) | 3 types × 5 states |
| [Button/Round](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=297-10089) | default, pressed, icon, selected. For photos |
| [Avatar](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-173) | 24, 32, 40, 56 |
| [Station marker](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-189) | day 1 to 5 |
| [Station sign](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-265) | day 1 to 5 |
| [Stamp](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-281) | red, indigo or green ink |
| [Route/Stop](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-357) | day 1 to 5, note |
| [Route/Leg](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-393) | day 1 to 5, travel mode |
| [Ticket](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-604) | name, date, price, count |
| [Chip](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-402) | default, selected |
| [Input](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-428) | default, focus, filled, error, disabled |
| [List row](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-429) | icon, trailing value, caret |
| [Message](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-598) | in, out |
| [Card/Destination](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-599) | image, name, detail |
| [Tab bar](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-577) | 5 tabs |
| [Top bar](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-578) | title, subtitle, icons |
| [Status bar](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-439) | drawn locally, see Decisions |
| [Home indicator](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-450) |  |
| [Logo](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=21-70) | working logo |
| [Store button](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=21-87) | Apple, Google (placeholder) |
| [Web/Header](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=21-168) | 4 pages |
| Switch, Switch row, Radio, Checkbox, Choice | on, off |
| Search bar, Code digit, Stepper, Calendar day | input states |
| Banner, Toast | info, success, warning, error; done, problem |
| Empty state, Loading row, Progress | loading row pulses |
| [Stamp landing](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=291-9820) | 7 kinds, start, lifted, landed |
| Paying dots | 3 steps, runs by itself |
| Keyboard | stand in, do not build |
| Web/Header small, Web/Footer small | closed, open; tablet, phone |
| [Web/Footer](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=21-169) |  |

## Placeholder content to replace

- Prices, opening hours, distances and travel times are sample data and were not checked. The restaurants and cafes are invented.
- Exception: the Kyoto Railway Museum's hours, Wednesday closing and ¥1,500 adult price matched its [official site](https://kyotorailwaymuseum.jp/en/guide) on 2026-12-22. The distances on that screen were not checked.
- On the website, the news items, open roles, hiring steps, press email, press reply time, Kyoto office and the group limit of ten people are all drafts.
- The emergency numbers in 12.16 come from [Japan Travel](https://www.japan.travel/en/plan/hotline/). Check them again before launch.
- Privacy and Terms are drafts for a lawyer.
- The store buttons are placeholders. Use the official Apple and Google badges before launch.
- The entry codes are icons and can't be scanned.

## Tech stack

| Part | Choice | Status |
|---|---|---|
| Mobile | React Native with Expo and TypeScript | React Native is from the brief; Expo is proposed |
| Website | React + Vite + TypeScript | proposed |
| Shared | One token file exported from Figma variables, used by both | proposed |
| Maps, payments, chat, accounts | | not decided |

## Roadmap

| # | Phase | Output | Status |
|---|---|---|---|
| 0 | Setup | Brief, Figma pages | done |
| 1 | Foundations | Variables, text styles, Light/Dark | done |
| 2 | Components | Component library page | done |
| 3 | Screens | 178 app screens, 64 website frames | done |
| 4 | Prototype | App and website fully clickable, app connected from end to end | done |
| 5 | Frontend | Running app and website | todo |
| 6 | Review | Critique and accessibility fixes | todo |

## Decisions

| Date | Decision | Why |
|---|---|---|
| 2026-12-20 | Use the student Figma account | The file lives there |
| 2026-12-20 | Mobile frames 390 wide | Planning happens mostly on phones |
| 2026-12-22 | Railway concept, working name Tomotabi | Days, stops, routes, tickets and stamps all map to real features |
| 2026-12-22 | Own status bar and home indicator | Figma refused imports from the Community version of the iOS 27 kit. The user's own copy opens but is not published as a library. The user chose to keep our version |
| 2026-12-22 | Headings are Bold, semibold maps to Bold | Differs from the `figma-designer` rule; the font has no semibold |
| 2026-12-22 | Main buttons use 12/24 padding, 48 high | Differs from the `figma-designer` rule (8/12); easier to tap |
| 2026-12-22 | Extra tokens: `Line/*`, `Member/*`, `Surface/Canvas`, `Text/On-*`, `Icon/On-*`, `Border/Focus` | Needed for day lines, people and text on color |
| 2026-12-22 | `Line/Day-n-Band` stays the same in dark mode | White text on the sign band stays readable |
| 2026-12-22 | Sign in uses email codes, Apple or Google, no password | Fewer steps, nothing to forget |
| 2026-12-22 | Trips have organizers, travelers and guests | Someone has to decide dates, budget and ties |
| 2026-12-22 | "Decide later" on every payment, and a confirm step | Each person decides whether to pay, as the brief says |
| 2026-12-22 | Status bar is solid above photos | The clock was hard to read on a photo |
| 2026-12-24 | One prototype with memory, 3 starting points instead of 14 | The user found that journeys worked one by one but did not connect |
| 2026-12-24 | Confirmations are toasts on the same screen for 3 seconds, not separate screens | A real app stays where you are |
| 2026-12-25 | Back is a history kept in variables, not Figma's own Back | Figma's Back also counts tabs, sheets and automatic steps, and fixed links went to the wrong screen in 1 of 5 cases |
| 2026-12-25 | Rows without a small arrow are information, not buttons | People should see what they can tap |
| 2026-12-25 | One Figma section per journey, with arrows from the real button | People and AI can read the flow. The arrow name says the same in words |
| 2026-12-24 | Screen 4.11 has a button that jumps to the travel day | The prototype needs a way to move time. Do not build it |
| 2026-12-26 | Expo SDK 58, TypeScript, Supabase. Reasons in [ARCHITECTURE.md](ARCHITECTURE.md) | The user asked for a tech stack and system design. SDK 58 is what Expo Go opens |
| 2026-12-26 | The app works without a server, on sample trips | The user can test every screen by hand today |
| 2026-12-26 | Payments are test payments, and the app says so | Real money needs a company account at a payment provider |
| 2026-12-26 | The rules marked *(proposed)* in SPEC.md are built as proposed | The user asked for the full build. Each one is easy to change in `domain` and in the migrations |

## Checks

App: run 2026-12-25, on the links and variables read back from Figma after the last change. Website: run 2026-12-24.

| Check | App | Website |
|---|---|---|
| Links, and links that lead nowhere | 1,281, 0 broken | 1,139, 0 broken |
| Screens that cannot be reached | 0 of 178 | 0 of 64 |
| Whole journeys played from start to finish | 31 of 31 | |
| Random taps, starting at sign up | 1,268,135, never stuck | |
| Back goes to the screen the person came from | 184,166 of 184,166 | |
| The same Back test on v1.1 | 22,482 of 106,273 wrong | |
| Screens with no way out | 0 | |
| Elements with two tap actions | 0 of 1,302 | |
| Overlapping text and buttons | 0 in 194 frames | 0 in 64 pages |
| Colors not tied to a token | 0 | 0 |
| Text below the contrast limit | 0 of 3,594 texts, light and dark | 0, light and dark |

- **The v1.1 check was wrong about Back.** It only looked at whether Back led somewhere, not whether that was the right screen. The new test keeps its own history and compares.
- **The first version of this check was too weak.** It played 45 journeys one at a time, each from its own starting point, so it could not see that they did not connect.
- The tests follow the real links and memory, but they do not run inside Figma's own Present window. How the movement feels has to be judged there.
- The paid stamp lies over the ticket on 8.8 and 8.9 on purpose.
- The overlap check of 2026-12-25 looked at the starting state of each screen. The 389 states with other data were checked on 2026-12-24.
- Not simulated in the prototype: typing on the number keys, dragging a stop, and picking a date range. A short message explains them.
- "Same as my phone" in 12.26 shows light, because Figma cannot read the phone setting.
- Not tested: links to other sites.
- Disabled states are below the contrast limit on purpose. Text over the website hero photo was measured separately, at about 7:1.
- `Button/Small` (36 high) and `Chip` (38 high) need a larger touch area in code. See SPEC.md, section 7.

## Versions

| Date | Figma version name | What changed |
|---|---|---|
| 2026-12-22 | v0.1 Foundations, components, 11 mobile screens | First app pass |
| 2026-12-22 | v0.2 First full design pass, app and website | Website, Foundations sheet, cover, image library |
| 2026-12-22 | v0.3 Clickable app prototype | Tap links, Day 4 plan before and after paying |
| 2026-12-22 | v0.4 App screens for every journey | More app screens and components |
| 2026-12-22 | v1.0 Full app and website, ready to build | 159 app screens, 64 website frames, route map, all links |
| 2026-12-24 | v1.1 One connected app | App memory, bridge screens, standard movement, 169 app screens, overlaps fixed, new route map |
| 2026-12-25 | v1.2 final, checked | Real Back history, 9 new screens (payment canceled, on the way, not confirmed, searching offline and more), sections with 158 arrows, motion, 178 screens, `navigation.json` |
| 2026-12-26 | Mobile app 1.0.0, first build in code | Every journey, server rules, tests, CI/CD |
