# traveling-app: instructions for Claude

This folder is a travel-planning app built design-first in Figma, then implemented as a frontend.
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
- Designs bind to semantic tokens only (`color/surface/primary`), never raw hex.
- Auto layout on every container; no absolutely positioned children unless intentional (map pins, overlays).
- Mobile-first frames at 390 × 844 (iPhone 14/15). Add 1440 desktop frames only when asked.
- Name layers and components in `Category/Name` form (`Card/Trip`, `Button/Primary`).
- Every screen needs its states: default, empty, loading, error.
- Record each decision and each new frame link in `PROJECT.md`.
