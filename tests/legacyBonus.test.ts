import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as legacyBonus from '../src/data/legacyBonus';
import { ALL_PROGRESS_IDS, PROGRESS_ID_SET } from '../src/data/progressIds';
import {
  ALLOWED_LEGACY_BONUS_IDS,
  clearLegacyBonusChecked,
  LEGACY_BONUS_MAX_BYTES,
  LEGACY_BONUS_STORAGE_KEY,
  loadLegacyBonusChecked,
  sanitizeLegacyBonusChecked,
  saveLegacyBonusChecked,
} from '../src/lib/legacyBonusStorage';
import { STORAGE_KEY } from '../src/lib/storage';

const PROTECTED_SPOILER_REGEX =
  /\b(Zeromus|Zemus|FuSoYa|Giant of Bab[ei]l|Lunar Subterrane|Dark Bahamut|Paladins?|Cecil['’]?s brother)\b/i;

const PROTECTED_SPOILER_SUBSTRINGS = [
  'zeromus',
  'zemus',
  'fusoya',
  'giant of babel',
  'giant of babil',
  'lunar subterrane',
  'dark bahamut',
  'paladin',
  "cecil's brother",
  'cecil’s brother',
] as const;

const FORBIDDEN_COPY_REGEX =
  /\b(canonical|hydration|telemetry|payload|monolith|PONRs?|dossiers?|matrix|taxonomy|scaffold|schema|schemaVersion|parity|audit|invariant|flagship|fenced|denominator|wire|fallback|heuristic|spec|Firestore|localStorage|prototype-pollution|offline-first|backwards-compatible|JSON|guideSlug|checksum|ROM[- ]verified|decompiled|datamined|single-source|corroborated|HP unverified|uncited|trackables?|GameFAQs|sub-ledgers?|ledgers?|compendiums?|compendia|provenance|mitigation|traversal|stratagem|exhaustive|esoteric|arbiter|arbitration|cadence|verbatim|pernicious|monotonic|disambiguation|orthogonal|idempotent|BiS|QoL|CEV|JLV|WotL|TZA|TIC)\b/i;

const FORBIDDEN_SHORTHAND_REGEX =
  /\bST(?=\s+(?:physical|magic|attack|hit|nuke|burst|damage|heal|counter|spell))|\bPR(?=\s+(?:chest|loot|drop|steal|version|edition|job|bestiary|trophy|achievement|only|fix|route|map|shop|spell|boss|stats|growth|exclusiv))/;

interface CollectedString {
  path: string;
  key: string;
  value: string;
}

function collectStrings(
  node: unknown,
  currentPath: string,
  currentKey: string,
  options: { skipSpoilerKeys: boolean },
  out: CollectedString[] = [],
): CollectedString[] {
  if (typeof node === 'string') {
    out.push({ path: currentPath, key: currentKey, value: node });
    return out;
  }
  if (Array.isArray(node)) {
    node.forEach((item, index) => {
      collectStrings(item, `${currentPath}[${index}]`, currentKey, options, out);
    });
    return out;
  }
  if (typeof node === 'object' && node !== null) {
    for (const [key, value] of Object.entries(node)) {
      if (options.skipSpoilerKeys && key.startsWith('spoiler')) continue;
      collectStrings(value, `${currentPath}.${key}`, key, options, out);
    }
  }
  return out;
}

class MemoryStorage implements Storage {
  private readonly store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) ?? null) : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

let originalWindowDescriptor: PropertyDescriptor | undefined;
let mockStorage: MemoryStorage;

function installMockWindow(storageOrGetter: Storage | (() => Storage)): void {
  const win = {};
  if (typeof storageOrGetter === 'function') {
    Object.defineProperty(win, 'localStorage', {
      configurable: true,
      enumerable: true,
      get: storageOrGetter,
    });
  } else {
    Object.defineProperty(win, 'localStorage', {
      configurable: true,
      enumerable: true,
      value: storageOrGetter,
    });
  }
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: win,
  });
}

describe('FF IV Legacy & 3D Bonus Content data integrity', () => {
  it('verifies exact counts and ground-truth facts across all sections', () => {
    expect(legacyBonus.LEGACY_BONUS_MILESTONES).toHaveLength(10);
    expect(legacyBonus.ALL_LEGACY_BONUS_CHECK_IDS).toHaveLength(10);
    expect(new Set(legacyBonus.ALL_LEGACY_BONUS_CHECK_IDS).size).toBe(10);

    // 5 edition rows; Pixel Remaster has none of these bonus modes
    expect(legacyBonus.LEGACY_EDITION_MATRIX).toHaveLength(5);
    const prRow = legacyBonus.LEGACY_EDITION_MATRIX.find((r) =>
      r.edition.includes('Pixel Remaster'),
    );
    expect(prRow).toBeDefined();
    expect(prRow?.mysidiaPartySwap).toBe(false);
    expect(prRow?.caveOfTrials).toBe(false);
    expect(prRow?.lunarRuins).toBe(false);
    expect(prRow?.interlude).toBe(false);
    expect(prRow?.remake3dNgPlus).toBe(false);

    // Cave of Trials: 8 floors (B1F–B8F), 21 chests, Golden Toad, 5 B8F bosses
    expect(legacyBonus.CAVE_OF_TRIALS_FLOORS).toHaveLength(8);
    expect(legacyBonus.CAVE_OF_TRIALS_FLOORS.map((f) => f.floor)).toEqual([
      'B1F',
      'B2F',
      'B3F',
      'B4F',
      'B5F',
      'B6F',
      'B7F',
      'B8F',
    ]);
    const totalChests = legacyBonus.CAVE_OF_TRIALS_FLOORS.reduce(
      (sum, f) => sum + f.chestCount,
      0,
    );
    expect(totalChests).toBe(21);
    expect(legacyBonus.CAVE_OF_TRIALS_OVERVIEW.chestCount).toBe(21);
    expect(legacyBonus.GOLDEN_TOAD_FARM_CARD.hp).toBe(7777);
    expect(legacyBonus.GOLDEN_TOAD_FARM_CARD.exp).toBe(65000);
    expect(legacyBonus.GOLDEN_TOAD_FARM_CARD.gil).toBe(65000);

    expect(legacyBonus.CAVE_OF_TRIALS_BOSSES).toHaveLength(5);
    expect(legacyBonus.CAVE_OF_TRIALS_BOSSES.map((b) => [b.name, b.hp])).toEqual([
      ['Storm Dragon', 40000],
      ['Gigas Worm', 55000],
      ['Flan Master', 35000],
      ['Tyrannosaurus', 60000],
      ['Death Machine', 50000],
    ]);

    // Lunar Ruins: NE of Crystal Palace, 10 sets / 41 maps, 9 trials covering all 10 characters, 9 summons
    expect(legacyBonus.LUNAR_RUINS_OVERVIEW.floorSets).toBe(10);
    expect(legacyBonus.LUNAR_RUINS_OVERVIEW.traversableMaps).toBe(41);
    expect(legacyBonus.LUNAR_RUINS_OVERVIEW.totalMapsWithTrialInteriors).toBe(50);
    expect(legacyBonus.LUNAR_RUINS_OVERVIEW.location.toLowerCase()).toContain('northeast');

    expect(legacyBonus.LUNAR_RUINS_TRIALS).toHaveLength(9);
    const trialCharacters = new Set(
      legacyBonus.LUNAR_RUINS_TRIALS.flatMap((trial) => trial.characters),
    );
    expect(trialCharacters).toEqual(
      new Set([
        'Cecil',
        'Kain',
        'Rosa',
        'Rydia',
        'Edge',
        'Yang',
        'Edward',
        'Cid',
        'Palom',
        'Porom',
      ]),
    );

    expect(legacyBonus.LUNAR_SUMMON_BOSSES).toHaveLength(9);
    expect(legacyBonus.LUNAR_SUMMON_BOSSES.map((b) => [b.name, b.hp])).toEqual([
      ['Lunar Bahamut', 50000],
      ['Lunar Leviathan', 135000],
      ['Lunar Odin', 95000],
      ['Lunar Asura', 130000],
      ['Lunar Titan', 120000],
      ['Lunar Dragon', 105000],
      ['Lunar Ifrit', 110000],
      ['Lunar Ramuh', 90000],
      ['Lunar Shiva', 100000],
    ]);

    // Brachioraidos (unverified level intentionally omitted!)
    expect(legacyBonus.BRACHIORAIDOS_BOSS.hp).toBe(180000);
    expect(legacyBonus.BRACHIORAIDOS_BOSS.pspBestiaryNo).toBe(191);
    expect(legacyBonus.BRACHIORAIDOS_BOSS.gbaBestiaryNo).toBe(188);
    expect('level' in legacyBonus.BRACHIORAIDOS_BOSS).toBe(false);
    expect(legacyBonus.BRACHIORAIDOS_BOSS.reward).toContain('Hero’s Shield');

    // True Lunar Final Boss (EG) — 200,000 HP, NO item/Grimoire drop
    expect(legacyBonus.LUNAR_FINAL_SUPERBOSS.name).toBe('True Lunar Final Boss (EG)');
    expect(legacyBonus.LUNAR_FINAL_SUPERBOSS.spoilerName).toBe('Zeromus EG');
    expect(legacyBonus.LUNAR_FINAL_SUPERBOSS.hp).toBe(200000);
    expect(legacyBonus.LUNAR_FINAL_SUPERBOSS.pspBestiaryNo).toBe(259);
    expect(legacyBonus.LUNAR_FINAL_SUPERBOSS.reward).toMatch(/NO item/i);

    // Interlude: 7 linear stops, NO Mist, 73 Bestiary entries
    expect(legacyBonus.INTERLUDE_OVERVIEW.bestiaryCount).toBe(73);
    expect(legacyBonus.INTERLUDE_STOPS).toHaveLength(7);
    expect(
      legacyBonus.INTERLUDE_STOPS.some((s) => s.location.toLowerCase().includes('mist')),
    ).toBe(false);

    // 3D Remake NG+, Geryon #199 (200,000 HP), Proto-Babil #200 (400,000 HP & 120,000 HP Phase 2)
    expect(legacyBonus.REMAKE_3D_NG_RULES.maxPlaythroughs).toBe(3);
    expect(legacyBonus.REMAKE_3D_KEY_AUGMENTS.augments).toHaveLength(16);
    expect(legacyBonus.REMAKE_3D_KEY_AUGMENTS.prepTips.length).toBeGreaterThanOrEqual(4);

    expect(legacyBonus.GERYON_3D_BOSS.bestiaryNo).toBe(199);
    expect(legacyBonus.GERYON_3D_BOSS.hp).toBe(200000);
    expect(legacyBonus.GERYON_3D_BOSS.absorbs).toEqual(['Fire', 'Earth', 'Water', 'Wind']);
    expect(legacyBonus.GERYON_3D_BOSS.rewards.exp).toBe(800000);
    expect(legacyBonus.GERYON_3D_BOSS.rewards.gil).toBe(99999);

    expect(legacyBonus.PROTO_BABIL_3D_BOSS.bestiaryNo).toBe(200);
    expect(legacyBonus.PROTO_BABIL_3D_BOSS.hp).toBe(400000);
    expect(legacyBonus.PROTO_BABIL_3D_BOSS.phase2HpThreshold).toBe(120000);
    expect(legacyBonus.PROTO_BABIL_3D_BOSS.phaseSkipMath.setupDamage).toBe(279990);
    expect(legacyBonus.PROTO_BABIL_3D_BOSS.phaseSkipMath.parkedHp).toBe(120010);
    expect(legacyBonus.PROTO_BABIL_3D_BOSS.rewards.exp).toBe(2000000);
    expect(legacyBonus.PROTO_BABIL_3D_BOSS.rewards.gil).toBe(99999);
  });

  it('has ZERO ID collisions with Pixel Remaster ALL_PROGRESS_IDS (438 untouched) and 1:1 allowlist match', () => {
    expect(ALL_PROGRESS_IDS).toHaveLength(438);
    expect(ALLOWED_LEGACY_BONUS_IDS.size).toBe(10);
    expect(Array.from(ALLOWED_LEGACY_BONUS_IDS)).toEqual([
      ...legacyBonus.ALL_LEGACY_BONUS_CHECK_IDS,
    ]);

    for (const id of legacyBonus.ALL_LEGACY_BONUS_CHECK_IDS) {
      expect(PROGRESS_ID_SET.has(id)).toBe(false);
    }

    expect(LEGACY_BONUS_STORAGE_KEY).toBe('ff4-legacy-bonus-progress-v1');
    expect(LEGACY_BONUS_STORAGE_KEY).not.toBe(STORAGE_KEY);

    const storageSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/lib/legacyBonusStorage.ts'),
      'utf8',
    );
    expect(storageSource).not.toContain('progressIds');
    expect(storageSource).not.toContain('ff4-guide-progress-v1');
    expect(storageSource).not.toContain('ff4Guide.state.v2');
    expect(storageSource).not.toContain('ff4Guide.namingway.v1');
    expect(storageSource).not.toContain('ff-guides:companion:ff4');
  });

  it('leaks ZERO protected spoiler terms in any non-spoiler field of legacyBonus.ts', () => {
    const safeStrings = collectStrings(legacyBonus, 'legacyBonus', '', {
      skipSpoilerKeys: true,
    });
    expect(safeStrings.length).toBeGreaterThan(100);

    const hits: { path: string; value: string }[] = [];
    for (const entry of safeStrings) {
      const lower = entry.value.toLowerCase();
      const matched =
        PROTECTED_SPOILER_REGEX.test(entry.value) ||
        PROTECTED_SPOILER_SUBSTRINGS.some((term) => lower.includes(term));
      if (matched) {
        hits.push({ path: entry.path, value: entry.value });
      }
    }

    expect(hits).toEqual([]);

    // Confirm spoiler companion fields carry the unveiled names when spoilerSafe=false
    expect(legacyBonus.MYSIDIA_PARTY_SWAP_RULES.spoilerUnlockTiming).toContain(
      'Giant of Babil',
    );
    expect(legacyBonus.LUNAR_RUINS_TRIALS[3].spoilerObjective).toContain('Paladin');
    expect(legacyBonus.LUNAR_FINAL_SUPERBOSS.spoilerLocation).toContain('Lunar Subterrane');
    expect(
      legacyBonus.REMAKE_3D_KEY_AUGMENTS.augments.find((a) => a.name === 'Phoenix')
        ?.spoilerSource,
    ).toContain('FuSoYa');
    expect(legacyBonus.GERYON_3D_BOSS.locations[0].spoilerLabel).toBe('Giant of Babil');
  });

  it('contains ZERO forbidden developer or pretentious copy words anywhere in legacyBonus.ts', () => {
    const allCopy = collectStrings(legacyBonus, 'legacyBonus', '', {
      skipSpoilerKeys: false,
    });
    expect(allCopy.length).toBeGreaterThan(100);

    const violations: string[] = [];
    for (const entry of allCopy) {
      const badWord = entry.value.match(FORBIDDEN_COPY_REGEX);
      if (badWord) {
        violations.push(`${entry.path} (matched "${badWord[0]}"): ${entry.value}`);
      }
      const badShorthand = entry.value.match(FORBIDDEN_SHORTHAND_REGEX);
      if (badShorthand) {
        violations.push(`${entry.path} (matched "${badShorthand[0]}"): ${entry.value}`);
      }
    }

    expect(violations).toEqual([]);
  });
});

describe('FF IV Legacy Bonus local-only storage isolation and hardening', () => {
  beforeEach(() => {
    originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
    mockStorage = new MemoryStorage();
    installMockWindow(mockStorage);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalWindowDescriptor) {
      Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
    } else {
      delete (globalThis as Record<string, unknown>).window;
    }
  });

  it('isolates saves under ff4-legacy-bonus-progress-v1 without touching main guide storage', () => {
    mockStorage.setItem(STORAGE_KEY, '{"guideSlug":"ff4","checked":{"step-01-baron-castle":true}}');

    const saved = saveLegacyBonusChecked({
      'lb-check-mysidia-swap': true,
      'lb-check-3d-proto-babil': true,
      'lb-check-interlude': false,
      'step-01-baron-castle': true,
      'unknown-bonus-id': true,
    });

    expect(saved).toEqual({
      'lb-check-mysidia-swap': true,
      'lb-check-3d-proto-babil': true,
    });
    expect(loadLegacyBonusChecked()).toEqual({
      'lb-check-mysidia-swap': true,
      'lb-check-3d-proto-babil': true,
    });
    expect(mockStorage.getItem(STORAGE_KEY)).toBe(
      '{"guideSlug":"ff4","checked":{"step-01-baron-castle":true}}',
    );

    clearLegacyBonusChecked();
    expect(loadLegacyBonusChecked()).toEqual({});
    expect(mockStorage.getItem(STORAGE_KEY)).toBe(
      '{"guideSlug":"ff4","checked":{"step-01-baron-castle":true}}',
    );
  });

  it('enforces strict allowlist filtering and blocks prototype pollution vectors', () => {
    const hostilePayload =
      '{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"prototype":{"polluted":true},"lb-check-brachioraidos":true,"lb-check-3d-geryon":"true","lb-check-lunar-trials":1,"step-01-baron-castle":true}';

    mockStorage.setItem(LEGACY_BONUS_STORAGE_KEY, hostilePayload);
    const loaded = loadLegacyBonusChecked();

    expect(loaded).toEqual({ 'lb-check-brachioraidos': true });
    expect(Object.prototype.hasOwnProperty.call(loaded, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(loaded, 'constructor')).toBe(false);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();

    // Direct sanitize calls against non-plain values
    expect(sanitizeLegacyBonusChecked(null)).toEqual({});
    expect(sanitizeLegacyBonusChecked(['lb-check-mysidia-swap'])).toEqual({});
    expect(sanitizeLegacyBonusChecked('lb-check-mysidia-swap')).toEqual({});
    expect(sanitizeLegacyBonusChecked(new Map([['lb-check-mysidia-swap', true]]))).toEqual({});

    // Inherited properties must not be copied
    const inherited = Object.create({ 'lb-check-mysidia-swap': true }) as Record<
      string,
      unknown
    >;
    inherited['lb-check-cave-of-trials'] = true;
    expect(sanitizeLegacyBonusChecked(inherited)).toEqual({});
  });

  it('recovers cleanly from malformed stored data and storage errors', () => {
    for (const broken of ['{not valid', '[]', 'null', '42', '"hello"']) {
      mockStorage.setItem(LEGACY_BONUS_STORAGE_KEY, broken);
      expect(loadLegacyBonusChecked()).toEqual({});
    }

    installMockWindow(() => {
      throw new Error('SecurityError: storage blocked');
    });
    expect(loadLegacyBonusChecked()).toEqual({});
    expect(saveLegacyBonusChecked({ 'lb-check-mysidia-swap': true })).toEqual({
      'lb-check-mysidia-swap': true,
    });
    expect(() => clearLegacyBonusChecked()).not.toThrow();

    // Direct QuotaExceededError / SecurityError thrown by Storage methods themselves
    installMockWindow(() => ({
      length: 0,
      key: () => null,
      clear: () => {},
      getItem: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
      setItem: () => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      },
      removeItem: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
    }));
    expect(loadLegacyBonusChecked()).toEqual({});
    expect(saveLegacyBonusChecked({ 'lb-check-mysidia-swap': true })).toEqual({
      'lb-check-mysidia-swap': true,
    });
    expect(() => clearLegacyBonusChecked()).not.toThrow();
  });

  it('rejects stored strings exceeding the 16 KB UTF-8 byte cap before JSON.parse', () => {
    expect(LEGACY_BONUS_MAX_BYTES).toBe(16 * 1024);

    const parseSpy = vi.spyOn(JSON, 'parse');

    // ASCII > 16 KB
    const oversizedAscii = `{"lb-check-mysidia-swap":true,"pad":"${'a'.repeat(LEGACY_BONUS_MAX_BYTES)}"}`;
    mockStorage.setItem(LEGACY_BONUS_STORAGE_KEY, oversizedAscii);
    expect(loadLegacyBonusChecked()).toEqual({});
    expect(parseSpy).not.toHaveBeenCalled();

    // Multi-byte UTF-8: JS string length < 16384, UTF-8 byteLength > 16384
    const multiByteString = `{"lb-check-mysidia-swap":true,"pad":"${'龍'.repeat(6000)}"}`;
    expect(multiByteString.length).toBeLessThan(LEGACY_BONUS_MAX_BYTES);
    expect(new TextEncoder().encode(multiByteString).byteLength).toBeGreaterThan(
      LEGACY_BONUS_MAX_BYTES,
    );
    mockStorage.setItem(LEGACY_BONUS_STORAGE_KEY, multiByteString);
    expect(loadLegacyBonusChecked()).toEqual({});
    expect(parseSpy).not.toHaveBeenCalled();
  });
});
