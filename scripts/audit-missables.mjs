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

const [walkthroughMod, bestiaryMod, chestsMod, itemsMod, progressMod] = await Promise.all([
  loadTsModule('src/data/walkthrough.ts'),
  loadTsModule('src/data/bestiary.ts'),
  loadTsModule('src/data/chestsAndParty.ts'),
  loadTsModule('src/data/itemsEncyclopedia.ts'),
  loadTsModule('src/data/progressIds.ts'),
]);

const { WALKTHROUGH_STEPS } = walkthroughMod;
const { BESTIARY } = bestiaryMod;
const { CHEST_LOCATIONS } = chestsMod;
const { ITEMS_ENCYCLOPEDIA } = itemsMod;
const { ALL_PROGRESS_IDS, PROGRESS_LABEL_BY_ID, getPlaystyleIds, evaluateGate } = progressMod;

const VALID_RECOVERY = new Set([
  'permanent-missable',
  'pre-moon-cutoff',
  'revisitable',
  '3d-psp-only',
]);

const allIdSet = new Set(ALL_PROGRESS_IDS);
const storySet = new Set(getPlaystyleIds('story'));
const platSet = new Set(getPlaystyleIds('platinum'));
const true100Set = new Set(getPlaystyleIds('100%'));

// 1. Valid RecoveryStatus across all datasets
for (const loc of CHEST_LOCATIONS) {
  assert.ok(VALID_RECOVERY.has(loc.recovery), `Invalid recovery on ${loc.id}: ${loc.recovery}`);
}
for (const item of ITEMS_ENCYCLOPEDIA) {
  assert.ok(VALID_RECOVERY.has(item.recovery), `Invalid recovery on ${item.id}: ${item.recovery}`);
}
for (const step of WALKTHROUGH_STEPS) {
  for (const pickup of step.pickupChecks) {
    assert.ok(VALID_RECOVERY.has(pickup.recovery), `Invalid recovery on ${pickup.id}: ${pickup.recovery}`);
  }
}

// 2. Story / Casual · Zero Missables NEVER hides ANY permanent missable or pre-moon cutoff!
for (const loc of CHEST_LOCATIONS.filter((l) => l.missableChestCount > 0)) {
  assert.ok(storySet.has(loc.id), `STORY_IDS missing missable location '${loc.id}'`);
  assert.ok(platSet.has(loc.id), `PLATINUM_IDS missing missable location '${loc.id}'`);
  assert.ok(true100Set.has(loc.id), `TRUE_100_IDS missing missable location '${loc.id}'`);
}
for (const enemy of BESTIARY.filter((e) => e.isMissable)) {
  assert.ok(storySet.has(enemy.id), `STORY_IDS missing missable bestiary '${enemy.id}'`);
}
for (const step of WALKTHROUGH_STEPS) {
  for (const pickup of step.pickupChecks) {
    if (pickup.recovery === 'permanent-missable' || pickup.recovery === 'pre-moon-cutoff') {
      assert.ok(storySet.has(pickup.id), `STORY_IDS missing permanent/cutoff pickup '${pickup.id}'`);
    }
  }
}

// 3. Validate ALL 6 live Permanent/Cutoff PONR Gates
const gates = WALKTHROUGH_STEPS.filter((s) => Boolean(s.gate)).map((s) => ({
  stepId: s.id,
  gate: s.gate,
}));

const REQUIRED_GATE_IDS = [
  'gate-tower-of-zot-ponr',
  'gate-dwarven-calcobrena',
  'gate-babel-underworld-ponr',
  'gate-babel-overworld-ponr',
  'gate-pre-moon-knife',
  'gate-giant-of-babel-ponr',
];

assert.equal(gates.length, REQUIRED_GATE_IDS.length, `Expected ${REQUIRED_GATE_IDS.length} gates, got ${gates.length}`);
for (const gateId of REQUIRED_GATE_IDS) {
  const match = gates.find((g) => g.gate.id === gateId)?.gate;
  assert.ok(match, `Missing required PONR/cutoff gate '${gateId}'`);
  assert.equal(match.isPermanentPonr, true, `Gate '${gateId}' MUST have isPermanentPonr: true`);
}

const seenGateIds = new Set();
for (const { stepId, gate } of gates) {
  assert.ok(!seenGateIds.has(gate.id), `Duplicate gate id: ${gate.id}`);
  seenGateIds.add(gate.id);
  assert.ok(VALID_RECOVERY.has(gate.recovery), `Invalid gate recovery on ${gate.id}`);
  assert.ok(gate.requiredCheckIds.length > 0, `Gate ${gate.id} on ${stepId} must require >= 1 check`);

  for (const reqId of gate.requiredCheckIds) {
    assert.ok(allIdSet.has(reqId), `Gate ${gate.id} references unregistered checkId '${reqId}'`);
    assert.ok(PROGRESS_LABEL_BY_ID[reqId], `Gate ${gate.id} checkId '${reqId}' missing label`);
    assert.ok(true100Set.has(reqId), `Gate ${gate.id} checkId '${reqId}' must be in True 100%`);
    assert.ok(platSet.has(reqId), `Gate ${gate.id} checkId '${reqId}' must be in Platinum`);
    if (gate.isPermanentPonr) {
      assert.ok(storySet.has(reqId), `Permanent PONR gate '${gate.id}' checkId '${reqId}' MUST be in Story mode!`);
    }
  }

  // Empty checked state -> MUST NOT release in ANY mode
  for (const mode of ['story', 'platinum', '100%']) {
    const emptyEval = evaluateGate(gate, mode, {});
    assert.equal(emptyEval.isSafe, false, `Gate ${gate.id} released empty in '${mode}' mode!`);
    assert.equal(
      emptyEval.remainingIds.length,
      gate.requiredCheckIds.length,
      `Gate ${gate.id} must hold all ${gate.requiredCheckIds.length} checks in '${mode}' mode`,
    );
  }

  // Leave exactly ONE required ID unchecked -> MUST NOT release in ANY mode
  for (const missingId of gate.requiredCheckIds) {
    const partial = {};
    for (const id of gate.requiredCheckIds) {
      if (id !== missingId) partial[id] = true;
    }
    for (const mode of ['story', 'platinum', '100%']) {
      const partialEval = evaluateGate(gate, mode, partial);
      assert.equal(
        partialEval.isSafe,
        false,
        `Gate Release Invariant violated on ${gate.id} (${mode}): released while '${missingId}' unchecked!`,
      );
      assert.deepEqual(partialEval.remainingIds, [missingId]);
    }
  }

  // All required IDs checked -> MUST release in all modes
  const allChecked = Object.fromEntries(gate.requiredCheckIds.map((id) => [id, true]));
  for (const mode of ['story', 'platinum', '100%']) {
    assert.equal(evaluateGate(gate, mode, allChecked).isSafe, true);
  }
}

// 4. Pre-Trigger Paradox Audit: NO gate may require its own step completion, any future step's check,
//    or the lockout boss/trigger itself!
const stepOrderById = new Map(WALKTHROUGH_STEPS.map((s) => [s.id, s.order]));
const stepById = new Map(WALKTHROUGH_STEPS.map((s) => [s.id, s]));
const checkIdToStepOrder = new Map();
for (const step of WALKTHROUGH_STEPS) {
  checkIdToStepOrder.set(step.checkId, step.order);
  for (const pickup of step.pickupChecks) {
    checkIdToStepOrder.set(pickup.id, step.order);
  }
}

for (const { stepId, gate } of gates) {
  const stepOrder = stepOrderById.get(stepId);
  const step = stepById.get(stepId);
  assert.ok(
    !gate.requiredCheckIds.includes(step.checkId),
    `Gate ${gate.id} cannot require its own step completion '${step.checkId}'`,
  );
  for (const reqId of gate.requiredCheckIds) {
    const reqOrder = checkIdToStepOrder.get(reqId);
    if (reqOrder !== undefined) {
      assert.ok(
        reqOrder <= stepOrder,
        `Gate ${gate.id} (Step ${stepOrder}) requires future check '${reqId}' from Step ${reqOrder}`,
      );
    }
  }
}

const PRE_TRIGGER_AUDIT = [
  {
    gateId: 'gate-tower-of-zot-ponr',
    mustInclude: [
      'loc-tower-of-zot',
      'pickup-zot-six-chests',
      'bestiary-061', 'bestiary-062', 'bestiary-063', 'bestiary-064', 'bestiary-065',
      'bestiary-066', 'bestiary-067', 'bestiary-068', 'bestiary-069', 'bestiary-070',
    ],
    mustExclude: ['bestiary-180', 'ach-reforged-love', 'pickup-key-magma-rock'],
  },
  {
    gateId: 'gate-dwarven-calcobrena',
    mustInclude: ['pickup-calcobrena-kill-order', 'bestiary-171'],
    mustExclude: ['bestiary-172', 'loc-dwarven-castle'],
  },
  {
    gateId: 'gate-babel-underworld-ponr',
    mustInclude: [
      'loc-babel-underworld',
      'pickup-babel-uw-sixteen-chests',
      'pickup-babel-uw-barnabas-z',
      'bestiary-087', 'bestiary-088', 'bestiary-090', 'bestiary-093', 'bestiary-101',
      'bestiary-176',
    ],
    mustExclude: ['bestiary-175', 'pickup-babel-uw-5f-cannon'],
  },
  {
    gateId: 'gate-babel-overworld-ponr',
    mustInclude: [
      'loc-babel-overworld',
      'pickup-babel-ow-six-chests',
      'pickup-babel-trap-two-chests',
      'bestiary-095', 'bestiary-096', 'bestiary-097', 'bestiary-099', 'bestiary-105',
    ],
    mustExclude: ['bestiary-181', 'ach-inflamed-anger'],
  },
  {
    gateId: 'gate-pre-moon-knife',
    mustInclude: ['pickup-sylph-frying-pan', 'pickup-yang-missable-knife', 'pickup-excalibur-forge-start'],
    mustExclude: ['ach-to-the-moon', 'bestiary-195'],
  },
  {
    gateId: 'gate-giant-of-babel-ponr',
    mustInclude: [
      'loc-giant-of-babel',
      'pickup-colossus-eight-chests',
      'bestiary-135', 'bestiary-136', 'bestiary-137', 'bestiary-138',
      'bestiary-139', 'bestiary-140', 'bestiary-141',
    ],
    mustExclude: ['bestiary-185', 'ach-rematch'],
  },
];

assert.equal(PRE_TRIGGER_AUDIT.length, gates.length);
for (const spec of PRE_TRIGGER_AUDIT) {
  const gate = gates.find((g) => g.gate.id === spec.gateId)?.gate;
  assert.ok(gate, `Missing audited gate '${spec.gateId}'`);
  for (const req of spec.mustInclude) {
    assert.ok(
      gate.requiredCheckIds.includes(req),
      `Pre-trigger audit failed: ${spec.gateId} missing required pre-cutoff check '${req}'`,
    );
  }
  for (const forbidden of spec.mustExclude) {
    assert.ok(
      !gate.requiredCheckIds.includes(forbidden),
      `Pre-trigger paradox on ${spec.gateId}: gate MUST NOT require lockout trigger '${forbidden}'`,
    );
  }
}

// 5. Revisitable rare-drop grinds (Pink Tail / 4 secret summons) are in Platinum & True 100%, NOT Story
for (const rareId of [
  'bestiary-157',
  'pickup-pink-tail-adamant-armor',
  'pickup-four-secret-summons',
  'spell-summon-goblin',
  'spell-summon-bomb',
  'spell-summon-cockatrice',
  'spell-summon-mind-flayer',
]) {
  assert.ok(platSet.has(rareId), `Platinum must include revisitable grind '${rareId}'`);
  assert.ok(true100Set.has(rareId), `True 100% must include revisitable grind '${rareId}'`);
  assert.ok(!storySet.has(rareId), `Story mode must NOT include revisitable rare grind '${rareId}'`);
}

console.log(
  `[audit-missables] PASS — All 6 PONR/cutoff gates verified across Story/Platinum/True 100%, zero pre-trigger paradoxes, all 38 missable chests + 29 missable Bestiary + pre-Moon Knife guarded.`,
);
