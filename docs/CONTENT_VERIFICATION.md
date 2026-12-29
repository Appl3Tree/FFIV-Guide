# Final Fantasy IV Pixel Remaster — Content Verification Log

Every numeric stat, chest tally, hidden-item count, Bestiary entry, shop price, spell learn level, and trophy requirement in `FFIV-Guide` has been cross-verified across multiple independent primary references (PC/Console Pixel Remaster datamines, JP Pixel Remaster databases, PSNProfiles API data, TrueAchievements Xbox API data, and GameFAQs PR guides).

---

## Primary Sources Verified

1. **GameFAQs — FFIV Pixel Remaster Guide & Bestiary by `mynockx` (v2.50)**
   - Walkthrough & Dungeons: https://gamefaqs.gamespot.com/pc/323467-final-fantasy-iv-pixel-remaster/faqs/79579/walkthrough
   - Bestiary `#001–#157` & `#158–#197`: https://gamefaqs.gamespot.com/pc/323467-final-fantasy-iv-pixel-remaster/faqs/79579/bestiary-1-157-normal-monsters , `/bestiary-158-197-bosses`
   - Magic, Summons, Ninjutsu & Items: https://gamefaqs.gamespot.com/pc/323467-final-fantasy-iv-pixel-remaster/faqs/79579/white-magic , `/black-magic`, `/summon-magic`, `/ninjutsu`, `/usable-items`, `/key-items`
2. **Vorxu — Final Fantasy IV Pixel Remaster Datamined Guides**
   - Walkthrough Index & Missables: https://vorxu.com/final-fantasy-4-pixel-remaster/walkthrough , `/missables`
   - Bestiary, Magic, Summons, Shops & Items: https://vorxu.com/final-fantasy-4-pixel-remaster/bestiary , `/magic`, `/summons`, `/shops`, `/items`, `/trophy-guide`
3. **PSNProfiles — Official PS4 Trophy API & Guides**
   - Trophy List (30 Trophies: 1P / 6G / 9S / 14B = 1,320 pts): https://psnprofiles.com/trophies/21823-final-fantasy-iv
   - Trophy Guide & Overall Walkthrough: https://psnprofiles.com/guide/16580-final-fantasy-iv-trophy-guide , `16581`
   - Summon Master (`14`) & Summon Collector (`15`): https://psnprofiles.com/trophy/21823-final-fantasy-iv/14-summon-master , `/15-summon-collector`
   - Legendary Treasure Hunter (`28`) & Item Detector (`29`): https://psnprofiles.com/trophy/21823-final-fantasy-iv/28-legendary-treasure-hunter , `/29-item-detector`
4. **TrueAchievements — Official Xbox Series X|S Achievement List (29 Achievements / 1,000G)**
   - https://www.trueachievements.com/game/FINAL-FANTASY-IV/achievements?secrets=1
5. **GCGX & Jinsoku — Japanese Pixel Remaster Datamines & Patch Logs**
   - Drop Tables & Pink Tail Buff: https://gcgx.games/ff4/re/drop , https://gcgx.games/ff4/pink
   - Patch v1.0.1 / v1.0.2 Update Log: https://gcgx.games/ff4/re/update
   - Shops, Weapons, Armor & Items: https://gcgx.games/ff4/re/shop.html , `/weapon.html`, `/protector.html`, `/item.html`
   - Jinsoku PR Bestiary & Skills: https://jinsoku.net/ff4/monster/bestiary.html , `/skill/white-magic.html`, `/skill/black-magic.html`, `/skill/summon-magic.html`, `/skill/secret-summon.html`, `/skill/ninjutsu.html`
6. **Additional Cross-Checks (Missables, 3D Remake & PSP Complete Collection)**
   - SeekingTech (38 Missable Chests): https://seekingtech.com/how-to-find-all-38-missable-chests-in-final-fantasy-iv-pixel-remaster/
   - SoloPlayGuide (Babel 1F PR Verification & Bestiary): https://www.soloplayguide.com/games/final-fantasy-iv-pixel-remaster/guide/23-tower-of-babel-first-visit
   - Steam Guides (`2596700264`, `2596723435`, `2673130485`): https://steamcommunity.com/sharedfiles/filedetails/?id=2596723435
   - Wikibooks (3D Remake Augments): https://en.wikibooks.org/wiki/Final_Fantasy_IV_(3D_remake)/Augments
   - Final Fantasy Wiki (Bestiary, Namingway, Cave of Trials, Lunar Ruins, Interlude): https://finalfantasy.fandom.com/wiki/Bestiary_(Final_Fantasy_IV)

---

## Resolved Multi-Source Discrepancies

| Topic | Conflicting Claim(s) | Verified Pixel Remaster Ground Truth |
|---|---|---|
| **Bestiary Total** | `195` (misquoted), `200` (3D Remake), `253` (GBA), `259` (PSP) | **EXACTLY `197` entries** (`#001` Goblin through `#197` Zeromus [True Form]: `157` normal + `40` bosses). Great Malboro and Golden Toad do not exist in PR, shifting Selene Guardian to `#142`. |
| **Patch v1.0.2 Enemy EXP Reduction** | Early Feb 2022 guides (GameFAQs `mynockx`) show v1.0.0 launch EXP (`#001 Goblin = 28`, `#157 Flan Princess = 10,000`, `#126 Trap Door = 30,000`). | **Patch v1.0.2 (Aug 22, 2022)** reduced enemy EXP by **~30% (`×0.70`)** across all current Steam/Mobile/PS4/Switch/Xbox builds (`Goblin = 20`, `Flan Princess = 7,000`, `Trap Door = 21,000`, `Demon Wall = 16,100`). `bestiary.ts` displays current patched v1.0.2+ EXP and documents the patch delta. |
| **Summon Master vs. Summon Collector Split (`11 + 4`)** | Vorxu’s trophy summary text conflated **Sylph** into `Summon Collector` (`10 + 5`). | **Authoritative PSNProfiles (`14-summon-master` / `15-summon-collector`), GCGX JP datamine, and Jinsoku confirm `11 + 4`**: **Summon Master** requires all **11** non-secret summons (`Chocobo, Mist Dragon, Shiva, Ifrit, Ramuh, Titan, Sylph, Asura, Leviathan, Odin, Bahamut`), while **Summon Collector** (`隠し召喚魔法`) requires ONLY the **4** rare-drop item summons (`Goblin, Bomb, Cockatrice, Mind Flayer`, each used from Inventory). |
| **Tower of Babel Underworld 1F Chests** | Older SNES/2D-derived guides list `Ether` + `Ice Arrow ×2`. | **Vorxu PR screenshots (`175–177/342`) & SoloPlayGuide confirm PR contains `Emergency Exit`, `Hi-Potion`, and `Ether`.** |
| **Lunar Subterrane Chest Count (`28` vs `32`)** | Vorxu’s chapter page says `28` because it splits B9–B10’s 4 chests onto its *Final Battle* page. | **EXACTLY `32` chests** across B1–B10 (`1+3+3+5+8+5+2+1+2+2 = 32`), bringing the full game total to **`342/342`** (`38` missable across 4 PONRs). The 4 sealed weapon pedestals do NOT count toward the 342 tally. |
| **Lunasaur (`#186`) & Ribbon ×2 Floor** | One summary table mislabeled Lunasaur as `B4`. | **Lunar Subterrane `B7` (rightmost room)** hosts Lunasaur ×2 guarding the 2 free Ribbon chests (middle room = Plague / Holy Lance; left room = Save Point). |
| **Dr. Lugae Reversal Gas** | Players confuse 3D Remake’s infamous Reversal Gas with Pixel Remaster. | **NO Reversal Gas in Pixel Remaster** (3D Remake exclusive!). PR Dr. Lugae counters hits with *Sleeping Gas* and cycles *Poison Gas / Beam / Laser / Flame Thrower / Panacea*. |
| **Rare Summons, Pink Tail & Siren Farming** | Classic 2D had `0.09%` Slot 4 drop rates and no Siren vendor. | **PR Patches v1.0.1 & v1.0.2** promoted all 4 rare summons and `Pink Tail` from Slot 4 (`0.09%`) to **Slot 3 (`~1.01%` per kill; ~4.95% per 5-Flan battle)** and added **`Siren` (3,000 gil)** to Hummingway Home. Also `#027 Bomb` / `#029 Gray Bomb` do NOT drop the Bomb summon — only `#092 Balloon` and `#133 Dark Grenade` drop it. |
| **#103 Green Dragon Missability** | Several guides list `#103 Green Dragon` as missable in Tower of Babel (`30` missables). | **NOT missable in PR (`29` strictly missable + `2` early flee cautions `#021 General`, `#036 Captain`)**: waiting for `#084 Mystery Egg` to hatch on the Underworld **Three-Tile Peninsula** spawns and cleanly registers `#103 Green Dragon`. |
| **Spell MP & Learn Level Fixes** | Caves of Narshe swaps `Sleep`/`Break` MP and shifts Rosa’s learn levels by -1; Steam guide misquotes Odin (`55 MP`) and Sylph (`20 MP`). | **Verified PR datamine (Vorxu / GameFAQs / Jinsoku):** `Break = 12 MP`, `Sleep = 15 MP`, `Odin = 45 MP`, `Sylph = 25 MP`, `Rydia Meteor = Lv 60`, `Porom Full-Life = Lv 56`, `Edge Pin/Smoke/Mirage = Lv 27/33/38`. Tellah does NOT learn `Scan`, `Holy`, `Quake`, `Death`, or `Flare` in PR. |
| **PS4 Trophy Grades & Xbox Gamerscore** | Vorxu’s icon count shows `7G/13B` by marking Legendary Warrior as Gold. | **Official PSNProfiles PSN API:** **`1P / 6G / 9S / 14B = 30 Trophies (1,320 pts)`** (`Experienced Warrior = Bronze`, `Legendary Warrior = Silver`). **TrueAchievements Xbox API:** **`29 Achievements = 1,000G`** (omits `Master of IV`). |
| **3D Remake vs. PSP Complete Collection** | Players often mix version exclusives. | **PR:** Auto-unequips departing party, unlimited arrows, 197 Bestiary, no Augments, no Cave of Trials / Lunar Ruins / Interlude. **3D Remake:** Augment inheritance (1–3 per departing ally), 13-step Namingway quest, Dr. Lugae Reversal Gas, Whyt, NG+ superbosses Geryon & Proto-Babil. **PSP Complete Collection:** Manual gear-strip required, Mysidia party swapping, 8-floor Cave of Trials, ~40-floor Lunar Ruins (Lunar Summons & Zeromus EG), bundled *Interlude*. |
| **Equipment Name, Stat & Battle-Cast Fixes** | Early draft listed invented `Ninja Mask`, classic name `Full Moon`, non-zero Claw ATK (`15–35`), `Shuriken`/`Fuma` (`100`/`200`), `Medusa Arrow` (`30`), omitted elemental armor weaknesses, and conflated `Adamant Armor` with `Ribbon`. | **Verified PR Datamine (`mynockx` FAQ 79579 + `Vorxu` + `GCGX`):** Replaced `Ninja Mask` → **`Black Cowl`** (`DEF 5 · EVA 14 · STR/AGI/STA +3 · Blocks Sleep · Sealed Cavern B2`); renamed `Full Moon` → **`Moonring Blade`** (`ATK 40 · ACC 85`); added missing **`Dreamer's Harp`**, **`Black Belt Gi`**, **`Prisoners' Wear`**, and 4-piece **`Dark` starter set** (`Dark Shield/Helm/Armor/Gloves`); corrected all 6 Claws to **`ATK 0`** (equippable by **Edge** too), `Shuriken`/`Fuma Shuriken` to **`ATK 40`/`80`**, `Medusa Arrow` to **`ATK 1`**, `Black Garb` to **`DEF 24 · EVA 70`** (Edge only), `Minerva Bustier` to **`STR/AGI/STA +15, INT/SPI -15 · Blocks Paralysis`** (no elemental resists), `Flame`/`Ice` armor & shields elemental weaknesses, `Adamant Armor` blocking **13 ailments** (NOT Berserk vs `Ribbon` blocking all **14**), and tagged all **25 battle-usable spell-casting weapons** (`battleCastSpell`). |
| **Porom `Cry` & Twin `Twincast` Mechanics** | Older descriptions assigned 3D Remake’s DEF-halving to PR `Cry` and listed `Flare` as a Twincast output. | **Verified 2D/PR Algorithm (`Deathlike2` FAQ 54945, `GCGX`, FF Wiki):** In PR, Porom’s **`Cry`** halves **flee/escape timer** (halving enemy DEF is 3D Remake only!). **`Twincast`** rolls **`74.6% Pyro`** (10 MP each, Pow 120) / **`25% Comet`** (20 MP each, ignores Reflect) / **`0.4% Fail`** — never 50-MP `Flare`. |
| **Dwarven Castle Developer’s Office** | Players expect the classic SNES/GBA/PSP secret staff battles behind Dwarven Castle’s 2F East Lali-ho Pub. | **REMOVED in Pixel Remaster (`GCGX` `develop.html`):** Entering the SE hidden wall in the Lali-ho Pub reveals only a memorial plaque: **`"Site of the 1991 Developers' Office"`**. Classic 7 joke staff battles (Katsuhisa Higuchi HP 2 `Lustful Lali-ho` drop; Tetsuya Takahashi HP 65,000 beaten via `Break`) and 3D Remake `Mopingway` / `Reach` Augment are documented in `DEVELOPERS_OFFICE_DELTA` & `EDITION_DELTAS`. |
| **3D Remake 39 Augments ROM Stat Bonuses** | Older English GameFAQs FAQs (`mystery500`, `LunarianFuSoYa`) misstate Lv.71+ bonuses on `Dualcast`, `Bless`, and `Eye Gouge`. | **Verified against Japanese DS ROM tables (`cour89.com`, `ff4.wikidot.com`) & FF Wiki:** **`Dualcast`** = `MP+5, INT+1, SPI+1`; **`Bless`** = `SPI+1` (not `INT+1`); **`Eye Gouge`** = `SPD+1` (not `MP+5, INT+1`). Stat bonuses apply only when equipped in the 4 customizable battle slots at level-up. |

---

## GameFAQs Top-Guide TOC Parity Matrix

Cross-checked against GameFAQs #1 PR guide (`mynockx` FAQ 79579), `Deathlike2` Algorithm/Magic/Item FAQs (54945, 53021, 79748), `SBAllen` DS/PSP FAQ (51274), `Vorxu` PR datamine, `GCGX` JP PR datamine, and Japanese Lv.71–99 ROM tables:

| Top-Guide TOC Section | Status | Implementation in `FFIV-Guide` |
|---|---|---|
| **24-Stop Chronological Walkthrough & 4 PONRs** | Full Parity | `src/data/walkthrough.ts` + `WalkthroughView.tsx` (342 chests, 38 missable, 54 hidden, 6 live PONR/cutoff gates, inline shops & boss quick-cards) |
| **342 Chests, 54 Hidden Items & 243-Item PR Encyclopedia** | Full Parity | `src/data/chestsAndParty.ts`, `src/data/itemsEncyclopedia.ts`, `ChestsAndItemsView.tsx` (100% bidirectional drop/steal parity with 197 Bestiary + 16 Key Items + `Black Cowl`, `Moonring Blade`, `Black Belt Gi`, `Dreamer's Harp`, `Prisoners' Wear`, `Dark` starter set) |
| **25 Battle-Usable Spell-Casting Weapons** | Full Parity | `battleCastSpell` on all 25 weapons in `itemsEncyclopedia.ts` + 1-click **`Battle-Usable (25)`** filter pill & `Casts:` badge in `ChestsAndItemsView.tsx` + global search jump |
| **69 Spells, 11+4 Summons & 15 Shops** | Full Parity | `src/data/magicAndShops.ts` + `MagicAndShopsView.tsx` (spoiler-safe `Giant of Babel — Inner Path` shop gating + `Hummingway Home` 3,000G Sirens) |
| **Character-by-Character Spell Learnset Matrix (8 Casters)** | Full Parity | `CHARACTER_LEARNSETS` in `src/data/magicAndShops.ts` + dedicated **`Character Learnsets (8)`** roving tab in `MagicAndShopsView.tsx` (Cecil, Child/Adult Rydia, Rosa, Porom, Palom, Tellah 11+32=43 missing 5, Edge, Lunar Elder/FuSoYa) |
| **12-Character Command Mechanics Table (PR / 2D vs 3D)** | Full Parity | Structured `prCommands` on all 12 `PARTY_MEMBERS` in `src/data/chestsAndParty.ts` + **`12 Command Mechanics`** tab in `PartyAndAugmentsView.tsx` (exact CT, PR formulas, Tellah `Recall` pool, Edward `Sing` AoE, Porom `Cry` flee-halving, `Twincast` Pyro/Comet, Steal/Throw/Bless) |
| **Lv.70+ Pixel Remaster Stat Growth & Max-Stat Plans** | Full Parity | `LV70_STAT_GROWTH` (all Final Five heroes) + **`Lv.70+ Stat Growth`** tab in `PartyAndAugmentsView.tsx` (PR zero-negative-growth rule, 8 patterns, 29-roll plans incl. Rydia all-99s & Edge 0 SPI) |
| **Chocobo Forests, White / Black / Fat Chocobo Mechanics** | Full Parity | `CHOCOBO_MECHANICS` (Yellow, White 500 MP free inn, Black Troia + late Baron, Fat Chocobo 128×99 + `Gysahl Whistle`) + **`Chocobo, Dev Office & PSP`** tab in `PartyAndAugmentsView.tsx` |
| **Dwarven Castle Developer’s Office (PR Removal & Legacy)** | Full Parity | `DEVELOPERS_OFFICE_DELTA` (`"Site of the 1991 Developers' Office"` PR plaque + 7 legacy staff joke battles, Nap/Music rooms, 3D `Reach` Augment) + `delta-developers-office` in `achievementsAndEditions.ts` + Step #16 Dwarven Castle callout |
| **Complete 39-Augment 3D Remake Catalog & 13 Namingway Steps** | Full Parity | `AUGMENTS_3D_CATALOG` (all 39 obtainable Augments w/ ROM-verified `Dualcast`/`Bless`/`Eye Gouge` bonuses + 12 base commands + 2 dummied note) & per-UID scoped, hardened, resettable 13-step Namingway tracker in `PartyAndAugmentsView.tsx` |
| **197 Bestiary + Patch v1.0.2 EXP + Slot-3 Siren Guide** | Full Parity | `src/data/bestiary.ts` + `BestiaryView.tsx` (29 missable + 2 flee cautions + 40 bosses + `#103 Green Dragon` Mystery Egg note + `#175 Dr. Lugae` NO Reversal Gas) |
| **30 Steam/PS4 Trophies vs 29 Xbox (1,000G) & 9 Edition Deltas** | Full Parity | `src/data/achievementsAndEditions.ts` + `AchievementsView.tsx` (`1P/6G/9S/14B`, exact `1,000G`, `linkedAnchor: 'secret-summons'`, spoiler-safe `Lunar Sovereign EG` / `Zeromus EG`) |
