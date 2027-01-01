import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, Award, Layers, Trophy } from 'lucide-react';
import { ACHIEVEMENTS, EDITION_DELTAS } from '../../data/achievementsAndEditions';
import { getScrollBehavior } from '../../lib/scroll';
import { resolveSpoilerText } from '../../lib/spoiler';
import type { AchievementEntry, ActiveView, GuidePlatform } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { SpoilerText } from '../ui/SpoilerText';

const US_NUMBER = new Intl.NumberFormat('en-US');

interface AchievementsViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  platform: GuidePlatform;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
  onChangePlatform: (platform: GuidePlatform) => void;
  onNavigate: (view: ActiveView, targetId?: string) => void;
}

type StorefrontMode = 'ps-steam' | 'xbox';

const GRADE_STYLES: Record<AchievementEntry['psGrade'], string> = {
  Platinum: 'school-black',
  Gold: 'school-white',
  Silver: 'school-summon',
  Bronze: 'realm-underworld',
};

const CATEGORY_LABELS: Record<AchievementEntry['category'], string> = {
  story: 'Story',
  exploration: 'Exploration',
  bestiary: 'Bestiary',
  summons: 'Summons',
  combat: 'Combat',
  platinum: 'Platinum',
};

const VIEW_LABELS: Record<ActiveView, string> = {
  lunarhub: 'Twin-Moon Hub',
  walkthrough: 'Walkthrough',
  chests: 'Chests & Items',
  magic: 'Magic & Summons',
  party: 'Party & Augments',
  bestiary: 'Bestiary',
  achievements: 'Trophies',
  'legacy-bonus': 'Legacy & 3D Bonus',
};

export function AchievementsView({
  checked,
  spoilerSafe,
  platform,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
  onChangePlatform,
  onNavigate,
}: AchievementsViewProps) {
  const [storefront, setStorefront] = useState<StorefrontMode>('ps-steam');
  const [category, setCategory] = useState<'all' | AchievementEntry['category']>('all');
  const [missableOnly, setMissableOnly] = useState(false);
  const [remainingOnly, setRemainingOnly] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  useEffect(() => {
    if (!highlightId) return;
    const targetAch = ACHIEVEMENTS.find(
      (a) => a.id === highlightId || a.checkId === highlightId,
    );
    if (targetAch && targetAch.xboxGamerscore === null) {
      setStorefront('ps-steam');
    }
    setCategory('all');
    setMissableOnly(false);
    setRemainingOnly(false);
    setFocusedId(targetAch?.id ?? highlightId);
    const timerId = window.setTimeout(() => {
      document.getElementById(targetAch?.id ?? highlightId)?.scrollIntoView({
        behavior: getScrollBehavior(),
        block: 'center',
      });
    }, 40);
    return () => window.clearTimeout(timerId);
  }, [highlightId, highlightNonce]);

  const scopedAchievements = useMemo(
    () =>
      storefront === 'xbox'
        ? ACHIEVEMENTS.filter((a) => a.xboxGamerscore !== null)
        : ACHIEVEMENTS,
    [storefront],
  );

  const summary = useMemo(() => {
    const done = scopedAchievements.filter((a) => Boolean(checked[a.checkId])).length;
    const total = scopedAchievements.length;
    const missableTotal = scopedAchievements.filter((a) => a.missable).length;
    const gamerscoreTotal = scopedAchievements.reduce(
      (sum, a) => sum + (a.xboxGamerscore ?? 0),
      0,
    );
    const gamerscoreDone = scopedAchievements.reduce(
      (sum, a) => sum + (checked[a.checkId] ? (a.xboxGamerscore ?? 0) : 0),
      0,
    );
    const byGrade = {
      Platinum: scopedAchievements.filter((a) => a.psGrade === 'Platinum').length,
      Gold: scopedAchievements.filter((a) => a.psGrade === 'Gold').length,
      Silver: scopedAchievements.filter((a) => a.psGrade === 'Silver').length,
      Bronze: scopedAchievements.filter((a) => a.psGrade === 'Bronze').length,
    };
    return {
      done,
      total,
      missableTotal,
      gamerscoreTotal,
      gamerscoreDone,
      percent: Math.round((done / Math.max(total, 1)) * 100),
      byGrade,
    };
  }, [scopedAchievements, checked]);

  const visibleAchievements = useMemo(() => {
    return scopedAchievements.filter((ach) => {
      if (category !== 'all' && ach.category !== category) return false;
      if (missableOnly && !ach.missable) return false;
      if (remainingOnly && checked[ach.checkId]) return false;
      return true;
    });
  }, [scopedAchievements, category, missableOnly, remainingOnly, checked]);

  return (
    <div className="space-y-6">
      {/* Header & Progress */}
      <section className="ff4-window overflow-hidden">
        <div className="ff4-window-header flex flex-wrap items-center justify-between gap-3 px-3.5 py-4 sm:px-5">
          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Achievements, Trophies &amp; Edition Differences
            </h1>
            <p className="text-xs text-violet-100 sm:text-sm">
              All 30 PS4 / Steam trophies (1P / 6G / 9S / 14B) vs. 29 Xbox achievements (1,000G) plus Pixel Remaster vs. 3D Remake &amp; PSP Complete differences.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Achievement storefront"
          >
            <button
              type="button"
              aria-pressed={storefront === 'ps-steam'}
              onClick={() => setStorefront('ps-steam')}
              className={`ff4-rail-btn text-xs ${storefront === 'ps-steam' ? 'ff4-rail-btn-active' : ''}`}
            >
              PS4 / Steam (30)
            </button>
            <button
              type="button"
              aria-pressed={storefront === 'xbox'}
              onClick={() => setStorefront('xbox')}
              className={`ff4-rail-btn text-xs ${storefront === 'xbox' ? 'ff4-rail-btn-active' : ''}`}
            >
              Xbox (29 · 1,000G)
            </button>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-ink-secondary">
                <Trophy className="h-4 w-4 text-lunar" aria-hidden="true" />
                <span>
                  {storefront === 'xbox'
                    ? `Xbox Achievements (${summary.gamerscoreDone}/${summary.gamerscoreTotal}G)`
                    : 'PlayStation / Steam Trophies'}
                </span>
              </span>
              <span className="font-mono font-bold text-ink">
                {summary.done} / {summary.total} ({summary.percent}%)
              </span>
            </div>
            <progress
              className="ff4-progress ff4-progress-lunar"
              value={summary.done}
              max={Math.max(summary.total, 1)}
              aria-label="Achievements unlocked"
            />
            <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px] text-ink-muted">
              {storefront === 'ps-steam' ? (
                <>
                  <span>Platinum: {summary.byGrade.Platinum}</span>
                  <span>Gold: {summary.byGrade.Gold}</span>
                  <span>Silver: {summary.byGrade.Silver}</span>
                  <span>Bronze: {summary.byGrade.Bronze}</span>
                </>
              ) : (
                <span>
                  Total Gamerscore: {US_NUMBER.format(summary.gamerscoreTotal)}G (omits Master of
                  IV)
                </span>
              )}
              <span>· Missable: {summary.missableTotal}</span>
              <span>· Official Boosts (4× EXP/Gil, Encounters Off) do NOT disable trophies.</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t ff4-divider pt-3">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter achievements by category"
            >
              {(
                ['all', 'story', 'exploration', 'bestiary', 'summons', 'combat', 'platinum'] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={category === cat}
                  onClick={() => setCategory(cat)}
                  className={`ff4-btn px-2.5 py-1 text-xs ${category === cat ? 'ff4-btn-baron' : ''}`}
                >
                  {cat === 'all' ? 'All Categories' : CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-pressed={missableOnly}
                onClick={() => setMissableOnly((prev) => !prev)}
                className={`ff4-btn px-2.5 py-1 text-xs ${missableOnly ? 'ff4-btn-danger' : ''}`}
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Missable Only</span>
              </button>
              <button
                type="button"
                aria-pressed={remainingOnly}
                onClick={() => setRemainingOnly((prev) => !prev)}
                className={`ff4-btn px-2.5 py-1 text-xs ${remainingOnly ? 'ff4-btn-primary' : ''}`}
              >
                <span>Remaining Only</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Achievement List */}
      <section className="grid gap-3 md:grid-cols-2" aria-label="Achievements list">
        {visibleAchievements.map((ach) => (
          <article
            key={ach.id}
            id={ach.id}
            className={`ff4-window flex flex-col gap-2.5 p-4 scroll-mt-24 ${
              focusedId === ach.id ? 'ff4-target-highlight' : ''
            }`}
          >
            <CheckBoxRow
              id={`chk-${ach.id}`}
              checked={Boolean(checked[ach.checkId])}
              onToggle={() => onToggleChecked(ach.checkId)}
              label={
                <SpoilerText
                  safeText={ach.name}
                  spoilerText={ach.spoilerName}
                  spoilerSafe={spoilerSafe}
                />
              }
              badge={
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  <span className={`ff4-pill ${GRADE_STYLES[ach.psGrade]}`}>
                    <Award className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {storefront === 'xbox' && ach.xboxGamerscore !== null
                        ? `${ach.xboxGamerscore}G`
                        : ach.psGrade}
                    </span>
                  </span>
                  <span className="rounded bg-indigo-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-ink-secondary dark:bg-violet-300/15 dark:text-violet-200">
                    {CATEGORY_LABELS[ach.category]}
                  </span>
                  {ach.missable && (
                    <span className="rounded bg-amber-300 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                      Missable
                    </span>
                  )}
                  {ach.secret && (
                    <span className="rounded border border-violet-500/45 px-1.5 py-0.5 text-[10px] font-semibold text-ink-secondary dark:text-violet-200">
                      Secret
                    </span>
                  )}
                  {ach.xboxGamerscore === null && (
                    <span className="rounded border border-slate-500/45 px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                      PS / Steam Only
                    </span>
                  )}
                </span>
              }
              subtitle={
                <span className="mt-1 block space-y-1">
                  <span className="block text-ink-secondary">{ach.description}</span>
                  <span className="block text-ink-muted">{ach.howToUnlock}</span>
                </span>
              }
            />

            {ach.linkedView !== 'achievements' && (
              <div className="mt-auto px-1">
                <button
                  type="button"
                  onClick={() => onNavigate(ach.linkedView, ach.linkedAnchor)}
                  className="ff4-btn px-2.5 py-1 text-xs"
                >
                  <span>Open in {VIEW_LABELS[ach.linkedView]}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </article>
        ))}
      </section>

      {/* Edition Delta Reference: Pixel Remaster vs. 3D Remake vs. PSP Complete Collection */}
      <section className="ff4-window overflow-hidden" aria-label="Edition differences reference">
        <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-3.5 py-3.5 sm:px-5">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-amber-200" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-white">
              Edition Differences: Pixel Remaster vs. 3D Remake vs. PSP Complete Collection
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Edition differences emphasis"
          >
            {(
              [
                ['pixel-remaster', 'Pixel Remaster'],
                ['3d-remake', '3D Remake'],
                ['psp-complete', 'PSP Complete'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={platform === key}
                onClick={() => onChangePlatform(key)}
                className={`ff4-rail-btn text-xs ${platform === key ? 'ff4-rail-btn-active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 p-4 md:grid-cols-2 sm:p-5">
          {EDITION_DELTAS.map((delta) => (
            <article
              key={delta.id}
              id={delta.id}
              className={`ff4-panel space-y-2.5 p-3.5 text-xs scroll-mt-24 ${
                focusedId === delta.id ? 'ff4-target-highlight' : ''
              }`}
            >
              <h3 className="font-display text-sm font-bold text-ink">{delta.topic}</h3>
              <dl className="space-y-2">
                <div
                  className={`rounded p-2 ${
                    platform === 'pixel-remaster'
                      ? 'border border-indigo-700/50 bg-violet-500/10 dark:border-amber-300/60'
                      : 'ff4-panel-muted'
                  }`}
                >
                  <dt className="font-mono text-[10px] font-bold uppercase text-lunar">
                    Pixel Remaster
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    {delta.pixelRemaster}
                  </dd>
                </div>
                <div
                  className={`rounded p-2 ${
                    platform === '3d-remake'
                      ? 'border border-indigo-700/50 bg-violet-500/10 dark:border-amber-300/60'
                      : 'ff4-panel-muted'
                  }`}
                >
                  <dt className="font-mono text-[10px] font-bold uppercase text-paladin">
                    3D Remake (DS / Steam 3D)
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">{delta.remake3d}</dd>
                </div>
                <div
                  className={`rounded p-2 ${
                    platform === 'psp-complete'
                      ? 'border border-indigo-700/50 bg-violet-500/10 dark:border-amber-300/60'
                      : 'ff4-panel-muted'
                  }`}
                >
                  <dt className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
                    PSP Complete Collection
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    {resolveSpoilerText(
                      delta.pspComplete,
                      delta.spoilerPspComplete,
                      spoilerSafe,
                      false,
                    )}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        <div className="border-t ff4-divider px-4 py-3.5 sm:px-5">
          <div className="ff4-panel flex flex-wrap items-center justify-between gap-3 p-3.5">
            <div className="space-y-0.5">
              <p className="font-display text-sm font-bold text-ink">
                Playing GBA Advance, PSP Complete Collection, or 3D Remake?
              </p>
              <p className="text-xs text-ink-secondary">
                Open the separate Legacy &amp; 3D Bonus Guide for Mysidia party switching, 8-floor Cave of Trials, Lunar Ruins (9 trials &amp; 9 Lunar Summons), PSP Interlude, and 3D New Game+ Geryon &amp; Proto-Babil — with zero impact on your 438 Pixel Remaster checklist.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('legacy-bonus')}
              className="ff4-btn ff4-btn-baron text-xs"
            >
              <span>Open Legacy &amp; 3D Bonus Guide</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
