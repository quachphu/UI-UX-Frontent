# Impeccable_Design

Workspace for testing **Impeccable** (`pbakaus/impeccable`, v4.13.16), a design toolkit
for AI agents: it removes AI-template looks ("slop"), improves existing UI, builds new UI,
and reviews the result.

## How to use it

1. Run `/impeccable init` once per project. It reads your code, asks what it can't infer, and writes `PRODUCT.md`.
2. Optionally run `/impeccable document` to capture your visual system in `DESIGN.md`.
3. Then give a command and a target, for example `/impeccable critique the pricing cards`.
   Narrow targets work best.

## The 24 commands

| Group | Commands |
|---|---|
| **Steer** | `bolder`, `quieter`, `distill`, `colorize`, `typeset`, `layout`, `animate`, `delight`, `overdrive` |
| **Review** | `critique` (scored UX review), `audit` (accessibility, performance, theming, responsive; P0–P3) |
| **Finish** | `polish`, `harden`, `clarify`, `adapt`, `optimize`, `onboard` |
| **Context and setup** | `shape`, `init`, `document`, `extract`, `live`, `generate` |

There's also a slop detector: 63 deterministic rules (no AI, no API key) that flag
template tells and quality problems.
`/impeccable pin audit` gives a command its own shortcut (`/audit`).

## Note on the engine

The skill's `scripts/impeccable` launcher downloads a small engine binary on first use,
from GitHub releases (`pbakaus/impeccable`). It checks the download against the
SHA-256 hashes in `scripts/engine-checksums.txt`.

## Updating

This is the Claude Code copy from the repo's `.claude/skills/impeccable`.
To update it, run Impeccable's own installer from this folder:

```bash
npx impeccable install
```
