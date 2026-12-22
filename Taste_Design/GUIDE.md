# Taste_Design: guide

**Taste Skill 2.6** by Leonxlnx ([github.com/Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill)), MIT license.
It helps Claude design and build websites, landing pages, portfolios and dashboards that
don't look AI-generated. Give it a brief and your material (photos, logo, fonts). It picks a
direction, writes the copy, builds the page and checks it in a real browser.

## What's installed

| Skill | Size | What it does |
|---|---|---|
| `design-taste-frontend` | 2 MB | Design, build or critique a page or dashboard. Includes art direction, a writing guide, a style picker, 10 design guides and local browser tools |
| `taste-copywriting` | 12 KB | Write or edit interface copy only: headings, buttons, forms, errors, navigation. No browser or scripts |

**Why the compact build:** the full repository is 122 MB, mostly example images. It also adds a
"Stop hook" that runs a quality gate after every Claude turn. The compact build (made with the
project's own `node tools/pack.mjs`) has the same instructions and tools, at 2 MB and with no hook.
It's the version the README recommends for a new project.

## Requirements (on your computer)

- **Node.js 22+**: the design tools are Node scripts.
- **Chrome, Edge or Chromium**: used for the browser check and previews. Set `CHROME_PATH` if it's installed in an unusual place.
- **ffmpeg** (optional): only for video previews.

Everything runs locally: no account, API key or install step.

## How to use it

Start Claude Code in this folder, or in a project folder that has these skills:

```bash
cd Taste_Design && claude
```

Then describe the **job** and give the **material**. Claude loads the skill automatically.
You can also call it directly: `/design-taste-frontend`.

### Good prompts

```text
Use Taste Skill to build a landing page for a travel-planning app for students.
The main action is "Plan a trip". Use the photos in ./images.

Use Taste Skill to critique ./site/index.html and fix the biggest issue first.

Use taste-copywriting to rewrite the empty states and error messages in src/screens.
```

What makes the results better:
1. **Say what the page must make people do** ("book a room", "download the app").
2. **Give real material.** Photos, a logo, real facts and prices beat placeholders.
3. **Name the audience and language.**
4. **Ask for one page or one section at a time.**

### What it does, step by step

1. **Reads the brief and studies peers:** it looks at about three comparable sites, borrows a relationship (not a copy), and credits licensed work.
2. **Picks a direction:** `style.mjs` suggests a style for your kind of page and trade.
3. **Writes the opening first:** a clear offer and next step within three seconds, in plain language.
4. **Builds the page** in your stack (HTML/CSS, React, etc.).
5. **Checks it in a browser** at several screen sizes and fixes what's broken.

### Built-in tools

Claude runs these for you; they're here so you know what they are. `<skill>` is
`.claude/skills/design-taste-frontend`.

| Tool | Use |
|---|---|
| `node <skill>/scripts/look.mjs --assets images` | Contact sheet of your photos, with names and sizes (`.taste-skill/look/sources.jpg`) |
| `look.mjs --assets fonts --name type` | Preview your font files |
| `look.mjs --assets images --cover 1:15,10,75,90` | Test how a photo crops at five screen sizes, keeping the subject in frame |
| `layout.mjs photo.webp --title "…"` | Compare 8 placements of a headline on a photo |
| `paint.mjs photo.webp` | Build a color palette from a photo, with contrast checks |
| `gradient.mjs`, `aperture.mjs`, `poster.mjs`, `story.mjs` | Gradients, window-reveal effects, posters, story sequences |

Outputs go to a `.taste-skill/` folder in your project. Keep previews of private or client work local.

## Using it with the other folders

| Combine with | How |
|---|---|
| `Design1_Figma` (Figma) | Design in Figma first, then ask Taste Skill to critique or polish the coded page |
| `Anthropic-Design` (frontend-design) | Similar goal. Try the same brief with both and compare |
| `Impeccable_Design` | Build with Taste Skill, then run `/impeccable critique` and `/impeccable polish` |
| `Browser_Testing` | Check the result with Chrome DevTools (performance, accessibility) or Playwright (click-through tests) |

## Updating

Re-download and rebuild the compact package:

```bash
git clone --depth 1 https://github.com/Leonxlnx/taste-skill.git /tmp/taste && cd /tmp/taste && node tools/pack.mjs
# then unzip .taste-skill/design-taste-frontend-*.zip into Taste_Design/.claude/skills/
```

Or install the full version as a Claude Code plugin instead (adds the hook and full asset kit):

```text
/plugin marketplace add Leonxlnx/taste-skill
/plugin install taste-skill@taste-skill
```
