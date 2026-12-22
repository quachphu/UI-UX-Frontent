# Travel Planning App: project log

Claude reads this at the start of each session. Keep it current.

## Status

**Phase:** 4, first design pass done and the app is clickable (2026-12-22), waiting for feedback
**Next step:** the user reviews the screens. Then fix what they flag, design the missing screens, and start the code.

**Not designed yet:** sign up and onboarding, starting a new trip, Explore and search, the trips list, adding or editing a stop, the add expense form, loading / empty / error states, plans and maps for days other than 2 and 4, dark versions of the other screens, tablet and phone layouts of the website.

## Figma

| Item | Value |
|---|---|
| File | [Travel-Planning-App](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App) |
| File key | `2GXPRMNjRs6gipi75OTIpS` |
| Account | Student (education) Figma account (the personal account can't open this file) |
| Pages | Cover, [Foundations](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=25-2), Components, Mobile, Website, Playground |

## Prototype

[Open the clickable app](https://www.figma.com/proto/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=18-357&starting-point-node-id=18-357&page-id=11-4&scaling=scale-down). It starts at Home.

- **Main flow:** Home → Day 4 plan → Place details → Get tickets → Ticket paid → Day 4 plan (paid).
- The bottom tabs work on every screen that shows them. Explore opens the group vote and Plan opens day 2.
- Only the light screens are linked. 67 links were read back by script and all lead to a real screen; nobody has clicked through it yet.
- Not linked: voting, reminders, sending a message, choosing a payment method, adding a stop or expense, sharing, profile rows, and the Day 4 map.
- The bottom tabs scroll with the page instead of staying fixed.

## Brief

From the user, 2026-12-20.

- **Mobile app (React Native):** holds all the main functions. Several people join the same session and plan a trip together.
  - Recommend and choose destinations; best route and best food for each day; information for every place.
  - If a place needs a ticket, show the link and price, and let each user decide whether to pay.
  - Split the budget equally and manage the trip.
  - Chat with friends and add people.
  - Profile with payment setup and personal information.
- **Website:** information only (about us, mission, vision, press, careers) and sends people to the app.
- **Look:** Japanese in colour and theme. The user left the direction to Claude.

## Direction

Working name **Tomotabi** (友旅, friend + journey). It can change, and nobody has checked trademarks or domains.

The idea comes from Japanese railways. A day is a train line, a place is a numbered station, a day header is a platform name sign, a ticket is an old card ticket, and a paid ticket or visited place gets an eki stamp (済 = settled).

| Colour | Value | Use |
|---|---|---|
| Ai 藍, indigo | `#165E83` | Main actions, day 1 |
| Shu 朱, vermilion | `#CC3D2A` | Stamps, tickets, day 2 |
| Matsuba 松葉, pine | `#5F7F4A` | Day 3 |
| Yamabuki 山吹, gold | `#F0AE00` | Warnings, day 4 |
| Edo murasaki 江戸紫, purple | `#745399` | Day 5 |
| Canvas | `#F3F7F9` | Page background |

- **Type:** Zen Maru Gothic only (Regular, Medium, Bold). It covers Latin and Japanese.
- **Images:** woodblock print style, made with Figma AI. They are in the [image library](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=25-1504).

## Mobile screens (390 wide)

| Screen | What it does | Versions |
|---|---|---|
| [Home](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=18-357) | Next trip as a station sign, days as stops, things that need you | light, [dark](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-1019) |
| [Choose a destination](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=17-153) | Group vote with cost per person | light |
| [Day plan](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=17-309) | One day as a numbered train line | light, [dark](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-1062) |
| [Day 4 plan](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=31-146) | Day with the museum, [after paying](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=31-442) | light |
| [Route map](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=19-347) | Best route and best food on the way | light |
| [Place details](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=19-450) | Hours, why it fits, ticket, official link, food nearby | light |
| [Get tickets](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=19-553) | Pay own share, pay for everyone, or decide later | light, [dark](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-1085) |
| [Ticket paid](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=19-678) | Stamp, entry code, who has paid | light |
| [Budget](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=19-780) | Equal split, settle up, expenses | light, [dark](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-1149) |
| [Group chat](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-640) | Messages with vote, place and expense cards | light |
| [Add people](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-746) | Entry code, trip code, link, permissions, friends | light |
| [Profile](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=20-848) | Stamp book, payments, personal details | light |

## Website pages (1440 wide)

| Page | Content |
|---|---|
| [Home](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=22-2) | Hero, four steps along a train line, stamp book, store links |
| [About](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=24-1028) | Story, mission, vision, beliefs |
| [Press](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=24-1128) | Press contact, press kit, news |
| [Careers](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=24-1588) | Intro, open roles, hiring steps |

## Components

| Component | Variants |
|---|---|
| [Icon/* (Phosphor, 49)](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=12-2) | swapped into other components |
| [Button](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-103) | 5 types × 5 states, icon |
| [Button/Small](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=14-164) | 3 types × 5 states |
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
| [Web/Footer](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App?node-id=21-169) |  |

## Placeholder content to replace

- Prices, opening hours, distances and travel times are sample data and were not checked. The restaurants and cafes are invented.
- Exception: the Kyoto Railway Museum's hours, Wednesday closing and ¥1,500 adult price matched its [official site](https://kyotorailwaymuseum.jp/en/guide) on 2026-12-22. The distances on that screen were not checked.
- On the website, the news items, open roles, hiring steps, press email, press reply time, Kyoto office and the group limit of ten people are all drafts.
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
| 2 | Components | Component library page | done for the first pass |
| 3 | Screens | 13 app screens, 4 web pages | first pass done, in review |
| 4 | Prototype | App clickable from Home | first version done, in review |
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
| 2026-12-22 | Extra tokens: `Line/*`, `Member/*`, `Surface/Canvas`, `Text/On-*`, `Icon/On-*`, `Border/Focus` | Needed for day lines, people and text on colour |
| 2026-12-22 | `Line/Day-n-Band` stays the same in dark mode | White text on the sign band stays readable |

## Checks

Run 2026-12-22 by script on every page:

- Text uses text styles, and colours, spacing and radius use variables. The exceptions are the shrunken app previews on the website and the palette swatches.
- Text on solid colours in the screens passes contrast (4.5:1, or 3:1 for large text). Disabled states are below that on purpose.
- Text over images is not covered by the script. The website hero was measured separately and passes at about 7:1.
- Dark mode was looked at on four screens only.

## Versions

| Date | Figma version name | What changed |
|---|---|---|
| 2026-12-22 | v0.1 Foundations, components, 11 mobile screens | First app pass |
| 2026-12-22 | v0.2 First full design pass, app and website | Website, Foundations sheet, cover, image library |
| 2026-12-22 | v0.3 Clickable app prototype | Tap links, Day 4 plan before and after paying |
