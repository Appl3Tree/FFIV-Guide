import type { SearchDocument } from '../types/guide';
import { ACHIEVEMENTS, EDITION_DELTAS } from '../data/achievementsAndEditions';
import { BESTIARY_SPOILER_NAMES, BESTIARY_SUMMARY_ROWS } from '../data/bestiaryMeta';
import {
  AUGMENTS_3D_CATALOG,
  CHEST_LOCATIONS,
  CHOCOBO_MECHANICS,
  DEVELOPERS_OFFICE_DELTA,
  LV70_STAT_GROWTH,
  NAMINGWAY_STEPS,
  PARTY_MEMBERS,
} from '../data/chestsAndParty';
import { LEGACY_BONUS_SEARCH_SUMMARIES } from '../data/legacyBonusMeta';
import { CHARACTER_LEARNSETS, MAGIC_SPELLS, TOWN_SHOPS } from '../data/magicAndShops';
import { WALKTHROUGH_STEPS } from '../data/walkthrough';

/**
 * Cold-Load-Safe Global Search Index:
 * Imports ONLY lightweight metadata (`bestiaryMeta.ts`) — NEVER statically imports
 * `bestiary.ts` (`encyclopedia-bestiary`) or `itemsEncyclopedia.ts` (`encyclopedia-items`),
 * guaranteeing 0 B encyclopedia preload on initial load.
 *
 * Strictly enforces spoiler-safe isolation when `spoilerSafe === true`:
 * zero leaks of Zeromus, Zemus, FuSoYa, Giant of Babel, Dark Bahamut, Lunar Subterrane, or Paladin reveal.
 */

interface IconicItemSummary {
  id: string;
  name: string;
  subtitle: string;
  keywords: string;
  spoilerKeywords?: string;
  badge: string;
}

const ICONIC_ITEM_SUMMARIES: readonly IconicItemSummary[] = [
  // All 16 Key Items
  { id: 'item-key-bomb-ring', name: 'Bomb Ring', subtitle: 'Key Item 1/16 · Opening Baron -> Mist', keywords: 'key item package mist opening baron', badge: 'Key Item' },
  { id: 'item-key-sand-ruby', name: 'Sand Ruby', subtitle: 'Key Item 2/16 · Antlion Cave -> Cure Rosa in Kaipo', keywords: 'key item antlion rosa kaipo desert fever', badge: 'Key Item' },
  { id: 'item-key-baron-key', name: 'Baron Key', subtitle: 'Key Item 3/16 · Baron Inn -> Shop & Old Waterway', keywords: 'key item yang baron inn old waterway locked shop', badge: 'Key Item' },
  { id: 'item-key-twin-harp', name: 'Twin Harp', subtitle: 'Key Item 4/16 · Edward in Troia -> Magnetic Cavern', keywords: 'key item whisperweed edward troia dark elf magnetic field', badge: 'Key Item' },
  { id: 'item-key-earth-crystal', name: 'Earth Crystal', subtitle: 'Key Item 5/16 · Magnetic Cavern -> Troia Treasury & Zot', keywords: 'key item dark elf troia treasury tower of zot', badge: 'Key Item' },
  { id: 'item-key-magma-rock', name: 'Magma Rock', subtitle: 'Key Item 6/16 · Post-Zot Baron -> Agart Well to Underworld', keywords: 'key item magma stone agart well underworld', badge: 'Key Item' },
  { id: 'item-key-dr-lugaes-key', name: "Dr. Lugae's Key", subtitle: 'Key Item 7/16 · Tower of Babel Underworld 8F -> 5F Cannon Room', keywords: 'key item lugae babel underworld cannon room', badge: 'Key Item' },
  { id: 'item-key-lucas-necklace', name: "Luca's Necklace", subtitle: 'Key Item 8/16 · King Giott -> Unlocks Sealed Cavern', keywords: 'key item luca necklace giott dwarven castle sealed cavern', badge: 'Key Item' },
  { id: 'item-key-dark-crystal', name: 'Dark Crystal', subtitle: 'Key Item 9/16 · Sealed Cavern B5 -> Demon Wall', keywords: 'key item sealed cavern demon wall kain', badge: 'Key Item' },
  { id: 'item-key-rat-tail', name: 'Rat Tail', subtitle: 'Key Item 10/16 · Land of Summons -> Trade at Adamant Grotto', keywords: 'key item rat tail feymarch adamant grotto excalibur', badge: 'Key Item' },
  { id: 'item-key-adamantite', name: 'Adamantite', subtitle: 'Key Item 11/16 · Adamant Grotto -> Kokkol Excalibur Forge', keywords: 'key item adamant kokkol smithy excalibur sword of legend', badge: 'Key Item' },
  { id: 'item-key-frying-pan', name: 'Frying Pan', subtitle: 'Key Item 12/16 · Fabul Wife -> Yang Sylvan Cottage (Sylph & Knife)', keywords: 'key item yang wife fabul sylvan cottage sylph knife missable pre-moon', badge: 'Key Item' },
  { id: 'item-key-pink-tail', name: 'Pink Tail', subtitle: 'Key Item 13/16 · Flan Princess B5 Rare Drop (~1.01%) -> Adamant Armor', keywords: 'key item flan princess siren b5 adamant armor tail of myth rare drop', spoilerKeywords: 'Lunar Subterrane', badge: 'Key Item' },
  { id: 'item-key-crystal', name: 'Crystal', subtitle: 'Key Item 14/16 · B12 Final Battle (Cecil Turn 1 ONLY)', keywords: 'key item b12 final battle cecil turn 1 true form', spoilerKeywords: 'Zeromus Lunar Subterrane', badge: 'Key Item' },
  { id: 'item-key-dark-matter', name: 'Dark Matter', subtitle: 'Key Item 15/16 · Edge Steal from B12 Final Boss', keywords: 'key item edge steal commemorative b12 big bang', spoilerKeywords: 'Zeromus Lunar Subterrane', badge: 'Key Item' },
  { id: 'item-key-membership-pass', name: 'Membership Pass', subtitle: 'Key Item 16/16 · Troia Pub (10,000 gil)', keywords: 'key item troia pub dancer room 10000 gil', badge: 'Key Item' },

  // Iconic Endgame Weapons, Armor & Farming Items
  { id: 'item-weapon-sword-of-legend', name: 'Sword of Legend', subtitle: 'Holy Sword · ATK 40 · Mt. Ordeals reward -> Excalibur component', keywords: 'weapon sword holy mt ordeals cecil excalibur', spoilerKeywords: 'Paladin Cecil', badge: 'Weapon' },
  { id: 'item-weapon-excalibur', name: 'Excalibur', subtitle: 'Holy Sword · ATK 160 · STR +10 · Kokkol Forge (Sword of Myth)', keywords: 'weapon sword holy kokkol adamantite rat tail sword of myth', badge: 'Weapon' },
  { id: 'item-weapon-ragnarok', name: 'Ragnarok', subtitle: 'Holy Sword · ATK 200 · STR/STA/SPI +15 · B5 Sealed Boss', keywords: 'weapon ultimate sword holy power unleashed b5 sealed', spoilerKeywords: 'Dark Bahamut Lunar Subterrane', badge: 'Weapon' },
  { id: 'item-weapon-murasame', name: 'Murasame', subtitle: 'Katana · ATK 55 · Casts Protect · B3 White Dragon', keywords: 'weapon katana edge white dragon b3 power unleashed sealed', spoilerKeywords: 'Lunar Subterrane', badge: 'Weapon' },
  { id: 'item-weapon-masamune', name: 'Masamune', subtitle: 'Katana · ATK 65 · Casts Haste · B8 Ogopogo', keywords: 'weapon katana edge ogopogo b8 power unleashed sealed', spoilerKeywords: 'Lunar Subterrane', badge: 'Weapon' },
  { id: 'item-weapon-holy-lance', name: 'Holy Lance', subtitle: 'Spear · ATK 109 · Holy + Ranged · B7 Plague', keywords: 'weapon spear kain plague b7 power unleashed sealed', spoilerKeywords: 'Lunar Subterrane', badge: 'Weapon' },
  { id: 'item-weapon-knife', name: 'Knife', subtitle: 'Throw Ammo · ATK 255 · 9,999 Throw! MISSABLE pre-Moon cutoff', keywords: 'weapon throw spoon kitchen knife edge yang frying pan fabul missable', spoilerKeywords: 'Zeromus', badge: 'Missable' },
  { id: 'item-weapon-fuma-shuriken', name: 'Fuma Shuriken', subtitle: 'Throw Ammo · ATK 80 · 50,000 gil at Kokkol’s Smithy', keywords: 'weapon throw edge kokkol smithy flan princess shuriken', badge: 'Weapon' },
  { id: 'item-weapon-moonring-blade', name: 'Moonring Blade', subtitle: 'Thrown · ATK 40 · Back-row Flying Slayer · Sylvan Cave (called Full Moon in classic versions)', keywords: 'weapon thrown boomerang edge sylvan cave non-metallic flying full moon', badge: 'Weapon' },
  { id: 'item-weapon-dreamers-harp', name: "Dreamer's Harp", subtitle: 'Harp · ATK 8 · 2H · Sleep chance · Edward starting gear', keywords: 'weapon harp edward sing sleep non-metallic initial', badge: 'Weapon' },
  { id: 'item-weapon-dragons-whisker', name: "Dragon's Whisker", subtitle: 'Whip · ATK 55 · Back-row Paralysis · Dragon Slayer · Drop: #150 Blue Dragon', keywords: 'weapon whip rydia blue dragon rare drop', badge: 'Weapon' },
  { id: 'item-weapon-artemiss-bow', name: "Artemis's Bow", subtitle: 'Bow · ATK 80 · Drop: #142 Selene Guardian', keywords: 'weapon bow rosa selene guardian rare drop', badge: 'Weapon' },
  { id: 'item-weapon-artemis-arrow', name: 'Artemis Arrow', subtitle: 'Arrow · ATK 75 · Dragon Slayer · Unlimited in Pixel Remaster · Steal: #142 Selene Guardian', keywords: 'weapon arrow unlimited steal selene guardian dragon slayer b4 b6', badge: 'Weapon' },
  { id: 'item-armor-black-cowl', name: 'Black Cowl', subtitle: 'Headgear · DEF 5 · EVA 14 · STR/AGI/STA +3 · Blocks Sleep · Sealed Cavern B2', keywords: 'armor headgear black cowl sealed cavern b2 non-metallic sleep', badge: 'Armor' },
  { id: 'item-armor-black-belt-gi', name: 'Black Belt Gi', subtitle: 'Light Armor · DEF 10 · EVA 30 · STR/STA +5 · Dwarven Castle West Tower 3F', keywords: 'armor body light gi dwarven castle west tower non-metallic', badge: 'Armor' },
  { id: 'item-armor-prisoners-wear', name: "Prisoners' Wear", subtitle: 'Light Armor · DEF 1 · EVA 10 · Blocks Sleep · Cid & Rosa initial gear', keywords: 'armor body cloth prisoners wear cid rosa sleep non-metallic', badge: 'Armor' },
  { id: 'item-armor-dark-armor', name: 'Dark Knight Starter Set (Dark Shield / Helm / Armor / Gloves)', subtitle: 'Act 1 Initial Armor · Cecil Dark Knight starting gear', keywords: 'armor dark shield dark helm dark armor dark gloves cecil initial', badge: 'Armor' },
  { id: 'item-armor-adamant-armor', name: 'Adamant Armor', subtitle: 'Body Armor · DEF 100 · All Stats +15 · Blocks 13 Ailments (not Berserk) · Pink Tail Trade', keywords: 'armor ultimate pink tail flan princess adamant grotto tail of myth', badge: 'Armor' },
  { id: 'item-armor-ribbon', name: 'Ribbon', subtitle: 'Headgear · Blocks nearly all status ailments · B7 Lunasaur x2', keywords: 'armor headgear status immune lunasaur b7 bog witch dark sage berserk', spoilerKeywords: 'Lunar Subterrane', badge: 'Armor' },
  { id: 'item-armor-crystal-mail', name: 'Crystal Mail', subtitle: 'Heavy Armor · DEF 25 · B5 Crystal Set', keywords: 'armor crystal set shield helm gloves b5 cecil', spoilerKeywords: 'Lunar Subterrane', badge: 'Armor' },
  { id: 'item-armor-genji-armor', name: 'Genji Armor', subtitle: 'Heavy Armor · DEF 21 · Cave of Bahamut 4-Piece Genji Set', keywords: 'armor genji shield helm gloves cave of bahamut kain', badge: 'Armor' },
  { id: 'item-armor-protect-ring', name: 'Protect Ring', subtitle: 'Ring · DEF 10 · STA +15 · Triple Elemental Resist · B5 / Ahriman', keywords: 'armor ring protect b5 ahriman', badge: 'Armor' },
  { id: 'item-armor-crystal-ring', name: 'Crystal Ring', subtitle: 'Ring · DEF 20 · AGI +5 · Rare Drop: #151 Red Dragon', keywords: 'armor ring red dragon rare drop', badge: 'Armor' },
  { id: 'item-armor-cursed-ring', name: 'Cursed Ring', subtitle: 'Ring · Converts elemental resists into ABSORPTION · Slot 4 Drop', keywords: 'armor ring absorb spirit soul bone dragon dinozombie', badge: 'Armor' },
  { id: 'item-armor-glass-mask', name: 'Glass Mask', subtitle: 'Headgear · DEF 30 · Ultra-Rare Drop: #154 Wicked Mask', keywords: 'armor headgear wicked mask rare drop', badge: 'Armor' },
  { id: 'item-consumable-siren', name: 'Siren', subtitle: 'Farming Item · 3,000 gil at Hummingway Home · Forces Rarest Encounter', keywords: 'consumable siren hummingway home flan princess pink tail mind flayer cockatrice goblin yellow dragon steal searcher security eye', badge: 'Item' },
  { id: 'item-consumable-grimoire', name: 'Grimoire', subtitle: 'Final 3 Hidden Items (Act 4 Land of Summons & Sylvan Cottage shelves)', keywords: 'consumable grimoire hidden item detector bookshelf 54', badge: 'Item' },
];

const QUICK_JUMP_IDS: readonly string[] = [
  'search-walkthrough-step-10-mt-ordeals',
  'search-walkthrough-step-15-tower-of-zot',
  'search-walkthrough-step-17-babel-underworld',
  'search-walkthrough-step-19-babel-overworld',
  'search-walkthrough-step-21-sealed-cavern',
  'search-walkthrough-step-22-moon-giant-babel',
  'search-walkthrough-step-24-lunar-subterrane',
  'search-bestiary-157',
  'search-bestiary-171',
  'search-bestiary-176',
  'search-bestiary-197',
  'search-item-item-armor-adamant-armor',
  'search-item-item-weapon-ragnarok',
  'search-item-item-weapon-knife',
  'search-item-item-consumable-siren',
  'search-spell-spell-summon-bahamut',
  'search-spell-spell-summon-sylph',
  'search-shop-shop-hummingway-home',
  'search-chest-loc-tower-of-zot',
  'search-chest-loc-lunar-subterrane',
  'search-party-party-cecil',
  'search-party-party-edge',
  'search-ach-ach-master-of-iv',
  'search-ach-ach-field-research-professional',
];

const PROTECTED_SPOILER_PATTERNS: readonly [RegExp, string][] = [
  [/\bZeromus\b/gi, 'Final Lunar Sovereign'],
  [/\bZemus(?:['’]s)?\b/gi, 'Deep Vault'],
  [/\bFuSoYa\b/gi, 'Lunar Elder'],
  [/\bGiant of Babel\b/gi, 'Awakened Colossus'],
  [/\bGiant of Babil\b/gi, 'Awakened Colossus'],
  [/\bLunar Subterrane\b/gi, 'Deepest Lunar Vault'],
  [/\bDark Bahamut\b/gi, 'B5 Vault Dragon'],
  [/\bPaladins?\b/gi, 'Light-Ascended Knight'],
  [/\bCecil['’]?s brother\b/gi, 'masked rival'],
];

function sanitizeSafeText(text: string): string {
  let out = text;
  for (const [pattern, replacement] of PROTECTED_SPOILER_PATTERNS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

const BESTIARY_EXTRA_SPOILER_KEYWORDS: Readonly<Record<string, string>> = {
  'bestiary-135': 'Giant of Babel Cutoff',
  'bestiary-136': 'Giant of Babel Cutoff',
  'bestiary-137': 'Giant of Babel Cutoff',
  'bestiary-138': 'Giant of Babel Cutoff Siren',
  'bestiary-139': 'Giant of Babel Cutoff Inner Path',
  'bestiary-140': 'Giant of Babel Cutoff',
  'bestiary-141': 'Giant of Babel Cutoff Stairwell',
  'bestiary-155': "Zemus's Mind Lunar Subterrane",
  'bestiary-156': "Zemus's Breath Lunar Subterrane",
  'bestiary-157': 'Lunar Subterrane B5 Pink Tail Siren',
  'bestiary-183': 'Giant of Babel CPU',
  'bestiary-184': 'Giant of Babel CPU',
  'bestiary-185': 'Giant of Babel CPU',
  'bestiary-186': 'Lunar Subterrane B7 Ribbon',
  'bestiary-187': 'Lunar Subterrane B7 Holy Lance',
  'bestiary-188': 'Lunar Subterrane B3 Murasame',
  'bestiary-189': 'Lunar Subterrane B8 Masamune',
  'bestiary-190': 'Dark Bahamut Lunar Subterrane B5 Ragnarok',
  'bestiary-196': 'Zeromus Lunar Subterrane B12 Crystal Dark Matter',
  'bestiary-197': 'Zeromus Lunar Subterrane B12 Final Boss',
};

function buildDocuments(): readonly SearchDocument[] {
  const docs: SearchDocument[] = [];

  // 1. Walkthrough (24 stops)
  for (const step of WALKTHROUGH_STEPS) {
    const safeBossNames = (step.bossCards ?? []).map((b) => sanitizeSafeText(b.name));
    const spoilerBossNames = (step.bossCards ?? [])
      .map((b) => b.spoilerName)
      .filter((n): n is string => Boolean(n));
    const missTag =
      step.missableChestCount > 0 ? ` · ${step.missableChestCount} missable chests` : '';
    const extraSpoiler = [
      step.spoilerTitle ?? '',
      ...spoilerBossNames,
      step.id === 'step-10-mt-ordeals' ? 'Paladin Cecil transformation' : '',
      step.id === 'step-22-moon-giant-babel' ? 'FuSoYa Giant of Babel' : '',
      step.id === 'step-24-lunar-subterrane' ? 'Zeromus Zemus Dark Bahamut Lunar Subterrane' : '',
    ]
      .filter(Boolean)
      .join(' ');

    docs.push({
      id: `search-walkthrough-${step.id}`,
      kind: 'walkthrough',
      title: `Step ${step.order}: ${sanitizeSafeText(step.title)}`,
      ...(step.spoilerTitle ? { spoilerTitle: `Step ${step.order}: ${step.spoilerTitle}` } : {}),
      subtitle: `${sanitizeSafeText(step.location)} · ${step.cumulativeChests}/342 chests · ${step.cumulativeHiddenItems}/54 hidden${missTag}`,
      keywords: sanitizeSafeText(
        [
          step.actTitle,
          step.realmTag,
          step.location,
          step.summary,
          step.isOneTimeDungeon ? 'one-time dungeon missable ponr' : '',
          step.gate ? `${step.gate.title} ${step.gate.warning}` : '',
          ...safeBossNames,
          ...step.pickupChecks.map((p) => p.label),
          ...(step.inlineShops ?? []).map((s) => s.town),
        ]
          .filter(Boolean)
          .join(' '),
      ),
      ...(extraSpoiler ? { spoilerKeywords: extraSpoiler } : {}),
      view: 'walkthrough',
      anchorId: step.id,
      badge: step.isOneTimeDungeon ? 'Cutoff' : `Act ${step.act}`,
    });
  }

  // 2. Bestiary Summary (all 197 entries from lightweight bestiaryMeta.ts)
  for (const [no, id, name, isMissable, isRare] of BESTIARY_SUMMARY_ROWS) {
    const safeName = sanitizeSafeText(name);
    const spoilerName = BESTIARY_SPOILER_NAMES[id];
    const extraSpoiler = BESTIARY_EXTRA_SPOILER_KEYWORDS[id];
    const num = Number(no);
    const isBoss = num >= 158;
    const isFlee = no === '021' || no === '036';
    const tags = [
      isBoss ? 'Boss' : 'Enemy',
      isMissable ? 'PERMANENTLY MISSABLE' : '',
      isFlee ? 'Flee Caution' : '',
      isRare ? 'Rare / Siren' : '',
    ].filter(Boolean);

    docs.push({
      id: `search-bestiary-${no}`,
      kind: 'bestiary',
      title: `#${no} ${safeName}`,
      ...(spoilerName ? { spoilerTitle: `#${no} ${spoilerName}` } : {}),
      subtitle: tags.join(' · '),
      keywords: sanitizeSafeText(
        [
          no,
          `#${no}`,
          safeName,
          isBoss ? 'boss' : 'monster enemy',
          isMissable ? 'missable ponr cutoff' : '',
          isFlee ? 'flee caution kill first' : '',
          isRare ? 'rare spawn siren drop' : '',
          no === '157' ? 'pink tail adamant armor siren b5' : '',
          no === '171' ? 'calco brina merge kill order dwarven castle' : '',
          no === '176' ? 'doctor barnabas merge kill order babel 8f' : '',
          no === '175' ? 'no reversal gas pixel remaster lugae key' : '',
        ]
          .filter(Boolean)
          .join(' '),
      ),
      ...(spoilerName || extraSpoiler
        ? { spoilerKeywords: [spoilerName ?? '', extraSpoiler ?? ''].filter(Boolean).join(' ') }
        : {}),
      view: 'bestiary',
      anchorId: id,
      badge: isMissable ? 'Missable' : isBoss ? 'Boss' : `#${no}`,
    });
  }

  // 3. Iconic Items, All 16 Key Items & 25 Battle-Usable Spell-Casting Weapons Filter
  for (const item of ICONIC_ITEM_SUMMARIES) {
    docs.push({
      id: `search-item-${item.id}`,
      kind: 'item',
      title: sanitizeSafeText(item.name),
      subtitle: sanitizeSafeText(item.subtitle),
      keywords: sanitizeSafeText(`${item.name} ${item.subtitle} ${item.keywords}`),
      ...(item.spoilerKeywords ? { spoilerKeywords: item.spoilerKeywords } : {}),
      view: 'chests',
      anchorId: item.id,
      badge: item.badge,
    });
  }

  docs.push({
    id: 'search-item-battle-usable-weapons',
    kind: 'item',
    title: 'Battle-Usable Spell-Casting Weapons (25 Pixel Remaster Weapons)',
    subtitle: 'Free 0-MP item casts: Sleep Blade, Defender, Fire/Ice/Holy Lance, Murasame, Masamune, Dancing Dagger, Gaia Hammer, Poison Axe, Elven Bow, 8 Rods & 6 Staves',
    keywords:
      'battle-usable weapons 25 cast item 0 mp sleep blade defender fire lance fira ice lance blizzara holy lance murasame protect masamune haste dancing dagger gaia hammer quake poison axe elven bow shell rod ice rod flame rod thunder rod polymorph rod of change fairy rod lilith rod osmose stardust rod comet staff poisona healing staff mythril staff basuna kinesis staff dispel rune staff silence sages staff life',
    view: 'chests',
    anchorId: 'battle-usable-weapons',
    badge: '25 Weapons',
  });

  // 4. All 69 Magic Spells & Summons
  const schoolNames = {
    white: 'White Magic',
    black: 'Black Magic',
    summon: 'Summon Magic',
    ninjutsu: 'Ninjutsu',
  } as const;

  for (const spell of MAGIC_SPELLS) {
    const schoolLabel = schoolNames[spell.school];
    docs.push({
      id: `search-spell-${spell.id}`,
      kind: 'spell',
      title: `${spell.name} (${schoolLabel} · ${spell.mp} MP)`,
      ...(spell.spoilerName
        ? { spoilerTitle: `${spell.spoilerName} (${schoolLabel} · ${spell.mp} MP)` }
        : {}),
      subtitle: sanitizeSafeText(spell.source),
      keywords: sanitizeSafeText(
        [
          spell.name,
          schoolLabel,
          `${spell.mp} mp`,
          spell.source,
          spell.learners,
          spell.effect,
          spell.isSecretSummon ? 'secret summon collector rare drop 1.01%' : '',
          spell.school === 'summon' && !spell.isSecretSummon ? 'summon master' : '',
        ]
          .filter(Boolean)
          .join(' '),
      ),
      ...(spell.learners.includes('Lunar Elder') || spell.learners.includes('Ascended')
        ? {
            spoilerKeywords: [
              spell.learners.includes('Lunar Elder') ? 'FuSoYa' : '',
              spell.learners.includes('Ascended') ? 'Paladin Cecil' : '',
            ]
              .filter(Boolean)
              .join(' '),
          }
        : {}),
      view: 'magic',
      anchorId: spell.id,
      badge: spell.isSecretSummon ? 'Secret Summon' : schoolLabel,
    });
  }

  // 4b. Character-by-Character Spell Learnset Matrix (All 8 Casters)
  docs.push({
    id: 'search-spell-character-learnsets',
    kind: 'spell',
    title: 'Character Spell Learnsets (All 8 Pixel Remaster Casters)',
    subtitle: 'Level-by-level learn tables for Cecil, Rydia, Rosa, Porom, Palom, Tellah (43/48), Edge & Lunar Elder',
    keywords:
      'character learnsets spell matrix level by level white black summon ninjutsu cecil rydia rosa porom palom tellah 90 mp missing 5 spells edge lunar elder',
    spoilerKeywords: 'Paladin FuSoYa',
    view: 'magic',
    anchorId: 'character-learnsets',
    badge: 'Learnsets',
  });

  for (const ls of CHARACTER_LEARNSETS) {
    docs.push({
      id: `search-learnset-${ls.id}`,
      kind: 'spell',
      title: `Learnset: ${sanitizeSafeText(ls.name)}`,
      ...(ls.spoilerName ? { spoilerTitle: `Learnset: ${ls.spoilerName}` } : {}),
      subtitle: `${sanitizeSafeText(ls.schoolSummary)} · ${sanitizeSafeText(ls.roleSummary)}`,
      keywords: sanitizeSafeText(
        [
          'learnset spells level table',
          ls.name,
          ls.roleSummary,
          ls.schoolSummary,
          ls.caveat,
          ...ls.rows.map((r) => `${r.trigger} ${r.spells} ${r.note ?? ''}`),
        ].join(' '),
      ),
      ...(ls.spoilerName ? { spoilerKeywords: ls.spoilerName } : {}),
      view: 'magic',
      anchorId: ls.id,
      badge: 'Learnset',
    });
  }

  // 5. All 15 Pixel Remaster Shops
  for (const shop of TOWN_SHOPS) {
    const stockNames = [
      ...shop.weapons.map((w) => w.name),
      ...shop.armor.map((a) => a.name),
      ...shop.items.map((it) => it.name),
    ];
    const isColossusShop = shop.id === 'shop-giant-of-babel';
    docs.push({
      id: `search-shop-${shop.id}`,
      kind: 'shop',
      title: `${sanitizeSafeText(shop.town)} Shop`,
      ...(isColossusShop ? { spoilerTitle: 'Giant of Babel — Inner Path Shop' } : {}),
      subtitle: `Act ${shop.act} · ${shop.region} · ${shop.weapons.length}W / ${shop.armor.length}A / ${shop.items.length}I${shop.isMissable ? ' · MISSABLE' : ''}`,
      keywords: sanitizeSafeText(
        [
          shop.town,
          shop.region,
          shop.availabilityNote ?? '',
          shop.isMissable ? 'missable shop ponr' : '',
          'shop vendor merchant buy gil',
          ...stockNames,
        ]
          .filter(Boolean)
          .join(' '),
      ),
      ...(isColossusShop
        ? { spoilerKeywords: 'Giant of Babel Inner Path missable shop' }
        : shop.id === 'shop-kokkols-smithy'
          ? { spoilerKeywords: 'Giant of Babel post-Giant Kokkol shop' }
          : {}),
      view: 'magic',
      anchorId: shop.id,
      badge: shop.isMissable ? 'Missable Shop' : shop.region,
    });
  }

  // 6. All 42 Chest & Hidden-Item Locations (342 chests / 38 missable / 54 hidden)
  for (const loc of CHEST_LOCATIONS) {
    const counts: string[] = [];
    if (loc.chestCount > 0) counts.push(`${loc.chestCount} chests`);
    if (loc.hiddenItemCount > 0) counts.push(`${loc.hiddenItemCount} hidden`);
    const countLabel = counts.join(' · ');

    docs.push({
      id: `search-chest-${loc.id}`,
      kind: 'chest',
      title: `${sanitizeSafeText(loc.name)} (${countLabel})`,
      ...(loc.spoilerName ? { spoilerTitle: `${loc.spoilerName} (${countLabel})` } : {}),
      subtitle:
        loc.missableChestCount > 0
          ? `Act ${loc.act} · ${loc.realm} · PERMANENTLY MISSABLE (${loc.missableChestCount} chests)`
          : `Act ${loc.act} · ${loc.realm} · Revisitable`,
      keywords: sanitizeSafeText(
        [
          loc.name,
          loc.realm,
          'chest treasure hidden item detector',
          loc.missableChestCount > 0 ? 'missable one-time ponr' : 'revisitable',
          ...loc.notableLoot,
          loc.notes,
        ]
          .filter(Boolean)
          .join(' '),
      ),
      ...(loc.spoilerName
        ? {
            spoilerKeywords:
              loc.id === 'loc-lunar-subterrane'
                ? 'Lunar Subterrane Dark Bahamut Zeromus'
                : loc.spoilerName,
          }
        : {}),
      view: 'chests',
      anchorId: loc.id,
      badge: loc.missableChestCount > 0 ? 'Missable' : loc.realm,
    });
  }

  // 7. All 12 Party Members + Namingway 13-Step Quest (3D Remake)
  for (const member of PARTY_MEMBERS) {
    docs.push({
      id: `search-party-${member.id}`,
      kind: 'party',
      title: `${sanitizeSafeText(member.name)} (${sanitizeSafeText(member.jobTitle)})`,
      ...(member.spoilerName ? { spoilerTitle: member.spoilerName } : {}),
      subtitle: sanitizeSafeText(member.joinLeaveTimeline),
      keywords: sanitizeSafeText(
        [
          member.name,
          member.jobTitle,
          member.status === 'final-five' ? 'final five permanent' : 'temporary departs',
          member.joinLeaveTimeline,
          member.gearStripNote,
          ...member.signatureCommands,
          ...member.prCommands.map((c) => `${c.name} ${c.ct} ${c.prMechanics} ${c.delta3d}`),
          member.roleTips,
          member.augments3d,
          member.pspNote,
          'party character member augment gear strip command mechanics',
        ].join(' '),
      ),
      ...(member.spoilerName
        ? {
            spoilerKeywords:
              member.id === 'party-cecil'
                ? 'Paladin Cecil Harvey Mt Ordeals transformation'
                : member.spoilerName,
          }
        : {}),
      view: 'party',
      anchorId: member.id,
      badge: member.status === 'final-five' ? 'Final 5' : 'Temporary',
    });
  }

  docs.push({
    id: 'search-party-command-mechanics',
    kind: 'party',
    title: '12-Character Command Mechanics Table (Pixel Remaster vs. 3D)',
    subtitle: 'Darkness, Cover, Jump, Summon, Recall pool, Sing AoE, Cry flee-halving, Twincast Pyro/Comet, Steal, Throw & Bless',
    keywords: sanitizeSafeText(
      [
        'command mechanics ability table ct formula',
        ...PARTY_MEMBERS.flatMap((m) =>
          m.prCommands.map((c) => `${m.name} ${c.name} ${c.ct} ${c.prMechanics} ${c.delta3d}`),
        ),
      ].join(' '),
    ),
    spoilerKeywords: 'Paladin FuSoYa',
    view: 'party',
    anchorId: 'command-mechanics',
    badge: 'Mechanics',
  });

  docs.push({
    id: 'search-party-lv70-growth',
    kind: 'party',
    title: 'Lv.70+ Pixel Remaster Stat Growth Tables & Max-Stat Plans',
    subtitle: 'Final Five fixed Lv.70 bases, zero negative stat growth, 29 rolls (Rydia all-99s, Edge 0 SPI)',
    keywords: sanitizeSafeText(
      [
        'lv.70 lv70 lv 70 lv71 lv 99 stat growth max stats zero negative roll 29 silver apple golden apple soma drop 0x exp',
        ...LV70_STAT_GROWTH.map(
          (g) => `${g.name} ${g.lv70Base} ${g.recommendedPlan} ${g.targetLv99} ${g.notes}`,
        ),
      ].join(' '),
    ),
    spoilerKeywords: 'Paladin Cecil',
    view: 'party',
    anchorId: 'lv70-growth',
    badge: 'Lv.70+',
  });

  docs.push({
    id: 'search-party-chocobo-mechanics',
    kind: 'party',
    title: 'Chocobo Forests, White / Black / Fat Chocobo Mechanics',
    subtitle: 'Yellow river crossing, White 500 MP free inn, Black Troia/Baron flight, Fat Chocobo 128×99 + Gysahl Whistle',
    keywords: sanitizeSafeText(
      [
        'chocobo forest village yellow white 500 mp black baron troia fat chocobo gysahl greens whistle 128 storage lunar whale',
        ...CHOCOBO_MECHANICS.map((c) => `${c.kind} ${c.locations} ${c.effect} ${c.rules}`),
      ].join(' '),
    ),
    view: 'party',
    anchorId: 'chocobo-mechanics',
    badge: 'Chocobo',
  });

  docs.push({
    id: 'search-party-developers-office',
    kind: 'party',
    title: "Dwarven Castle Developer's Office (Pixel Remaster Plaque & Classic Staff Room)",
    subtitle: `Pixel Remaster plaque: "${DEVELOPERS_OFFICE_DELTA.prPlaque}" · Classic 7 staff joke battles, Lustful Lali-ho & 3D Reach Augment`,
    keywords: sanitizeSafeText(
      [
        "developers office developer's office 1991 plaque lali-ho pub dwarven castle removed pr lustful lali-ho reach augment mopingway nobuo uematsu hironobu sakaguchi",
        DEVELOPERS_OFFICE_DELTA.location,
        DEVELOPERS_OFFICE_DELTA.prPlaque,
        DEVELOPERS_OFFICE_DELTA.legacySideRooms,
        DEVELOPERS_OFFICE_DELTA.remake3dNote,
        ...DEVELOPERS_OFFICE_DELTA.legacyStaffBattles.map((b) => `${b.name} ${b.hp} ${b.note}`),
      ].join(' '),
    ),
    view: 'party',
    anchorId: 'developers-office',
    badge: 'Secret Room',
  });

  docs.push({
    id: 'search-party-augments-3d-catalog',
    kind: 'party',
    title: '39-Augment 3D Remake List (Lv.71+ Stat Bonuses)',
    subtitle: 'All 39 obtainable 3D Augments, inheritance thresholds, Dualcast/Bless/Eye Gouge stat bonus notes & NG+ carry-over',
    keywords: sanitizeSafeText(
      [
        '39 augments 3d remake ds list catalog dualcast bless eye gouge stat bonus',
        ...AUGMENTS_3D_CATALOG.map((a) => `${a.name} ${a.statBonus}`),
      ].join(' '),
    ),
    spoilerKeywords: 'FuSoYa Giant of Babil',
    view: 'party',
    anchorId: 'augments-3d',
    badge: '39 Augments',
  });

  for (const aug of AUGMENTS_3D_CATALOG) {
    docs.push({
      id: `search-augment-${aug.id}`,
      kind: 'party',
      title: `3D Augment #${String(aug.num).padStart(2, '0')}: ${aug.name}`,
      subtitle: `${aug.type} · Lv.71+: ${aug.statBonus}${aug.missable ? ' · MISSABLE' : ''}`,
      keywords: sanitizeSafeText(
        `3d remake augment ${aug.name} ${aug.type} ${aug.source} ${aug.effect} ${aug.statBonus} ${aug.missableDetail} ${aug.romVerifiedCorrection ? 'rom verified correction' : ''}`,
      ),
      ...(aug.spoilerSource ? { spoilerKeywords: aug.spoilerSource } : {}),
      view: 'party',
      anchorId: aug.id,
      badge: '3D Augment',
    });
  }

  docs.push({
    id: 'search-party-namingway-13-steps',
    kind: 'party',
    title: 'Namingway 13-Step Sidequest (3D Remake)',
    subtitle: 'Namingway -> Mappingway -> Puddingway -> Mopingway -> Going-my-Way',
    keywords: [
      'namingway 3d remake augment rainbow pudding safe travel',
      ...NAMINGWAY_STEPS.map((s) => `${s.name} ${s.location} ${s.reward}`),
    ].join(' '),
    view: 'party',
    anchorId: 'namingway-quest',
    badge: '3D Remake',
  });

  // 8. All 30 Achievements & 8 Edition Deltas
  for (const ach of ACHIEVEMENTS) {
    docs.push({
      id: `search-ach-${ach.id}`,
      kind: 'achievement',
      title: sanitizeSafeText(ach.name),
      ...(ach.spoilerName ? { spoilerTitle: ach.spoilerName } : {}),
      subtitle: `${ach.psGrade}${ach.xboxGamerscore !== null ? ` · ${ach.xboxGamerscore}G` : ' · PS4/Steam Only'} · ${sanitizeSafeText(ach.description)}`,
      keywords: sanitizeSafeText(
        [
          ach.name,
          ach.psGrade,
          ach.description,
          ach.category,
          ach.howToUnlock,
          ach.missable ? 'missable' : '',
          'trophy achievement steam ps4 xbox gamerscore',
        ]
          .filter(Boolean)
          .join(' '),
      ),
      ...(ach.spoilerName
        ? {
            spoilerKeywords:
              ach.id === 'ach-the-lights-chosen'
                ? 'Paladin Mt Ordeals became a paladin'
                : ach.id === 'ach-to-the-blue-planet'
                  ? 'Zeromus Lunar Subterrane B12'
                  : ach.spoilerName,
          }
        : ach.id === 'ach-rematch'
          ? { spoilerKeywords: 'Giant of Babel Elemental Lords Rematch' }
          : ach.id === 'ach-power-unleashed'
            ? { spoilerKeywords: 'Lunar Subterrane Dark Bahamut Ragnarok' }
            : {}),
      view: 'achievements',
      anchorId: ach.id,
      badge: ach.psGrade,
    });
  }

  for (const delta of EDITION_DELTAS) {
    docs.push({
      id: `search-delta-${delta.id}`,
      kind: 'achievement',
      title: `Edition Delta: ${sanitizeSafeText(delta.topic)}`,
      subtitle: 'Pixel Remaster vs. 3D Remake vs. PSP Complete Collection',
      keywords: sanitizeSafeText(
        `${delta.topic} ${delta.pixelRemaster} ${delta.remake3d} ${delta.pspComplete} edition difference 3d remake ds psp complete collection cave of trials lunar ruins interlude reversal gas augment`,
      ),
      ...(delta.spoilerPspComplete ? { spoilerKeywords: delta.spoilerPspComplete } : {}),
      view: 'achievements',
      anchorId: delta.id,
      badge: 'Editions',
    });
  }

  // 9. Optional Legacy (GBA/PSP) & 3D Remake Bonus Content Guide (via lightweight legacyBonusMeta.ts)
  for (const entry of LEGACY_BONUS_SEARCH_SUMMARIES) {
    docs.push({
      id: entry.id,
      kind: 'legacy-bonus',
      title: sanitizeSafeText(entry.title),
      ...(entry.spoilerTitle ? { spoilerTitle: entry.spoilerTitle } : {}),
      subtitle: sanitizeSafeText(entry.subtitle),
      keywords: sanitizeSafeText(entry.keywords),
      ...(entry.spoilerKeywords ? { spoilerKeywords: entry.spoilerKeywords } : {}),
      view: 'legacy-bonus',
      anchorId: entry.anchorId,
      badge: entry.badge,
    });
  }

  return docs;
}

export const SEARCH_DOCUMENTS: readonly SearchDocument[] = buildDocuments();

interface IndexedEntry {
  doc: SearchDocument;
  resolved: SearchDocument;
  titleLower: string;
  subtitleLower: string;
  haystack: string;
}

const indexCache: {
  safe?: readonly IndexedEntry[];
  full?: readonly IndexedEntry[];
} = {};

const quickJumpCache: {
  safe?: readonly SearchDocument[];
  full?: readonly SearchDocument[];
} = {};

function getIndexed(spoilerSafe: boolean): readonly IndexedEntry[] {
  const key = spoilerSafe ? 'safe' : 'full';
  const cached = indexCache[key];
  if (cached) return cached;

  const built: IndexedEntry[] = SEARCH_DOCUMENTS.map((doc) => {
    const resolvedTitle = !spoilerSafe && doc.spoilerTitle ? doc.spoilerTitle : doc.title;
    const resolved: SearchDocument =
      resolvedTitle === doc.title ? doc : { ...doc, title: resolvedTitle };
    const titleLower = resolvedTitle.toLowerCase();
    const subtitleLower = doc.subtitle.toLowerCase();
    const extraSpoiler = !spoilerSafe && doc.spoilerKeywords ? ` ${doc.spoilerKeywords}` : '';
    const haystack = `${titleLower} ${subtitleLower} ${doc.keywords.toLowerCase()}${extraSpoiler.toLowerCase()}`;
    return { doc, resolved, titleLower, subtitleLower, haystack };
  });

  indexCache[key] = built;
  return built;
}

function getQuickJumps(spoilerSafe: boolean): readonly SearchDocument[] {
  const key = spoilerSafe ? 'safe' : 'full';
  const cached = quickJumpCache[key];
  if (cached) return cached;

  const byId = new Map<string, SearchDocument>();
  for (const entry of getIndexed(spoilerSafe)) {
    byId.set(entry.doc.id, entry.resolved);
  }
  const picks: SearchDocument[] = [];
  for (const id of QUICK_JUMP_IDS) {
    const match = byId.get(id);
    if (match) picks.push(match);
  }
  quickJumpCache[key] = picks;
  return picks;
}

export function searchGuide(
  query: string,
  spoilerSafe: boolean,
  limit = 24,
): SearchDocument[] {
  const cap = Math.max(1, limit);
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return getQuickJumps(spoilerSafe).slice(0, cap);
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const indexed = getIndexed(spoilerSafe);
  const scored: { item: SearchDocument; score: number }[] = [];

  for (const entry of indexed) {
    let matchedAll = true;
    for (const token of tokens) {
      if (!entry.haystack.includes(token)) {
        matchedAll = false;
        break;
      }
    }
    if (!matchedAll) continue;

    let score = 0;
    if (entry.titleLower === normalized) score += 100;
    else if (entry.titleLower.startsWith(normalized)) score += 60;
    else if (entry.titleLower.includes(normalized)) score += 40;
    if (entry.subtitleLower.includes(normalized)) score += 20;

    for (const token of tokens) {
      if (entry.titleLower.includes(token)) score += 15;
      else if (entry.subtitleLower.includes(token)) score += 8;
      else score += 4;
    }

    scored.push({ item: entry.resolved, score });
  }

  scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  return scored.slice(0, cap).map((entry) => entry.item);
}
