# Browser_Testing: guide

Two tools that let Claude open a real browser, use your app and report what it finds.
Use them to **test the frontend you build** from the Figma designs.

| | Chrome DevTools MCP | Playwright MCP |
|---|---|---|
| By | Google Chrome team | Microsoft |
| Best for | **Debugging and quality:** performance, Core Web Vitals, network, console errors, accessibility, memory | **Using the app like a user:** click through flows, fill forms, test on phone sizes, write automated tests |
| Browser | Chrome | Chromium, Firefox, WebKit (Safari engine), Edge |
| How it sees the page | Chrome DevTools data (traces, network, DOM) | Accessibility tree: fast, no screenshots needed |
| Version tested here | 1.17.0 (38 tools) | 0.0.88 (25 tools) |

**Rule of thumb:** Playwright to check *"does the flow work?"*, Chrome DevTools to check
*"is it fast, clean and accessible?"*.

Both were tested in this repo's cloud container: each opened a test page and caught its console error.

---

## 1. Setup on your computer

Requirements: **Node.js 20+** (22 recommended) and **Google Chrome**.

### Option A: already done for this repo (project scope)
The repo's `.mcp.json` registers both servers. Start Claude Code from the **repo root** and approve them
when asked:

```bash
cd UI-UX-Frontent && claude
```

Check with `/mcp` inside Claude Code: `chrome-devtools` and `playwright` should show as connected.

### Option B: available in every project (user scope)
Run these once in your terminal (not inside Claude Code):

```bash
claude mcp add --scope user playwright -- npx -y @playwright/mcp@latest
```

```bash
claude mcp add --scope user chrome-devtools -- npx -y chrome-devtools-mcp@latest --no-usage-statistics
```

If you do this, you can remove the same entries from `.mcp.json` to avoid duplicates.

### Chrome DevTools CLI (optional, for scripts)

```bash
npm i chrome-devtools-mcp@latest -g
```

```bash
mkdir -p ~/.claude/skills && cp -R "$(npm root -g)/chrome-devtools-mcp/skills/chrome-devtools-cli" ~/.claude/skills/
```

This repo already has that skill in `Browser_Testing/.claude/skills/`. The command above only makes it global.

> **Privacy notes**
> - Chrome DevTools MCP sends usage statistics to Google by default. This repo's config turns that off with `--no-usage-statistics`.
> - Its performance tools can send page URLs to Google's CrUX API for real-user data. Add `--no-performance-crux` for private or local-only sites.
> - Both tools can see everything in the browser they control. Don't log in to personal accounts in it.

---

## 2. Skills in this folder

These come from the Chrome DevTools MCP package (version 1.17.0). They teach Claude how to use the tools well.

| Skill | Use it when you want to… |
|---|---|
| `chrome-devtools` | Debug or automate a page with the MCP tools (the general one) |
| `chrome-devtools-cli` | Script the browser from the terminal (`chrome-devtools navigate_page …`) |
| `a11y-debugging` | Audit accessibility: labels, focus, keyboard, contrast, tap targets |
| `debug-optimize-lcp` | Find why the main content appears slowly (Largest Contentful Paint) |
| `cookie-debugging` | Fix login, session and cookie problems |
| `memory-leak-debugging` | Find memory leaks with heap snapshots |
| `inspect-in-devtools` | Open the DevTools UI and show you elements, requests or panels |
| `troubleshooting` | Fix the MCP itself when it can't open pages |

Start Claude Code in this folder to use them (`cd Browser_Testing && claude`). They also load
when Claude works on files in this folder.

Playwright MCP needs no skill: its tools are self-explanatory.

---

## 3. How to use them: example prompts

### Playwright: behave like a user
```text
Open http://localhost:5173 on an iPhone 15 and go through the flow:
Home → search "Tokyo" → open the first result → "Add to trip". Tell me where it breaks.

Fill the sign-up form with invalid data and check every error message appears.

Write a Playwright test for the booking flow and save it to tests/booking.spec.ts.
```

### Chrome DevTools: check quality
```text
Check the performance of http://localhost:5173 and give me the top 3 fixes.

Why does the hero image load slowly? Use the LCP skill.

List console errors and failed network requests on the Trip detail page.

Audit http://localhost:5173 for accessibility issues and fix them in the code.
```

### Together: the testing loop for the travel app
1. Build a screen from Figma (`figma-design-to-code`).
2. **Playwright:** click through the flow at 390 × 844 (the Figma frame size) and compare with the Figma screenshot.
3. **Chrome DevTools:** console errors, performance trace, accessibility audit.
4. Fix, then rerun steps 2–3.

---

## 4. Useful options

Add these to the `args` list in `.mcp.json` (or after `--` in `claude mcp add`).

**Playwright**

| Option | Why |
|---|---|
| `--device "iPhone 15"` | Test as a phone (matches our 390-wide Figma frames) |
| `--browser webkit` | Test the Safari engine |
| `--headless` | No visible window |
| `--isolated` | Fresh profile each session (no saved logins) |
| `--storage-state auth.json` | Start already logged in (with `--isolated`) |
| `--caps vision,pdf,devtools` | Extra tools: screenshots by coordinates, PDF saving, DevTools |
| `--viewport-size 1440x900` | Desktop size |
| `--extension` | Control your existing Chrome tabs (needs the Playwright browser extension) |

**Chrome DevTools**

| Option | Why |
|---|---|
| `--headless` | No visible window |
| `--isolated` | Temporary profile, cleaned up afterwards |
| `--slim` | Fewer tools, for simple browsing (uses less context) |
| `--no-performance-crux` | Don't send URLs to Google's CrUX API |
| `--browserUrl http://127.0.0.1:9222` | Connect to a Chrome you started yourself with remote debugging |

---

## 5. MCP or CLI?

Microsoft's README notes that coding agents often do better with the **Playwright CLI + skills**
([microsoft/playwright-cli](https://github.com/microsoft/playwright-cli)) than with MCP, because CLI
calls use fewer tokens. MCP is better for long exploratory sessions that need to remember page state.
The same applies to the Chrome DevTools CLI. Start with MCP (it's simpler). If long sessions run
out of context, ask Claude to switch to the CLI.

---

## 6. Troubleshooting

| Problem | Fix |
|---|---|
| `/mcp` shows the server as failed | Check `node --version` (20+) and that Chrome is installed |
| "Chromium sandboxing failed" (Linux, Docker, CI) | Add `--no-sandbox` (Playwright) or `--chromeArg=--no-sandbox` (Chrome DevTools). Not needed on a Mac |
| Profile already in use | Two sessions share one profile. Add `--isolated` |
| Pages don't open in Chrome DevTools | Ask Claude to use the `troubleshooting` skill |
| Local files blocked | Playwright: `--allow-unrestricted-file-access`. Better: serve the app on `localhost` |
