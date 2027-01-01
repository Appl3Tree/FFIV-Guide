import assert from 'node:assert/strict';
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

const [searchMod, walkthroughMod] = await Promise.all([
  loadTsModule('src/lib/search.ts'),
  loadTsModule('src/data/walkthrough.ts'),
]);

const { SEARCH_DOCUMENTS, searchGuide } = searchMod;
const { WALKTHROUGH_STEPS } = walkthroughMod;

// 1. All 9 SearchDocument kinds populated & zero duplicate document IDs
const kinds = new Set(SEARCH_DOCUMENTS.map((d) => d.kind));
assert.deepEqual(
  [...kinds].sort(),
  [
    'achievement',
    'bestiary',
    'chest',
    'item',
    'legacy-bonus',
    'party',
    'shop',
    'spell',
    'walkthrough',
  ],
  'SEARCH_DOCUMENTS must span all 9 SearchDocument kinds',
);

const seenIds = new Set();
for (const doc of SEARCH_DOCUMENTS) {
  assert.ok(doc.id && !seenIds.has(doc.id), `Duplicate or empty search doc id: ${doc.id}`);
  seenIds.add(doc.id);
  assert.ok(doc.title.trim().length > 0, `Empty title on ${doc.id}`);
  assert.ok(doc.subtitle.trim().length > 0, `Empty subtitle on ${doc.id}`);
  assert.ok(doc.keywords.trim().length > 0, `Empty keywords on ${doc.id}`);
  assert.ok(doc.anchorId && doc.anchorId.trim().length > 0, `Missing anchorId on ${doc.id}`);
}

// 2. ZERO protected spoiler leaks in spoilerSafe=true search fields AND walkthrough safe prose
const PROTECTED_SPOILER_TERMS = [
  'Zeromus',
  'Zemus',
  'FuSoYa',
  'Giant of Babel',
  'Giant of Babil',
  'Lunar Subterrane',
  'Dark Bahamut',
  'Paladin',
  "Cecil's brother",
  'Cecil’s brother',
];

for (const doc of SEARCH_DOCUMENTS) {
  const safeCombined = `${doc.title} ${doc.subtitle} ${doc.keywords}`.toLowerCase();
  for (const term of PROTECTED_SPOILER_TERMS) {
    assert.ok(
      !safeCombined.includes(term.toLowerCase()),
      `SPOILER LEAK in SEARCH_DOCUMENTS safe text '${doc.id}': found '${term}'`,
    );
  }
}

for (const step of WALKTHROUGH_STEPS) {
  const safeProse = [
    step.actTitle,
    step.title,
    step.location,
    step.summary,
    step.partyChangeNote ?? '',
    ...Object.values(step.editionDirections ?? {}).flat(),
    ...step.directions,
    ...step.pickupChecks.map((p) => `${p.label} ${p.location} ${p.note ?? ''}`),
    ...(step.bossCards ?? []).map((b) => `${b.name} ${b.tactics} ${b.killMoveWarning}`),
    step.gate ? `${step.gate.title} ${step.gate.warning}` : '',
  ]
    .join(' ')
    .toLowerCase();

  for (const term of PROTECTED_SPOILER_TERMS) {
    assert.ok(
      !safeProse.includes(term.toLowerCase()),
      `SPOILER LEAK in walkthrough safe prose '${step.id}': found '${term}'`,
    );
  }
}

// 3. Every protected spoiler query MUST return 0 hits when spoilerSafe=true and >= 1 hit when spoilerSafe=false
for (const secretQuery of [
  'Zeromus',
  'Zemus',
  'FuSoYa',
  'Giant of Babel',
  'Giant of Babil',
  'Lunar Subterrane',
  'Dark Bahamut',
  'Paladin',
]) {
  const safeHits = searchGuide(secretQuery, true);
  assert.equal(
    safeHits.length,
    0,
    `Expected 0 results for '${secretQuery}' in spoilerSafe=true, got ${safeHits.length} (${safeHits[0]?.id ?? ''})`,
  );
  const fullHits = searchGuide(secretQuery, false);
  assert.ok(
    fullHits.length > 0,
    `Expected >= 1 result for '${secretQuery}' in spoilerSafe=false, got 0`,
  );
}

for (const zeroSafeQuery of ["Cecil's brother", 'Cecil’s brother']) {
  const hits = searchGuide(zeroSafeQuery, true);
  assert.equal(
    hits.length,
    0,
    `Expected 0 results for '${zeroSafeQuery}' in spoilerSafe=true, got ${hits.length}`,
  );
}

// Verify exact title swapping between spoilerSafe=true and spoilerSafe=false
const safeFinal = searchGuide('Final Lunar Sovereign', true).find((d) => d.anchorId === 'bestiary-197');
assert.ok(safeFinal, 'Missing bestiary-197 in safe search');
assert.equal(safeFinal.title, '#197 Final Lunar Sovereign (True Form)');
const fullFinal = searchGuide('Zeromus', false).find((d) => d.anchorId === 'bestiary-197');
assert.ok(fullFinal, 'Missing bestiary-197 in full search');
assert.equal(fullFinal.title, '#197 Zeromus (True Form)');

const safeElder = searchGuide('Lunar Elder', true).find((d) => d.anchorId === 'party-fusoya');
assert.ok(safeElder && !safeElder.title.includes('FuSoYa'));
const fullElder = searchGuide('FuSoYa', false).find((d) => d.anchorId === 'party-fusoya');
assert.ok(fullElder && fullElder.title === 'FuSoYa');

// 4. Empty & whitespace queries return curated quick jumps spanning multiple kinds and respecting spoilerSafe & limit
const safeQuick = searchGuide('', true, 24);
const wsQuick = searchGuide('   ', true, 24);
assert.ok(safeQuick.length >= 12 && safeQuick.length <= 24);
assert.deepEqual(wsQuick, safeQuick, 'Whitespace query must match empty quick jumps');
assert.equal(searchGuide('', true, 6).length, 6, 'Empty query must respect limit');
assert.equal(
  safeQuick.find((r) => r.anchorId === 'bestiary-197')?.title,
  '#197 Final Lunar Sovereign (True Form)',
  'Quick jumps must respect spoilerSafe=true',
);
assert.equal(
  searchGuide('', false, 24).find((r) => r.anchorId === 'bestiary-197')?.title,
  '#197 Zeromus (True Form)',
  'Quick jumps must reveal spoilerTitle when spoilerSafe=false',
);

// 5. High-recall player queries across ALL 8 kinds under spoilerSafe=true
const REQUIRED_RECALL = [
  ['Tower of Zot', 'step-15-tower-of-zot'],
  ['Magnetic Cavern', 'step-14-magnetic-cavern'],
  ['Calcobrena', 'bestiary-171'],
  ['Barnabas-Z', 'bestiary-176'],
  ['Flan Princess', 'bestiary-157'],
  ['Dr. Lugae', 'bestiary-175'],
  ['Ragnarok', 'item-weapon-ragnarok'],
  ['Excalibur', 'item-weapon-excalibur'],
  ['Adamant Armor', 'item-armor-adamant-armor'],
  ['Pink Tail', 'item-key-pink-tail'],
  ['Knife', 'item-weapon-knife'],
  ['Ribbon', 'item-armor-ribbon'],
  ['Siren', 'item-consumable-siren'],
  ['Bahamut', 'spell-summon-bahamut'],
  ['Sylph', 'spell-summon-sylph'],
  ['Hummingway Home', 'shop-hummingway-home'],
  ['Sylvan Cave', 'loc-sylvan-cave'],
  ['Edge', 'party-edge'],
  ['Brachioraidos', 'boss-brachioraidos'],
  ['Geryon', 'boss-3d-geryon'],
  ['Proto-Babil', 'boss-3d-proto-babil'],
  ['Storm Dragon', 'cot-boss-storm-dragon'],
  ['Lunar Odin', 'lunar-summon-odin'],
  ['Interlude', 'interlude'],
  ['Hypnocrown', 'cave-of-trials'],
  ['Nirvana', 'lunar-ruins'],
  ['Namingway', 'namingway-quest'],
  ['Black Cowl', 'item-armor-black-cowl'],
  ['Moonring Blade', 'item-weapon-moonring-blade'],
  ['Battle-Usable', 'battle-usable-weapons'],
  ['Character Spell Learnsets', 'character-learnsets'],
  ['Twincast', 'command-mechanics'],
  ["Developers' Office", 'developers-office'],
  ['Fat Chocobo', 'chocobo-mechanics'],
  ['Lv.70', 'lv70-growth'],
  ['Dualcast', 'aug-09-dualcast'],
  ['Eye Gouge', 'aug-35-eye-gouge'],
  ['Summon Collector', 'ach-summon-collector'],
  ['Field Research- Professional', 'ach-field-research-professional'],
  ['Reversal Gas', 'delta-dr-lugae'],
];

for (const [query, expectedAnchor] of REQUIRED_RECALL) {
  const hits = searchGuide(query, true, 30);
  assert.ok(
    hits.some((h) => h.anchorId === expectedAnchor),
    `Player query '${query}' failed to recall anchor '${expectedAnchor}'`,
  );
}

// Verify Zeromus EG spoiler toggle cleanly switches title
const fullEg = searchGuide('Zeromus EG', false).find((d) => d.anchorId === 'boss-lunar-final-eg');
assert.ok(fullEg && fullEg.title.includes('Zeromus EG'), 'Missing Zeromus EG in full search');
const safeEg = searchGuide('True Lunar Final Boss', true).find(
  (d) => d.anchorId === 'boss-lunar-final-eg',
);
assert.ok(
  safeEg && !safeEg.title.toLowerCase().includes('zeromus'),
  'True Lunar Final Boss (EG) must stay redacted in spoilerSafe=true',
);

console.log(
  `[audit-search] PASS — ${SEARCH_DOCUMENTS.length} indexed documents across all 9 kinds, zero spoiler leaks in spoilerSafe=true, all ${REQUIRED_RECALL.length} player queries & spoiler toggles verified.`,
);
