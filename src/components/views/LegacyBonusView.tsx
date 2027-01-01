import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Compass,
  Flame,
  Info,
  Layers,
  Moon,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Users,
} from 'lucide-react';
import {
  ALL_LEGACY_BONUS_CHECK_IDS,
  BRACHIORAIDOS_BOSS,
  CAVE_OF_TRIALS_BOSSES,
  CAVE_OF_TRIALS_FLOORS,
  CAVE_OF_TRIALS_OVERVIEW,
  GBA_PSP_VERSION_NOTES,
  GERYON_3D_BOSS,
  GOLDEN_TOAD_FARM_CARD,
  INTERLUDE_BOSSES,
  INTERLUDE_MISSABLES,
  INTERLUDE_OVERVIEW,
  INTERLUDE_STOPS,
  LEGACY_BONUS_MILESTONES,
  LEGACY_EDITION_MATRIX,
  LUNAR_FINAL_SUPERBOSS,
  LUNAR_RUINS_OVERVIEW,
  LUNAR_RUINS_TRIALS,
  LUNAR_SUMMON_BOSSES,
  MYSIDIA_PARTY_SWAP_RULES,
  PROTO_BABIL_3D_BOSS,
  REMAKE_3D_KEY_AUGMENTS,
  REMAKE_3D_NG_RULES,
} from '../../data/legacyBonus';
import type { LegacyBonusCheckId, LegacyBonusSubTab } from '../../data/legacyBonus';
import {
  clearLegacyBonusChecked,
  getLegacyBonusStorageKey,
  loadLegacyBonusChecked,
  saveLegacyBonusChecked,
} from '../../lib/legacyBonusStorage';
import { getScrollBehavior } from '../../lib/scroll';
import { resolveSpoilerText } from '../../lib/spoiler';
import type { GuidePlatform } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { SpoilerText } from '../ui/SpoilerText';

const US_NUMBER = new Intl.NumberFormat('en-US');

function formatAffinityList(list: readonly string[]): string {
  return list.length > 0 ? list.join(', ') : 'None';
}

interface LegacyBonusViewProps {
  spoilerSafe: boolean;
  platform: GuidePlatform;
  sessionUid?: string | null;
  highlightId?: string | null;
  highlightNonce?: number;
}

const SUB_TAB_ORDER: readonly LegacyBonusSubTab[] = [
  'cave-of-trials',
  'lunar-ruins',
  'interlude',
  'remake-3d-ng',
];

const TRIAL_CHARACTERS = [
  'All',
  'Cecil',
  'Kain',
  'Rosa',
  'Rydia',
  'Edge',
  'Yang',
  'Palom',
  'Porom',
  'Edward',
  'Cid',
] as const;

type TrialCharacterFilter = (typeof TRIAL_CHARACTERS)[number];

const TALL_SECTION_IDS = new Set<string>([
  'cave-of-trials',
  'lunar-ruins',
  'interlude',
  'remake-3d-ng',
  'mysidia-swap',
  'boss-brachioraidos',
  'boss-lunar-final-eg',
  'boss-3d-geryon',
  'boss-3d-proto-babil',
]);

function resolveSubTabForAnchor(anchorId: string): LegacyBonusSubTab | null {
  if (
    anchorId === 'cave-of-trials' ||
    anchorId === 'mysidia-swap' ||
    anchorId === 'golden-toad' ||
    anchorId.startsWith('cot-') ||
    anchorId.startsWith('note-') ||
    anchorId === 'lb-check-mysidia-swap' ||
    anchorId === 'lb-check-cave-of-trials'
  ) {
    return 'cave-of-trials';
  }
  if (
    anchorId === 'lunar-ruins' ||
    anchorId.startsWith('lunar-') ||
    anchorId.startsWith('trial-') ||
    anchorId === 'boss-brachioraidos' ||
    anchorId === 'boss-lunar-final-eg' ||
    anchorId === 'lb-check-lunar-trials' ||
    anchorId === 'lb-check-brachioraidos' ||
    anchorId === 'lb-check-lunar-final-eg'
  ) {
    return 'lunar-ruins';
  }
  if (
    anchorId === 'interlude' ||
    anchorId.startsWith('interlude-') ||
    anchorId === 'lb-check-interlude'
  ) {
    return 'interlude';
  }
  if (
    anchorId === 'remake-3d-ng' ||
    anchorId.startsWith('aug-3d-') ||
    anchorId.startsWith('prep-3d-') ||
    anchorId.startsWith('boss-3d-') ||
    anchorId.startsWith('lb-check-3d-')
  ) {
    return 'remake-3d-ng';
  }
  return null;
}

function initialSubTabForPlatform(platform: GuidePlatform): LegacyBonusSubTab {
  return platform === '3d-remake' ? 'remake-3d-ng' : 'cave-of-trials';
}

export function LegacyBonusView({
  spoilerSafe,
  platform,
  sessionUid = null,
  highlightId,
  highlightNonce = 0,
}: LegacyBonusViewProps) {
  const [subTab, setSubTab] = useState<LegacyBonusSubTab>(
    () => (highlightId ? resolveSubTabForAnchor(highlightId) : null) ?? initialSubTabForPlatform(platform),
  );
  const [characterFilter, setCharacterFilter] = useState<TrialCharacterFilter>('All');
  const [augmentQuery, setAugmentQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const [bonusChecked, setBonusChecked] = useState<Record<string, boolean>>(() =>
    loadLegacyBonusChecked(sessionUid),
  );

  // Sync bonus checklist across account switches & sibling browser tabs
  useEffect(() => {
    setBonusChecked(loadLegacyBonusChecked(sessionUid));
    setConfirmReset(false);
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
      return;
    }
    const activeKey = getLegacyBonusStorageKey(sessionUid);
    const onStorage = (event: StorageEvent) => {
      if (event.key === activeKey || event.key === null) {
        setBonusChecked(loadLegacyBonusChecked(sessionUid));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [sessionUid]);

  const subTabRefs = useRef<Record<LegacyBonusSubTab, HTMLButtonElement | null>>({
    'cave-of-trials': null,
    'lunar-ruins': null,
    interlude: null,
    'remake-3d-ng': null,
  });

  const handleSubTabKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    current: LegacyBonusSubTab,
  ) => {
    const idx = SUB_TAB_ORDER.indexOf(current);
    if (idx < 0) return;
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % SUB_TAB_ORDER.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + SUB_TAB_ORDER.length) % SUB_TAB_ORDER.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = SUB_TAB_ORDER.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      const nextTab = SUB_TAB_ORDER[nextIdx];
      setSubTab(nextTab);
      subTabRefs.current[nextTab]?.focus();
    }
  };

  useEffect(() => {
    if (!highlightId) return;
    const targetSubTab = resolveSubTabForAnchor(highlightId);
    if (targetSubTab) {
      setSubTab(targetSubTab);
    }
    if (highlightId.startsWith('trial-') || highlightId.startsWith('lunar-summon-')) {
      setCharacterFilter('All');
    }
    if (highlightId.startsWith('aug-3d-')) {
      setAugmentQuery('');
    }
    const timerId = window.setTimeout(() => {
      const el = document.getElementById(highlightId);
      if (el) {
        el.scrollIntoView({
          behavior: getScrollBehavior(),
          block: TALL_SECTION_IDS.has(highlightId) ? 'start' : 'center',
        });
      }
    }, 60);
    return () => window.clearTimeout(timerId);
  }, [highlightId, highlightNonce]);

  const toggleBonusMilestone = (id: LegacyBonusCheckId) => {
    setConfirmReset(false);
    const latest = loadLegacyBonusChecked(sessionUid);
    const next: Record<string, boolean> = { ...latest, ...bonusChecked };
    if (next[id]) {
      delete next[id];
    } else {
      next[id] = true;
    }
    const saved = saveLegacyBonusChecked(next, sessionUid);
    setBonusChecked(saved);
  };

  const handleResetBonusTracker = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    clearLegacyBonusChecked(sessionUid);
    setBonusChecked({});
    setConfirmReset(false);
  };

  const completedCount = useMemo(
    () => ALL_LEGACY_BONUS_CHECK_IDS.filter((id) => Boolean(bonusChecked[id])).length,
    [bonusChecked],
  );

  const milestonesByTab = useMemo(() => {
    const grouped: Record<LegacyBonusSubTab, typeof LEGACY_BONUS_MILESTONES[number][]> = {
      'cave-of-trials': [],
      'lunar-ruins': [],
      interlude: [],
      'remake-3d-ng': [],
    };
    for (const m of LEGACY_BONUS_MILESTONES) {
      grouped[m.subTab].push(m);
    }
    return grouped;
  }, []);

  const filteredTrials = useMemo(() => {
    if (characterFilter === 'All') return LUNAR_RUINS_TRIALS;
    return LUNAR_RUINS_TRIALS.filter((t) => t.characters.includes(characterFilter));
  }, [characterFilter]);

  const filteredLunarSummons = useMemo(() => {
    if (characterFilter === 'All') return LUNAR_SUMMON_BOSSES;
    return LUNAR_SUMMON_BOSSES.filter((s) =>
      s.trialOwner.toLowerCase().includes(characterFilter.toLowerCase()),
    );
  }, [characterFilter]);

  const filteredAugments = useMemo(() => {
    const q = augmentQuery.trim().toLowerCase();
    if (!q) return REMAKE_3D_KEY_AUGMENTS.augments;
    return REMAKE_3D_KEY_AUGMENTS.augments.filter((aug) => {
      const resolvedSource = resolveSpoilerText(
        aug.source,
        aug.spoilerSource,
        spoilerSafe,
        false,
      );
      return `${aug.name} ${resolvedSource} ${aug.effect} ${aug.superbossRole}`
        .toLowerCase()
        .includes(q);
    });
  }, [augmentQuery, spoilerSafe]);

  const renderMilestoneChecklist = (tabId: LegacyBonusSubTab, heading: string) => {
    const items = milestonesByTab[tabId];
    return (
      <section className="ff4-window overflow-hidden" aria-label={heading}>
        <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <h2 className="font-display text-sm font-bold text-white sm:text-base">{heading}</h2>
          <span className="font-mono text-xs text-violet-100">
            {items.filter((m) => Boolean(bonusChecked[m.id])).length}/{items.length} local checks
          </span>
        </div>
        <div className="space-y-2 p-3 sm:p-4">
          {items.map((m) => {
            const isChecked = Boolean(bonusChecked[m.id]);
            return (
              <div key={m.id} id={m.id} className="scroll-mt-24">
                <CheckBoxRow
                  id={`cb-${m.id}`}
                  checked={isChecked}
                  onToggle={() => toggleBonusMilestone(m.id)}
                  compact
                  className={highlightId === m.id ? 'ff4-target-highlight' : ''}
                  label={
                    <SpoilerText
                      safeText={m.label}
                      spoilerText={m.spoilerLabel}
                      spoilerSafe={spoilerSafe}
                    />
                  }
                  subtitle={
                    <SpoilerText
                      safeText={m.detail}
                      spoilerText={m.spoilerDetail}
                      spoilerSafe={spoilerSafe}
                    />
                  }
                />
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-6">
      {/* Edition Isolation Banner & Overview Header */}
      <section className="ff4-window ff4-window-hero overflow-hidden">
        <div className="ff4-window-header flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="ff4-pill recovery-3d-psp">GBA · PSP · 3D Only</span>
              <span className="rounded border border-violet-300/40 bg-indigo-950/55 px-2 py-0.5 font-mono text-[11px] font-semibold text-violet-100">
                NOT in Pixel Remaster · Optional Reference
              </span>
            </div>
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Legacy &amp; 3D Remake Bonus Content Guide
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-violet-100 sm:text-sm">
              Complete bonus routes for <strong>GBA Advance</strong>,{' '}
              <strong>PSP Complete Collection</strong> (Mysidia party switching, 8-floor Cave of
              Trials, Lunar Ruins, and <em>Interlude</em>), and <strong>3D Remake</strong> (New
              Game+, #199 Geryon, and #200 Proto-Babil). Playing Pixel Remaster? You can skip this
              page completely.
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-1 lg:items-end lg:text-right">
            <span className="font-mono text-xs font-bold text-amber-200">
              Local Bonus Tracker: {completedCount} / {ALL_LEGACY_BONUS_CHECK_IDS.length} Milestones
            </span>
            <span className="text-[11px] text-violet-200">
              Saved on this device only · Separate from your 438 Pixel Remaster save
            </span>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleResetBonusTracker}
                className="ff4-rail-btn mt-1 text-[11px]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{confirmReset ? 'Click again to clear' : 'Reset Bonus Tracker'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Plain-English Pixel Remaster Safety Callout */}
          <div className="ff4-panel flex items-start gap-2.5 p-3.5 text-xs">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-lunar" aria-hidden="true" />
            <p className="leading-relaxed text-ink-secondary">
              <strong className="text-ink">Zero impact on Pixel Remaster 100%:</strong> Pixel
              Remaster follows the classic 1991 structure (final five locked in; 197 Bestiary
              entries) and does <strong>not</strong> include Mysidia party switching, Cave of
              Trials, Lunar Ruins, <em>Interlude</em>, or 3D Remake New Game+ superbosses. Checking
              milestones here never changes your 438 Pixel Remaster checklist or cloud save.
            </p>
          </div>

          {/* 5-Row Edition Comparison Table */}
          <div className="overflow-x-auto rounded-lg border ff4-divider">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="ff4-panel-muted border-b ff4-divider text-[11px] font-semibold text-ink">
                  <th className="px-3 py-2.5">Edition</th>
                  <th className="px-3 py-2.5">Mysidia Swap &amp; Cave of Trials</th>
                  <th className="px-3 py-2.5">Lunar Ruins</th>
                  <th className="px-3 py-2.5">Interlude</th>
                  <th className="px-3 py-2.5">3D NG+ &amp; Superbosses</th>
                  <th className="px-3 py-2.5">Key Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y ff4-divider">
                {LEGACY_EDITION_MATRIX.map((row) => (
                  <tr key={row.id} className="align-top">
                    <td className="px-3 py-2.5">
                      <div className="font-semibold text-ink">{row.edition}</div>
                      <div className="mt-0.5 font-mono text-[10px] text-ink-muted">
                        {row.bestiarySummary}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px]">
                      <span
                        className={
                          row.mysidiaPartySwap && row.caveOfTrials
                            ? 'font-semibold text-emerald-700 dark:text-emerald-300'
                            : 'text-ink-muted'
                        }
                      >
                        {row.mysidiaPartySwap && row.caveOfTrials ? 'Included' : 'Not Included'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px]">
                      <span
                        className={
                          row.lunarRuins
                            ? 'font-semibold text-emerald-700 dark:text-emerald-300'
                            : 'text-ink-muted'
                        }
                      >
                        {row.lunarRuins ? 'Included' : 'Not Included'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px]">
                      <span
                        className={
                          row.interlude
                            ? 'font-semibold text-emerald-700 dark:text-emerald-300'
                            : 'text-ink-muted'
                        }
                      >
                        {row.interlude ? 'Included' : 'Not Included'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px]">
                      <span
                        className={
                          row.remake3dNgPlus
                            ? 'font-semibold text-emerald-700 dark:text-emerald-300'
                            : 'text-ink-muted'
                        }
                      >
                        {row.remake3dNgPlus ? 'Included' : 'Not Included'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 leading-relaxed text-ink-secondary">
                      {row.bonusContentNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 4 Calm WAI-ARIA Sub-Tabs */}
          <div
            className="flex flex-wrap items-center gap-2 border-t ff4-divider pt-3"
            role="tablist"
            aria-label="Legacy and 3D Remake bonus guide sections"
          >
            <button
              ref={(el) => {
                subTabRefs.current['cave-of-trials'] = el;
              }}
              id="ff4-lb-tab-cave-of-trials"
              type="button"
              role="tab"
              aria-selected={subTab === 'cave-of-trials'}
              aria-controls="cave-of-trials"
              tabIndex={subTab === 'cave-of-trials' ? 0 : -1}
              onClick={() => setSubTab('cave-of-trials')}
              onKeyDown={(e) => handleSubTabKeyDown(e, 'cave-of-trials')}
              className={`ff4-btn px-3 py-1.5 text-xs ${
                subTab === 'cave-of-trials' ? 'ff4-btn-baron' : ''
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mysidia Swap &amp; Cave of Trials (8F)</span>
            </button>

            <button
              ref={(el) => {
                subTabRefs.current['lunar-ruins'] = el;
              }}
              id="ff4-lb-tab-lunar-ruins"
              type="button"
              role="tab"
              aria-selected={subTab === 'lunar-ruins'}
              aria-controls="lunar-ruins"
              tabIndex={subTab === 'lunar-ruins' ? 0 : -1}
              onClick={() => setSubTab('lunar-ruins')}
              onKeyDown={(e) => handleSubTabKeyDown(e, 'lunar-ruins')}
              className={`ff4-btn px-3 py-1.5 text-xs ${
                subTab === 'lunar-ruins' ? 'ff4-btn-baron' : ''
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lunar Ruins (9 Trials &amp; 2 Superbosses)</span>
            </button>

            <button
              ref={(el) => {
                subTabRefs.current.interlude = el;
              }}
              id="ff4-lb-tab-interlude"
              type="button"
              role="tab"
              aria-selected={subTab === 'interlude'}
              aria-controls="interlude"
              tabIndex={subTab === 'interlude' ? 0 : -1}
              onClick={() => setSubTab('interlude')}
              onKeyDown={(e) => handleSubTabKeyDown(e, 'interlude')}
              className={`ff4-btn px-3 py-1.5 text-xs ${
                subTab === 'interlude' ? 'ff4-btn-baron' : ''
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PSP Interlude (7 Stops)</span>
            </button>

            <button
              ref={(el) => {
                subTabRefs.current['remake-3d-ng'] = el;
              }}
              id="ff4-lb-tab-remake-3d-ng"
              type="button"
              role="tab"
              aria-selected={subTab === 'remake-3d-ng'}
              aria-controls="remake-3d-ng"
              tabIndex={subTab === 'remake-3d-ng' ? 0 : -1}
              onClick={() => setSubTab('remake-3d-ng')}
              onKeyDown={(e) => handleSubTabKeyDown(e, 'remake-3d-ng')}
              className={`ff4-btn px-3 py-1.5 text-xs ${
                subTab === 'remake-3d-ng' ? 'ff4-btn-baron' : ''
              }`}
            >
              <Swords className="h-3.5 w-3.5" aria-hidden="true" />
              <span>3D Remake NG+ (Geryon &amp; Proto-Babil)</span>
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SUB-TAB 1: MYSIDIA PARTY SWITCHING & 8-FLOOR CAVE OF TRIALS           */}
      {/* ===================================================================== */}
      {subTab === 'cave-of-trials' && (
        <div
          id="cave-of-trials"
          role="tabpanel"
          aria-labelledby="ff4-lb-tab-cave-of-trials"
          className="space-y-6 scroll-mt-24"
        >
          {renderMilestoneChecklist(
            'cave-of-trials',
            'GBA & PSP Pre-Final-Boss Milestones (Local Only)',
          )}

          {/* Mysidia Party Switching */}
          <section
            id="mysidia-swap"
            className={`ff4-window overflow-hidden scroll-mt-24 ${
              highlightId === 'mysidia-swap' ? 'ff4-target-highlight' : ''
            }`}
            aria-label="Mysidia party switching guide"
          >
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  {MYSIDIA_PARTY_SWAP_RULES.title}
                </h2>
              </div>
              <span className="ff4-pill recovery-3d-psp">GBA Advance · PSP Complete</span>
            </div>

            <div className="space-y-4 p-4 text-xs sm:p-5">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="ff4-panel space-y-1.5 p-3.5">
                  <h3 className="font-display text-sm font-bold text-ink">
                    When &amp; Where It Unlocks
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    <SpoilerText
                      safeText={MYSIDIA_PARTY_SWAP_RULES.unlockTiming}
                      spoilerText={MYSIDIA_PARTY_SWAP_RULES.spoilerUnlockTiming}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Location:</strong>{' '}
                    {MYSIDIA_PARTY_SWAP_RULES.location}
                  </p>
                </div>

                <div className="ff4-panel space-y-1.5 p-3.5">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Who You Can Swap
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Always Locked In:</strong>{' '}
                    {MYSIDIA_PARTY_SWAP_RULES.lockedMember}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">5 Returning Reserves:</strong>{' '}
                    {MYSIDIA_PARTY_SWAP_RULES.returningReserves.join(', ')}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Main Cast Swappable Out:</strong>{' '}
                    {MYSIDIA_PARTY_SWAP_RULES.swappableMainMembers.join(', ')}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <div className="ff4-panel-muted space-y-1 p-3">
                  <h3 className="font-semibold text-ink">Minimum Trips</h3>
                  <p className="leading-relaxed text-ink-secondary">
                    <SpoilerText
                      safeText={MYSIDIA_PARTY_SWAP_RULES.minimumTripsNote}
                      spoilerText={MYSIDIA_PARTY_SWAP_RULES.spoilerMinimumTripsNote}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                </div>
                <div className="ff4-panel-muted space-y-1 p-3">
                  <h3 className="font-semibold text-ink">Reserve EXP Rule</h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {MYSIDIA_PARTY_SWAP_RULES.reserveExpFormula}{' '}
                    {MYSIDIA_PARTY_SWAP_RULES.reserveExpWarning}
                  </p>
                </div>
                <div className="ff4-panel-muted space-y-1 p-3">
                  <h3 className="font-semibold text-ink">Gear Warning (2D / GBA / PSP)</h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {MYSIDIA_PARTY_SWAP_RULES.equipmentWarning}
                  </p>
                </div>
              </div>

              {/* GBA vs PSP Version Notes */}
              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-ink">
                  Important GBA vs. PSP Version Quirks
                </h3>
                <div className="grid gap-2.5 md:grid-cols-2">
                  {GBA_PSP_VERSION_NOTES.map((note) => (
                    <article
                      key={note.id}
                      id={note.id}
                      className={`ff4-panel space-y-1 p-3 scroll-mt-24 ${
                        highlightId === note.id ? 'ff4-target-highlight' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-semibold text-ink">{note.title}</h4>
                        <span className="ff4-pill recovery-pre-moon">{note.version}</span>
                      </div>
                      <p className="leading-relaxed text-ink-secondary">{note.summary}</p>
                      <p className="text-[11px] font-medium text-lunar">Tip: {note.tip}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Cave of Trials Overview & 8 Floors Table */}
          <section className="ff4-window overflow-hidden" aria-label="Cave of Trials 8-floor guide">
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  {CAVE_OF_TRIALS_OVERVIEW.title} (B1F–B8F · {CAVE_OF_TRIALS_OVERVIEW.chestCount}{' '}
                  Chests + {CAVE_OF_TRIALS_OVERVIEW.pedestalCount} Pedestals)
                </h2>
              </div>
              <span className="font-mono text-xs text-violet-100">Mount Ordeals West Door</span>
            </div>

            <div className="space-y-4 p-4 text-xs sm:p-5">
              <div className="grid gap-3 md:grid-cols-3">
                <div className="ff4-panel space-y-1 p-3">
                  <h3 className="font-semibold text-ink">Unlock &amp; Entrance</h3>
                  <p className="leading-relaxed text-ink-secondary">
                    <SpoilerText
                      safeText={CAVE_OF_TRIALS_OVERVIEW.unlock}
                      spoilerText={CAVE_OF_TRIALS_OVERVIEW.spoilerUnlock}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    {CAVE_OF_TRIALS_OVERVIEW.entrance}
                  </p>
                </div>
                <div className="ff4-panel space-y-1 p-3">
                  <h3 className="font-semibold text-ink">Exit &amp; Pedestal Rules</h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {CAVE_OF_TRIALS_OVERVIEW.escapeRule}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    {CAVE_OF_TRIALS_OVERVIEW.pedestalRule}
                  </p>
                </div>
                <div className="ff4-panel space-y-1 p-3">
                  <h3 className="font-semibold text-ink">PSP vs. GBA Item Names</h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {CAVE_OF_TRIALS_OVERVIEW.localizationNote}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border ff4-divider">
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="ff4-panel-muted border-b ff4-divider text-[11px] font-semibold text-ink">
                      <th className="px-3 py-2">Floor</th>
                      <th className="px-3 py-2">Chests (PSP / GBA NA Name)</th>
                      <th className="px-3 py-2">Secret Walls &amp; Navigation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff4-divider">
                    {CAVE_OF_TRIALS_FLOORS.map((fl) => (
                      <tr key={fl.floor} className="align-top">
                        <td className="px-3 py-2.5 font-mono font-bold text-lunar">{fl.floor}</td>
                        <td className="px-3 py-2.5 space-y-1">
                          {fl.chests.length === 0 ? (
                            <span className="text-ink-muted">
                              Save Circle (left), Exit Warp (right), 5 Weapon Pedestals
                            </span>
                          ) : (
                            fl.chests.map((item, idx) => (
                              <div key={`${fl.floor}-${idx}`} className="leading-relaxed">
                                <span className="font-semibold text-ink">
                                  {item.pspName}
                                  {item.quantity && item.quantity > 1 ? ` ×${item.quantity}` : ''}
                                </span>
                                {item.gbaNaName && (
                                  <span className="text-ink-muted"> (GBA: {item.gbaNaName})</span>
                                )}
                                {item.wearer && (
                                  <span className="text-lunar"> · {item.wearer}</span>
                                )}
                                {item.effect && (
                                  <span className="text-ink-secondary"> — {item.effect}</span>
                                )}
                              </div>
                            ))
                          )}
                        </td>
                        <td className="px-3 py-2.5 leading-relaxed text-ink-secondary">
                          {fl.secretWallNote}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Golden Toad Bonus Farm Callout */}
              <article
                id="golden-toad"
                className={`ff4-panel-muted space-y-1.5 p-3.5 scroll-mt-24 ${
                  highlightId === 'golden-toad' ? 'ff4-target-highlight' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Rare Farm: #{GOLDEN_TOAD_FARM_CARD.pspBestiaryNo} {GOLDEN_TOAD_FARM_CARD.name}{' '}
                    ({GOLDEN_TOAD_FARM_CARD.floors})
                  </h3>
                  <span className="font-mono text-xs font-semibold text-paladin">
                    {US_NUMBER.format(GOLDEN_TOAD_FARM_CARD.hp)} HP ·{' '}
                    {US_NUMBER.format(GOLDEN_TOAD_FARM_CARD.exp)} EXP /{' '}
                    {US_NUMBER.format(GOLDEN_TOAD_FARM_CARD.gil)} Gil
                  </span>
                </div>
                <p className="leading-relaxed text-ink-secondary">
                  <strong className="text-ink">Defenses:</strong> {GOLDEN_TOAD_FARM_CARD.defenses}
                </p>
                <p className="leading-relaxed text-ink-secondary">
                  <strong className="text-ink">How to Beat:</strong> {GOLDEN_TOAD_FARM_CARD.tactics}
                </p>
                <p className="text-[11px] text-ink-muted">
                  <strong>Drops:</strong> {GOLDEN_TOAD_FARM_CARD.drops}
                </p>
              </article>
            </div>
          </section>

          {/* All 5 Cave of Trials B8F Boss Guardians */}
          <section className="ff4-window overflow-hidden" aria-label="Cave of Trials 5 pedestal bosses">
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Swords className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  B8F Pedestal Guardian Bosses (All 5 Returning Heroes)
                </h2>
              </div>
              <span className="font-mono text-xs text-violet-100">
                Bring each hero to unlock their pedestal
              </span>
            </div>

            <div className="grid gap-3 p-4 md:grid-cols-2 sm:p-5">
              {CAVE_OF_TRIALS_BOSSES.map((boss) => (
                <article
                  key={boss.id}
                  id={boss.id}
                  className={`ff4-panel flex flex-col gap-2 p-3.5 text-xs scroll-mt-24 ${
                    highlightId === boss.id ? 'ff4-target-highlight' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="ff4-pill school-white">{boss.character}&apos;s Pedestal</span>
                      <h3 className="mt-1 font-display text-sm font-bold text-ink">
                        {boss.name}
                        {boss.gbaNaName ? ` (GBA: ${boss.gbaNaName})` : ''}
                      </h3>
                    </div>
                    <div className="text-right font-mono text-[11px]">
                      <div className="font-bold text-lunar">{US_NUMBER.format(boss.hp)} HP</div>
                      <div className="text-ink-muted">
                        PSP #{boss.pspBestiaryNo} · GBA #{boss.gbaBestiaryNo}
                      </div>
                    </div>
                  </div>

                  <div className="ff4-panel-muted rounded px-2.5 py-2 space-y-0.5">
                    <p className="font-semibold text-ink">
                      Reward: {boss.pedestalRewardPsp}
                      {boss.pedestalRewardGbaNa ? ` (GBA: ${boss.pedestalRewardGbaNa})` : ''}
                    </p>
                    <p className="text-[11px] text-ink-secondary">{boss.rewardEffect}</p>
                  </div>

                  <p className="font-mono text-[11px] text-ink-muted">
                    STR {boss.stats.str} · DEF {boss.stats.def} · MAG {boss.stats.mag} · MDEF{' '}
                    {boss.stats.mdef} · Weak: {formatAffinityList(boss.weaknesses)} · Absorb:{' '}
                    {formatAffinityList(boss.absorbs)}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">{boss.tactics}</p>
                  {boss.versionCaveat && (
                    <p className="text-[11px] italic text-ink-muted">{boss.versionCaveat}</p>
                  )}
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 2: LUNAR RUINS (9 TRIALS, 9 LUNAR SUMMONS & 2 SUPERBOSSES)    */}
      {/* ===================================================================== */}
      {subTab === 'lunar-ruins' && (
        <div
          id="lunar-ruins"
          role="tabpanel"
          aria-labelledby="ff4-lb-tab-lunar-ruins"
          className="space-y-6 scroll-mt-24"
        >
          {renderMilestoneChecklist(
            'lunar-ruins',
            'GBA & PSP Lunar Ruins Postgame Milestones (Local Only)',
          )}

          {/* Lunar Ruins Overview & Random Floors */}
          <section className="ff4-window overflow-hidden" aria-label="Lunar Ruins overview and structure">
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Moon className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  {LUNAR_RUINS_OVERVIEW.title} ({LUNAR_RUINS_OVERVIEW.traversableMaps} Maps · 9
                  Character Trials)
                </h2>
              </div>
              <span className="ff4-pill recovery-3d-psp">Clear Save Required</span>
            </div>

            <div className="space-y-4 p-4 text-xs sm:p-5">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="ff4-panel space-y-1.5 p-3.5">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Unlock &amp; Exact Moon Location
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    <SpoilerText
                      safeText={LUNAR_RUINS_OVERVIEW.unlock}
                      spoilerText={LUNAR_RUINS_OVERVIEW.spoilerUnlock}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Entrance:</strong> {LUNAR_RUINS_OVERVIEW.location}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Opening All 9 Doors:</strong>{' '}
                    <SpoilerText
                      safeText={LUNAR_RUINS_OVERVIEW.trialDoorUnlockRule}
                      spoilerText={LUNAR_RUINS_OVERVIEW.spoilerTrialDoorUnlockRule}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                </div>

                <div className="ff4-panel space-y-1.5 p-3.5">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Floor Structure &amp; Repeating Trials
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {LUNAR_RUINS_OVERVIEW.floorStructureSummary}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Re-entry Rule:</strong>{' '}
                    {LUNAR_RUINS_OVERVIEW.reentryRule}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-ink">
                  Notable Random Floor Rooms
                </h3>
                <div className="grid gap-2.5 md:grid-cols-2">
                  {LUNAR_RUINS_OVERVIEW.notableRandomFloors.map((rf) => (
                    <div key={rf.name} className="ff4-panel-muted space-y-1 p-3">
                      <h4 className="font-semibold text-ink">{rf.name}</h4>
                      <p className="leading-relaxed text-ink-secondary">
                        <SpoilerText
                          safeText={rf.detail}
                          spoilerText={rf.spoilerDetail}
                          spoilerSafe={spoilerSafe}
                        />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* All 9 Character Trials (10 Playable Characters) */}
          <section className="ff4-window overflow-hidden" aria-label="Lunar Ruins 9 character trials">
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  All 9 Character Trials (Covering All 10 Heroes)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="ff4-lb-trial-char"
                  className="text-xs font-semibold text-violet-100"
                >
                  Filter Hero:
                </label>
                <select
                  id="ff4-lb-trial-char"
                  value={characterFilter}
                  onChange={(e) => setCharacterFilter(e.target.value as TrialCharacterFilter)}
                  className="ff4-select py-1 text-xs"
                >
                  {TRIAL_CHARACTERS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch === 'All' ? 'All 10 Heroes' : ch}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="divide-y ff4-divider p-4 sm:p-5">
              {filteredTrials.map((trial) => {
                const anchorId = `trial-${trial.order}`;
                return (
                  <article
                    key={anchorId}
                    id={anchorId}
                    className={`space-y-2 py-3.5 first:pt-0 last:pb-0 text-xs scroll-mt-24 ${
                      highlightId === anchorId ? 'ff4-target-highlight rounded px-2' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="ff4-pill school-black">Trial #{trial.order}</span>
                        <h3 className="font-display text-sm font-bold text-ink">
                          {trial.characters.join(' & ')}
                        </h3>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-lunar">
                        Boss: {trial.bossName} · Book {trial.summonBookCode}
                      </span>
                    </div>

                    <p className="leading-relaxed text-ink-secondary">
                      <SpoilerText
                        safeText={trial.objective}
                        spoilerText={trial.spoilerObjective}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>

                    <div className="grid gap-2 sm:grid-cols-2">
                      <div className="ff4-panel-muted rounded p-2.5">
                        <span className="font-semibold text-ink">
                          1st Clear: {trial.primaryRewardPsp}
                          {trial.primaryRewardGbaNa ? ` (GBA: ${trial.primaryRewardGbaNa})` : ''}
                        </span>
                        <p className="mt-0.5 text-[11px] text-ink-secondary">{trial.rewardEffect}</p>
                      </div>
                      <div className="ff4-panel-muted rounded p-2.5">
                        <span className="font-semibold text-ink">
                          2nd Clear: {trial.secondClearBonusPsp}
                          {trial.secondClearBonusGbaNa
                            ? ` (GBA: ${trial.secondClearBonusGbaNa})`
                            : ''}
                        </span>
                        <p className="mt-0.5 text-[11px] text-ink-secondary">
                          Summon Book {trial.summonBookCode}:{' '}
                          <SpoilerText
                            safeText={trial.summonBookEffect}
                            spoilerText={trial.spoilerSummonBookEffect}
                            spoilerSafe={spoilerSafe}
                          />
                        </p>
                      </div>
                    </div>

                    {trial.orderOrVersionCaveat && (
                      <p className="text-[11px] italic text-ink-muted">
                        {trial.orderOrVersionCaveat}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          {/* All 9 Lunar Summons Consolidated Table */}
          <section className="ff4-window overflow-hidden" aria-label="All 9 Lunar Summon bosses">
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  All 9 Lunar Summon Bosses (PSP #250–#258 · GBA #244–#252)
                </h2>
              </div>
              <span className="font-mono text-xs text-violet-100">
                Guaranteed Summon Book / Grimoire drop
              </span>
            </div>

            <div className="overflow-x-auto p-4 sm:p-5">
              <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                <thead>
                  <tr className="ff4-panel-muted border-b ff4-divider text-[11px] font-semibold text-ink">
                    <th className="px-3 py-2">Lunar Summon</th>
                    <th className="px-3 py-2">Trial</th>
                    <th className="px-3 py-2">HP &amp; Affinities</th>
                    <th className="px-3 py-2">Mechanics &amp; Winning Tactics</th>
                  </tr>
                </thead>
                <tbody className="divide-y ff4-divider">
                  {filteredLunarSummons.map((boss) => (
                    <tr
                      key={boss.id}
                      id={boss.id}
                      className={`align-top scroll-mt-24 ${
                        highlightId === boss.id ? 'ff4-target-highlight' : ''
                      }`}
                    >
                      <td className="px-3 py-2.5">
                        <div className="font-semibold text-ink">{boss.name}</div>
                        <div className="font-mono text-[10px] text-ink-muted">
                          PSP #{boss.pspBestiaryNo} · GBA #{boss.gbaBestiaryNo}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 font-medium text-lunar">{boss.trialOwner}</td>
                      <td className="px-3 py-2.5 font-mono text-[11px]">
                        <div className="font-bold text-ink">{US_NUMBER.format(boss.hp)} HP</div>
                        <div className="text-ink-secondary">
                          Weak: {formatAffinityList(boss.weaknesses)}
                        </div>
                        <div className="text-ink-muted">
                          Absorb: {formatAffinityList(boss.absorbs)}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 leading-relaxed text-ink-secondary">
                        <p>{boss.tactics}</p>
                        {boss.versionCaveat && (
                          <p className="mt-1 text-[11px] italic text-ink-muted">
                            {boss.versionCaveat}
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Brachioraidos Superboss */}
          <section
            id={BRACHIORAIDOS_BOSS.id}
            className={`ff4-window overflow-hidden scroll-mt-24 ${
              highlightId === BRACHIORAIDOS_BOSS.id ? 'ff4-target-highlight' : ''
            }`}
            aria-label="Brachioraidos superboss guide"
          >
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  Superboss: {BRACHIORAIDOS_BOSS.name} ({US_NUMBER.format(BRACHIORAIDOS_BOSS.hp)}{' '}
                  HP · {BRACHIORAIDOS_BOSS.creatureType})
                </h2>
              </div>
              <span className="font-mono text-xs text-amber-200">
                PSP #{BRACHIORAIDOS_BOSS.pspBestiaryNo} · 100% Hero&apos;s Shield
              </span>
            </div>

            <div className="space-y-4 p-4 text-xs sm:p-5">
              <p className="leading-relaxed text-ink-secondary">
                <strong className="text-ink">Where to Find:</strong> {BRACHIORAIDOS_BOSS.location}
              </p>
              <p className="font-mono text-[11px] text-ink-muted">
                STR {BRACHIORAIDOS_BOSS.stats.str} · DEF {BRACHIORAIDOS_BOSS.stats.def} · MAG{' '}
                {BRACHIORAIDOS_BOSS.stats.mag} · MDEF {BRACHIORAIDOS_BOSS.stats.mdef} ·{' '}
                {US_NUMBER.format(BRACHIORAIDOS_BOSS.exp)} EXP /{' '}
                {US_NUMBER.format(BRACHIORAIDOS_BOSS.gil)} Gil · {BRACHIORAIDOS_BOSS.statusNote}
              </p>

              <div className="grid gap-2.5 md:grid-cols-2">
                {BRACHIORAIDOS_BOSS.phases.map((ph) => (
                  <div key={ph.name} className="ff4-panel p-3 space-y-1">
                    <h3 className="font-semibold text-ink">{ph.name}</h3>
                    <p className="leading-relaxed text-ink-secondary">{ph.detail}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="ff4-panel-muted p-3.5 space-y-1">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Fair Fight (Reflect-Megaflare Lock)
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Party:</strong> {BRACHIORAIDOS_BOSS.recommendedParty}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    {BRACHIORAIDOS_BOSS.reflectStrategy}
                  </p>
                </div>
                <div className="ff4-panel-muted p-3.5 space-y-1">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Fast Clear &amp; Reward
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {BRACHIORAIDOS_BOSS.abelsLanceStrategy}
                  </p>
                  <p className="font-semibold text-lunar">{BRACHIORAIDOS_BOSS.reward}</p>
                </div>
              </div>
            </div>
          </section>

          {/* True Lunar Final Boss (Spoiler-Protected Zeromus EG) */}
          <section
            id={LUNAR_FINAL_SUPERBOSS.id}
            className={`ff4-window overflow-hidden scroll-mt-24 ${
              highlightId === LUNAR_FINAL_SUPERBOSS.id ? 'ff4-target-highlight' : ''
            }`}
            aria-label="Lunar Ruins final superboss guide"
          >
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  Final Trial Superboss:{' '}
                  <SpoilerText
                    safeText={LUNAR_FINAL_SUPERBOSS.name}
                    spoilerText={LUNAR_FINAL_SUPERBOSS.spoilerName}
                    spoilerSafe={spoilerSafe}
                  />
                </h2>
              </div>
              <span className="font-mono text-xs text-amber-200">
                {US_NUMBER.format(LUNAR_FINAL_SUPERBOSS.hp)} HP · PSP #
                {LUNAR_FINAL_SUPERBOSS.pspBestiaryNo}
              </span>
            </div>

            <div className="space-y-4 p-4 text-xs sm:p-5">
              <p className="leading-relaxed text-ink-secondary">
                <strong className="text-ink">Location:</strong>{' '}
                <SpoilerText
                  safeText={LUNAR_FINAL_SUPERBOSS.location}
                  spoilerText={LUNAR_FINAL_SUPERBOSS.spoilerLocation}
                  spoilerSafe={spoilerSafe}
                />
              </p>
              <p className="font-mono text-[11px] text-ink-muted">
                STR {LUNAR_FINAL_SUPERBOSS.stats.str} · DEF {LUNAR_FINAL_SUPERBOSS.stats.def} · MAG{' '}
                {LUNAR_FINAL_SUPERBOSS.stats.mag} · MDEF {LUNAR_FINAL_SUPERBOSS.stats.mdef} ·{' '}
                {LUNAR_FINAL_SUPERBOSS.expGilCaveat}
              </p>

              <div className="grid gap-2.5 md:grid-cols-3">
                {LUNAR_FINAL_SUPERBOSS.phases.map((ph) => (
                  <div key={ph.name} className="ff4-panel p-3 space-y-1">
                    <h3 className="font-semibold text-ink">{ph.name}</h3>
                    <p className="leading-relaxed text-ink-secondary">{ph.detail}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="ff4-panel-muted p-3.5 space-y-1.5">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Standard Strategy &amp; Reward Note
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {LUNAR_FINAL_SUPERBOSS.standardStrategy}
                  </p>
                  <p className="font-semibold text-ink">{LUNAR_FINAL_SUPERBOSS.reward}</p>
                </div>

                <div className="ff4-panel-muted p-3.5 space-y-2">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Summon Book / Grimoire Shortcuts
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {LUNAR_FINAL_SUPERBOSS.cheeseStrategy}
                  </p>
                  <ul className="space-y-1">
                    {LUNAR_FINAL_SUPERBOSS.summonBookEffects.map((sb) => (
                      <li key={sb.code} className="leading-relaxed text-ink-secondary">
                        <strong className="font-mono text-lunar">{sb.code}</strong> ({sb.summonName}
                        ): {sb.effect}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 3: PSP INTERLUDE BRIDGE                                       */}
      {/* ===================================================================== */}
      {subTab === 'interlude' && (
        <div
          id="interlude"
          role="tabpanel"
          aria-labelledby="ff4-lb-tab-interlude"
          className="space-y-6 scroll-mt-24"
        >
          {renderMilestoneChecklist('interlude', 'PSP Interlude Milestone (Local Only)')}

          {/* Overview */}
          <section className="ff4-window overflow-hidden" aria-label="FFIV Interlude overview">
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  {INTERLUDE_OVERVIEW.title}
                </h2>
              </div>
              <span className="ff4-pill recovery-3d-psp">
                PSP Exclusive · {INTERLUDE_OVERVIEW.playtime} · {INTERLUDE_OVERVIEW.bestiaryCount}{' '}
                Bestiary
              </span>
            </div>

            <div className="space-y-4 p-4 text-xs sm:p-5">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="ff4-panel space-y-1.5 p-3.5">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Story Placement, Access &amp; Cast
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {INTERLUDE_OVERVIEW.storyPlacement}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">How to Start:</strong> {INTERLUDE_OVERVIEW.access}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Playable Cast:</strong>{' '}
                    {INTERLUDE_OVERVIEW.playableRoster.join(', ')}
                  </p>
                </div>
                <div className="ff4-panel space-y-1.5 p-3.5">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Linear Structure &amp; Completion Rewards
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {INTERLUDE_OVERVIEW.linearityWarning}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    {INTERLUDE_OVERVIEW.completionRewards}
                  </p>
                </div>
              </div>

              {/* 7 Linear Stops */}
              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-ink">
                  Exact 7-Stop Linear Route (Mist Does Not Appear)
                </h3>
                <ol className="space-y-2">
                  {INTERLUDE_STOPS.map((stop) => (
                    <li
                      key={stop.order}
                      id={`interlude-stop-${stop.order}`}
                      className={`ff4-panel-muted p-3 scroll-mt-24 ${
                        highlightId === `interlude-stop-${stop.order}` ? 'ff4-target-highlight' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="ff4-pill school-black">Stop {stop.order}</span>
                        <span className="font-display text-sm font-bold text-ink">
                          {stop.location}
                        </span>
                      </div>
                      <p className="mt-1 leading-relaxed text-ink-secondary">{stop.summary}</p>
                      {stop.keyWarning && (
                        <p className="mt-1 text-[11px] font-semibold text-paladin">
                          Note: {stop.keyWarning}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* Interlude Bosses & Missables */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="ff4-window overflow-hidden" aria-label="Interlude notable bosses">
              <div className="ff4-window-header px-4 py-3 sm:px-5">
                <h2 className="font-display text-base font-bold text-white">
                  Notable Bosses &amp; 4-Eidolon Gauntlet
                </h2>
              </div>
              <div className="divide-y ff4-divider p-4 text-xs">
                {INTERLUDE_BOSSES.map((boss) => (
                  <article
                    key={boss.id}
                    id={boss.id}
                    className={`space-y-1 py-2.5 first:pt-0 last:pb-0 scroll-mt-24 ${
                      highlightId === boss.id ? 'ff4-target-highlight rounded px-2' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold text-ink">
                        {boss.bestiaryNo ? `#${boss.bestiaryNo} ` : ''}
                        <SpoilerText
                          safeText={boss.name}
                          spoilerText={boss.spoilerName}
                          spoilerSafe={spoilerSafe}
                        />
                      </h3>
                      <span className="font-mono text-[11px] text-lunar">
                        {boss.hp ? `${US_NUMBER.format(boss.hp)} HP · ` : ''}
                        {boss.location}
                      </span>
                    </div>
                    <p className="leading-relaxed text-ink-secondary">
                      <SpoilerText
                        safeText={boss.tactics}
                        spoilerText={boss.spoilerTactics}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                  </article>
                ))}
              </div>
            </section>

            <section className="ff4-window overflow-hidden" aria-label="Interlude missables and extras">
              <div className="ff4-window-header px-4 py-3 sm:px-5">
                <h2 className="font-display text-base font-bold text-white">
                  Missable Bestiary Entries &amp; Secrets
                </h2>
              </div>
              <div className="divide-y ff4-divider p-4 text-xs">
                {INTERLUDE_MISSABLES.map((item) => (
                  <article
                    key={item.id}
                    id={item.id}
                    className={`space-y-1 py-2.5 first:pt-0 last:pb-0 scroll-mt-24 ${
                      highlightId === item.id ? 'ff4-target-highlight rounded px-2' : ''
                    }`}
                  >
                    <h3 className="font-semibold text-ink">{item.title}</h3>
                    <p className="leading-relaxed text-ink-secondary">{item.detail}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 4: 3D REMAKE NG+ (GERYON & PROTO-BABIL)                       */}
      {/* ===================================================================== */}
      {subTab === 'remake-3d-ng' && (
        <div
          id="remake-3d-ng"
          role="tabpanel"
          aria-labelledby="ff4-lb-tab-remake-3d-ng"
          className="space-y-6 scroll-mt-24"
        >
          {renderMilestoneChecklist(
            'remake-3d-ng',
            '3D Remake New Game+ Milestones (Local Only)',
          )}

          {/* NG+ 3-Playthrough Rules */}
          <section className="ff4-window overflow-hidden" aria-label="3D Remake New Game Plus rules">
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  {REMAKE_3D_NG_RULES.title} (Max {REMAKE_3D_NG_RULES.maxPlaythroughs} Cycles)
                </h2>
              </div>
              <span className="ff4-pill recovery-3d-psp">DS · iOS / Android · Steam 3D</span>
            </div>

            <div className="space-y-4 p-4 text-xs sm:p-5">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="ff4-panel p-3.5 space-y-1">
                  <h3 className="font-display text-sm font-bold text-ink">3-Playthrough Limit</h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {REMAKE_3D_NG_RULES.cycleCapNote}
                  </p>
                </div>
                <div className="ff4-panel p-3.5 space-y-1">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Golden Rule: Hoard Apples &amp; Soma Drops
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {REMAKE_3D_NG_RULES.appleHoardingRule}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border ff4-divider">
                <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="ff4-panel-muted border-b ff4-divider text-[11px] font-semibold text-ink">
                      <th className="px-3 py-2">Category</th>
                      <th className="px-3 py-2">Carries Over to NG+ (Runs 2 &amp; 3)</th>
                      <th className="px-3 py-2">Resets Every Run</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff4-divider">
                    {REMAKE_3D_NG_RULES.carryOverVsReset.map((row) => (
                      <tr key={row.category} className="align-top">
                        <td className="px-3 py-2.5 font-semibold text-ink">{row.category}</td>
                        <td className="px-3 py-2.5 leading-relaxed text-ink-secondary">
                          {row.carriesOver}
                        </td>
                        <td className="px-3 py-2.5 leading-relaxed text-ink-secondary">
                          {row.resets}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* DS vs Mobile/Steam Differences */}
              <div className="grid gap-2.5 md:grid-cols-2">
                {REMAKE_3D_NG_RULES.versionDifferences.map((diff) => (
                  <div key={diff.topic} className="ff4-panel-muted space-y-1 p-3">
                    <h3 className="font-semibold text-ink">{diff.topic}</h3>
                    <p className="leading-relaxed text-ink-secondary">
                      <strong className="text-ink">Nintendo DS:</strong>{' '}
                      <SpoilerText
                        safeText={diff.dsVersion}
                        spoilerText={diff.spoilerDsVersion}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                    <p className="leading-relaxed text-ink-secondary">
                      <strong className="text-ink">Mobile / Steam 3D:</strong>{' '}
                      <SpoilerText
                        safeText={diff.mobileSteamVersion}
                        spoilerText={diff.spoilerMobileSteamVersion}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Core Superboss Augments & Prep Tips */}
          <section className="ff4-window overflow-hidden" aria-label="3D Remake core superboss Augments">
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  Core Superboss Augments ({REMAKE_3D_KEY_AUGMENTS.augments.length}) &amp; Run 1
                  Prep
                </h2>
              </div>
              <input
                type="search"
                value={augmentQuery}
                onChange={(e) => setAugmentQuery(e.target.value)}
                placeholder="Filter Augments (e.g. Focus, Cry, Phoenix)..."
                aria-label="Filter 3D Remake superboss Augments"
                className="ff4-input max-w-xs py-1 text-xs"
              />
            </div>

            <div className="space-y-4 p-4 text-xs sm:p-5">
              <div className="grid gap-2.5 md:grid-cols-2">
                {REMAKE_3D_KEY_AUGMENTS.prepTips.map((tip) => (
                  <article
                    key={tip.id}
                    id={tip.id}
                    className={`ff4-panel-muted space-y-1 p-3 scroll-mt-24 ${
                      highlightId === tip.id ? 'ff4-target-highlight' : ''
                    }`}
                  >
                    <h3 className="font-semibold text-ink">{tip.title}</h3>
                    <p className="leading-relaxed text-ink-secondary">
                      <SpoilerText
                        safeText={tip.detail}
                        spoilerText={tip.spoilerDetail}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                  </article>
                ))}
              </div>

              <div className="grid gap-2.5 md:grid-cols-2">
                {filteredAugments.map((aug) => (
                  <article
                    key={aug.id}
                    id={aug.id}
                    className={`ff4-panel space-y-1 p-3 scroll-mt-24 ${
                      highlightId === aug.id ? 'ff4-target-highlight' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-ink">{aug.name}</h3>
                    </div>
                    <p className="leading-relaxed text-ink-secondary">
                      <strong className="text-ink">Source:</strong>{' '}
                      <SpoilerText
                        safeText={aug.source}
                        spoilerText={aug.spoilerSource}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                    <p className="leading-relaxed text-ink-secondary">{aug.effect}</p>
                    <p className="text-[11px] font-medium text-lunar">
                      Superboss Role: {aug.superbossRole}
                    </p>
                  </article>
                ))}
              </div>
              {filteredAugments.length === 0 && (
                <p className="text-center text-xs text-ink-muted">
                  No superboss Augments match &ldquo;{augmentQuery}&rdquo;.
                </p>
              )}
            </div>
          </section>

          {/* #199 Geryon */}
          <section
            id={GERYON_3D_BOSS.id}
            className={`ff4-window overflow-hidden scroll-mt-24 ${
              highlightId === GERYON_3D_BOSS.id ? 'ff4-target-highlight' : ''
            }`}
            aria-label="3D Remake #199 Geryon superboss guide"
          >
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  #{GERYON_3D_BOSS.bestiaryNo} {GERYON_3D_BOSS.name} (Lv. {GERYON_3D_BOSS.level} ·{' '}
                  {US_NUMBER.format(GERYON_3D_BOSS.hp)} HP)
                </h2>
              </div>
              <span className="font-mono text-xs text-amber-200">
                NG+ Repeatable · {US_NUMBER.format(GERYON_3D_BOSS.rewards.exp)} EXP
              </span>
            </div>

            <div className="space-y-4 p-4 text-xs sm:p-5">
              <p className="leading-relaxed text-ink-secondary">
                <strong className="text-ink">Unlock:</strong> {GERYON_3D_BOSS.unlock}
              </p>

              <div className="grid gap-3 md:grid-cols-2">
                {GERYON_3D_BOSS.locations.map((loc) => (
                  <div key={loc.label} className="ff4-panel p-3 space-y-1">
                    <h3 className="font-semibold text-ink">
                      <SpoilerText
                        safeText={loc.label}
                        spoilerText={loc.spoilerLabel}
                        spoilerSafe={spoilerSafe}
                      />
                    </h3>
                    <p className="leading-relaxed text-ink-secondary">
                      <SpoilerText
                        safeText={loc.detail}
                        spoilerText={loc.spoilerDetail}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                  </div>
                ))}
              </div>

              <div className="ff4-panel-muted p-3 space-y-1 font-mono text-[11px]">
                <div className="text-ink">
                  Absorbs: {formatAffinityList(GERYON_3D_BOSS.absorbs)} · Weak:{' '}
                  {formatAffinityList(GERYON_3D_BOSS.weaknesses)} · Vulnerable Status:{' '}
                  {formatAffinityList(GERYON_3D_BOSS.statusVulnerabilities)}
                </div>
                <div className="text-ink-muted">
                  ATK {GERYON_3D_BOSS.stats.atk} · DEF {GERYON_3D_BOSS.stats.def} · MDEF{' '}
                  {GERYON_3D_BOSS.stats.mdef} · All Core Stats {GERYON_3D_BOSS.stats.str}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="ff4-panel p-3.5 space-y-1.5">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Key Attacks &amp; Counter Trap
                  </h3>
                  <ul className="list-disc pl-4 space-y-1 text-ink-secondary">
                    {GERYON_3D_BOSS.moveset.map((move) => (
                      <li key={move}>{move}</li>
                    ))}
                  </ul>
                  <p className="pt-1 font-semibold text-paladin">
                    Counter: {GERYON_3D_BOSS.counterMechanic}
                  </p>
                </div>

                <div className="ff4-panel p-3.5 space-y-1.5">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Reliable Winning Setup &amp; Rewards
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {GERYON_3D_BOSS.recommendedSetup}
                  </p>
                  <p className="font-semibold text-ink">
                    Rewards: {US_NUMBER.format(GERYON_3D_BOSS.rewards.exp)} EXP ·{' '}
                    {US_NUMBER.format(GERYON_3D_BOSS.rewards.gil)} Gil ·{' '}
                    {GERYON_3D_BOSS.rewards.itemDrop} · Achievement:{' '}
                    {GERYON_3D_BOSS.rewards.achievement}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* #200 Proto-Babil */}
          <section
            id={PROTO_BABIL_3D_BOSS.id}
            className={`ff4-window overflow-hidden scroll-mt-24 ${
              highlightId === PROTO_BABIL_3D_BOSS.id ? 'ff4-target-highlight' : ''
            }`}
            aria-label="3D Remake #200 Proto-Babil superboss guide"
          >
            <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Swords className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  #{PROTO_BABIL_3D_BOSS.bestiaryNo} {PROTO_BABIL_3D_BOSS.name} (Lv.{' '}
                  {PROTO_BABIL_3D_BOSS.level} · {US_NUMBER.format(PROTO_BABIL_3D_BOSS.hp)} HP)
                </h2>
              </div>
              <span className="font-mono text-xs text-amber-200">
                Phase 2 at ≤{US_NUMBER.format(PROTO_BABIL_3D_BOSS.phase2HpThreshold)} HP · Face on
                the Moon
              </span>
            </div>

            <div className="space-y-4 p-4 text-xs sm:p-5">
              <p className="leading-relaxed text-ink-secondary">
                <strong className="text-ink">Unlock:</strong>{' '}
                <SpoilerText
                  safeText={PROTO_BABIL_3D_BOSS.unlock}
                  spoilerText={PROTO_BABIL_3D_BOSS.spoilerUnlock}
                  spoilerSafe={spoilerSafe}
                />
              </p>

              <div className="ff4-panel-muted p-3 space-y-1 font-mono text-[11px]">
                <div className="text-ink">
                  {PROTO_BABIL_3D_BOSS.elementalNote} · Vulnerable Status:{' '}
                  {PROTO_BABIL_3D_BOSS.statusVulnerabilities.join(', ')}
                </div>
                <div className="text-ink-muted">
                  ATK {PROTO_BABIL_3D_BOSS.stats.atk} · DEF {PROTO_BABIL_3D_BOSS.stats.def} · MDEF{' '}
                  {PROTO_BABIL_3D_BOSS.stats.mdef} · All Core Stats {PROTO_BABIL_3D_BOSS.stats.str}
                </div>
              </div>

              {/* Exact Two-Phase Script */}
              <div className="grid gap-3 md:grid-cols-2">
                {PROTO_BABIL_3D_BOSS.phases.map((phase) => (
                  <div key={phase.phaseName} className="ff4-panel p-3.5 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-ink">{phase.phaseName}</h3>
                      <span className="font-mono text-[11px] font-semibold text-lunar">
                        {phase.hpRange}
                      </span>
                    </div>
                    <p className="leading-relaxed text-ink-secondary">
                      <strong className="text-ink">Turn 1:</strong> {phase.turn1}
                    </p>
                    <p className="leading-relaxed text-ink-secondary">
                      <strong className="text-ink">Turn 2:</strong> {phase.turn2}
                    </p>
                    <p className="leading-relaxed text-ink-secondary">
                      <strong className="text-ink">Counter:</strong> {phase.counter}
                    </p>
                  </div>
                ))}
              </div>

              {/* Party Roles */}
              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-ink">
                  Recommended Party Roles (Lv. 99 Maxed Stats)
                </h3>
                <div className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-3">
                  {PROTO_BABIL_3D_BOSS.recommendedRoles.map((role) => (
                    <div key={role.character} className="ff4-panel-muted p-3 space-y-1">
                      <h4 className="font-semibold text-ink">{role.character}</h4>
                      <p className="leading-relaxed text-ink-secondary">{role.loadout}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Exact Phase-Skip Math */}
              <div className="ff4-panel p-3.5 space-y-1.5">
                <h3 className="font-display text-sm font-bold text-ink">
                  Clean Phase-Skip Finish (Zero Divine Judgment Turns)
                </h3>
                <p className="leading-relaxed text-ink-secondary">
                  {PROTO_BABIL_3D_BOSS.phaseSkipMath.summary}
                </p>
                <p className="leading-relaxed text-ink-secondary">
                  <strong className="text-ink">Step 1:</strong>{' '}
                  {PROTO_BABIL_3D_BOSS.phaseSkipMath.step1}
                </p>
                <p className="leading-relaxed text-ink-secondary">
                  <strong className="text-ink">Step 2:</strong>{' '}
                  {PROTO_BABIL_3D_BOSS.phaseSkipMath.step2}
                </p>
                <p className="pt-1 font-semibold text-ink">
                  Rewards: {US_NUMBER.format(PROTO_BABIL_3D_BOSS.rewards.exp)} EXP ·{' '}
                  {US_NUMBER.format(PROTO_BABIL_3D_BOSS.rewards.gil)} Gil · Steal:{' '}
                  {PROTO_BABIL_3D_BOSS.rewards.steal} · {PROTO_BABIL_3D_BOSS.rewards.itemDrop} ·
                  Achievement: {PROTO_BABIL_3D_BOSS.rewards.achievement}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
