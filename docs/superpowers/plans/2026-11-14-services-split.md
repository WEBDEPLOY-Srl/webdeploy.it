# Services Split Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the single `/services` page with an overview plus one page per service; inWD links go to inwd.org.

**Architecture:** Static SvelteKit routes under `src/src/routes/services/`, copy in `src/src/lib/i18n/en.ts` and `it.ts` under `services.*`, prerendered by adapter-static (`strict: true`).

**Tech Stack:** SvelteKit 2, Svelte 5, Tailwind 4, adapter-static.

**Spec:** `docs/superpowers/specs/2026-11-14-services-split-design.md`

## Global Constraints

- No numbered stage markers, no terminal panels.
- Do not claim "zero data loss guarantee" or "30-day intensive support period"; no rollout-method or pricing claims.
- Workstations are described as enrolled in inWD and managed from console.inwd.org (owner decision).
- `it.ts` mirrors every new/changed `en.ts` key; Italian stays disabled.
- Version 1.37.0 in `src/package.json` and `src/package-lock.json` (lines 3, 9), CHANGELOG entry dated 2026-11-14.
- The project has no unit-test suite; verification is `npm run check`, `npm run build`, and a Firefox visual check.

## Review Focus

- Old bookmarked `/services#inwd` or `#linux` URLs: page still loads the overview (no 404). Verified by build + browser.
- External inwd.org links: open as normal links with `rel="noopener"` when `target="_blank"`; check in build output.
- Mobile width (375px): cards stack, no horizontal scroll. Firefox screenshot at 375px.
- `strict: true` prerender: every new route reachable from a link, else build fails. `npm run build`.
- Missing `it.ts` key renders the raw key if Italian is re-enabled: `grep` key parity check in Task 3.

---

### Task 1: Linux workstations and consulting pages

**Files:**
- Create: `src/src/routes/services/linux-workstations/+page.svelte`
- Create: `src/src/routes/services/consulting/+page.svelte`
- Create: `src/src/lib/components/ServicesCta.svelte` (the CTA block moved from the current services page, keys `services.cta.*`)
- Modify: `src/src/lib/i18n/en.ts` — replace `services.linux` with keys `title`, `metaDescription`, `subtitle`, `description`, `inventory{title,body}`, `testing{title,body}`, `testMachine{title,body}`, `support{title,body,console}`; add `services.consulting.metaDescription`.

- [ ] Step 1: Write en copy per spec "Linux workstation page content".
- [ ] Step 2: Build both pages with `Seo`, `card-retro`, `ServicesCta`, and a back link to `/services`.
- [ ] Step 3: `npm run check` → 0 errors.

### Task 2: Overview page and links

**Files:**
- Modify: `src/src/routes/services/+page.svelte` — four cards: inWD (`https://inwd.org`), Linux (`/services/linux-workstations`), Kiosk (`/totem`), Consulting (`/services/consulting`); remove inWD block; keep `ServicesCta`.
- Modify: `src/src/lib/components/Header.svelte:263,272`, `src/src/routes/+page.svelte:64,85`, `src/src/routes/early-access/confermato/+page.svelte:55`.
- Modify: `en.ts` — add `services.overview.{intro, cards.<key>.{title,summary,cta}}`, drop unused `services.inwd.*` except what other pages reference (grep first).

- [ ] Step 1: Rewrite overview; update links.
- [ ] Step 2: `grep -rn "services#" src/src` → no matches.
- [ ] Step 3: `npm run check` and `npm run build` → pass.

### Task 3: Italian, version, verification, commit

- [ ] Step 1: Mirror keys in `it.ts`; check parity: every `services.` key path added in `en.ts` exists in `it.ts`.
- [ ] Step 2: Bump to 1.37.0, CHANGELOG `### Added` / `### Changed` / `### Removed`.
- [ ] Step 3: Firefox screenshots of `/services`, `/services/linux-workstations`, `/services/consulting` at 1280px and 375px.
- [ ] Step 4: Commit `feat: split services into one page per service` and push `feature/homepage-services-hero`.
