# UI-UX-Frontent

A sandbox for testing Claude Code skills and building UI/UX projects with them.

## Layout

| Path | What it's for | Skills scoped here |
|---|---|---|
| `.claude/skills/` | Shared by every folder | `claude-automation-recommender` + 15 UI skills from [ibelick/skills](https://github.com/ibelick/skills) |
| `Design1_Figma/` | Designing and testing in Figma | `figma-designer`, `figma-generate-design` (+ the 17 skills of the Figma plugin) |
| `Design2/` | React Native / Expo and Apple-style UI | `animate-expo`, `apple-design` |
| `Anthropic-Design/` | Anthropic's official frontend design skill | `frontend-design` |
| `Impeccable_Design/` | Impeccable design toolkit (24 commands, slop detector) | `impeccable` |
| `Design1_Figma/project/traveling-app/` | **Active project:** Tomotabi, a group travel app. Designed in Figma, built with Expo ([see it on your phone](Design1_Figma/project/traveling-app/mobile/README.md)) | inherits `Design1_Figma` skills + its own `CLAUDE.md` routing |
| `Taste_Design/` | Taste Skill 2.6 (compact build): distinctive pages + copywriting | `design-taste-frontend`, `taste-copywriting` |
| `Browser_Testing/` | Chrome DevTools MCP + Playwright MCP for testing the frontend | 8 Chrome DevTools skills |
| `.mcp.json` | MCP servers: UI Skills registry, `chrome-devtools`, `playwright` | — |

Skills inside a folder's own `.claude/skills/` load when Claude Code works in that folder.
For the cleanest test, start Claude Code from the folder itself (for example `cd Design2 && claude`).

## Updating skills

Each `skills-lock.json` records where every skill came from. From the folder that holds it:

```bash
npx skills update -p -y
```
