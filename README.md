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
| `traveling-app/` | **Active project:** travel-planning app, Figma → frontend | `figma-designer` + `CLAUDE.md` routing |
| `.mcp.json` | UI Skills registry MCP (`list_skills`, `get_skill`) | — |

Skills inside a folder's own `.claude/skills/` load when Claude Code works in that folder.
For the cleanest test, start Claude Code from the folder itself (for example `cd Design2 && claude`).

## Updating skills

Each `skills-lock.json` records where every skill came from. From the folder that holds it:

```bash
npx skills update -p -y
```
