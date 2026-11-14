# Services split — design

Approved 2026-11-14. Branch: `feature/homepage-services-hero`.

## Intent

The single `/services` page mixes four services of very different weight; inWD dominates it. Each
service gets its own page, inWD moves to its own site (inwd.org), and the Linux workstation migration
page describes how a migration actually runs instead of generic promises.

## Goals

- `/services` becomes a short overview: one card per service, each linking to its page.
- inWD card and every inWD link on the site point to `https://inwd.org`. The long inWD block is removed.
- Kiosk card links to the existing `/totem`.
- New `/services/linux-workstations`.
- New `/services/consulting` carrying the current consulting copy.
- Header dropdown, homepage service sections and the early-access confirmation page link to the new
  targets instead of `/services#...` anchors.

## Linux workstation page content

- Every program and every device the customer uses is listed together with the customer: a software bill
  of materials (SBoM) and a peripherals bill of materials.
- The tests each item must pass are defined with the customer.
- A test workstation: what it is tested on, by whom and for how long is agreed with the customer.
- After the switch: each workstation is enrolled in inWD like a server and managed from the inWD
  panel at console.inwd.org (owner decision 2026-11-14; control-plane support tracked in
  webdeploy/inwd.org#6).

## Non-goals and anti-goals

- No numbered stage markers or terminal panels (site design rule).
- Drop unconfirmed claims: "zero data loss guarantee", "30-day intensive support period".
- No rollout-method or pricing claims: the user has not stated them.
- No redirects for old `#anchor` URLs: fragments never reach the server, and `/services` still exists.

## Approaches

1. **Static SvelteKit routes per service (chosen).** Fits adapter-static with `strict: true` and the
   existing i18n pattern (`services.*` keys in `en.ts`/`it.ts`).
2. One dynamic `[slug]` route with a content map. Rejected: four services with different layouts, and
   prerendering needs an entries list for no gain.
3. Keep one page with tabs. Rejected: the request is separate pages.

## Constraints

- Italian is archived but kept in sync (`it.ts`), not enabled.
- Bump version to 1.37.0 (new pages = minor), changelog entry.
- Reuse existing classes (`card-retro`, `btn-retro-primary`, `font-display`) and the `Seo` component.

## Left to the builder

Exact copy wording, card layout of the overview, and whether the services CTA block becomes a shared
component.
