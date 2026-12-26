# traveling-app: instructions for Claude

This folder is a group travel product built design-first in Figma, then implemented in code:
a React Native mobile app (all functions) and an information-only website. Read `PROJECT.md` → *Direction* before designing.
The user describes ideas in plain language. Claude's job is to:
1. Translate the idea into correct design terms (see `GUIDE.md` → Glossary) and say back what will be built.
2. Pick the right skill(s) and name them in one line before starting.
3. Work in small, reviewable steps, and update `PROJECT.md` after each step.

## Figma

- File: **Travel-Planning-App**, key `2GXPRMNjRs6gipi75OTIpS`
  (https://www.figma.com/design/2GXPRMNjRs6gipi75OTIpS/Travel-Planning-App)
- **Use the Figma connector for the student (education) account.** Its tools are the ones whose
  descriptions say "Account address: …@student.csulb.edu". The personal account's tools cannot open this file.
- Call `create_session` with the file key before any other file tool, and reuse the session ID.
- Before every write, save a version with `save_file_version` if the change is large (new page, restructure, token change).

## Skill routing

| Request is about… | Load |
|---|---|
| Any write to Figma | `figma-use` (always first) + `figma-designer` (from `Design1_Figma/.claude/skills`) |
| Colors, type, spacing, radius, Light/Dark, components with variants | `figma-generate-library` |
| A screen, page, modal, sheet or section | `figma-generate-design` |
| Clickable flow between screens | `figma-add-prototyping` |
| User flow, sitemap, journey map | `figma-generate-diagram` |
| Turning a Figma frame into code | `figma-design-to-code` |
| Linking Figma components to code components | `figma-code-connect` |
| Visual direction, avoiding a templated look | `frontend-design` |
| Review: usability / accessibility | `design:design-critique`, `design:accessibility-review` |
| Polish an existing coded screen | `baseline-ui`, `fixing-accessibility` |
| UI text (buttons, errors, empty states) | `design:ux-copy` or `taste-copywriting` (read `Taste_Design/.claude/skills/taste-copywriting/SKILL.md`) |
| Art direction / critique of the coded frontend | `design-taste-frontend` (read `Taste_Design/.claude/skills/design-taste-frontend/SKILL.md`) |
| Click-through test of the running app (as a user, phone size) | Playwright MCP (`--device "iPhone 15"`), see `Browser_Testing/GUIDE.md` |
| Performance, console/network errors, accessibility in the browser | Chrome DevTools MCP + skills in `Browser_Testing/.claude/skills/` (`chrome-devtools`, `a11y-debugging`, `debug-optimize-lcp`) |

## Conventions

- Build order: **foundations → components → screens → prototype → code**. Don't skip ahead.
- Designs bind to semantic tokens only (`Surface/Primary`), never raw hex. Tokens are in the `Color System`, `spacing` and `radius` collections.
- Auto layout on every container; no absolutely positioned children unless intentional (map pins, overlays).
- App frames are 390 wide. Website frames are 1440, 834 and 390 wide, so change all three.
- App screens are named `8.2 Get tickets` (part, then number). Sheets are separate frames opened as overlays.
- The Mobile page has one Figma section per journey. Put a new screen in its section, and give it an arrow from the button that opens it. Arrow names say the link in words.
- **Back is not Figma's Back.** The variables `nav/1` to `nav/10` hold the history. A new link forward must push the current screen, and a Back button must pop it. Copy the actions of a similar button.
- An element needs exactly one tap action. Adding one to a component also adds it to every instance, next to the instance's own action.
- Cloning a frame that is a prototype starting point adds a second starting point. Save `flowStartingPoints` first and restore it after.
- Keep the railway idea consistent: day = line, place = numbered station, paid or visited = stamp. Reuse the existing components first.
- Never present sample prices, hours, news or company facts as real.
- A `use_figma` script that throws changes nothing, so rerun the whole script after fixing it.
- Name layers and components in `Category/Name` form (`Card/Destination`, `Route/Stop`).
- Every screen needs its states: default, empty, loading, error.
- Before writing code, read `SPEC.md` (behavior, data, money rules), `SCREENS.md` (all frames) and `navigation.json` (every link). Use `tokens.json`, and export it again if variables change in Figma.
- The app is in `mobile/`, the server in `supabase/`. Read `ARCHITECTURE.md` first. Run `npm run check` in `mobile/` and `npm test` in `supabase/` before a commit.
- A rule about money, votes, tickets or roles lives in two places: `mobile/src/domain` (fast answer) and `supabase/migrations` (the one that counts). Change both, with a test in each.
- Rules marked *(proposed)* in `SPEC.md` need the user's yes before they are built.
- Record each decision and each new frame link in `PROJECT.md`.
