import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

async function loadTsModule(relPath) {
  const result = await esbuild.build({
    entryPoints: [path.join(root, relPath)],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    target: 'node20',
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

const [
  walkthroughMod,
  bestiaryMod,
  bestiaryMetaMod,
  itemsMod,
  magicMod,
  chestsPartyMod,
  achMod,
  progressMod,
  legacyBonusMod,
  legacyBonusMetaMod,
  legacyBonusStorageMod,
] = await Promise.all([
  loadTsModule('src/data/walkthrough.ts'),
  loadTsModule('src/data/bestiary.ts'),
  loadTsModule('src/data/bestiaryMeta.ts'),
  loadTsModule('src/data/itemsEncyclopedia.ts'),
  loadTsModule('src/data/magicAndShops.ts'),
  loadTsModule('src/data/chestsAndParty.ts'),
  loadTsModule('src/data/achievementsAndEditions.ts'),
  loadTsModule('src/data/progressIds.ts'),
  loadTsModule('src/data/legacyBonus.ts'),
  loadTsModule('src/data/legacyBonusMeta.ts'),
  loadTsModule('src/lib/legacyBonusStorage.ts'),
]);

const {
  WALKTHROUGH_STEPS,
  WALKTHROUGH_BY_ID,
  TOTAL_CHESTS,
  TOTAL_HIDDEN_ITEMS,
  TOTAL_MISSABLE_CHESTS,
} = walkthroughMod;
const { BESTIARY, BESTIARY_BY_NO, MISSABLE_BESTIARY_COUNT } = bestiaryMod;
const { BESTIARY_COUNT, BESTIARY_SUMMARY_ROWS, BESTIARY_SPOILER_NAMES } = bestiaryMetaMod;
const { ITEMS_ENCYCLOPEDIA, ITEMS_BY_ID } = itemsMod;
const { MAGIC_SPELLS, SPELL_BY_ID, TOWN_SHOPS, TOWN_SHOP_BY_ID, CHARACTER_LEARNSETS } = magicMod;
const {
  CHEST_LOCATIONS,
  CHEST_LOCATION_BY_ID,
  PARTY_MEMBERS,
  PARTY_MEMBER_BY_ID,
  NAMINGWAY_STEPS,
  LV70_STAT_GROWTH,
  CHOCOBO_MECHANICS,
  DEVELOPERS_OFFICE_DELTA,
  AUGMENTS_3D_CATALOG,
} = chestsPartyMod;
const { ACHIEVEMENTS, ACHIEVEMENT_BY_ID, EDITION_DELTAS } = achMod;
const {
  ALL_PROGRESS_IDS,
  PROGRESS_ID_SET,
  PROGRESS_LABEL_BY_ID,
  TOTAL_TRACKABLES,
  getProgressLabel,
  getPlaystyleIds,
} = progressMod;

const SAFE_KEY_PATTERN = /^[a-z0-9][a-z0-9_-]{0,63}$/;

// 0. Cold-Load Hygiene: core/search modules must NEVER statically import heavy encyclopedia or legacyBonus datasets
for (const relFile of ['src/data/progressIds.ts', 'src/lib/search.ts']) {
  const src = fs.readFileSync(path.join(root, relFile), 'utf8');
  assert.ok(
    !/from\s+['"][^'"]*\/bestiary(?:\.ts)?['"]/.test(src) &&
      !/from\s+['"]\.\/bestiary(?:\.ts)?['"]/.test(src),
    `Cold-load violation: ${relFile} must NOT statically import bestiary.ts (use bestiaryMeta.ts)!`,
  );
  assert.ok(
    !/from\s+['"][^'"]*itemsEncyclopedia(?:\.ts)?['"]/.test(src),
    `Cold-load violation: ${relFile} must NOT statically import itemsEncyclopedia.ts!`,
  );
}
for (const relFile of [
  'src/data/progressIds.ts',
  'src/lib/search.ts',
  'src/App.tsx',
  'src/components/views/LunarHubView.tsx',
]) {
  const src = fs.readFileSync(path.join(root, relFile), 'utf8');
  assert.ok(
    !/from\s+['"][^'"]*legacyBonus(?:\.ts)?['"]/.test(src),
    `Cold-load violation: ${relFile} must NOT statically import legacyBonus.ts (use legacyBonusMeta.ts)!`,
  );
  assert.ok(
    !/from\s+['"][^'"]*LegacyBonusView(?:\.tsx)?['"]/.test(src),
    `Cold-load violation: ${relFile} must NOT statically import LegacyBonusView.tsx!`,
  );
}

// 1. Bestiary: exact 197 sequential entries (#001 -> #197), exact 29 missable, 2 flee-caution, 40 bosses,
//    1:1 bestiaryMeta parity, separated elementalResistances vs statusImmunities
assert.equal(BESTIARY.length, 197, `Expected 197 bestiary entries, got ${BESTIARY.length}`);
assert.equal(BESTIARY_COUNT, 197, `Expected BESTIARY_COUNT=197, got ${BESTIARY_COUNT}`);
assert.equal(
  BESTIARY_SUMMARY_ROWS.length,
  BESTIARY.length,
  `BESTIARY_SUMMARY_ROWS length (${BESTIARY_SUMMARY_ROWS.length}) != BESTIARY.length`,
);
assert.equal(MISSABLE_BESTIARY_COUNT, 29, `Expected MISSABLE_BESTIARY_COUNT=29`);

const STATUS_ONLY_RE =
  /\b(KO|Silence|Sleep|Paralyze|Blind|Poison|Petrify|Confuse|Mini|Toad|Berserk|Gradual Petrification)\b/;
const ELEMENT_ONLY_RE = /\b(Fire|Ice|Lightning|Earth|Wind|Holy|Darkness|Projectile)\b/;

const EXPECTED_MISSABLE_NOS = [
  '061', '062', '063', '064', '065', '066', '067', '068', '069', '070', // 10 Tower of Zot
  '087', '088', '090', '093', '095', '096', '097', '099', '101', '105', // 5 Babel Underworld + 5 Babel Overworld/Trap
  '135', '136', '137', '138', '139', '140', '141', // 7 Awakened Colossus (Giant of Babel)
  '171', // Calcobrena (kill-order)
  '176', // Barnabas-Z (kill-order)
];
const EXPECTED_FLEE_CAUTION_NOS = ['021', '036'];

const actualMissableNos = [];
const actualFleeCautionNos = [];
let bossCount = 0;
let totalBestiaryDrops = 0;

for (let i = 0; i < 197; i += 1) {
  const expectedNo = String(i + 1).padStart(3, '0');
  const entry = BESTIARY[i];
  const [metaNo, metaId, metaName, metaMissable, metaRare] = BESTIARY_SUMMARY_ROWS[i];

  assert.equal(entry.no, expectedNo, `Bestiary index ${i} expected #${expectedNo}, got #${entry.no}`);
  assert.equal(entry.id, `bestiary-${expectedNo}`, `Bestiary #${expectedNo} id mismatch`);
  assert.equal(BESTIARY_BY_NO[expectedNo], entry, `BESTIARY_BY_NO missing #${expectedNo}`);

  // 1:1 bestiaryMeta parity
  assert.equal(metaNo, entry.no, `bestiaryMeta[${i}] no mismatch`);
  assert.equal(metaId, entry.id, `bestiaryMeta[${i}] id mismatch`);
  assert.equal(metaName, entry.name, `bestiaryMeta[${i}] name mismatch`);
  assert.equal(metaMissable, Boolean(entry.isMissable), `bestiaryMeta[${i}] isMissable mismatch`);
  assert.equal(metaRare, Boolean(entry.isRare), `bestiaryMeta[${i}] isRare mismatch`);
  if (entry.spoilerName) {
    assert.equal(
      BESTIARY_SPOILER_NAMES[entry.id],
      entry.spoilerName,
      `BESTIARY_SPOILER_NAMES mismatch on ${entry.id}`,
    );
  }

  for (const field of ['exp', 'gil']) {
    assert.ok(
      typeof entry[field] === 'number' && Number.isInteger(entry[field]) && entry[field] >= 0,
      `Bestiary #${expectedNo} invalid integer ${field}: ${entry[field]}`,
    );
  }
  for (const field of ['name', 'hp', 'locations', 'weaknesses', 'elementalResistances', 'statusImmunities', 'notes']) {
    assert.ok(
      typeof entry[field] === 'string' && entry[field].trim().length > 0,
      `Bestiary #${expectedNo} missing non-empty ${field}`,
    );
  }
  assert.ok(
    !STATUS_ONLY_RE.test(entry.elementalResistances),
    `Bestiary #${expectedNo} conflates status into elementalResistances: '${entry.elementalResistances}'`,
  );
  assert.ok(
    !ELEMENT_ONLY_RE.test(entry.statusImmunities),
    `Bestiary #${expectedNo} conflates element into statusImmunities: '${entry.statusImmunities}'`,
  );

  const num = i + 1;
  if (num >= 158) {
    assert.equal(entry.isBoss, true, `Bestiary #${expectedNo} must have isBoss: true`);
    bossCount += 1;
  } else {
    assert.ok(!entry.isBoss, `Normal enemy #${expectedNo} must not have isBoss: true`);
  }

  if (entry.isMissable) {
    actualMissableNos.push(entry.no);
    assert.ok(
      typeof entry.missableCutoff === 'string' && entry.missableCutoff.trim().length > 0,
      `Missable #${expectedNo} missing missableCutoff`,
    );
  }
  if (entry.isFleeCaution) {
    actualFleeCautionNos.push(entry.no);
  }

  assert.ok(Array.isArray(entry.drops), `Bestiary #${expectedNo} drops must be array`);
  for (const drop of entry.drops) {
    assert.ok(typeof drop.item === 'string' && drop.item.trim().length > 0);
    assert.ok(drop.kind === 'drop' || drop.kind === 'steal');
    totalBestiaryDrops += 1;
  }
}

assert.equal(bossCount, 40, `Expected 40 bosses (#158-#197), got ${bossCount}`);
assert.deepEqual(
  actualMissableNos,
  EXPECTED_MISSABLE_NOS,
  `Expected exact 29 missable bestiary entries, got [${actualMissableNos.join(', ')}]`,
);
assert.deepEqual(
  actualFleeCautionNos,
  EXPECTED_FLEE_CAUTION_NOS,
  `Expected exact 2 flee-caution entries (#021, #036), got [${actualFleeCautionNos.join(', ')}]`,
);

// Spot-check critical PR ground truth on Bestiary
assert.equal(BESTIARY_BY_NO['001'].name, 'Goblin');
assert.equal(BESTIARY_BY_NO['007'].name, 'Flying Eyes');
assert.ok(!BESTIARY_BY_NO['103'].isMissable, '#103 Green Dragon is NOT missable in PR (Mystery Egg)');
assert.ok(
  BESTIARY_BY_NO['175'].notes.includes('Reversal Gas is exclusive to the 3D Remake'),
  '#175 Dr. Lugae must distinguish 3D Remake Reversal Gas from Pixel Remaster',
);
assert.ok(
  BESTIARY_BY_NO['175'].drops.some((d) => d.kind === 'drop' && d.item === "Dr. Lugae's Key"),
  "#175 Dr. Lugae must drop Dr. Lugae's Key",
);
assert.ok(
  BESTIARY_BY_NO['157'].drops.some((d) => d.kind === 'drop' && d.item === 'Pink Tail'),
  '#157 Flan Princess must drop Pink Tail',
);
assert.ok(
  BESTIARY_BY_NO['186'].locations.includes('B7'),
  '#186 Lunasaur must be on B7 (Ribbon x2 room)',
);
assert.equal(BESTIARY_BY_NO['190'].spoilerName, 'Dark Bahamut');
assert.equal(BESTIARY_BY_NO['197'].spoilerName, 'Zeromus (True Form)');
assert.equal(BESTIARY_BY_NO['197'].hp, '65,498');
assert.ok(!BESTIARY_BY_NO['197'].name.toLowerCase().includes('zeromus'));

// 2. Items Encyclopedia: comprehensive PR catalog, exact 16 Key Items, 100% bidirectional droppedByNos,
//    zero non-PR bonus items
assert.ok(
  ITEMS_ENCYCLOPEDIA.length >= 140,
  `Expected >= 140 ITEMS_ENCYCLOPEDIA entries, got ${ITEMS_ENCYCLOPEDIA.length}`,
);
const itemCatCounts = { weapon: 0, armor: 0, consumable: 0, 'key-item': 0 };
const seenItemIds = new Set();
const itemByName = new Map();

for (const item of ITEMS_ENCYCLOPEDIA) {
  assert.ok(SAFE_KEY_PATTERN.test(item.id), `Invalid item id format: ${item.id}`);
  assert.ok(!seenItemIds.has(item.id), `Duplicate item id: ${item.id}`);
  seenItemIds.add(item.id);
  assert.equal(ITEMS_BY_ID[item.id], item, `ITEMS_BY_ID missing ${item.id}`);
  assert.ok(!itemByName.has(item.name), `Duplicate item name: ${item.name}`);
  itemByName.set(item.name, item);

  assert.ok(item.category in itemCatCounts, `Invalid item category '${item.category}'`);
  itemCatCounts[item.category] += 1;

  for (const field of ['name', 'subCategory', 'stats', 'cost', 'effect', 'sources']) {
    assert.ok(
      typeof item[field] === 'string' && item[field].trim().length > 0,
      `Item ${item.id} missing non-empty ${field}`,
    );
  }

  const seenNos = new Set();
  for (const no of item.droppedByNos) {
    assert.ok(!seenNos.has(no), `Item ${item.id} duplicate droppedByNos '${no}'`);
    seenNos.add(no);
    const enemy = BESTIARY_BY_NO[no];
    assert.ok(enemy, `Item ${item.id} (${item.name}) unknown bestiary #${no}`);
    assert.ok(
      enemy.drops.some((dr) => dr.item === item.name),
      `Bidirectional mismatch: Item '${item.name}' lists #${no} (${enemy.name}), but #${no}.drops lacks '${item.name}'`,
    );
  }
}

assert.equal(itemCatCounts['key-item'], 16, `Expected EXACTLY 16 PR key items, got ${itemCatCounts['key-item']}`);

// Reverse bidirectional check: every Bestiary drop/steal MUST exist in ITEMS_ENCYCLOPEDIA and link back
for (const enemy of BESTIARY) {
  for (const drop of enemy.drops) {
    const enc = itemByName.get(drop.item);
    assert.ok(
      enc,
      `Bestiary #${enemy.no} (${enemy.name}) drop '${drop.item}' missing from ITEMS_ENCYCLOPEDIA`,
    );
    assert.ok(
      enc.droppedByNos.includes(enemy.no),
      `Reverse bidirectional mismatch: #${enemy.no} drops '${drop.item}', but item.droppedByNos omits '${enemy.no}'`,
    );
  }
}

// Verify zero non-PR GBA/PSP/3D-only or invented items leaked into PR encyclopedia
for (const forbidden of [
  'Megalixir',
  'Lightbringer',
  "Abel's Lance",
  'Godhand',
  'Whyt',
  'Rainbow Pudding',
  'Ninja Mask',
  'Full Moon',
]) {
  assert.ok(!itemByName.has(forbidden), `Non-PR/invalid item '${forbidden}' must NOT appear in PR ITEMS_ENCYCLOPEDIA`);
}

// Gate 0 GameFAQs P0 Equipment & 25 Battle-Usable Weapons Parity Checks
for (const requiredItem of [
  'Black Cowl',
  'Moonring Blade',
  "Dreamer's Harp",
  'Black Belt Gi',
  "Prisoners' Wear",
  'Dark Shield',
  'Dark Helm',
  'Dark Armor',
  'Dark Gloves',
]) {
  assert.ok(itemByName.has(requiredItem), `Required PR item '${requiredItem}' missing from ITEMS_ENCYCLOPEDIA`);
}

const battleUsableWeapons = ITEMS_ENCYCLOPEDIA.filter((it) => Boolean(it.battleCastSpell));
assert.equal(
  battleUsableWeapons.length,
  25,
  `Expected EXACTLY 25 battle-usable spell-casting weapons, got ${battleUsableWeapons.length}`,
);
for (const bw of battleUsableWeapons) {
  assert.equal(bw.category, 'weapon', `battleCastSpell entry '${bw.name}' must be a weapon`);
}

for (const clawName of ['Fire Claw', 'Ice Claw', 'Thunder Claw', 'Fairy Claw', 'Hell Claw', 'Cat Claw']) {
  const claw = itemByName.get(clawName);
  assert.ok(claw, `Missing claw '${clawName}'`);
  assert.ok(claw.stats.includes('ATK 0'), `PR Claw '${clawName}' must have ATK 0, got '${claw.stats}'`);
  assert.ok(claw.users?.includes('Edge'), `PR Claw '${clawName}' must include Edge in users`);
}
assert.ok(itemByName.get('Shuriken').stats.includes('ATK 40'), 'PR Shuriken must be ATK 40');
assert.ok(itemByName.get('Fuma Shuriken').stats.includes('ATK 80'), 'PR Fuma Shuriken must be ATK 80');
assert.ok(itemByName.get('Medusa Arrow').stats.includes('ATK 1'), 'PR Medusa Arrow must be ATK 1');
assert.ok(
  itemByName.get('Black Garb').stats.includes('DEF 24') &&
    itemByName.get('Black Garb').stats.includes('EVA 70') &&
    itemByName.get('Black Garb').users === 'Edge',
  'PR Black Garb must be DEF 24 · EVA 70 · Edge only',
);
assert.ok(
  itemByName.get('Adamant Armor').effect.includes('13') &&
    itemByName.get('Adamant Armor').effect.includes('Berserk'),
  'PR Adamant Armor must note 13 ailments (not Berserk)',
);

// 3. Magic Spells (EXACT 69: 24 White, 24 Black, 15 Summons [11 standard incl. Sylph + 4 secret], 6 Ninjutsu)
//    & EXACT 15 PR Shops
assert.equal(MAGIC_SPELLS.length, 69, `Expected 69 PR spells, got ${MAGIC_SPELLS.length}`);
assert.equal(MAGIC_SPELLS.filter((s) => s.school === 'white').length, 24, 'Expected 24 White spells');
assert.equal(MAGIC_SPELLS.filter((s) => s.school === 'black').length, 24, 'Expected 24 Black spells');
assert.equal(MAGIC_SPELLS.filter((s) => s.school === 'summon').length, 15, 'Expected 15 Summon spells');
assert.equal(MAGIC_SPELLS.filter((s) => s.school === 'ninjutsu').length, 6, 'Expected 6 Ninjutsu spells');

const secretSummons = MAGIC_SPELLS.filter((s) => s.school === 'summon' && s.isSecretSummon);
const standardSummons = MAGIC_SPELLS.filter((s) => s.school === 'summon' && !s.isSecretSummon);
assert.equal(standardSummons.length, 11, `Expected 11 non-secret summons (incl. Sylph), got ${standardSummons.length}`);
assert.equal(secretSummons.length, 4, `Expected 4 secret rare-drop summons, got ${secretSummons.length}`);
assert.deepEqual(
  secretSummons.map((s) => s.name).sort(),
  ['Bomb', 'Cockatrice', 'Goblin', 'Mind Flayer'],
  'Secret summons must be EXACTLY Bomb, Cockatrice, Goblin, Mind Flayer (NOT Sylph!)',
);
assert.equal(
  SPELL_BY_ID['spell-summon-sylph'].isSecretSummon,
  false,
  'Sylph must have isSecretSummon: false (counts toward Summon Master, NOT Summon Collector)',
);
assert.equal(SPELL_BY_ID['spell-black-break'].mp, 12, 'PR Break is 12 MP');
assert.equal(SPELL_BY_ID['spell-black-sleep'].mp, 15, 'PR Sleep is 15 MP');
assert.equal(SPELL_BY_ID['spell-summon-odin'].mp, 45, 'PR Odin is 45 MP');
assert.equal(SPELL_BY_ID['spell-summon-sylph'].mp, 25, 'PR Sylph is 25 MP');

for (const spell of MAGIC_SPELLS) {
  assert.ok(SAFE_KEY_PATTERN.test(spell.id), `Invalid spell id: ${spell.id}`);
  assert.equal(SPELL_BY_ID[spell.id], spell, `SPELL_BY_ID missing ${spell.id}`);
  for (const field of ['name', 'source', 'learners', 'effect']) {
    assert.ok(typeof spell[field] === 'string' && spell[field].trim().length > 0);
  }
}

// Gate 0 Character Learnsets (8 casters)
assert.equal(
  CHARACTER_LEARNSETS.length,
  8,
  `Expected 8 CHARACTER_LEARNSETS entries, got ${CHARACTER_LEARNSETS.length}`,
);
for (const ls of CHARACTER_LEARNSETS) {
  assert.ok(ls.rows.length >= 2, `Learnset ${ls.id} must have >= 2 rows`);
}

assert.equal(TOWN_SHOPS.length, 15, `Expected 15 PR shops, got ${TOWN_SHOPS.length}`);
assert.equal(
  TOWN_SHOP_BY_ID['shop-giant-of-babel'].spoilerTown,
  'Giant of Babel — Inner Path',
  'shop-giant-of-babel must carry spoilerTown for spoiler-free gating',
);
assert.equal(TOWN_SHOP_BY_ID['shop-giant-of-babel'].isMissable, true, 'Colossus Inner Path shop must be isMissable');
const hummingwaySiren = TOWN_SHOP_BY_ID['shop-hummingway-home'].items.find((it) => it.name === 'Siren');
assert.ok(hummingwaySiren && hummingwaySiren.cost === 3000, 'Hummingway Home must sell Siren for 3,000 gil');

for (const shop of TOWN_SHOPS) {
  assert.equal(TOWN_SHOP_BY_ID[shop.id], shop, `TOWN_SHOP_BY_ID missing ${shop.id}`);
  for (const w of shop.weapons) {
    assert.ok(itemByName.has(w.name), `Shop ${shop.town} weapon '${w.name}' missing from ITEMS_ENCYCLOPEDIA`);
  }
  for (const a of shop.armor) {
    assert.ok(itemByName.has(a.name), `Shop ${shop.town} armor '${a.name}' missing from ITEMS_ENCYCLOPEDIA`);
  }
  for (const it of shop.items) {
    assert.ok(itemByName.has(it.name), `Shop ${shop.town} item '${it.name}' missing from ITEMS_ENCYCLOPEDIA`);
  }
}

// 4. Chest Locations: EXACT 30 chest-bearing areas, EXACT 342 chests, 38 missable, 54 hidden items
const chestBearingAreas = CHEST_LOCATIONS.filter((l) => l.chestCount > 0);
const hiddenBearingAreas = CHEST_LOCATIONS.filter((l) => l.hiddenItemCount > 0);
assert.equal(chestBearingAreas.length, 30, `Expected 30 chest-bearing locations, got ${chestBearingAreas.length}`);
assert.equal(hiddenBearingAreas.length, 23, `Expected 23 hidden-item locations, got ${hiddenBearingAreas.length}`);

const totalLocChests = CHEST_LOCATIONS.reduce((sum, l) => sum + l.chestCount, 0);
const totalLocMissChests = CHEST_LOCATIONS.reduce((sum, l) => sum + l.missableChestCount, 0);
const totalLocHidden = CHEST_LOCATIONS.reduce((sum, l) => sum + l.hiddenItemCount, 0);
assert.equal(totalLocChests, 342, `CHEST_LOCATIONS total chests must be 342, got ${totalLocChests}`);
assert.equal(totalLocMissChests, 38, `CHEST_LOCATIONS missable chests must be 38, got ${totalLocMissChests}`);
assert.equal(totalLocHidden, 54, `CHEST_LOCATIONS hidden items must be 54, got ${totalLocHidden}`);
assert.equal(CHEST_LOCATION_BY_ID['loc-tower-of-zot'].missableChestCount, 6);
assert.equal(CHEST_LOCATION_BY_ID['loc-babel-underworld'].missableChestCount, 16);
assert.equal(CHEST_LOCATION_BY_ID['loc-babel-overworld'].missableChestCount, 8);
assert.equal(CHEST_LOCATION_BY_ID['loc-giant-of-babel'].missableChestCount, 8);

for (const loc of CHEST_LOCATIONS) {
  assert.ok(SAFE_KEY_PATTERN.test(loc.id), `Invalid location id: ${loc.id}`);
  assert.equal(CHEST_LOCATION_BY_ID[loc.id], loc);
  assert.ok(WALKTHROUGH_BY_ID[loc.walkthroughStepId], `Location ${loc.id} points to unknown step ${loc.walkthroughStepId}`);
}

// 5. Walkthrough: EXACT 24 sequential stops summing to 342 chests, 38 missable, 54 hidden items
assert.equal(TOTAL_CHESTS, 342);
assert.equal(TOTAL_HIDDEN_ITEMS, 54);
assert.equal(TOTAL_MISSABLE_CHESTS, 38);
assert.equal(WALKTHROUGH_STEPS.length, 24, `Expected 24 walkthrough steps, got ${WALKTHROUGH_STEPS.length}`);

let runningChests = 0;
let runningHidden = 0;
let runningMissChests = 0;
const linkedLocIds = new Set();

for (let i = 0; i < WALKTHROUGH_STEPS.length; i += 1) {
  const step = WALKTHROUGH_STEPS[i];
  assert.equal(step.order, i + 1, `Step ${step.id} expected order ${i + 1}, got ${step.order}`);
  assert.ok(SAFE_KEY_PATTERN.test(step.checkId), `Invalid step checkId: ${step.checkId}`);
  assert.equal(WALKTHROUGH_BY_ID[step.id], step);
  assert.ok(step.directions.length >= 3, `Step ${step.id} needs >= 3 turn-by-turn directions`);

  runningChests += step.chestDelta;
  runningHidden += step.hiddenItemDelta;
  runningMissChests += step.missableChestCount;
  assert.equal(step.cumulativeChests, runningChests, `Step ${step.id} cumulativeChests mismatch`);
  assert.equal(step.cumulativeHiddenItems, runningHidden, `Step ${step.id} cumulativeHiddenItems mismatch`);

  for (const locId of step.linkedChestLocationIds ?? []) {
    assert.ok(CHEST_LOCATION_BY_ID[locId], `Step ${step.id} unknown chest location '${locId}'`);
    assert.ok(!linkedLocIds.has(locId), `Chest location '${locId}' linked on multiple steps`);
    linkedLocIds.add(locId);
  }
  for (const no of step.linkedBestiaryNos ?? []) {
    assert.ok(BESTIARY_BY_NO[no], `Step ${step.id} unknown bestiary #${no}`);
  }
  for (const spId of step.linkedSpellIds ?? []) {
    assert.ok(SPELL_BY_ID[spId], `Step ${step.id} unknown spell '${spId}'`);
  }
  for (const pId of step.linkedPartyIds ?? []) {
    assert.ok(PARTY_MEMBER_BY_ID[pId], `Step ${step.id} unknown party member '${pId}'`);
  }
  for (const aId of step.linkedAchievementIds ?? []) {
    assert.ok(ACHIEVEMENT_BY_ID[aId], `Step ${step.id} unknown achievement '${aId}'`);
  }
  for (const shop of step.inlineShops ?? []) {
    if (shop.targetShopId) {
      assert.ok(TOWN_SHOP_BY_ID[shop.targetShopId], `Step ${step.id} unknown shop '${shop.targetShopId}'`);
    }
  }
  for (const boss of step.bossCards ?? []) {
    assert.ok(BESTIARY_BY_NO[boss.bestiaryNo], `Step ${step.id} bossCard '${boss.id}' unknown #${boss.bestiaryNo}`);
  }
  for (const pickup of step.pickupChecks) {
    assert.ok(SAFE_KEY_PATTERN.test(pickup.id), `Invalid pickup id: ${pickup.id}`);
    assert.ok(pickup.label.trim().length > 0 && pickup.location.trim().length > 0);
  }
}

assert.equal(runningChests, 342, `Walkthrough chests must total 342, got ${runningChests}`);
assert.equal(runningHidden, 54, `Walkthrough hidden items must total 54, got ${runningHidden}`);
assert.equal(runningMissChests, 38, `Walkthrough missable chests must total 38, got ${runningMissChests}`);
assert.equal(
  linkedLocIds.size,
  CHEST_LOCATIONS.length,
  `Every CHEST_LOCATION (${CHEST_LOCATIONS.length}) must be linked once across WALKTHROUGH_STEPS (got ${linkedLocIds.size})`,
);

// 6. Party Members (12 w/ prCommands), Namingway (13), Lv.70+ Growth (5), Chocobo (4), Dev Office, 39 3D Augments
assert.equal(PARTY_MEMBERS.length, 12, `Expected 12 party members, got ${PARTY_MEMBERS.length}`);
assert.equal(PARTY_MEMBERS.filter((m) => m.status === 'final-five').length, 5, 'Expected 5 final-five members');
for (const member of PARTY_MEMBERS) {
  assert.ok(SAFE_KEY_PATTERN.test(member.checkId), `Invalid party checkId: ${member.checkId}`);
  assert.equal(PARTY_MEMBER_BY_ID[member.id], member);
  assert.ok(
    Array.isArray(member.prCommands) && member.prCommands.length >= 1,
    `Party member ${member.id} must define >= 1 structured prCommands entry`,
  );
}
assert.ok(
  PARTY_MEMBER_BY_ID['party-porom'].prCommands.some(
    (c) => c.name.includes('Cry') && c.prMechanics.toLowerCase().includes('flee'),
  ),
  'Porom Cry must document PR flee/escape timer halving',
);
assert.ok(
  PARTY_MEMBER_BY_ID['party-palom'].prCommands.some(
    (c) =>
      c.name.includes('Twincast') &&
      c.prMechanics.includes('74.6% Pyro') &&
      c.prMechanics.includes('25% Comet'),
  ),
  'Palom Twincast must document 74.6% Pyro / 25% Comet',
);

assert.equal(NAMINGWAY_STEPS.length, 13, `Expected 13 Namingway steps, got ${NAMINGWAY_STEPS.length}`);
for (let i = 0; i < 13; i += 1) {
  assert.equal(NAMINGWAY_STEPS[i].step, i + 1);
  assert.ok(NAMINGWAY_STEPS[i].name.trim().length > 0);
  assert.ok(NAMINGWAY_STEPS[i].location.trim().length > 0);
  assert.ok(NAMINGWAY_STEPS[i].reward.trim().length > 0);
}

assert.equal(LV70_STAT_GROWTH.length, 5, `Expected 5 Final-Five Lv.70+ growth tables, got ${LV70_STAT_GROWTH.length}`);
assert.equal(CHOCOBO_MECHANICS.length, 4, `Expected 4 Chocobo mechanic rows, got ${CHOCOBO_MECHANICS.length}`);
assert.equal(DEVELOPERS_OFFICE_DELTA.prPlaque, "Site of the 1991 Developers' Office");
assert.equal(DEVELOPERS_OFFICE_DELTA.legacyStaffBattles.length, 7);

assert.equal(
  AUGMENTS_3D_CATALOG.length,
  39,
  `Expected EXACTLY 39 obtainable 3D Remake Augments, got ${AUGMENTS_3D_CATALOG.length}`,
);
const augByName = new Map(AUGMENTS_3D_CATALOG.map((a) => [a.name, a]));
assert.equal(augByName.get('Dualcast')?.statBonus, 'MP+5, INT+1, SPI+1', 'ROM-verified Dualcast bonus mismatch');
assert.equal(augByName.get('Bless')?.statBonus, 'SPI+1', 'ROM-verified Bless bonus mismatch');
assert.equal(augByName.get('Eye Gouge')?.statBonus, 'SPD+1', 'ROM-verified Eye Gouge bonus mismatch');

// 7. Achievements (30 Steam/PS4: 1P/6G/9S/14B; 29 Xbox = EXACT 1,000G) & Edition Deltas
assert.equal(ACHIEVEMENTS.length, 30, `Expected 30 achievements, got ${ACHIEVEMENTS.length}`);
assert.equal(ACHIEVEMENTS.filter((a) => a.psGrade === 'Platinum').length, 1);
assert.equal(ACHIEVEMENTS.filter((a) => a.psGrade === 'Gold').length, 6);
assert.equal(ACHIEVEMENTS.filter((a) => a.psGrade === 'Silver').length, 9);
assert.equal(ACHIEVEMENTS.filter((a) => a.psGrade === 'Bronze').length, 14);
assert.equal(ACHIEVEMENT_BY_ID['ach-master-of-iv'].xboxGamerscore, null, 'Master of IV must have xboxGamerscore: null');
const xboxEntries = ACHIEVEMENTS.filter((a) => a.xboxGamerscore !== null);
assert.equal(xboxEntries.length, 29, `Expected 29 Xbox achievements, got ${xboxEntries.length}`);
const totalXboxGs = xboxEntries.reduce((sum, a) => sum + a.xboxGamerscore, 0);
assert.equal(totalXboxGs, 1000, `Expected exact 1,000G Xbox Gamerscore, got ${totalXboxGs}G`);
assert.equal(ACHIEVEMENT_BY_ID['ach-field-research-basic'].name, 'Field Research- Basic');
assert.equal(ACHIEVEMENT_BY_ID['ach-field-research-advanced'].name, 'Field Research- Advanced');
assert.equal(ACHIEVEMENT_BY_ID['ach-field-research-professional'].name, 'Field Research- Professional');
assert.ok(
  ACHIEVEMENT_BY_ID['ach-summon-master'].howToUnlock.includes('11') &&
    ACHIEVEMENT_BY_ID['ach-summon-master'].howToUnlock.includes('Sylph'),
  'Summon Master must reflect all 11 non-secret summons including Sylph',
);
assert.ok(
  ACHIEVEMENT_BY_ID['ach-summon-collector'].howToUnlock.includes('4') &&
    !ACHIEVEMENT_BY_ID['ach-summon-collector'].howToUnlock.includes('Sylph'),
  'Summon Collector must reflect ONLY the 4 rare-drop secret summons',
);
assert.ok(EDITION_DELTAS.length >= 6, `Expected >= 6 edition deltas, got ${EDITION_DELTAS.length}`);

// 8. Progress IDs: unique, Firestore-safe keys, <2000 & <=64000 joined chars, 1:1 Hub Parity
assert.equal(PROGRESS_ID_SET.size, ALL_PROGRESS_IDS.length, 'Duplicate IDs in ALL_PROGRESS_IDS');
assert.equal(TOTAL_TRACKABLES, ALL_PROGRESS_IDS.length, 'TOTAL_TRACKABLES mismatch');
assert.deepEqual(getPlaystyleIds('100%'), ALL_PROGRESS_IDS, '1:1 Hub Parity violated');
assert.ok(ALL_PROGRESS_IDS.length < 2000, 'ALL_PROGRESS_IDS exceeds MAX_CHECKED_KEYS 2000');
const joinedLen = ALL_PROGRESS_IDS.join(',').length;
assert.ok(joinedLen <= 64000, `Joined progress IDs length (${joinedLen}) exceeds 64,000`);

for (const id of ALL_PROGRESS_IDS) {
  assert.ok(SAFE_KEY_PATTERN.test(id), `Progress ID '${id}' fails Firestore SAFE_KEY_PATTERN`);
  assert.ok(
    typeof PROGRESS_LABEL_BY_ID[id] === 'string' && PROGRESS_LABEL_BY_ID[id].trim().length > 0,
    `Missing PROGRESS_LABEL_BY_ID for '${id}'`,
  );
  assert.ok(getProgressLabel(id, true).trim().length > 0);
  assert.ok(getProgressLabel(id, false).trim().length > 0);
}
for (const mode of ['story', 'platinum', '100%']) {
  const ids = getPlaystyleIds(mode);
  assert.equal(new Set(ids).size, ids.length, `Duplicate IDs in playstyle '${mode}'`);
}

// 9. Optional Legacy (GBA/PSP) & 3D Remake Bonus Content Isolation Checks
const {
  ALL_LEGACY_BONUS_CHECK_IDS,
  CAVE_OF_TRIALS_FLOORS,
  CAVE_OF_TRIALS_BOSSES,
  LUNAR_RUINS_TRIALS,
  LUNAR_SUMMON_BOSSES,
  INTERLUDE_STOPS,
  GERYON_3D_BOSS,
  PROTO_BABIL_3D_BOSS,
} = legacyBonusMod;
const { ALLOWED_LEGACY_BONUS_IDS } = legacyBonusStorageMod;

assert.equal(TOTAL_TRACKABLES, 438, `Expected 438 untouched Pixel Remaster progress IDs, got ${TOTAL_TRACKABLES}`);
assert.equal(ALL_LEGACY_BONUS_CHECK_IDS.length, 10, 'Expected 10 optional legacy bonus milestone IDs');
assert.deepEqual(
  [...ALLOWED_LEGACY_BONUS_IDS].sort(),
  [...ALL_LEGACY_BONUS_CHECK_IDS].sort(),
  'ALLOWED_LEGACY_BONUS_IDS must match ALL_LEGACY_BONUS_CHECK_IDS 1:1',
);
for (const bonusId of ALL_LEGACY_BONUS_CHECK_IDS) {
  assert.ok(!PROGRESS_ID_SET.has(bonusId), `Legacy bonus ID '${bonusId}' collides with PR progressIds!`);
}
assert.equal(CAVE_OF_TRIALS_FLOORS.length, 8, 'Expected 8 Cave of Trials floors (B1F-B8F)');
assert.equal(CAVE_OF_TRIALS_BOSSES.length, 5, 'Expected 5 Cave of Trials B8F bosses');
assert.equal(LUNAR_RUINS_TRIALS.length, 9, 'Expected 9 Lunar Ruins trials covering all 10 heroes');
assert.equal(LUNAR_SUMMON_BOSSES.length, 9, 'Expected 9 Lunar Summon bosses');
assert.equal(INTERLUDE_STOPS.length, 7, 'Expected 7 linear Interlude stops');
assert.equal(GERYON_3D_BOSS.bestiaryNo, 199);
assert.equal(GERYON_3D_BOSS.hp, 200000);
assert.equal(PROTO_BABIL_3D_BOSS.bestiaryNo, 200);
assert.equal(PROTO_BABIL_3D_BOSS.hp, 400000);
assert.equal(PROTO_BABIL_3D_BOSS.phase2HpThreshold, 120000);

// Verify 1:1 anchor parity between legacyBonusMeta.ts and legacyBonus.ts
const metaAnchors = new Set(legacyBonusMetaMod.LEGACY_BONUS_SEARCH_SUMMARIES.map((m) => m.anchorId));
for (const expectedAnchor of [
  'mysidia-swap',
  'cave-of-trials',
  'golden-toad',
  'lunar-ruins',
  'interlude',
  'remake-3d-ng',
  ...CAVE_OF_TRIALS_BOSSES.map((b) => b.id),
  ...LUNAR_RUINS_TRIALS.map((t) => `trial-${t.order}`),
  ...LUNAR_SUMMON_BOSSES.map((s) => s.id),
  legacyBonusMod.BRACHIORAIDOS_BOSS.id,
  legacyBonusMod.LUNAR_FINAL_SUPERBOSS.id,
  ...legacyBonusMod.INTERLUDE_BOSSES.map((b) => b.id),
  GERYON_3D_BOSS.id,
  PROTO_BABIL_3D_BOSS.id,
]) {
  assert.ok(
    metaAnchors.has(expectedAnchor),
    `legacyBonusMeta.ts missing search summary for anchor '${expectedAnchor}'`,
  );
}

console.log(
  `[audit-data] PASS — 197 Bestiary (29 missable, 2 flee-caution, 40 bosses, ${totalBestiaryDrops} drop/steal links), ${ITEMS_ENCYCLOPEDIA.length} Items (${itemCatCounts.weapon}w/${itemCatCounts.armor}a/${itemCatCounts.consumable}c/${itemCatCounts['key-item']}k, 25 battle-usable weapons, 100% bidirectional), 69 Spells + 8 Learnsets, 15 Shops, 42 Locations (30 chest areas) = 342 chests (38 missable) + 54 hidden across 24 Walkthrough stops, 12 Party w/ prCommands + 5 Lv.70+ Growth + 4 Chocobo + Dev Office + 39 3D Augments + 13 Namingway, 30 Achievements (29 Xbox = 1000G), ${TOTAL_TRACKABLES} Progress IDs (1:1 Hub parity), plus isolated Legacy & 3D Bonus (8F Cave of Trials / 5 bosses, 9 Lunar Trials / 9 Lunar Summons / Brachioraidos & final boss, 7-stop Interlude, 3D NG+ #199 Geryon & #200 Proto-Babil).`,
);
