# Travel app: how we work

You describe what you want in normal words. Claude turns it into the right design terms,
picks the skill, builds it in Figma, and later turns it into frontend code.
This file explains that process. `PROJECT.md` tracks the plan and progress.

---

## 1. The pipeline

```
 Idea (your words)
   │  Claude restates it in design terms and names the skill
   ▼
 ① Foundations   tokens: color, type, spacing, radius, elevation, Light/Dark   figma-generate-library
 ② Components    Button, Input, Card/Trip, Chip, Nav bar, Sheet …              figma-generate-library
 ③ Screens       Home, Search, Trip detail, Itinerary, Map, Profile …          figma-generate-design
 ④ Prototype     clickable flows between screens                               figma-add-prototyping
 ⑤ Frontend      Expo app + website that reuse the same tokens                  figma-design-to-code
 ⑥ Link          Code Connect: Figma component ↔ code component                figma-code-connect
   │
   └──► Review → fix → save version → next feature
```

Each step builds on the one before it. If a screen needs a new color or component,
we add it to the foundations or components first, then use it in the screen.

---

## 2. How to ask

Plain language is fine. Claude will translate. Examples:

| You say | Claude hears | Skill |
|---|---|---|
| "Make the colors feel like a beach holiday" | Define a primary/secondary palette and semantic color tokens | `figma-generate-library` |
| "I need a card that shows a trip" | Build a `Card/Trip` component: image, title, dates, price, variants for size and state | `figma-generate-library` |
| "Make the home page" | Compose the Home screen from existing components, section by section | `figma-generate-design` |
| "When I tap a trip it should open the details" | Add a prototype interaction: On tap → Navigate to Trip detail, Smart animate | `figma-add-prototyping` |
| "It looks too crowded" | Increase spacing tokens or padding, reduce visual density, fix hierarchy | `figma-generate-design` |
| "Make it real / build the app" | Implement frames as React Native (app) or React (website) components with the same tokens | `figma-design-to-code` |

Things that help Claude most:
- **A frame link** (right-click a frame → *Copy link to selection*) when you're talking about something specific.
- **References**: an app or screenshot you like ("like Airbnb's search, but simpler").
- **One thing at a time**: "the search bar", not "the whole app".

---

## 3. Glossary: design terms you'll hear

**Structure**
- **Frame:** a container in Figma; a screen is a top-level frame (390 × 844 for mobile).
- **Auto layout:** a frame that arranges its children in a row or column with set **padding** (space inside) and **gap** (space between). The Figma equivalent of CSS flexbox.
- **Hug / Fill / Fixed:** how a layer sizes itself: shrink to its content, stretch to its parent, or stay a set size.
- **Constraints:** how a layer behaves when its parent resizes (pin left, center, scale…).
- **Grid / columns:** the invisible column layout (4 columns on mobile, 12 on desktop).
- **Safe area:** the space not covered by the notch, status bar and home indicator.

**Design system**
- **Token / variable:** a named value (`Surface/Primary`, `spacing/200`) used instead of raw numbers.
- **Primitive vs semantic token:** primitives are raw values (`Primary/500`); semantic tokens describe a role (`Action/Primary`) and point to a primitive.
- **Mode:** a set of values for a token collection, such as **Light** and **Dark**.
- **Text style:** a saved font, size, weight and line height (`Heading/Heading 2`, `Body/Body 1`).
- **Elevation:** shadow depth that shows what's on top (cards, sheets, modals).
- **Component:** a reusable master element. Its copies are **instances**.
- **Variant:** a version of a component (`Button`: primary/secondary × sm/md/lg × default/pressed/disabled).
- **Component property:** a setting on an instance: text, show/hide (boolean), swap icon (instance swap).
- **Detach:** break an instance from its component. Avoid it.

**Screens and patterns (travel-app specific)**
- **Hero:** the large first section of a screen (destination photo with a title).
- **Search bar / filters / chips:** chips are small pill buttons for filters ("Beach", "Under $500").
- **Bottom sheet:** a panel that slides up from the bottom (filters, booking summary).
- **Tab bar:** the bottom navigation (Home, Explore, Plan, Chat, Profile).
- **Carousel:** a horizontally scrolling row of cards.
- **Empty state:** what a screen shows when there's no data yet ("No trips planned").
- **Skeleton:** gray placeholder shapes while content loads.
- **Itinerary / timeline:** day-by-day list of activities.
- **CTA (call to action):** the main button on a screen ("Book trip").

**Tomotabi's own terms**
- **Station sign:** the day header, styled like a platform name sign with the previous and next day.
- **Station marker:** the small numbered badge for a stop (`D2 03` = day 2, stop 3).
- **Day line:** the color that belongs to one day.
- **Stamp:** the round ink mark for a visited place or a paid ticket.

**Prototype**
- **Interaction:** trigger (on tap, on drag, after delay) + action (navigate, open overlay, scroll to).
- **Smart animate:** Figma animates matching layers between two screens.
- **Overlay:** a frame shown on top of the current one (modal, sheet, menu).
- **Flow:** a named starting point for a click-through prototype.
- **Prototype variable (app memory):** a value Figma keeps while you click, such as the budget. It lets one screen know what happened on another.

**Handoff and code**
- **Dev Mode:** Figma's developer view, with measurements, tokens and code.
- **Code Connect:** links a Figma component to its real code component, so Dev Mode shows real code.
- **Design-to-code:** Claude reads a frame and writes the frontend with the project's components and tokens.

---

## 4. Step-by-step setup

Steps 1 to 6 are done. The next one is step 7, the code. `PROJECT.md` has the current status and links.

### Step 1: Brief (done)
See `PROJECT.md` → *Brief* and *Direction*.

### Step 2: File structure in Figma
Pages in Travel-Planning-App:

| Page | Holds |
|---|---|
| `📄 Cover` | File title, version, and the route map: every user route drawn as a train line |
| `🎨 Foundations` | Color, type, spacing, radius, elevation specimens |
| `🧩 Components` | All components with their variants |
| `📱 Mobile` | A **Start here** board, then one section for each of the 12 journeys: 178 app screens with arrows from the real buttons. Section 13 has dark examples |
| `🖥 Website` | Website pages at 1440, 834 and 390 wide |
| `🧪 Playground` | Experiments; anything can be deleted here |

### Step 3: Foundations
Color (primitives + semantic, Light/Dark), type scale, spacing (4-point scale), radius, elevation, icon size.

### Step 4: Components
Station sign, Route/Stop, Ticket and Stamp carry the Japanese railway look. The full list is in `PROJECT.md` → *Components*.

### Step 5: Screens
Done: 178 app screens and 64 website frames. `SCREENS.md` lists them all with links. To ask for a change, name the number, such as "make 8.2 calmer".

### Step 6: Prototype
Done. The app runs from sign up to a finished trip as one app, and it remembers what you did.

To test it, open the first link in `PROJECT.md` → *Prototype*. It starts at sign up. Then use it like a normal app. Click the buttons on the phone screen. Do not use the arrow keys or the arrows in Figma's bottom bar, because they jump by page order:
- Go anywhere with the five tabs at the bottom.
- On *Get ready for Kyoto*, tap *Jump to Sunday, April 4* to move to the travel day.
- Press `R` to start again with an empty app.

**Read the arrows on the Mobile page:** a blue arrow is a tap and starts at the button. A dashed arrow happens by itself. A red arrow is a problem or a cancel. The small text under a screen lists its other links; click a name to jump there.

**Does this help AI build the code?** Yes. Clear section, screen and layer names, real components and tokens help most. The arrows help people more. AI gets the same facts from `navigation.json`, which lists every button, its condition and what it changes.

### Step 7: Frontend
Read `SPEC.md` first. It has the routes, data, rules, states and build order. Use `navigation.json` for every link.
Scaffold the app (stack in `PROJECT.md`), load `tokens.json`, build components,
then screens with `figma-design-to-code`. Link components with Code Connect.

### Step 8: Review and iterate
Critique, accessibility check, fix, save a Figma version, update `PROJECT.md`.

---

## 5. Keeping it healthy

- **Save a version** before big changes ("v0.2 – components done").
- **Comments as a to-do list:** leave comments in Figma, then ask Claude to read and fix them.
- **One source of truth:** if a value changes, change the token, not the screen.
- **Keep code and Figma in sync:** after code changes, ask Claude to compare and update only what drifted.
- **Log decisions** in `PROJECT.md` so every new session continues where the last one stopped.

## 6. Fewer Figma approval prompts

Two places decide whether Claude asks before it uses a Figma tool:

1. **This repo:** `.claude/settings.json` allows 18 tools of the `Figma_b12850e8` server (the student account) for reading, inspecting, exporting and prototype work. Everything else keeps its normal check, such as making new files, uploading, generating images and the Weave tools.
2. **The connector:** https://claude.ai/customize/connectors has its own setting for each tool, and it wins over the repo file. `use_figma` was set to ask there and caused almost every prompt (235 one-time approvals). On 2026-12-25 the user allowed it. Only the account owner can change it.

Good to know:

- `use_figma` both reads and edits, and it can also delete. Allowing it means Claude can change any Figma file the student account can edit without asking first. Save a named version before big changes.
- If the connector is removed and added again, its name can change. Then update the name in `.claude/settings.json`.
- A new cloud session reads the file from the branch it starts on, and only when the session has this one repository.
