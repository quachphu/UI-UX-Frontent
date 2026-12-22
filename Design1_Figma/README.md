# Design1_Figma

Workspace for designing in Figma through Claude Code and the Figma MCP. Real projects live in [`project/`](project/), and they inherit this folder's skills.

- **[GUIDE.md](GUIDE.md):** the full guide (how it works, which skill when, big-project playbook, improvement loop, prompts, troubleshooting)
- **[PROJECT.md](PROJECT.md):** project log to fill in (brief, file links, screen and component inventory, decisions)

## Skills available here

**Installed in this folder** (`.claude/skills/`)

| Skill | Source | What it adds |
|---|---|---|
| `figma-designer` | elayadesign/ai-design-skills | An opinionated designer's rulebook on top of the official skills: real variables, two-layer color tokens (Core Colors → Color System with Light/Dark modes), Tailwind type and radius scales, spacing tokens, auto layout everywhere, a visible Foundations frame, and a finishing checklist. |
| `figma-generate-design` | figma/mcp-server-guide | Builds full screens (pages, modals, dashboards, forms) section by section from the file's existing design system instead of hardcoded boxes. The Figma plugin ships its own copy too. |

**From the Figma plugin** (already enabled on the account, version 2.2.211)

| Skill | Use it to |
|---|---|
| `figma-use` | Required before every `use_figma` call: Plugin API rules (colors, fonts, layout sizing). |
| `figma-generate-design` | Build or update screens from code or a description. |
| `figma-generate-library` | Build a design system: tokens, variables, components with variants. |
| `figma-design-to-code` | Turn a Figma frame into production code that reuses your components. |
| `figma-code-connect` | Map Figma components to code components so handoff reuses real code. |
| `figma-code-workflows` | Import local HTML or a project into Figma as editable layers. |
| `figma-create-new-file` | Create a new Design, FigJam or Slides file. |
| `figma-implement-motion` / `figma-use-motion` | Read animations in Figma and turn them into code, or animate nodes in Figma. |
| `figma-3d-transforms` | Depth, perspective and isometric effects. |
| `figma-shaders` | Custom shader fills and effects. |
| `figma-generative-plugins` | Build small generative plugins inside Figma. |
| `figma-generate-diagram` / `figma-use-figjam` | Diagrams and FigJam boards. |
| `figma-use-slides` | Build Figma Slides decks. |
| `figma-spec` | Write and review PRDs and specs inside Figma. |
| `figma-swiftui` | Translate between SwiftUI and Figma. |

## Suggested workflow for a large project

1. **Foundations first.** `figma-generate-library` + `figma-designer`: set up variables (color, spacing, radius), text styles and Light/Dark modes once.
2. **Components next.** Build buttons, inputs, cards and so on as components with variants, bound to those variables.
3. **Screens last.** `figma-generate-design`: compose pages from those components, one section at a time, with a screenshot check after each.
4. **Connect to code.** `figma-code-connect` maps components to the codebase, then `figma-design-to-code` builds screens that reuse real components.
5. **Keep in sync.** Push updated pages back with `figma-generate-design` or `figma-code-workflows`.

## Try it

Share a Figma file link (or ask for a new file) and say, for example:
- "Set up a design system foundation in this file"
- "Design a pricing page in Figma using our tokens"
- "Implement this frame as a React component" (with a frame link)
