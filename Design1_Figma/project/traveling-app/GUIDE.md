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
 ⑤ Frontend      React app that reuses the same tokens and components          figma-design-to-code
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
| "Make it real / build the app" | Implement frames as React components with the same tokens | `figma-design-to-code` |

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
- **Token / variable:** a named value (`color/surface/primary`, `spacing/16`) used instead of raw numbers.
- **Primitive vs semantic token:** primitives are raw values (`blue/500`); semantic tokens describe a role (`color/action/primary`) and point to a primitive.
- **Mode:** a set of values for a token collection, such as **Light** and **Dark**.
- **Text style:** a saved font, size, weight and line height (`Heading/2`, `Body/1`).
- **Elevation:** shadow depth that shows what's on top (cards, sheets, modals).
- **Component:** a reusable master element. Its copies are **instances**.
- **Variant:** a version of a component (`Button`: primary/secondary × sm/md/lg × default/pressed/disabled).
- **Component property:** a setting on an instance: text, show/hide (boolean), swap icon (instance swap).
- **Detach:** break an instance from its component. Avoid it.

**Screens and patterns (travel-app specific)**
- **Hero:** the large first section of a screen (destination photo with a title).
- **Search bar / filters / chips:** chips are small pill buttons for filters ("Beach", "Under $500").
- **Bottom sheet:** a panel that slides up from the bottom (filters, booking summary).
- **Tab bar:** the bottom navigation (Home, Trips, Map, Profile).
- **Carousel:** a horizontally scrolling row of cards.
- **Empty state:** what a screen shows when there's no data yet ("No trips planned").
- **Skeleton:** gray placeholder shapes while content loads.
- **Itinerary / timeline:** day-by-day list of activities.
- **CTA (call to action):** the main button on a screen ("Book trip").

**Prototype**
- **Interaction:** trigger (on tap, on drag, after delay) + action (navigate, open overlay, scroll to).
- **Smart animate:** Figma animates matching layers between two screens.
- **Overlay:** a frame shown on top of the current one (modal, sheet, menu).
- **Flow:** a named starting point for a click-through prototype.

**Handoff and code**
- **Dev Mode:** Figma's developer view, with measurements, tokens and code.
- **Code Connect:** links a Figma component to its real code component, so Dev Mode shows real code.
- **Design-to-code:** Claude reads a frame and writes the frontend with the project's components and tokens.

---

## 4. Step-by-step setup

### Step 1: Brief (done in `PROJECT.md`)
Answer the open questions in `PROJECT.md` → *Brief*: audience, main features, mood, platform.

### Step 2: File structure in Figma
Pages to create in Travel-Planning-App:

| Page | Holds |
|---|---|
| `📄 Cover` | File title, status, version |
| `🎨 Foundations` | Color, type, spacing, radius, elevation specimens |
| `🧩 Components` | All components with their variants |
| `📱 Screens` | Final screens, grouped by feature in Sections |
| `🔀 Flows` | User flow diagrams and the prototype starting points |
| `🧪 Playground` | Experiments; anything can be deleted here |

### Step 3: Foundations
Color (primitives + semantic, Light/Dark), type scale, spacing (4-point scale), radius, elevation, icon size.

### Step 4: Components (in this order)
Icon → Button → Input/Search bar → Chip → Avatar → Badge → Card/Destination → Card/Trip →
List item → Tab bar → Top bar → Bottom sheet → Date picker → Map pin.

### Step 5: Screens (MVP)
Onboarding → Home/Explore → Search & results → Destination detail → Trip planner (itinerary)
→ Map → Saved/My trips → Profile. Each with empty, loading and error states.

### Step 6: Prototype
Main flow: Home → Search → Destination → Add to trip → Itinerary.

### Step 7: Frontend
Scaffold the app (stack in `PROJECT.md`), export tokens into code, build components,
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
