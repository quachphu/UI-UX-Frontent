# Figma with Claude Code: the complete guide

How the Figma skills work, how to use them, and how to build and keep improving a large
design project with them. Everything here is written for this folder (`Design1_Figma/`).

---

## 0. Your setup (checked 2026-12-20)

| Item | Status |
|---|---|
| Figma connector | Connected (Figma plugin v2.2.211, 17 skills) |
| Account | Full seat on the **Starter (free) plan** |
| Code Layers | Enabled (you can put runnable code inside a Design file) |
| Skills in this folder | `figma-designer`, `figma-generate-design` |

> **Starter plan caveat (not verified):** free plans usually have tighter limits than paid ones:
> fewer MCP tool calls, fewer variable modes per collection, and no published team libraries.
> I couldn't open Figma's documentation from this session to confirm the numbers. Check
> https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/ and figma.com/pricing.
> If you hit a limit, a Professional plan is the usual fix for a large project.

---

## 1. How it works

```
 You ──prompt──▶ Claude Code ──loads──▶ Skills      (the playbooks: rules + workflows)
                     │
                     └──calls──▶ Figma MCP tools ──▶ Your Figma file
                                 (the hands: read, write, capture, map)
```

- **Figma MCP server** = the *tools*. It gives Claude the ability to read designs,
  run Figma Plugin API code inside your file, take screenshots, create files and map components to code.
- **Skills** = the *know-how*. They tell Claude which tools to use, in what order, and which
  mistakes to avoid (fonts not loaded, colors in the wrong range, layouts collapsing, and so on).
- Claude picks skills automatically from your request. You can also force one: `/figma-generate-library`.

### The skill stack

Skills layer on top of each other. For almost any write to Figma, three layers load:

```
 ┌──────────────────────────────────────────────┐
 │ Task skill    figma-generate-design / -library│  what to build
 ├──────────────────────────────────────────────┤
 │ Style rules   figma-designer (this folder)   │  how it should look
 ├──────────────────────────────────────────────┤
 │ Foundation    figma-use (always, mandatory)   │  how to talk to Figma safely
 └──────────────────────────────────────────────┘
```

### The main tools

| Group | Tool | What it does |
|---|---|---|
| Session | `create_session` | Starts a working session on a file (done automatically first) |
| Read | `get_design_context` | Reads a frame as structured code + screenshot (design → code) |
| | `get_screenshot` | Picture of a node, used to check results |
| | `get_metadata` | Layer tree: names, IDs, sizes |
| | `get_variable_defs` | Variables/tokens used by a node |
| | `get_libraries`, `search_design_system` | Find existing components, variables and styles to reuse |
| Write | `use_figma` | Runs Plugin API JavaScript in your file: creates and edits anything |
| | `create_new_file` | New Design, FigJam or Slides file |
| | `html_to_figma` | Static HTML → editable layers |
| | `send_code_to_figma` | Local project → runnable Code Layer or Figma Make |
| | `generate_image`, `generate_vector_illustration` | New images and editable vector art |
| | `upload_assets` | Put local images into the file |
| Code link | `get_code_connect_map`, `add_code_connect_map`, `send_code_connect_mappings` | Link Figma components ↔ code components |
| Teamwork | `get_comments`, `set_comment_resolved_state` | Read and resolve review comments |
| | `save_file_version`, `create_branch` | Checkpoints and branches |
| Diagrams | `generate_diagram`, `get_figjam` | FigJam flowcharts and boards |

---

## 2. Which skill for which job

| You want to… | Skill(s) | Example prompt |
|---|---|---|
| Start a new file | `figma-create-new-file` | "Create a new Figma design file called Acme App" |
| Set up colors, spacing, type, Light/Dark | `figma-generate-library` + `figma-designer` | "Set up design foundations in this file: <link>" |
| Build components with variants | `figma-generate-library` | "Build a Button component: primary/secondary/ghost, sm/md/lg, default/hover/disabled" |
| Design a full screen or page | `figma-generate-design` + `figma-designer` | "Design a pricing page using our components" |
| Turn a frame into code | `figma-design-to-code` | "Implement this frame as a React component: <link with node-id>" |
| Link Figma components to code | `figma-code-connect` | "Create Code Connect mappings for our Button and Input" |
| Bring an existing web app into Figma | `figma-generate-design` / `figma-code-workflows` | "Import this HTML page into Figma as editable layers" |
| Add clickable prototype flows | `figma-add-prototyping` (from the Figma server) | "Wire the onboarding screens into a click-through prototype" |
| Animate in Figma / turn motion into code | `figma-use-motion` / `figma-implement-motion` | "Add a fade-and-rise entrance to the hero" |
| User flows, sitemaps, brainstorms | `figma-generate-diagram`, `figma-use-figjam` | "Make a FigJam flowchart of the signup flow" |
| Specs and PRDs | `figma-spec` | "Write a spec for the checkout redesign in Figma" |
| Presentations | `figma-use-slides` | "Make a 6-slide deck presenting the new design" |
| Effects | `figma-shaders`, `figma-3d-transforms` | "Add a soft grain shader to the hero background" |
| iOS / SwiftUI | `figma-swiftui` | "Build this screen in SwiftUI" |

**Always give a link.** Right-click a frame → *Copy link to selection*. The link holds the
`fileKey` and the `node-id`, so Claude works on exactly that frame:

```
https://www.figma.com/design/<fileKey>/<name>?node-id=12-345
```

---

## 3. Your first session (15 minutes)

1. Open Claude Code **inside this folder**, so the folder's skills load:
   ```bash
   cd Design1_Figma && claude
   ```
2. Create a file: *"Create a new Figma design file called Design1 Playground."*
   Or paste a link to an empty file you made.
3. Lay the foundations: *"Set up a small design foundation: Light/Dark colors, spacing,
   radius and text styles, and show them on a Foundations page."*
4. Make one component: *"Build a Button component set with variants for type, size and state,
   bound to the variables."*
5. Make one screen: *"Design a simple sign-in screen using the Button and our tokens."*
6. Open the file in Figma and look at it. Then give feedback in plain words:
   *"Spacing between the fields feels cramped; make the heading larger."*

That's the full loop in miniature: **foundations → components → screens → review**.

---

## 4. Building a large project: the playbook

Large Figma projects fall apart when screens are drawn one by one with hardcoded colors.
The skills are designed to stop that: everything is built from **tokens → components → screens**,
so one change updates everywhere.

### Phase 0: Plan (in this repo, before touching Figma)

Fill in `PROJECT.md` in this folder:
- **Brief:** what the product is, who it's for, the main job of each screen.
- **Screen inventory:** a list of every screen and state you need (empty, loading, error).
- **File plan.** For a big project, split it into several files:

| File | Contents |
|---|---|
| `<Project> — Foundations & Components` | Variables, styles, the component library |
| `<Project> — Product` | Screens, grouped by page per feature (Onboarding, Dashboard, Settings…) |
| `<Project> — Flows` (FigJam) | User flows, sitemap, research notes |

Suggested pages inside the library file: `Cover`, `Foundations`, `Components`, `Icons`, `Playground`.

> Splitting into files works best with published libraries, which may need a paid plan
> (see section 0). On Starter, keep foundations, components and screens as pages of one file.

### Phase 1: Foundations (tokens)

Prompt: *"Set up foundations for <project>: primitives, semantic colors with Light and Dark,
spacing, radius and text styles. Show them on the Foundations page."*

What the skills build:

```
Primitives      (1 mode)          blue/500 = #3B82F6, gray/900 = #111827 …
Color System    (Light | Dark)    surface/primary → alias Primitives/white | gray-900
Spacing         (1 mode)          spacing/4, spacing/8, spacing/16 …
Radius          (1 mode)          radius/sm, radius/md, radius/full
Text styles                       Heading 1–6, Body 1–6, Caption, Button sizes
```

- **Two layers of color:** designs bind only to *semantic* names (`surface/primary`), never raw
  hex values. Changing a brand color or adding a theme then becomes a one-place edit.
- **Scopes:** each variable only shows up where it belongs. Text colors don't clutter the fill picker.
- **Code syntax:** each variable carries its CSS or code name, so developers get matching tokens.
- `figma-designer` adds its own fixed system on top: Tailwind type sizes
  (12, 14, 16, 18, 20, 24, 30, 36, 48…), no italics, one typeface per file,
  everything bound and nothing typed in by hand.

### Phase 2: Components

Build them **in dependency order**: icons → buttons and inputs → cards and list items
→ navigation, modals and forms.

Prompt: *"Build components in this order: Icon set, Button, Input, Checkbox, Card, Navbar.
Bind everything to variables, add descriptions, and show each one's states on the Components page."*

Rules the skills follow (and you should ask for):
- **Variants for real differences** (type, size, state). Keep each set at 30 variants or fewer; split bigger ones.
- **Instance swap for icons**, not one variant per icon.
- **Component properties** for text, booleans (show icon?), and swaps.
- **Descriptions** on every component (shown in Dev Mode and used by Code Connect).
- **Never detach** library instances. Fix the main component instead.

### Phase 3: Screens

Prompt: *"Design the Dashboard screen using our components and tokens: header,
stats row, activity list, empty state."*

How `figma-generate-design` works:
1. Discovers your components, variables and styles (`search_design_system`).
2. Builds a skeleton of placeholder sections.
3. Fills in sections, using component instances instead of drawn boxes.
4. Screenshots and fixes before finishing.

Tips:
- Ask for **one screen (or one section) at a time.** Narrow requests give better results.
- Ask for **all the states**: empty, loading, error, long text, mobile width.
- For an existing web app, ask Claude to *capture the running app first*. The capture gives
  exact layout and images, and the rebuild keeps everything linked to your components.

### Phase 4: Flows and prototypes

- *"Make a FigJam flowchart of the onboarding flow."* (`figma-generate-diagram`)
- *"Connect the onboarding screens into a click-through prototype with smart-animate."*

### Phase 5: Design ↔ code

1. **Code Connect:** *"Map our Figma Button, Input and Card to the code components in src/components."*
   Developers then see real code snippets in Dev Mode, and Claude reuses those components when it builds.
2. **Design → code:** *"Implement <frame link> in our React app."* (`figma-design-to-code`)
   Claude reads the frame, reuses your components and tokens, downloads assets,
   and checks the result against the screenshot.
3. **Code → design:** *"Push the current Settings page back into Figma."*
   Keeps Figma in sync when code moves first.

---

## 5. Keep improving: the loop

```
   ┌────────► Design ──► Review ──► Fix ──► Checkpoint ─┐
   │                                                    │
   └────────────── Reconcile with code ◄────────────────┘
```

| Habit | How |
|---|---|
| **Checkpoint before big changes** | *"Save a Figma version called 'Before nav redesign'."* (`save_file_version`) |
| **Branch risky work** | *"Create a branch for the dark-mode experiment."* (`create_branch`; may need a paid plan) |
| **Review with comments** | Leave comments in Figma, then: *"Read the comments on <link> and fix them."* (`get_comments`) |
| **Critique** | *"Critique this screen's hierarchy and usability"* (`design:design-critique`) |
| **Accessibility** | *"Audit this screen for WCAG AA contrast, target sizes and focus order"* (`design:accessibility-review`) |
| **Apple guidelines** | For iOS work, use `apple-design` (it's in `../Design2`) |
| **Reconcile drift** | *"Compare our Figma tokens with tailwind.config and update only what changed."* (reconciliation mode of `figma-generate-library`) |
| **Log decisions** | Add each design decision and file link to `PROJECT.md` so every new session starts informed |

**Weekly rhythm for a big project:**
1. Monday: pick 1–3 screens or components from the inventory in `PROJECT.md`.
2. Build each one: foundations first if new tokens are needed, then components, then screens.
3. Review: comments, critique and accessibility pass, then fix.
4. Checkpoint: save a version and update `PROJECT.md` (done list, decisions, links).

---

## 6. Prompt cheat sheet

```text
# Setup
Create a new Figma design file called <name>.
Inspect this file and tell me what pages, variables, styles and components exist: <link>

# Foundations
Set up foundations with Light/Dark modes, spacing, radius and text styles. Show them on a Foundations page.
Add a "success" and "warning" semantic color, in both modes.

# Components
Build a <Component> with variants <list> and states <list>, bound to our variables.
Add an icon slot to Button using instance swap.

# Screens
Design the <screen> using only our components and tokens. Build it section by section.
Make a mobile (390px) version of <frame link>.
Show the empty, loading and error states of <frame link>.

# Review and fix
Read the comments on <link> and address each one.
Critique <frame link> and fix the top 3 issues.
Check every text layer in <link> uses a text style and every fill is bound to a variable.

# Code
Implement <frame link> in React using our existing components.
Create Code Connect mappings for <components>.
Push the running app's <page> into Figma as editable layers.
```

---

## 7. Rules of thumb

1. **Link to frames, not just files.** The `node-id` saves time and tool calls.
2. **Small steps beat big ones.** "Hero section" beats "whole landing page".
3. **Foundations before components, components before screens.** Skipping ahead creates hardcoded designs you'll redo.
4. **Name everything.** Layers, components and variables with clear names make every later request work better.
5. **Reuse before creating.** Ask Claude to inspect the file first. The skills already do this, but say so on big files.
6. **Review in Figma itself.** Screenshots catch most problems, but look at the real file before you approve.
7. **`figma-designer` is opinionated.** Tailwind type sizes, no italics, one typeface. If a brand needs
   something else, say so in the prompt ("ignore the one-typeface rule for this file").
8. **There are two `figma-generate-design` copies.** One is in this folder and one comes from the plugin. They're nearly
   the same. Delete `.claude/skills/figma-generate-design` here if they ever disagree.

---

## 8. Troubleshooting

| Problem | What to do |
|---|---|
| "File not found" or permission error | Make sure the file belongs to your Figma account or team, then ask Claude to run `whoami` |
| Rate limited or a tool stops working | You may have hit the Starter plan's MCP limit (section 0). Wait, or upgrade |
| Text came out in the wrong font | Say which font you want. The skills check available fonts before loading them |
| Images are blank in a rebuilt screen | Ask Claude to capture the running app first, so the images are copied in |
| Layout collapsed or overlapping | *"Fix the auto layout in <link>; nothing should be absolutely positioned"* |
| Claude made a new component instead of reusing yours | *"Use the existing <Component> from this file; don't create a new one"* |
| Hardcoded colors | *"Bind every fill and stroke in <link> to Color System variables"* |
| Folder skills didn't load | Start Claude Code from inside `Design1_Figma/` |
