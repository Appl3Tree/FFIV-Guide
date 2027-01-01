# Multi-Pass Engineering, Design, Security, Content & QA Review — FFIV-Guide

This ledger records every finding raised across the independent 6-pass review (`FF4ReviewPass`), Application Security review (`FF4SecurityReview`), GameFAQs Top-Guide Parity audit (`FF4GameFAQsGapScout`), 3D Remake 39-Augment catalog verification (`FF4AugmentsCatalogScout`), and parent visual inspection — together with the exact remediation verified in `FFIV-Guide`.

---

## Pass 1 — Core Architecture, State & Cross-View Routing

| Severity | Finding | Remediation Applied |
|---|---|---|
| **High** | Broken cross-view search anchor `'namingway-quest'` (`PartyAndAugmentsView.tsx` ignored non-party `highlightId` and lacked `id="namingway-quest"`). | Added `id="namingway-quest"`, `scroll-mt-24`, conditional `ff4-target-highlight`, and explicit `highlightId` routing in `PartyAndAugmentsView.tsx` (plus handlers for `'command-mechanics'`, `'lv70-growth'`, `'augments-3d'`, `'aug-*'`, `'chocobo-mechanics'`, and `'developers-office'`). |
| **Medium** | Duplicate divergent `evaluateGate` & `PLAYSTYLE_META` between `src/lib/companionStorage.ts` (dead production code tested by `tests/companionMode.test.ts`) and `src/data/progressIds.ts` (live production code). | Deleted dead `evaluateGate`, `GateEvaluation`, and `PLAYSTYLE_META` from `src/lib/companionStorage.ts`. Hardened `src/data/progressIds.ts`'s live `evaluateGate` with `seen` deduplication, strict `checked[id] === true`, and `totalCount`/`enforced` return metadata. Updated `tests/companionMode.test.ts` to test `src/data/progressIds.ts` directly (including non-boolean truthy rejection). |
| **Medium** | Unscoped Namingway local persistence & missing Reset Progress hook. | See Pass 4 `[P4-02]` & `[P4-03]` below — scoped per UID, hardened pre-parse/schema validation, cleared inside `useGuideProgress.resetProgress()`, and added a compact `"Reset 13 Steps"` control. |
| **Low** | Unwired `'missable-bestiary'` and `'secret-summons'` filter anchors. | Wired `anchorId: 'missable-bestiary'` and `anchorId: 'secret-summons'` on `LunarHubView.tsx`'s `missableCards` and `linkedAnchor: 'secret-summons'` on `ach-summon-collector` in `src/data/achievementsAndEditions.ts`. |

---

## Pass 2 — Principal UI/UX Designer & Custom SVG Audit

| Severity | Finding | Remediation Applied |
|---|---|---|
| **High** | Light-theme WCAG AA contrast failure (`3.73:1 < 4.5:1`) on `.svg-bar-paladin` (`#b47812`) with white label text. | Darkened light-mode `.svg-bar-paladin` in `src/index.css` to `fill: #8a5a0a` (`5.97:1` against `#ffffff`) and `stroke: #5c3b06`. |
| **High** | `PartyTimelineAndAugmentSchematic` Act divider lines placed at equal quarters (`224/374/524/674`) instead of true stop coordinates (`224/374/599/749`), misaligning Tellah & Kain spans by `75px`; Palom & Porom `'Mysidia → Baron'` bar labels collided with the crimson departure diamond. | Computed Act column `cx` via `stopToX(col.startStop)` (`startStop: 1, 7, 16, 22`), shortened Act 4 header to `'ACT 4'` / `'Stops 22–24'` so it stays within `x = 749..824`, and shortened Palom & Porom span labels to `'Mysidia'` for wide diamond clearance. |
| **Medium** | Light-theme `text-emerald-700` over `.ff4-panel-muted` (`#ebe6f7`) measured `4.49:1` (`< 4.5:1`). | Upgraded `text-emerald-700` → `text-emerald-800` (`6.21:1` on `#ebe6f7`) across `AchievementsView.tsx`, `LunarHubView.tsx`, `PartyAndAugmentsView.tsx`, `WalkthroughView.tsx`, `AuthSyncModal.tsx`, and `App.tsx`. |
| **Low** | `PartyTimelineAndAugmentSchematic` row plates lacked `.svg-node-box` hover/focus border stroke feedback. | Added `.svg-row-plate` class on timeline row `<rect>` elements and wired `.svg-node-btn:hover .svg-row-plate, .svg-node-btn:focus-visible .svg-row-plate` in `src/index.css`. |
| **Visual** | Parent inspection catch: `LunarHubView` `4-Realm Route Breakdown` card #2 showed `30 chests across 3 stops` while its body summed to `38 missable chests`. | Clarified card #2 count text to `30 chests across 3 Tower stops + 8 Act 4 Colossus / Giant of Babel chests in Stop #22 = 38 total missable`. |

---

## Pass 3 — FF IV Fact-Checking, Spoiler Isolation & GameFAQs Parity

| Severity | Finding | Remediation Applied |
|---|---|---|
| **High** | Unredacted `'Giant of Babel'` in `MagicAndShopsView` shop search placeholder under `spoilerSafe=true` + zero-hit mismatch when searching `'Giant of Babel'`. | Added `spoilerTown: 'Giant of Babel — Inner Path'` on `shop-giant-of-babel` (`TownShopEntry`), gated placeholder and `townHaystacks` on `!spoilerSafe`, and rendered `resolveSpoilerText` / `<SpoilerText>` in town pills & shop headers. |
| **High** | Unredacted `'Zeromus EG'` rendered in `AchievementsView` `EDITION_DELTAS` (`delta-bestiary-exp`) under `spoilerSafe=true`. | Added `spoilerPspComplete` to `EditionDeltaEntry`, redacted default `pspComplete` to `'Lunar Sovereign EG'`, and resolved via `resolveSpoilerText` in `AchievementsView.tsx` and `src/lib/search.ts`. |
| **Medium** | Unredacted `'Paladin (Permanent)'` and `'Paladin Arc'` in `PartyTimelineAndAugmentSchematic` under `spoilerSafe=true`. | Added `safeLabel: 'Light-Ascended (Perm.)'` on Cecil's Stop 10–24 span and gated legend text to `{spoilerSafe ? 'Trial of Light Arc' : 'Paladin Arc'}`. |
| **Medium** | Spoiler search oracle in `PartyAndAugmentsView` / `MagicAndShopsView` `haystacks` and `'Giant of Babel'` tooltip in `RecoveryBadge.tsx`. | Gated `spoilerName` in both views' `haystacks` on `!spoilerSafe` (with `[spoilerSafe]` dependency) and replaced `'Giant of Babel'` with `'Act 4 Colossus'` in `RecoveryBadge.tsx`. |
| **Low** | Ambiguous `Scarmiglione (Cloaked)` weakness (`'Fire, Holy (Skullnants)'`) in `walkthrough.ts:575`. | Corrected to `'None (Skullnants: Fire, Holy)'` matching `bestiary.ts` `#177`. |
| **P0 Parity** | Invented `Ninja Mask`, misnamed `Full Moon`, 7 missing PR items, ~50 drifted weapon/claw/arrow/armor PR stats, wrong Porom `Cry` & `Twincast` mechanics. | Replaced `Ninja Mask` → `Black Cowl`, renamed `Full Moon` → `Moonring Blade`, added `Dreamer's Harp`, `Black Belt Gi`, `Prisoners' Wear`, and 4-piece `Dark` starter set, corrected all verified PR weapon/claw (`ATK 0` + Edge)/rod/staff/bow/arrow/armor stats & weaknesses, added `battleCastSpell` on all **25 battle-usable weapons** + 1-click **`Battle-Usable (25)`** filter pill, and fixed Porom `Cry` (PR flee-halving) & `Twincast` (`74.6% Pyro` / `25% Comet` / `0.4% Fail`). |
| **P1 Parity** | Missing top-guide TOC sections: 12-Character Command Mechanics, Character Learnsets, Lv.70+ Stat Growth, Chocobo Mechanics, Dwarven Castle Developer's Office, and complete 39-Augment 3D Remake Catalog. | Authored & indexed all 6 structured datasets (`prCommands`, `CHARACTER_LEARNSETS` [8 casters], `LV70_STAT_GROWTH` [Final Five], `CHOCOBO_MECHANICS` [4 kinds], `DEVELOPERS_OFFICE_DELTA` [`"Site of the 1991 Developers' Office"` PR plaque + 7 legacy staff battles], and `AUGMENTS_3D_CATALOG` [all 39 Augments w/ ROM-verified `Dualcast`/`Bless`/`Eye Gouge` bonuses]), rendered cleanly across `MagicAndShopsView.tsx` and `PartyAndAugmentsView.tsx`, and enforced via Gate 0 assertions in `scripts/audit-data.mjs` & `scripts/audit-search.mjs`. |

---

## Pass 4 — Application Security Engineer Review

| ID / Severity | Finding | Remediation Applied |
|---|---|---|
| **`[P4-01]` High** | Truncated 38-char SHA on `actions/setup-node` in `.github/workflows/deploy.yml:27`. | Already pinned to full 40-char SHA `49933ea5288caeca8642d1e84afbd3f7d6820020` (`v4.4.0`). |
| **`[P4-02]` Medium** | Unscoped `ff4Guide.namingway.v1` localStorage key leaked across accounts and bypassed Reset Progress. | Added `getScopedNamingwayKey(uid)` (`ff4Guide.namingway.v1:uid:<uid>` / `:guest`) and `clearNamingwayStorage(uid)` in `src/lib/storage.ts`, wired `clearNamingwayStorage` + `resetNonce` inside `useGuideProgress.resetProgress()`, passed `sessionUid` & `resetNonce` from `App.tsx` to `PartyAndAugmentsView.tsx`, migrated legacy bare key for guest sessions only, and added cross-tab `storage` listener + `"Reset 13 Steps"` button. |
| **`[P4-03]` Low** | `loadNamingwayChecked` lacked pre-parse cap, plain-record check, canonical key regex, and exact 13-step bound. | Hardened `parseNamingwayPayload` in `PartyAndAugmentsView.tsx` with `MAX_NAMINGWAY_RAW_CHARS = 4096`, `isPlainRecord(parsed)` from `storage.ts`, strict `/^(?:[1-9]|1[0-3])$/`, and `n <= NAMINGWAY_STEPS.length`. |

---

## Pass 5 — Performance Engineer Review

| Severity | Finding | Remediation Applied |
|---|---|---|
| **Medium** | Unmemoized 197-card `BestiaryView`, 243-item `ChestsAndItemsView`, and 69-spell `MagicAndShopsView` re-rendered on urgent keystrokes and recomputed filters on every checkbox toggle due to `checked` coupling. | Extracted `React.memo` card components (`BestiaryCard`, `ChestLocationCard`, `EncyclopediaItemCard`, `SpellCard`), hoisted module-level `US_NUMBER = new Intl.NumberFormat('en-US')`, and split text/tag/act filtering (`baseFiltered*`) from completion-status filtering (`remaining`/`done`) so toggling checkboxes only re-renders the toggled card. |
| **Verified** | Cold-load bundle & font hygiene. | Confirmed `dist/index.html` preloads **0 B** of `firebase`, `encyclopedia-bestiary`, `encyclopedia-items`, and **0** `latin-ext` fonts. |

---

## Pass 6 — QA & Accessibility Engineer Review

| Severity | Finding | Remediation Applied |
|---|---|---|
| **High** | Top-bar brand `<button>` had empty accessible name (`""`) below `640px`, and Search / Spoiler-Safe / Backup / Cloud Sync icon-only mobile rail buttons lacked explicit `aria-label`. | Added `aria-label="Return to Final Fantasy IV Twin-Moon Hub"` on the brand button and explicit `aria-label` attributes on Search, Spoiler-Safe, Backup, and Cloud Sync buttons in `src/App.tsx`. |
| **Medium** | `CheckBoxRow` `aria-labelledby` concatenated nested `<SpoilerText>` `"Spoiler"`/`"Hide"` button text, and multiple `<SpoilerText>` buttons shared identical `"Spoiler"` accessible names. | Added `textId?: string` and `aria-label={revealed ? 'Hide spoiler for ' + safeText : 'Reveal spoiler for ' + safeText}` on `<SpoilerText>`, and updated `CheckBoxRow.tsx` to assign `labelId` strictly to `<SpoilerText>`'s display text span, excluding the toggle button from checkbox accessible names. |
| **Medium** | Unfocusable `overflow-x-auto` table containers and missing `prefers-reduced-motion` handling. | Added `tabIndex={0} role="region" aria-label="..."` on every horizontal scroll table wrapper in `PartyAndAugmentsView.tsx` and `MagicAndShopsView.tsx`, added `@media (prefers-reduced-motion: reduce)` in `src/index.css`, and routed all programmatic smooth scrolls through `getScrollBehavior()` (`src/lib/scroll.ts`). |

---

## T3-04 Multi-Pass Review & Remediation Log (Legacy & 3D Bonus Content Guide)

Independent reviews conducted by `reviewer` (`Passes 1–3, 5–6`) and `security-reviewer` (`Pass 4`) after implementing `T3-04`. Every Critical, High, Medium, and Low finding was remediated and re-verified.

| Severity | Pass | Location | Finding & Remediation | Status |
|---|---|---|---|---|
| **Medium** | Pass 5 & 4 (Chunk Isolation) | `src/lib/search.ts`, `scripts/audit-data.mjs` | `search.ts` statically imported `legacyBonus.ts`, pulling `legacy-bonus-data` whenever `Ctrl+K` opened. Extracted lightweight `src/data/legacyBonusMeta.ts` (mirroring `bestiaryMeta.ts`), expanded search coverage to overviews + B1F–B7F/Lunar Ruins bonus gear, added 1:1 anchor parity & static-import guards across `App.tsx`/`LunarHubView.tsx`/`progressIds.ts`/`search.ts` in `audit-data.mjs`. | **RESOLVED** |
| **Medium** | Pass 4 (Storage Sync & Purity) | `src/components/views/LegacyBonusView.tsx`, `src/lib/legacyBonusStorage.ts` | Missing cross-tab `'storage'` listener, impure storage write inside `setBonusChecked` updater, and unscoped key across signed-in UIDs. Added per-UID key scoping (`:uid:<uid>` when signed in, bare key for guests), cross-tab `storage` listener, pure toggle write-then-set flow, and pre-`TextEncoder` fast-path UTF-8 byte cap. | **RESOLVED** |
| **Medium** | Pass 6 (UI Formatting) | `src/components/views/LegacyBonusView.tsx` | Empty `weaknesses`/`absorbs` arrays rendered blank `Weak:  · Absorb: ` labels across 12 bosses. Added `formatAffinityList()` returning `'None'` and SSR regression assertions in `tests/legacyBonusView.test.tsx`. | **RESOLVED** |
| **Medium** | Pass 6 (HTML / A11y) | `src/components/views/LegacyBonusView.tsx` | Milestone checkboxes nested `<SpoilerText>` `<button>` controls inside `<label>`. Replaced with `CheckBoxRow` (strictly keeping `<label>` on checkbox only and ignoring inner button clicks) + SSR regression test. | **RESOLVED** |
| **Medium** | Pass 2 (Gameplay Accuracy) | `src/data/legacyBonus.ts` | Proto-Babil Elixir phase-skip alternative stated 3× 99,999 hits *before* 2 Elixirs (which triggers Phase 2 at 100,003 HP) and said "throw" instead of `Item`. Fixed to 1–2 hits → 2 Elixirs (`Item`, +9,999 HP each) → 3rd 99,999 hit (`120,001 HP`). | **RESOLVED** |
| **Low** | Pass 2 & 6 (Clarity & Coverage) | `src/data/legacyBonus.ts`, `src/components/views/LegacyBonusView.tsx` | Clarified Yang Trial #1 `"2 waves of 8"` monk notation; rendered `INTERLUDE_OVERVIEW.access`, `row.bestiarySummary`, and `row.mysidiaPartySwap && row.caveOfTrials`; renamed `lb-check-zeromus-eg` → `lb-check-lunar-final-eg` so zero spoiler strings appear even in DOM/storage keys; flush-right desktop header alignment and initial `subTab` derivation from `highlightId`. | **RESOLVED** |
| **Low** | Pass 4 (Tests & Spoiler Guard) | `src/lib/search.ts`, `scripts/audit-search.mjs`, `tests/legacyBonus.test.ts`, `tests/legacyBonusView.test.tsx` | Added curly-apostrophe (`’`) matching for `Zemus’s` / `Cecil’s brother`, added `'Giant of Babil'` & `"Cecil's brother"` spoiler-safe queries, verified `ff4Guide.state.v2`/`ff4Guide.namingway.v1`/`ff-guides:companion:ff4` isolation + `QuotaExceededError`/`SecurityError` storage stubs, and added `LegacyBonusView` SSR safety tests. | **RESOLVED** |
