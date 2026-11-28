# Three Wedding Themes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add three distinctly styled, selectable wedding invitation themes.

**Architecture:** Keep the existing static theme setup: each theme has one CSS file, and `js/theme-boot.js` owns the accepted IDs, display names, initial stylesheet selection, and mobile switcher choices. Update setup and QA guidance to list all seven themes.

**Tech Stack:** HTML, CSS, classic browser JavaScript, Node built-in test runner, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-11-28-three-wedding-themes-design.md`

## Global Constraints

- No build step or new runtime dependency; GitHub Pages serves the source files directly.
- Preserve the existing four theme IDs and their behavior.
- Keep theme colors and typography in `css/themes/*.css`; retain the shared page markup.
- Respect the mobile-first layout and reduced-motion behavior from the shared stylesheet.

## Review Focus

- A new URL theme ID resolves to its stylesheet and HTML data attribute (test in `tests/theme-boot.test.js`).
- Unknown theme query values still fall back to a valid configured theme (existing test).
- The visible theme chooser includes all seven IDs and names (test in `tests/theme-boot.test.js`).
- Every registered ID has a matching CSS file (filesystem assertion in `tests/theme-boot.test.js`).
- Setup and checklist instructions describe seven choices (manual content check).

## File Structure

- `js/theme-boot.js`: canonical theme IDs and Korean display names consumed by startup and the chooser.
- `css/themes/hanji.css`, `bluehour.css`, `postcard.css`: independent visual treatments using shared component markup.
- `tests/theme-boot.test.js`: selector, stylesheet, and file coverage regression tests.
- `docs/SETUP.md`, `docs/TEST-CHECKLIST.md`, `README.md`: theme count and supported IDs/names.

## Task 1: Register new themes and prove selection

- [ ] Add tests that expect the three new IDs to resolve from the query string and to be present in the chooser, with matching stylesheets.
- [ ] Run `npm test -- --test-name-pattern="theme"` and confirm the new expectations fail because the IDs/files are missing.
- [ ] Add `hanji`, `bluehour`, and `postcard` to the registry with Korean labels; ensure the chooser exposes the complete list.
- [ ] Add their CSS files with distinct color, type, cover, and section treatments using only existing HTML hooks.
- [ ] Re-run the focused theme tests and confirm all new expectations pass.

## Task 2: Update user guidance and verify

- [ ] Update README, setup guide, and QA checklist with seven choices, new IDs, and the mobile preview selector.
- [ ] Run the full `npm test` suite and inspect the git diff for accidental changes.
- [ ] Check each new theme stylesheet is referenced, selectors retain focus visibility, and no new external asset or runtime dependency is required.
