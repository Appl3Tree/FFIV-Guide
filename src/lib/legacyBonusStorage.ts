export const LEGACY_BONUS_STORAGE_KEY = 'ff4-legacy-bonus-progress-v1';
export const LEGACY_BONUS_MAX_BYTES = 16 * 1024;

const ALLOWLISTED_IDS = [
  'lb-check-mysidia-swap',
  'lb-check-cave-of-trials',
  'lb-check-lunar-trials',
  'lb-check-brachioraidos',
  'lb-check-lunar-final-eg',
  'lb-check-interlude',
  'lb-check-3d-dark-matter',
  'lb-check-3d-augments',
  'lb-check-3d-geryon',
  'lb-check-3d-proto-babil',
] as const;

export const ALLOWED_LEGACY_BONUS_IDS: ReadonlySet<string> = new Set<string>(
  ALLOWLISTED_IDS,
);

const UTF8_ENCODER = new TextEncoder();

export function getLegacyBonusStorageKey(uid?: string | null): string {
  const safeUid = typeof uid === 'string' ? uid.trim() : '';
  return safeUid.length > 0 ? `${LEGACY_BONUS_STORAGE_KEY}:uid:${safeUid}` : LEGACY_BONUS_STORAGE_KEY;
}

function exceedsMaxUtf8Bytes(text: string): boolean {
  if (text.length > LEGACY_BONUS_MAX_BYTES) return true;
  if (text.length * 3 <= LEGACY_BONUS_MAX_BYTES) return false;
  return UTF8_ENCODER.encode(text).byteLength > LEGACY_BONUS_MAX_BYTES;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function getSafeStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export function sanitizeLegacyBonusChecked(input: unknown): Record<string, true> {
  const result: Record<string, true> = {};
  if (!isPlainRecord(input)) {
    return result;
  }

  for (const key of Object.keys(input)) {
    if (!Object.prototype.hasOwnProperty.call(input, key)) continue;
    if (!ALLOWED_LEGACY_BONUS_IDS.has(key)) continue;
    if (input[key] !== true) continue;
    Object.defineProperty(result, key, {
      value: true,
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }

  return result;
}

export function loadLegacyBonusChecked(uid?: string | null): Record<string, true> {
  const storage = getSafeStorage();
  if (!storage) return {};

  try {
    const raw = storage.getItem(getLegacyBonusStorageKey(uid));
    if (typeof raw !== 'string' || raw.length === 0) {
      return {};
    }
    if (exceedsMaxUtf8Bytes(raw)) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    return sanitizeLegacyBonusChecked(parsed);
  } catch {
    return {};
  }
}

export function saveLegacyBonusChecked(
  checked: Record<string, boolean>,
  uid?: string | null,
): Record<string, true> {
  const sanitized = sanitizeLegacyBonusChecked(checked);
  const serialized = JSON.stringify(sanitized);
  if (exceedsMaxUtf8Bytes(serialized)) {
    return sanitized;
  }

  const storage = getSafeStorage();
  if (!storage) return sanitized;

  try {
    storage.setItem(getLegacyBonusStorageKey(uid), serialized);
  } catch {
    // Ignore browser quota or private-mode storage errors
  }

  return sanitized;
}

export function clearLegacyBonusChecked(uid?: string | null): void {
  const storage = getSafeStorage();
  if (!storage) return;

  try {
    storage.removeItem(getLegacyBonusStorageKey(uid));
  } catch {
    // Ignore browser storage removal errors
  }
}
