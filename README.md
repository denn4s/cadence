<p align="center">
  <img src="./public/favicon.svg" width="76" height="76" alt="Cadence" />
</p>

<h1 align="center">Cadence</h1>

<p align="center">
  <strong>A clearer calendar built for effortless organization.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/ACCESS-INVITE%20ONLY-E85D3F?style=flat-square&labelColor=0C0D10" alt="Invite Only" />
  <img src="https://img.shields.io/badge/RELEASE-PRIVATE%20BETA%20v1.0-F3F1EC?style=flat-square&labelColor=0C0D10" alt="Private Beta" />
</p>

---

### Overview

Cadence replaces cluttered grids and repetitive schedule upkeep with a calm, deeply customizable calendar workspace. Drop in schedules, syllabi, flyers, screenshots, or `.ics` exports—Cadence quietly reconciles what is new, moved, or canceled so your week stays accurate without duplicates.

### Private Beta (Invite-Only)

Cadence is currently in a closed beta with our initial cohort.

- **Live Workspace:** `https://your-project-name.vercel.app` *(update once deployed)*
- **Have an invite key?** Open the live link and enter your key to unlock automatic schedule syncing.
- **Request early access:** Add your waitlist link here.

### Core Experience

- **Four Focused Views:** Month grid with drag-and-drop rescheduling, scrollable hourly Week timeline, split-pane Day focus mode, and chronological Agenda.
- **Quiet Schedule Sync:** Drop files, screenshots, or notes anywhere on the window to preview new, rescheduled, or canceled items—selectively approve changes with one-click Undo.
- **Deep Customization:** 6 surface themes (*Obsidian, Swiss Paper, Graphite, Warm Sand, Soft Mist, Midnight Forest*), custom accent palette + hex picker, 4 typography modes, card styles, corner geometry, grid lines, density, weekend toggle, ISO week numbers, and custom color-coded calendars.
- **Built for Speed:** Full keyboard navigation (`⌘K` Command Palette, single-key view switching), recurring events, checkable deadlines, and universal `.ics` import/export.

---

### Private Deployment (Maintainer)

1. Import this repository into [Vercel](https://vercel.com).
2. Add the following **Environment Variables** in Vercel Project Settings:
   - `GEMINI_API_KEY` — Server-side processing key
   - `INVITE_CODES` — Comma-separated private beta invite keys (e.g., `CADENCE-ALPHA,FOUNDER-01`)
3. Deploy. No build step or external dependencies required.
