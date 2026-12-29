# Final Fantasy IV · Twin-Moon Paladin 100% Guide — Architecture & Visual Specification

## 1. Visual Identity & Authentic FF IV Menu Aesthetic
- **Theme Concept:** **Twin-Moon Baron & Lunar Crystal Observatory** — honoring Final Fantasy IV's Dark Knight → Paladin transformation, the Red Wings of Baron, the Blue Planet & Red Moon, and the classic FF IV SNES/PR deep indigo command windows with Paladin silver-gold frames.
- **Dark Theme (`Lunar Eclipse` — Default):**
  - Canvas `#0c0a1d` (deep lunar indigo), Window Surface `#14112e` / `#1b173d`, Baron Header Gradient `#2b1e5c → #19123a`, Paladin Gold Frame `#e2c675`, Lunar Violet Accent `#a78bfa`, Dark Knight Crimson PONR Alert `#f43f5e`, Ink `#f4f2ff` / `#c8c2e8` (WCAG AA `≥4.5:1`).
- **Light Theme (`Mount Ordeals Paladin`):**
  - Canvas `#f7f5fc` (celestial pearl-ivory), Window Surface `#ffffff` / `#efecf9`, Baron Royal Header `#312266 → #211647`, Burnished Gold `#9a6e17`, Indigo Ink `#1a1533` / `#3f3763`, Crimson Alert `#be123c` (WCAG AA `≥4.5:1`).
- **Typography:** Self-hosted `@fontsource/cinzel` (display, `latin` only — zero `latin-ext` waterfall), `@fontsource/inter` (body), `@fontsource/jetbrains-mono` (stats/IDs).
- **Zero Inline Styles:** Strict CSP `style-src 'self'` with **0** `style=` attributes or `.style.` mutations anywhere in `src/` or `index.html`.

## 2. Bespoke Verified Custom Inline SVGs (3)
1. **`TwinMoonCrest.tsx`** — Baron Paladin greatsword bisecting the Blue Planet crescent and Red Moon emblem (sanitized `useId()` `<defs>`).
2. **`BluePlanetRouteSchematic.tsx`** (`<svg role="group">`) — Verified 3-Realm Schematic (**Overworld / Baron → Mt. Ordeals → Tower of Zot [PONR #1] → Underworld / Dwarven Castle → Tower of Babel Underworld [PONR #2] → Cave of Eblan → Tower of Babel Overworld [PONR #3] → Sealed Cavern → Red Moon / Bahamut → Giant of Babel [PONR #4] → Lunar Subterrane**), clicking any node jumps straight to that walkthrough stop.
3. **`PartyTimelineAndAugmentSchematic.tsx`** (`<svg role="group">`) — Interactive 12-Character Party Join/Leave Timeline (Cecil DK→Paladin, Kain, Child/Adult Rydia, Tellah, Edward, Rosa, Yang, Palom, Porom, Cid, Edge, FuSoYa) showing PR auto-unequip vs. older 2D manual gear-strip markers and 3D Remake inherited Augment counts.

## 3. Navigation & 7 Companion Views (`ActiveView`)
1. `lunarhub` — **Twin-Moon Hub** (overall True 100% progress, Next PONR Cutoff card, Playstyle selector, Resume Focus Mode CTA, interactive `BluePlanetRouteSchematic`, 4-realm checklist breakdown, Edition Delta quick toggle).
2. `walkthrough` — **Walkthrough** (24 chronological stops, Focus Mode + Wake Lock, inline collapsible Enemy/Boss Quick-Cards, inline Town Shop buying panels, inline Route Pickups, live `evaluateGate`-guarded `PreCutoffGateCard` on both `"Complete Step & Advance"` and header `"Mark Stop Complete"`, and passive `"Preview Next"`).
3. `chests` — **Chests & Items** (All **342** Treasure Chests + **54** Hidden Items across 30 chest locations + 23 hidden-item towns, filtering by `Permanent Missable` [38 chests], plus lazy-loaded `itemsEncyclopedia.ts` covering Iconic Weapons, Armor, Consumables, and all 16 Key Items with bidirectional enemy drops).
4. `magic` — **Magic & Shops** (All **24** White Magic, **24** Black Magic + Twincast, **15** Summons [11 standard incl. Sylph for *Summon Master* + 4 secret rare-drop item summons (`Goblin`, `Bomb`, `Cockatrice`, `Mind Flayer`) for *Summon Collector*], **6** Ninjutsu = **69** Spells/Summons, plus all **15** Shops across Overworld, Underworld, Moon & Giant of Babel with toggleable town pills).
5. `party` — **Party & Augments** (All **12** playable characters, join/leave arcs, PR auto-unequip rule vs. older 2D strip alerts, interactive `PartyTimelineAndAugmentSchematic`, 3D Remake Augment inheritance guide + Namingway 13-step tracker, and PSP Cave of Trials / Lunar Ruins / Interlude notes).
6. `bestiary` — **Bestiary** (Lazy-loaded **197/197** Pixel Remaster entries `#001–#197` [157 normal + 40 bosses], `29` strictly missable + `2` early flee cautions, Patch v1.0.2 EXP note, PR Slot-3 rare summon & Pink Tail `~1.01%` Siren farming panel, and kill-order mechanics for Calco/Brina/Calcobrena & Doctor/Barnabas/Barnabas-Z).
7. `achievements` — **Trophies & Editions** (All **30** Steam/PS4 Trophies [1P/6G/9S/14B] vs **29** Xbox 1,000G toggle, direct links to `Summon Master`, `Summon Collector`, `Tail of Myth`, `Power Unleashed`, `Legendary Treasure Hunter`, `Item Detector`, `Field Research- Professional`, and `Adventurous Wayfarer`).

## 4. Hardened Core & Cold-Load Hygiene (Inherited from Post-Remediation FFIII-Guide)
- `VITE_GUIDE_SLUG=ff4`, `STORAGE_KEY = 'ff4Guide.state.v2'`, `THEME_MIRROR_KEY = 'ff4-guide-theme'`, companion telemetry in `ff-guides:companion:ff4`.
- Dynamic `loadFirebaseClients()` (0 B Firebase preloaded when unconfigured).
- Lightweight `bestiaryMeta.ts` split so cold load preloads ONLY `index.js` + `vendor.js` + `index.css` (0 B `encyclopedia-bestiary`, 0 B `encyclopedia-items`, 0 B `firebase`, 0 `latin-ext` fonts).
- Single-flight `drainSingleFlightWrites` with `shouldDrainCloudWrite` preventing dropped edits on `already-synced` transactions; `UTF8_ENCODER` 1 MiB byte-cap before `trim()`; session-switch reset in `BackupModal`; input-scoped `CommandPalette` keyboard navigation; `matchMedia('(min-width: 1024px)')` drawer reset.
