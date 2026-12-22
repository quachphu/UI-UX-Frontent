# Travel Planning App: project log

Claude reads this at the start of each session. Keep it current.

## Status

**Phase:** 0 – Setup (brief and file structure)
**Next step:** answer the open questions in *Brief*, then create the Figma page structure.

## Figma

| Item | Value |
|---|---|
| File | [Travel-Planning-App](https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App) |
| File key | `2GXPRMNjRs6gipi75OTIpS` |
| Account | Student (education) Figma account (the personal account can't open this file) |
| Current contents | Empty: one page, "Page 1" (checked 2026-12-20) |

## Brief

Draft. Claude proposed the items marked *(proposed)*; change anything that's wrong.

- **Product:** an app to plan trips: discover destinations, build a day-by-day itinerary, keep bookings and places in one place.
- **Audience:** *(proposed)* travelers aged 20–35 planning leisure trips, often with friends.
- **Core jobs:** *(proposed)* 1) find where to go, 2) plan what to do each day, 3) see everything on a map, 4) keep the plan handy while travelling.
- **Mood / brand:** *open question*, for example calm and premium, or bright and adventurous? Any reference apps?
- **Platform:** *open question*: mobile web app, native iOS/Android (React Native/Expo), or both?
- **Name:** *open question*

## Tech stack (proposed, not decided)

| Part | Proposal | Why |
|---|---|---|
| Web app | React + Vite + TypeScript | Fast, and the Figma design-to-code tools fit it well |
| Styling | Tailwind CSS with tokens from Figma | Tokens map directly to Figma variables |
| Components | shadcn/ui (Radix) as a base | Accessible building blocks we restyle to our design |
| Maps | MapLibre or Mapbox | Map screen |
| Mobile alternative | Expo + React Native | Use `animate-expo` and `apple-design` from `../../../Design2` |

## Roadmap

| # | Phase | Output | Status |
|---|---|---|---|
| 0 | Setup | Brief, Figma pages | in progress |
| 1 | Foundations | Variables, text styles, Light/Dark | todo |
| 2 | Components | Component library page | todo |
| 3 | Screens (MVP) | 8 screens with states | todo |
| 4 | Prototype | Main flow clickable | todo |
| 5 | Frontend | Running app with real components | todo |
| 6 | Review | Critique + accessibility fixes | todo |

## Screen inventory (MVP)

| Screen | States | Status | Frame link |
|---|---|---|---|
| Onboarding (3 steps) | default | todo | |
| Home / Explore | default, loading, empty | todo | |
| Search & results | default, no results, loading | todo | |
| Destination detail | default, loading | todo | |
| Trip planner / Itinerary | default, empty, editing | todo | |
| Map | default, pin selected | todo | |
| My trips | default, empty | todo | |
| Profile & settings | default | todo | |

## Component inventory

| Component | Variants / properties | Status |
|---|---|---|
| Icon | instance swap, 16/20/24 | todo |
| Button | primary/secondary/ghost × sm/md/lg × default/pressed/disabled, icon slot | todo |
| Input / Search bar | default/focused/filled/error | todo |
| Chip | default/selected | todo |
| Avatar, Badge | sizes | todo |
| Card/Destination | large/compact | todo |
| Card/Trip | upcoming/past | todo |
| List item | with icon / with image | todo |
| Tab bar | 4 tabs, active state | todo |
| Top bar | title / back / actions | todo |
| Bottom sheet | half/full | todo |
| Date picker | range selection | todo |
| Map pin | default/selected/cluster | todo |

## Decisions

| Date | Decision | Why |
|---|---|---|
| 2026-12-20 | Use the student Figma account for this project | The file lives there; the personal account has no access |
| 2026-12-20 | Mobile-first frames at 390 × 844 | Travel planning happens mostly on phones (can change) |

## Versions

| Date | Figma version name | What changed |
|---|---|---|
