# FFIV-Guide — Verification & QA Report

All automated checks below were executed directly against `C:/Users/forrest/Repos/FFIV-Guide` after the final remediation and GameFAQs TOC parity upgrade.

---

## Automated Verification Suite Results

| Check | Command | Observed Result |
|---|---|---|
| **TypeScript Build Check** | `npm run typecheck` (`tsc -b`) | **PASS** — 0 errors |
| **ESLint Static Analysis** | `npm run lint` (`eslint .`) | **PASS** — 0 errors, 0 warnings |
| **Vitest Unit Suite** | `npm test` (`vitest run`) | **PASS** — `3` test files passed (`companionMode.test.ts`, `storage.test.ts`, `syncEngine.test.ts`), **`35 / 35` tests passed** (incl. live `progressIds.evaluateGate` deduplication & strict boolean checks) |
| **Gate 0 Data Integrity Audit** | `npm run audit:data` | **PASS** — `197` Bestiary (`29` missable, `2` flee-caution, `40` bosses, `424` drop/steal links), `243` Items (`90w / 78a / 59c / 16k`, exact **`25` battle-usable weapons**, `Black Cowl` & `Moonring Blade` & 7 added PR items present, `Ninja Mask` & `Full Moon` absent, all 6 Claws `ATK 0` + Edge, 100% bidirectional Bestiary parity), `69` Spells + **`8` Character Learnsets**, `15` Shops (`shop-giant-of-babel.spoilerTown` verified), `42` Locations (`30` chest areas = `342` chests / `38` missable + `54` hidden) across `24` Walkthrough stops, `12` Party w/ `prCommands` + `5` Lv.70+ Growth + `4` Chocobo + Developer's Office (`"Site of the 1991 Developers' Office"` + 7 staff) + **`39` 3D Remake Augments** (ROM-verified `Dualcast`/`Bless`/`Eye Gouge`) + `13` Namingway steps, `30` Achievements (`29` Xbox = `1,000G`), `438` Progress IDs (1:1 Hub parity) |
| **Gate 0 Missables & PONR Audit** | `npm run audit:missables` | **PASS** — All `6` permanent PONR/cutoff gates verified across Story / Platinum / True 100%, zero pre-trigger paradoxes, all `38` missable chests + `29` missable Bestiary + pre-Moon `Knife` guarded |
| **Gate 0 Search & Spoiler Audit** | `npm run audit:search` | **PASS** — **`496` indexed documents** across all 8 `SearchDocument` kinds, **0 spoiler leaks** across all protected terms (`Zeromus`, `Zemus`, `FuSoYa`, `Giant of Babel`, `Giant of Babil`, `Lunar Subterrane`, `Dark Bahamut`, `Paladin`, `Cecil's brother`) when `spoilerSafe === true`, all **7 spoiler toggle pairs** and **32 high-recall player queries** verified |
| **Production Vite Build** | `npm run build` | **PASS** — Built cleanly in `5.48s` and mirrored `dist/index.html` → `dist/404.html` |

---

## Strict Invariants Verification

1. **Zero Inline Styles & DOM-XSS Sinks:**
   - Grep sweep of `src/` and `index.html` for `style=`, `.style.`, `cssText`, `setProperty`, `dangerouslySetInnerHTML`, and `innerHTML` confirmed **0 violations** (strict CSP `style-src 'self'` compatible).
2. **Zero Cold-Load Preloads & Zero `latin-ext` Fonts:**
   - Inspected `dist/index.html`: loads ONLY `index-4bdt7AQz.js` (`306.67 kB`), `vendor-CI6SGl1L.js` (`223.08 kB`), `index-BYignMcz.css`, and `theme-init.js`.
   - **0 B** preloaded of `firebase-DH5Yl2Am.js` (`437.21 kB`), `encyclopedia-bestiary-Bzqwbbja.js` (`50.29 kB`), or `encyclopedia-items-CDB7zQ22.js` (`69.00 kB`).
   - Inspected `dist/assets/`: **0** `latin-ext` font files emitted (only `latin` subsets of Cinzel, Inter, and JetBrains Mono).
3. **Zero Spoiler Leaks (`spoilerSafe === true`):**
   - Verified programmatically via `npm run audit:search` (`0` hits for all 7 protected queries in `spoilerSafe === true`, `>= 1` hit in `spoilerSafe === false`) plus manual code review of `MagicAndShopsView.tsx`, `AchievementsView.tsx`, `PartyTimelineAndAugmentSchematic.tsx`, `PartyAndAugmentsView.tsx`, `RecoveryBadge.tsx`, `walkthrough.ts`, and `chestsAndParty.ts`.
4. **WCAG AA Contrast & Accessibility:**
   - `.svg-bar-paladin` darkened to `#8a5a0a` (`5.97:1` vs `#ffffff` in Mount Ordeals Paladin Light theme).
   - `text-emerald-800` (`6.21:1` vs `#ebe6f7`) applied uniformly across all light-theme emerald accents.
   - All top-bar mobile icon buttons carry explicit `aria-label` attributes (including brand home button).
   - `CheckBoxRow` excludes nested `<SpoilerText>` toggle buttons from `aria-labelledby`, and every `<SpoilerText>` button carries a unique `Reveal/Hide spoiler for <safeText>` label.
   - Every horizontally scrollable table (`PartyAndAugmentsView.tsx` & `MagicAndShopsView.tsx`) is keyboard-focusable (`tabIndex={0} role="region" aria-label="..."`).
   - `@media (prefers-reduced-motion: reduce)` in `src/index.css` and `getScrollBehavior()` (`src/lib/scroll.ts`) honor user motion preferences.
5. **Security & Session Isolation:**
   - `ff4Guide.namingway.v1` is strictly scoped by active UID (`:uid:<uid>` / `:guest`), bounded to `MAX_NAMINGWAY_RAW_CHARS = 4096`, validated via `isPlainRecord()` + `/^(?:[1-9]|1[0-3])$/`, synced across tabs, and cleared cleanly by `resetProgress()` and the in-view `"Reset 13 Steps"` control.
