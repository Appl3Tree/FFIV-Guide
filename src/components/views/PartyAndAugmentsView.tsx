import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Crown,
  Layers,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Swords,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  AUGMENTS_3D_BASE_COMMAND_BONUSES,
  AUGMENTS_3D_CATALOG,
  CHOCOBO_MECHANICS,
  DEVELOPERS_OFFICE_DELTA,
  LV70_STAT_GROWTH,
  NAMINGWAY_STEPS,
  PARTY_MEMBERS,
} from '../../data/chestsAndParty';
import { getScrollBehavior } from '../../lib/scroll';
import { resolveSpoilerText } from '../../lib/spoiler';
import {
  clearNamingwayStorage,
  getScopedNamingwayKey,
  isPlainRecord,
  NAMINGWAY_STORAGE_KEY,
} from '../../lib/storage';
import type { Augment3dEntry, GuidePlatform, PartyMemberEntry } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { PartyTimelineAndAugmentSchematic } from '../ui/PartyTimelineAndAugmentSchematic';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { SpoilerText } from '../ui/SpoilerText';

interface PartyAndAugmentsViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  platform: GuidePlatform;
  sessionUid: string | null;
  resetNonce: number;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
}

const MAX_NAMINGWAY_RAW_CHARS = 4096;
const CANONICAL_STEP_KEY = /^(?:[1-9]|1[0-3])$/;

const REF_TABS = ['commands', 'growth', 'augments', 'world'] as const;
type ReferenceTab = (typeof REF_TABS)[number];

const AUGMENT_INHERITANCE_ROWS: readonly {
  character: string;
  spoilerCharacter?: string;
  cutoffWindow: string;
  spoilerCutoffWindow?: string;
  zeroGiven: string;
  oneGiven: string;
  twoPlusGiven: string;
  missableNote: string;
}[] = [
  {
    character: 'Edward',
    cutoffWindow: 'Troia Castle (after Dark Elf)',
    zeroGiven: 'Bardsong',
    oneGiven: '+ Salve',
    twoPlusGiven: '+ Hide',
    missableNote: 'Give 2 Augments before Leviathan sea separation at Fabul.',
  },
  {
    character: 'Palom & Porom',
    cutoffWindow: 'Mysidia Elder (after Cagnazzo)',
    zeroGiven: 'Twincast ×2',
    oneGiven: 'Bluff / Cry (≥1 each)',
    twoPlusGiven: '+ Dualcast (3 total across twins)',
    missableNote: 'Exception: give 3 total (≥1 to each twin) before Baron Castle Cagnazzo.',
  },
  {
    character: 'Tellah',
    cutoffWindow: 'Tower of Zot (after Golbez)',
    zeroGiven: 'Recall',
    oneGiven: '+ Last Stand',
    twoPlusGiven: '+ Fast Talker',
    missableNote: 'Give 2 Augments before entering Tower of Zot 5F/6F.',
  },
  {
    character: 'Cid',
    cutoffWindow: 'Dwarven Castle (after Falcon fix)',
    zeroGiven: 'Analyze',
    oneGiven: '+ Adrenaline / Upgrade',
    twoPlusGiven: '+ Upgrade / Adrenaline (all 3)',
    missableNote: 'Give 2 Augments before entering Dwarven Castle throne room.',
  },
  {
    character: 'Yang',
    cutoffWindow: 'Sylvan Cottage (Frying Pan)',
    zeroGiven: 'Focus',
    oneGiven: '+ Kick',
    twoPlusGiven: '+ Brace',
    missableNote: 'MISSABLE: Give 2 Augments before Tower of Babel Lower 5F cannon room!',
  },
  {
    character: 'Lunar Elder',
    spoilerCharacter: 'FuSoYa',
    cutoffWindow: 'Crystal Palace (post-Act 4 Colossus)',
    spoilerCutoffWindow: 'Crystal Palace (post-Giant of Babel)',
    zeroGiven: 'Bless',
    oneGiven: '+ Omnicasting',
    twoPlusGiven: '+ Phoenix',
    missableNote: 'Give 2 Augments before triggering the CPU boss fight.',
  },
];

function parseNamingwayPayload(raw: string | null): Record<number, boolean> {
  if (!raw || raw.length > MAX_NAMINGWAY_RAW_CHARS) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed)) return {};
    const result: Record<number, boolean> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (!CANONICAL_STEP_KEY.test(k) || v !== true) continue;
      const n = Number(k);
      if (n >= 1 && n <= NAMINGWAY_STEPS.length) {
        result[n] = true;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function loadNamingwayChecked(uid: string | null): Record<number, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const storage = window.localStorage;
    if (!storage) return {};
    const scopedKey = getScopedNamingwayKey(uid);
    const scopedRaw = storage.getItem(scopedKey);
    if (scopedRaw !== null) {
      return parseNamingwayPayload(scopedRaw);
    }
    // Migrate bare legacy key for guest sessions ONLY (never bleed guest into signed-in UIDs)
    if (!uid) {
      const legacyRaw = storage.getItem(NAMINGWAY_STORAGE_KEY);
      if (legacyRaw !== null) {
        const migrated = parseNamingwayPayload(legacyRaw);
        try {
          storage.setItem(scopedKey, JSON.stringify(migrated));
          storage.removeItem(NAMINGWAY_STORAGE_KEY);
        } catch {
          // Ignore storage quota errors during migration
        }
        return migrated;
      }
    }
    return {};
  } catch {
    return {};
  }
}

export function PartyAndAugmentsView({
  checked,
  spoilerSafe,
  platform,
  sessionUid,
  resetNonce,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
}: PartyAndAugmentsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | PartyMemberEntry['status']>('all');
  const [remainingOnly, setRemainingOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [refTab, setRefTab] = useState<ReferenceTab>('commands');
  const [augmentFilter, setAugmentFilter] = useState<
    'all' | 'missable' | 'rom-fixed' | Augment3dEntry['type']
  >('all');
  const [augmentQuery, setAugmentQuery] = useState('');
  const [namingwayChecked, setNamingwayChecked] = useState<Record<number, boolean>>(() =>
    loadNamingwayChecked(sessionUid),
  );
  const deferredQuery = useDeferredValue(query);
  const deferredAugmentQuery = useDeferredValue(augmentQuery);
  const jumpTimerRef = useRef<number | null>(null);
  const refTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    return () => {
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }
    };
  }, []);

  // Reload per-UID Namingway state whenever active account or global Reset Progress changes
  useEffect(() => {
    setNamingwayChecked(loadNamingwayChecked(sessionUid));
  }, [sessionUid, resetNonce]);

  // Cross-tab sync for the active scoped Namingway key
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
      return;
    }
    const scopedKey = getScopedNamingwayKey(sessionUid);
    const onStorage = (event: StorageEvent) => {
      if (event.key === scopedKey || event.key === null) {
        setNamingwayChecked(loadNamingwayChecked(sessionUid));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [sessionUid]);

  useEffect(() => {
    if (!highlightId) return;

    const scrollTarget = (elementId: string, block: ScrollLogicalPosition = 'start') => {
      setFocusedId(elementId);
      const timerId = window.setTimeout(() => {
        document.getElementById(elementId)?.scrollIntoView({
          behavior: getScrollBehavior(),
          block,
        });
      }, 50);
      return () => window.clearTimeout(timerId);
    };

    if (highlightId === 'namingway-quest') {
      setRefTab('augments');
      return scrollTarget('namingway-quest', 'start');
    }
    if (highlightId === 'command-mechanics') {
      setRefTab('commands');
      return scrollTarget('command-mechanics', 'start');
    }
    if (highlightId === 'lv70-growth') {
      setRefTab('growth');
      return scrollTarget('lv70-growth', 'start');
    }
    if (highlightId === 'augments-3d') {
      setRefTab('augments');
      setAugmentFilter('all');
      setAugmentQuery('');
      return scrollTarget('augments-3d', 'start');
    }
    const matchedAugment = AUGMENTS_3D_CATALOG.find((a) => a.id === highlightId);
    if (matchedAugment) {
      setRefTab('augments');
      setAugmentFilter('all');
      setAugmentQuery('');
      return scrollTarget(matchedAugment.id, 'center');
    }
    if (highlightId === 'chocobo-mechanics' || highlightId === 'developers-office') {
      setRefTab('world');
      return scrollTarget(highlightId, 'start');
    }

    const matched = PARTY_MEMBERS.find(
      (m) =>
        m.id === highlightId ||
        m.checkId === highlightId ||
        m.name.toLowerCase() === highlightId.toLowerCase(),
    );
    if (!matched) return;
    setStatusFilter('all');
    setRemainingOnly(false);
    setQuery('');
    return scrollTarget(matched.id, 'center');
  }, [highlightId, highlightNonce]);

  function handleRefTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % REF_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + REF_TABS.length) % REF_TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = REF_TABS.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const target = REF_TABS[nextIdx];
    if (target) {
      setRefTab(target);
      refTabRefs.current[nextIdx]?.focus();
    }
  }

  function toggleNamingwayStep(stepNum: number) {
    if (!Number.isInteger(stepNum) || stepNum < 1 || stepNum > NAMINGWAY_STEPS.length) {
      return;
    }
    setNamingwayChecked((prev) => {
      const next = { ...prev, [stepNum]: !prev[stepNum] };
      if (!next[stepNum]) {
        delete next[stepNum];
      }
      try {
        window.localStorage?.setItem(getScopedNamingwayKey(sessionUid), JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleResetNamingway() {
    clearNamingwayStorage(sessionUid);
    setNamingwayChecked({});
  }

  const counts = useMemo(() => {
    const done = PARTY_MEMBERS.filter((m) => Boolean(checked[m.checkId])).length;
    const finalFive = PARTY_MEMBERS.filter((m) => m.status === 'final-five').length;
    const temp = PARTY_MEMBERS.filter((m) => m.status === 'temporary-departs').length;
    const namingwayDone = NAMINGWAY_STEPS.filter((s) => Boolean(namingwayChecked[s.step])).length;
    return {
      done,
      total: PARTY_MEMBERS.length,
      percent: Math.round((done / Math.max(PARTY_MEMBERS.length, 1)) * 100),
      finalFive,
      temp,
      namingwayDone,
    };
  }, [checked, namingwayChecked]);

  const haystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of PARTY_MEMBERS) {
      const searchableName = spoilerSafe ? m.name : `${m.name} ${m.spoilerName ?? ''}`;
      const commandsText = m.prCommands
        .map((c) => `${c.name} ${c.ct} ${c.prMechanics} ${c.delta3d}`)
        .join(' ');
      map.set(
        m.id,
        `${searchableName} ${m.jobTitle} ${m.joinLeaveTimeline} ${m.gearStripNote} ${m.signatureCommands.join(' ')} ${commandsText} ${m.roleTips} ${m.augments3d} ${m.pspNote}`.toLowerCase(),
      );
    }
    return map;
  }, [spoilerSafe]);

  const visibleAugments = useMemo(() => {
    const q = deferredAugmentQuery.trim().toLowerCase();
    return AUGMENTS_3D_CATALOG.filter((aug) => {
      if (augmentFilter === 'missable' && !aug.missable) return false;
      if (augmentFilter === 'rom-fixed' && !aug.romVerifiedCorrection) return false;
      if (
        augmentFilter !== 'all' &&
        augmentFilter !== 'missable' &&
        augmentFilter !== 'rom-fixed' &&
        aug.type !== augmentFilter
      ) {
        return false;
      }
      if (!q) return true;
      const resolvedSource = resolveSpoilerText(aug.source, aug.spoilerSource, spoilerSafe, false);
      return `${aug.num} ${aug.name} ${aug.type} ${resolvedSource} ${aug.effect} ${aug.statBonus}`
        .toLowerCase()
        .includes(q);
    });
  }, [augmentFilter, deferredAugmentQuery, spoilerSafe]);

  const visibleMembers = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return PARTY_MEMBERS.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (remainingOnly && checked[m.checkId]) return false;
      if (!q) return true;
      return haystacks.get(m.id)?.includes(q) ?? false;
    });
  }, [statusFilter, remainingOnly, checked, deferredQuery, haystacks]);

  function handleSelectSchematicMember(memberId: string) {
    setStatusFilter('all');
    setRemainingOnly(false);
    setQuery('');
    setFocusedId(memberId);
    if (jumpTimerRef.current !== null) {
      window.clearTimeout(jumpTimerRef.current);
    }
    jumpTimerRef.current = window.setTimeout(() => {
      jumpTimerRef.current = null;
      document.getElementById(memberId)?.scrollIntoView({
        behavior: getScrollBehavior(),
        block: 'center',
      });
    }, 30);
  }

  return (
    <div className="space-y-6">
      {/* Header & Interactive 12-Character Timeline */}
      <section className="ff4-window overflow-hidden">
        <div className="ff4-window-header flex flex-wrap items-center justify-between gap-3 px-3.5 py-4 sm:px-5">
          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              12 Playable Characters, Gear-Strip Rules &amp; 3D Augments
            </h1>
            <p className="text-xs text-violet-100 sm:text-sm">
              Final Five permanence vs. Temporary Departures, Pixel Remaster auto-unequip vs. older 2D manual gear-stripping, 3D Remake Augment inheritance + 13 Namingway steps, and PSP Cave of Trials / Lunar Ruins.
            </p>
          </div>
          <div className="rounded bg-black/30 px-3 py-1.5 text-right font-mono text-xs text-violet-100">
            <div className="text-sm font-bold text-white">
              {counts.done} / {counts.total} ({counts.percent}%)
            </div>
            <div>Heroes Tracked</div>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-ink-secondary">
                <Users className="h-4 w-4 text-lunar" aria-hidden="true" />
                <span>12-Character Roster Progress</span>
              </span>
              <span className="font-mono font-bold text-ink">
                {counts.done} / {counts.total}
              </span>
            </div>
            <progress
              className="ff4-progress ff4-progress-lunar"
              value={counts.done}
              max={Math.max(counts.total, 1)}
              aria-label="Playable party members tracked"
            />
          </div>

          {/* PR Auto-Unequip vs. Older 2D Gear-Strip Rule */}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="ff4-gate-safe flex items-start gap-2.5 rounded-lg p-3 text-xs">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-800 dark:text-emerald-300"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold text-ink">Pixel Remaster: Automatic Gear Return</p>
                <p className="mt-0.5 leading-relaxed text-ink-secondary">
                  Whenever a party member leaves temporarily or permanently in Pixel Remaster, their equipped weapons and armor are <strong className="text-ink">automatically unequipped into your inventory</strong>. Zero risk of losing rare equipment on exit!
                </p>
              </div>
            </div>

            <div className="ff4-gate-ponr flex items-start gap-2.5 rounded-lg p-3 text-xs">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-700 dark:text-rose-300"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold text-ink">
                  SNES / GBA / PSP Complete: Manual Gear-Strip Required!
                </p>
                <p className="mt-0.5 leading-relaxed text-ink-secondary">
                  On older 2D releases and PSP Complete Collection, <strong className="text-ink">manually unequip every departing ally</strong> (Kain at Mist &amp; Sealed Cavern, Tellah at Damcyan &amp; Zot, Rydia/Edward/Yang on ship, Twins at Baron, Cid at Dwarven Castle, Yang at Babel 5F, {spoilerSafe ? 'Lunar Elder' : 'FuSoYa'} at CPU) before triggering their exit scene!
                </p>
              </div>
            </div>
          </div>

          <PartyTimelineAndAugmentSchematic
            members={PARTY_MEMBERS}
            checked={checked}
            platform={platform}
            spoilerSafe={spoilerSafe}
            selectedMemberId={focusedId}
            onSelectMember={handleSelectSchematicMember}
          />
        </div>
      </section>

      {/* 12 Playable Characters */}
      <section className="space-y-3" aria-label="12 Playable character guides">
        <div className="ff4-window space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-ink">
              All 12 Playable Characters
            </h2>
            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Cecil, Kain, Rydia, Edge, Dualcast, Knife..."
                className="ff4-input pl-9 text-xs"
                aria-label="Search 12 playable characters"
              />
            </div>
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-2 border-t ff4-divider pt-2.5"
            role="group"
            aria-label="Filter party members by permanence"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-pressed={statusFilter === 'all'}
                onClick={() => setStatusFilter('all')}
                className={`ff4-btn px-2.5 py-1 text-xs ${statusFilter === 'all' ? 'ff4-btn-baron' : ''}`}
              >
                All ({PARTY_MEMBERS.length})
              </button>
              <button
                type="button"
                aria-pressed={statusFilter === 'final-five'}
                onClick={() => setStatusFilter('final-five')}
                className={`ff4-btn px-2.5 py-1 text-xs ${statusFilter === 'final-five' ? 'ff4-btn-baron' : ''}`}
              >
                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Final Five ({counts.finalFive})</span>
              </button>
              <button
                type="button"
                aria-pressed={statusFilter === 'temporary-departs'}
                onClick={() => setStatusFilter('temporary-departs')}
                className={`ff4-btn px-2.5 py-1 text-xs ${statusFilter === 'temporary-departs' ? 'ff4-btn-baron' : ''}`}
              >
                Temporary Departures ({counts.temp})
              </button>
            </div>

            <button
              type="button"
              aria-pressed={remainingOnly}
              onClick={() => setRemainingOnly((prev) => !prev)}
              className={`ff4-btn px-2.5 py-1 text-xs ${remainingOnly ? 'ff4-btn-primary' : ''}`}
            >
              Remaining Only
            </button>
          </div>
        </div>

        {visibleMembers.length === 0 ? (
          <div className="ff4-window p-8 text-center">
            <Users className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
            <p className="mt-2 font-display text-base font-bold text-ink">
              No party members match your filter.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {visibleMembers.map((member) => (
              <article
                key={member.id}
                id={member.id}
                className={`ff4-window flex flex-col gap-2.5 p-4 scroll-mt-24 ${
                  focusedId === member.id ? 'ff4-target-highlight' : ''
                }`}
              >
                <CheckBoxRow
                  id={`chk-${member.id}`}
                  checked={Boolean(checked[member.checkId])}
                  onToggle={() => onToggleChecked(member.checkId)}
                  monoTag={`Act ${member.joinAct}`}
                  label={
                    <SpoilerText
                      safeText={member.name}
                      spoilerText={member.spoilerName}
                      spoilerSafe={spoilerSafe}
                    />
                  }
                  badge={
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      <span
                        className={`ff4-pill ${
                          member.status === 'final-five' ? 'school-white' : 'school-black'
                        }`}
                      >
                        {member.jobTitle}
                      </span>
                      {member.status === 'final-five' ? (
                        <span className="rounded bg-amber-300 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                          Final Five
                        </span>
                      ) : (
                        <span className="rounded bg-indigo-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary dark:bg-violet-300/15 dark:text-violet-200">
                          Departs
                        </span>
                      )}
                    </span>
                  }
                />

                <div className="flex flex-wrap gap-1.5 px-1">
                  {member.signatureCommands.map((cmd) => (
                    <span
                      key={`${member.id}-cmd-${cmd}`}
                      className="rounded border border-indigo-700/40 bg-violet-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary dark:border-violet-300/40 dark:text-violet-200"
                    >
                      {cmd}
                    </span>
                  ))}
                </div>

                <div className="space-y-1.5 px-1 text-xs leading-relaxed">
                  <p className="text-ink-secondary">
                    <strong className="text-ink">Join / Leave Arc:</strong>{' '}
                    {member.joinLeaveTimeline}
                  </p>
                  <p className="text-ink-secondary">
                    <strong className="text-ink">Gear Rule:</strong> {member.gearStripNote}
                  </p>
                  <p className="text-ink-secondary">
                    <strong className="text-ink">Combat Role:</strong> {member.roleTips}
                  </p>
                </div>

                <div className="mt-auto space-y-1.5 border-t ff4-divider pt-2.5 text-xs">
                  <p
                    className={
                      platform === '3d-remake'
                        ? 'rounded border border-violet-600/50 bg-violet-500/15 p-2 text-ink'
                        : 'text-ink-muted'
                    }
                  >
                    <strong className="text-ink">3D Remake Augments:</strong> {member.augments3d}
                  </p>
                  <p
                    className={
                      platform === 'psp-complete'
                        ? 'rounded border border-violet-600/50 bg-violet-500/15 p-2 text-ink'
                        : 'text-ink-muted'
                    }
                  >
                    <strong className="text-ink">PSP Complete Collection:</strong> {member.pspNote}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Tabbed Mechanics, Stat Growth, 39 3D Augments, Chocobo & Developer's Office Reference Hub */}
      <section
        className="ff4-window overflow-hidden"
        aria-label="Character mechanics, Lv.70+ stat growth, 39 3D Augments, Chocobo & Developer's Office reference"
      >
        <div className="ff4-window-header space-y-3 px-3.5 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-white sm:text-lg">
                Abilities, Stats &amp; Edition Extras
              </h2>
              <p className="text-xs text-violet-100">
                Complete 12-Character Command Mechanics, Pixel Remaster Lv.70+ Stat Growth, all 39 3D Remake Augments and 13 Namingway Steps, Chocobo Mechanics, Developer&apos;s Office, and PSP Trials.
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Party and mechanics reference sections"
            className="flex flex-wrap gap-1.5 border-t border-amber-200/25 pt-3"
          >
            {(
              [
                ['commands', 'Battle Commands', Swords],
                ['growth', 'Lv.70+ Stat Growth', TrendingUp],
                ['augments', `39 3D Augments + Namingway (${counts.namingwayDone}/13)`, Sparkles],
                ['world', 'Chocobos, Secret Room & PSP Extras', BookOpen],
              ] as const
            ).map(([key, label, Icon], idx) => (
              <button
                key={key}
                id={`ff4-party-tab-${key}`}
                ref={(el) => {
                  refTabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={refTab === key}
                aria-controls={`ff4-party-panel-${key}`}
                tabIndex={refTab === key ? 0 : -1}
                onClick={() => setRefTab(key)}
                onKeyDown={(e) => handleRefTabKeyDown(e, idx)}
                className={`ff4-rail-btn text-xs ${refTab === key ? 'ff4-rail-btn-active' : ''}`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: 12-Character Command Mechanics Table */}
        {refTab === 'commands' && (
          <div
            id="ff4-party-panel-commands"
            role="tabpanel"
            aria-labelledby="ff4-party-tab-commands"
            className="space-y-4 p-4 sm:p-5"
          >
            <div
              id="command-mechanics"
              className={`space-y-3 scroll-mt-24 ${
                focusedId === 'command-mechanics' ? 'ff4-target-highlight rounded-md p-1' : ''
              }`}
            >
              <div className="ff4-lunar-banner rounded-md p-3 text-xs leading-relaxed text-ink-secondary">
                <strong className="text-ink">Key Pixel Remaster vs. 3D Differences:</strong> In Pixel
                Remaster and classic 2D editions, <strong className="text-ink">Porom&apos;s Cry</strong>{' '}
                cuts your escape time in half (it only lowers enemy Defense in the 3D Remake).{' '}
                <strong className="text-ink">Palom &amp; Porom&apos;s Twincast</strong> casts{' '}
                <span className="font-mono font-bold text-ink">74.6% Pyro</span> (10 MP each),{' '}
                <span className="font-mono font-bold text-ink">25% Comet</span> (20 MP each, ignores
                Reflect), or <span className="font-mono font-bold text-ink">0.4% Fail</span> — never
                50-MP Flare. Also, <strong className="text-ink">Edward&apos;s Sing</strong> targets
                every enemy at once in Pixel Remaster.
              </div>

              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="12 character command mechanics table"
              >
                <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 ff4-divider font-display text-[11px] uppercase tracking-wider text-lunar">
                      <th className="py-2 pr-3">Hero</th>
                      <th className="py-2 pr-3">Command</th>
                      <th className="py-2 pr-3">Charge Time</th>
                      <th className="py-2 pr-3">Pixel Remaster / Classic 2D</th>
                      <th className="py-2">3D Remake / PSP Differences</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff4-divider">
                    {PARTY_MEMBERS.flatMap((member) =>
                      member.prCommands.map((cmd, idx) => (
                        <tr key={`${member.id}-cmdrow-${cmd.name}`}>
                          <td className="whitespace-nowrap py-2.5 pr-3 font-semibold text-ink">
                            {idx === 0
                              ? resolveSpoilerText(member.name, member.spoilerName, spoilerSafe, false)
                              : ''}
                          </td>
                          <td className="whitespace-nowrap py-2.5 pr-3 font-mono font-bold text-lunar">
                            {cmd.name}
                          </td>
                          <td className="whitespace-nowrap py-2.5 pr-3 font-mono text-paladin">
                            {cmd.ct}
                          </td>
                          <td className="py-2.5 pr-3 leading-relaxed text-ink-secondary">
                            {cmd.prMechanics}
                          </td>
                          <td className="py-2.5 leading-relaxed text-ink-muted">{cmd.delta3d}</td>
                        </tr>
                      )),
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Lv.70+ Pixel Remaster Stat Growth Tables */}
        {refTab === 'growth' && (
          <div
            id="ff4-party-panel-growth"
            role="tabpanel"
            aria-labelledby="ff4-party-tab-growth"
            className="space-y-4 p-4 sm:p-5"
          >
            <div
              id="lv70-growth"
              className={`space-y-4 scroll-mt-24 ${
                focusedId === 'lv70-growth' ? 'ff4-target-highlight rounded-md p-1' : ''
              }`}
            >
              <div className="ff4-lunar-banner space-y-1.5 rounded-md p-3.5 text-xs leading-relaxed text-ink-secondary">
                <p className="font-bold text-ink">
                  Pixel Remaster Lv.70+ Stat Maxing Rules (Zero Negative Growth!)
                </p>
                <p>
                  <strong className="text-ink">Lv. 1–70:</strong> All 5 base stats (STR / AGI / STA
                  / INT / SPI) are <strong className="text-ink">100% fixed</strong> (reloading only
                  varies HP/MP).{' '}
                  <strong className="text-ink">Lv. 71–99 (29 level-ups):</strong> Each level rolls 1
                  of 8 growth patterns — and <strong className="text-ink">Pixel Remaster replaced EVERY classic SNES/GBA negative stat roll with 0</strong>!
                  Use the Pixel Remaster{' '}
                  <span className="font-mono font-bold text-ink">0× EXP Boost</span> while farming
                  Pink Tail or rare drops, then switch to{' '}
                  <span className="font-mono font-bold text-ink">0.5× or 1× EXP</span> with
                  Quicksave to roll one level at a time (avoid multi-level jumps at 4× EXP). Even
                  after Lv. 99, you can still raise HP and MP with{' '}
                  <strong className="text-ink">Silver Apple (+50 HP)</strong>,{' '}
                  <strong className="text-ink">Golden Apple (+100 HP)</strong>, and{' '}
                  <strong className="text-ink">Soma Drop (+10 MP)</strong>.
                </p>
              </div>

              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="Pixel Remaster Lv.70+ Final Five stat growth table"
              >
                <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 ff4-divider font-display text-[11px] uppercase tracking-wider text-lunar">
                      <th className="py-2 pr-3">Final-Five Hero</th>
                      <th className="py-2 pr-3">Fixed Lv.70 Base</th>
                      <th className="py-2 pr-3">Lv.71–99 Patterns (STR/AGI/STA/INT/SPI)</th>
                      <th className="py-2 pr-3">Recommended 29 Rolls</th>
                      <th className="py-2">Target Lv.99 w/ Gear</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff4-divider">
                    {LV70_STAT_GROWTH.map((g) => (
                      <tr key={g.id}>
                        <td className="py-2.5 pr-3 font-semibold text-ink">
                          <span className="block">
                            {resolveSpoilerText(g.name, g.spoilerName, spoilerSafe, false)}
                          </span>
                          <span className="mt-1 block text-[11px] font-normal text-ink-muted">
                            {g.notes}
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-3 font-mono text-[11px] font-semibold text-ink-secondary dark:text-violet-200">
                          {g.lv70Base}
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[11px] text-ink-secondary">
                          {g.growthPatterns.join(' · ')}
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[11px] text-lunar">
                          {g.recommendedPlan}
                        </td>
                        <td className="py-2.5 font-mono text-[11px] font-bold text-paladin">
                          {g.targetLv99}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Complete 39 3D Remake Augments + 13-Step Namingway Quest */}
        {refTab === 'augments' && (
          <div
            id="ff4-party-panel-augments"
            role="tabpanel"
            aria-labelledby="ff4-party-tab-augments"
            className="space-y-6 p-4 sm:p-5"
          >
            {/* Inheritance Summary */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-ink">
                  Augments from Departing Allies (3D Remake)
                </h3>
                <RecoveryBadge status="3d-psp-only" compact />
              </div>

              <p className="text-xs leading-relaxed text-ink-secondary">
                <strong className="text-ink">Augment Inheritance Rule:</strong> Giving{' '}
                <span className="font-mono font-bold text-ink">0</span> Augments returns{' '}
                <span className="font-mono font-bold text-ink">1</span>; giving{' '}
                <span className="font-mono font-bold text-ink">1</span> returns{' '}
                <span className="font-mono font-bold text-ink">2</span>; giving{' '}
                <span className="font-mono font-bold text-ink">2+</span> returns all{' '}
                <span className="font-mono font-bold text-ink">3</span> (Palom &amp; Porom exception:
                give <span className="font-mono font-bold text-ink">3 total</span> [2+1 either way]
                for <strong className="text-ink">Dualcast</strong>). Impossible to claim all 39 in 1
                playthrough — Augments carry over across up to 3 NG+ cycles!
              </p>

              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="3D Remake Augment inheritance table"
              >
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 ff4-divider font-display text-[11px] uppercase tracking-wider text-lunar">
                      <th className="py-2 pr-3">Departing Ally</th>
                      <th className="py-2 pr-3">Claim Window</th>
                      <th className="py-2 pr-3">0 Given</th>
                      <th className="py-2 pr-3">1 Given</th>
                      <th className="py-2 pr-3">2+ Given</th>
                      <th className="py-2">Cutoff Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff4-divider">
                    {AUGMENT_INHERITANCE_ROWS.map((row) => (
                      <tr key={row.character}>
                        <td className="py-2 pr-3 font-semibold text-ink">
                          {spoilerSafe ? row.character : (row.spoilerCharacter ?? row.character)}
                        </td>
                        <td className="py-2 pr-3 text-ink-secondary">
                          {spoilerSafe
                            ? row.cutoffWindow
                            : (row.spoilerCutoffWindow ?? row.cutoffWindow)}
                        </td>
                        <td className="py-2 pr-3 font-mono text-ink-secondary dark:text-violet-200">
                          {row.zeroGiven}
                        </td>
                        <td className="py-2 pr-3 font-mono text-ink-secondary dark:text-violet-200">
                          {row.oneGiven}
                        </td>
                        <td className="py-2 pr-3 font-mono font-bold text-paladin">
                          {row.twoPlusGiven}
                        </td>
                        <td className="py-2 text-ink-muted">{row.missableNote}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Complete 39-Augment Catalog */}
            <div
              id="augments-3d"
              className={`space-y-3 border-t ff4-divider pt-5 scroll-mt-24 ${
                focusedId === 'augments-3d' ? 'ff4-target-highlight rounded-md p-1' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-ink">
                    Complete 39-Augment 3D Remake List (Lv.71+ Stat Bonuses)
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Lv.71–99 stat bonuses only apply when an Augment is equipped in one of the 4
                    battle command slots at level-up (not Auto-Battle). Gil Toss and MP Efficiency
                    cannot be obtained.
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-lunar">
                  {visibleAugments.length} / {AUGMENTS_3D_CATALOG.length} Shown
                </span>
              </div>

              <div className="ff4-panel-muted rounded-md p-3 text-xs leading-relaxed text-ink-secondary">
                <strong className="text-ink">Three Useful Lv.71+ Bonuses:</strong>{' '}
                <span className="font-mono font-semibold text-paladin">Dualcast</span> grants{' '}
                <span className="font-mono font-bold text-ink">MP+5, INT+1, SPI+1</span> ·{' '}
                <span className="font-mono font-semibold text-paladin">Bless</span> grants{' '}
                <span className="font-mono font-bold text-ink">SPI+1</span> (not INT+1) ·{' '}
                <span className="font-mono font-semibold text-paladin">Eye Gouge</span> grants{' '}
                <span className="font-mono font-bold text-ink">SPD+1</span> (not MP+5, INT+1).
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                  <Search
                    className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={augmentQuery}
                    onChange={(e) => setAugmentQuery(e.target.value)}
                    placeholder="Search Dualcast, Darkness, Limit Break, SPI+1..."
                    className="ff4-input pl-9 text-xs"
                    aria-label="Search 39 3D Remake Augments"
                  />
                </div>
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Filter 3D Remake Augments"
                >
                  {(
                    [
                      ['all', `All (${AUGMENTS_3D_CATALOG.length})`],
                      ['Plot', 'Plot'],
                      ['Inherited', 'Inherited'],
                      ['Quest', 'Namingway Quest'],
                      ['missable', 'Missable'],
                      ['rom-fixed', 'Key Bonus Notes (3)'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={augmentFilter === key}
                      onClick={() => setAugmentFilter(key)}
                      className={`ff4-btn px-2.5 py-1 text-xs ${
                        augmentFilter === key
                          ? key === 'missable'
                            ? 'ff4-btn-danger'
                            : 'ff4-btn-baron'
                          : ''
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="Complete 39 3D Remake Augments catalog table"
              >
                <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 ff4-divider font-display text-[11px] uppercase tracking-wider text-lunar">
                      <th className="py-2 pr-2">#</th>
                      <th className="py-2 pr-3">Augment</th>
                      <th className="py-2 pr-3">Type</th>
                      <th className="py-2 pr-3">Exact Unlock Trigger</th>
                      <th className="py-2 pr-3">Effect</th>
                      <th className="py-2 pr-3">Lv.71+ Bonus</th>
                      <th className="py-2 pr-2">Missable</th>
                      <th className="py-2">Max</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff4-divider">
                    {visibleAugments.map((aug) => (
                      <tr
                        key={aug.id}
                        id={aug.id}
                        className={`scroll-mt-24 ${
                          focusedId === aug.id ? 'ff4-target-highlight' : ''
                        }`}
                      >
                        <td className="py-2 pr-2 font-mono text-ink-muted">
                          {String(aug.num).padStart(2, '0')}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3 font-semibold text-ink">
                          {aug.name}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3 font-mono text-[11px] text-ink-secondary">
                          {aug.type}
                        </td>
                        <td className="py-2 pr-3 leading-relaxed text-ink-secondary">
                          {resolveSpoilerText(aug.source, aug.spoilerSource, spoilerSafe, false)}
                        </td>
                        <td className="py-2 pr-3 leading-relaxed text-ink-muted">{aug.effect}</td>
                        <td className="whitespace-nowrap py-2 pr-3 font-mono font-bold text-paladin">
                          <span>{aug.statBonus}</span>
                          {aug.romVerifiedCorrection && (
                            <span className="ml-1.5 rounded bg-amber-300 px-1 py-0.5 text-[9px] font-bold text-slate-950">
                              Note
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-2 text-[11px]">
                          {aug.missable ? (
                            <span className="font-semibold text-rose-800 dark:text-rose-300">
                              {aug.missableDetail}
                            </span>
                          ) : (
                            <span className="text-ink-muted">{aug.missableDetail}</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap py-2 font-mono text-[11px] text-ink-muted">
                          {aug.maxPerSave}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="ff4-panel p-3 text-xs">
                <p className="font-display text-[11px] font-bold uppercase tracking-wider text-lunar">
                  Base Command Lv.71+ Stat Bonuses (3D Remake)
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {AUGMENTS_3D_BASE_COMMAND_BONUSES.map((item) => (
                    <span
                      key={item.command}
                      className="rounded border border-indigo-700/35 bg-violet-500/10 px-2 py-0.5 font-mono text-[11px] text-ink-secondary dark:border-violet-300/35 dark:text-violet-200"
                    >
                      <strong className="text-ink">{item.command}:</strong> {item.bonus}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 13-Step Namingway Quest Checklist (Per-UID Scoped, Hardened & Resettable) */}
            <div
              id="namingway-quest"
              className={`space-y-3 border-t ff4-divider pt-5 scroll-mt-24 ${
                focusedId === 'namingway-quest' ? 'ff4-target-highlight rounded-md p-2' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-ink">
                    Namingway’s Quest (3D Remake, {counts.namingwayDone}/
                    {NAMINGWAY_STEPS.length})
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Do the steps in order. Your checklist is saved on this device for each account and is cleared when you reset your progress.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-lunar">
                    {counts.namingwayDone} / {NAMINGWAY_STEPS.length} Steps
                  </span>
                  {counts.namingwayDone > 0 && (
                    <button
                      type="button"
                      onClick={handleResetNamingway}
                      className="ff4-btn px-2 py-1 text-xs"
                      aria-label="Reset all 13 Namingway quest steps"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset 13 Steps</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {NAMINGWAY_STEPS.map((nw) => (
                  <CheckBoxRow
                    key={nw.step}
                    id={`namingway-step-${nw.step}`}
                    checked={Boolean(namingwayChecked[nw.step])}
                    onToggle={() => toggleNamingwayStep(nw.step)}
                    compact
                    monoTag={`#${String(nw.step).padStart(2, '0')}`}
                    label={nw.name}
                    subtitle={
                      <>
                        <span className="block">{nw.location}</span>
                        <span className="block font-semibold text-paladin">{nw.reward}</span>
                      </>
                    }
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Chocobo Mechanics, Dwarven Castle Developer's Office & PSP Trials */}
        {refTab === 'world' && (
          <div
            id="ff4-party-panel-world"
            role="tabpanel"
            aria-labelledby="ff4-party-tab-world"
            className="space-y-6 p-4 sm:p-5"
          >
            {/* Chocobo Forests, White / Black / Fat Chocobo */}
            <div
              id="chocobo-mechanics"
              className={`space-y-3 scroll-mt-24 ${
                focusedId === 'chocobo-mechanics' ? 'ff4-target-highlight rounded-md p-1' : ''
              }`}
            >
              <h3 className="font-display text-sm font-bold text-ink">
                Chocobo Forests, White / Black / Fat Chocobo Mechanics
              </h3>
              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="Chocobo forests and Fat Chocobo mechanics table"
              >
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 ff4-divider font-display text-[11px] uppercase tracking-wider text-lunar">
                      <th className="py-2 pr-3">Chocobo</th>
                      <th className="py-2 pr-3">Locations / Summon</th>
                      <th className="py-2 pr-3">Primary Effect</th>
                      <th className="py-2">Rules &amp; Pixel Remaster Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff4-divider">
                    {CHOCOBO_MECHANICS.map((ch) => (
                      <tr key={ch.id}>
                        <td className="whitespace-nowrap py-2.5 pr-3 font-semibold text-ink">
                          {ch.kind}
                        </td>
                        <td className="py-2.5 pr-3 leading-relaxed text-ink-secondary">
                          {ch.locations}
                        </td>
                        <td className="py-2.5 pr-3 leading-relaxed text-ink-secondary">
                          {ch.effect}
                        </td>
                        <td className="py-2.5 leading-relaxed text-ink-muted">{ch.rules}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Dwarven Castle Developer's Office PR Removal + Legacy Staff Note */}
            <div
              id="developers-office"
              className={`space-y-3 border-t ff4-divider pt-5 scroll-mt-24 ${
                focusedId === 'developers-office' ? 'ff4-target-highlight rounded-md p-2' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-ink">
                  Dwarven Castle Secret Pub &amp; Developer&apos;s Office
                </h3>
                <span className="rounded bg-amber-300 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                  Pixel Remaster Plaque: &ldquo;{DEVELOPERS_OFFICE_DELTA.prPlaque}&rdquo;
                </span>
              </div>

              <div className="ff4-ponr-banner rounded-md p-3 text-xs leading-relaxed">
                <strong>Pixel Remaster Difference:</strong> {DEVELOPERS_OFFICE_DELTA.prStatus}{' '}
                Walking through the hidden passage displays only the memorial plaque{' '}
                <strong>&ldquo;{DEVELOPERS_OFFICE_DELTA.prPlaque}&rdquo;</strong>.
              </div>

              <p className="text-xs leading-relaxed text-ink-secondary">
                <strong className="text-ink">Exact Route:</strong>{' '}
                {DEVELOPERS_OFFICE_DELTA.location}
              </p>
              <p className="text-xs leading-relaxed text-ink-secondary">
                <strong className="text-ink">Legacy SNES / PS1 / GBA / PSP Main Floor:</strong>{' '}
                {DEVELOPERS_OFFICE_DELTA.legacyMainFloor}
              </p>

              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="Legacy Developer's Office staff joke battles table"
              >
                <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 ff4-divider font-display text-[11px] uppercase tracking-wider text-lunar">
                      <th className="py-2 pr-3">Staff Encounter</th>
                      <th className="py-2 pr-3">HP</th>
                      <th className="py-2">Behavior / Drop</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff4-divider">
                    {DEVELOPERS_OFFICE_DELTA.legacyStaffBattles.map((battle) => (
                      <tr key={battle.name}>
                        <td className="whitespace-nowrap py-2 pr-3 font-semibold text-ink">
                          {battle.name}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3 font-mono text-paladin">
                          {battle.hp}
                        </td>
                        <td className="py-2 text-ink-secondary">{battle.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid gap-3 md:grid-cols-2 text-xs">
                <p className="ff4-panel p-3 leading-relaxed text-ink-secondary">
                  <strong className="text-ink">Side Rooms (Legacy):</strong>{' '}
                  {DEVELOPERS_OFFICE_DELTA.legacySideRooms}
                </p>
                <p className="ff4-panel p-3 leading-relaxed text-ink-secondary">
                  <strong className="text-ink">3D Remake Exclusive:</strong>{' '}
                  {DEVELOPERS_OFFICE_DELTA.remake3dNote}
                </p>
              </div>
            </div>

            {/* PSP Complete Collection Delta Cards */}
            <div className="space-y-3 border-t ff4-divider pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-lunar" aria-hidden="true" />
                  <h3 className="font-display text-sm font-bold text-ink">
                    PSP Complete Collection (GBA Advance): Party Swap, Cave of Trials, Lunar Ruins
                    &amp; Interlude
                  </h3>
                </div>
                <RecoveryBadge status="3d-psp-only" compact />
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <article className="ff4-panel space-y-1.5 p-3.5 text-xs">
                  <h4 className="font-display text-sm font-bold text-ink">
                    Mysidia Party Swap &amp; Cave of Trials
                  </h4>
                  <p className="leading-relaxed text-ink-secondary">
                    After clearing {spoilerSafe ? 'the Act 4 Colossus' : 'Giant of Babel'} in
                    PSP/GBA, swap{' '}
                    <strong className="text-ink">Edward, Yang, Palom, Porom, and Cid</strong> into
                    the endgame party at Mysidia. First swap unlocks the 8-floor{' '}
                    <strong className="text-ink">Cave of Trials</strong> on Mt. Ordeals featuring 5
                    boss-guarded weapons (Godhand, Triton&apos;s Dagger, Thor&apos;s Hammer,
                    Apollo&apos;s Harp, Seraphim&apos;s Mace) plus Great Malboro &amp; Golden Toad.{' '}
                    <em>(Absent in Pixel Remaster.)</em>
                  </p>
                </article>

                <article className="ff4-panel space-y-1.5 p-3.5 text-xs">
                  <h4 className="font-display text-sm font-bold text-ink">
                    Lunar Ruins (~40 Floors, Post-Game)
                  </h4>
                  <p className="leading-relaxed text-ink-secondary">
                    Unlocks in {spoilerSafe ? 'the Final Realm' : 'the Red Moon'} after defeating{' '}
                    {spoilerSafe ? 'the final lunar sovereign' : 'Zeromus'}. Features randomized
                    floors, <strong className="text-ink">Brachioraidos</strong> (drops Hero&apos;s
                    Shield), character-specific <strong className="text-ink">Lunar Summon Trials</strong>{' '}
                    (Cecil&apos;s Lightbringer, Kain&apos;s Abel&apos;s Lance — answer &ldquo;No&rdquo;
                    to his dark self!, Rosa&apos;s White Ring, Rydia&apos;s Mist Ring, etc.), and
                    post-game superboss{' '}
                    <strong className="text-ink">
                      {spoilerSafe ? 'Lunar Sovereign EG' : 'Zeromus EG'}
                    </strong>
                    .
                  </p>
                </article>

                <article className="ff4-panel space-y-1.5 p-3.5 text-xs">
                  <h4 className="font-display text-sm font-bold text-ink">
                    Bundled FF IV -Interlude-
                  </h4>
                  <p className="leading-relaxed text-ink-secondary">
                    Linear bridge scenario set ~1 year after{' '}
                    {spoilerSafe ? 'the main finale' : 'Zeromus'} (Damcyan → Mt. Hobs Dad Bomb →
                    Ursula&apos;s birth → Sealed Cave → Tower of Babil Eidolon impostor → Rosa reveal
                    leading into <em>The After Years</em>). Note: PSP retains manual gear-stripping
                    and omits the 3D Remake&apos;s Augments &amp; Namingway quest.
                  </p>
                </article>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
