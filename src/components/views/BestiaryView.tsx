import { memo, useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckSquare,
  Flame,
  Info,
  Search,
  Sparkles,
  Square,
  Swords,
} from 'lucide-react';
import { BESTIARY, MISSABLE_BESTIARY_COUNT } from '../../data/bestiary';
import { getScrollBehavior } from '../../lib/scroll';
import { resolveSpoilerText } from '../../lib/spoiler';
import type { BestiaryEntry } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { SpoilerText } from '../ui/SpoilerText';

const US_NUMBER = new Intl.NumberFormat('en-US');

interface BestiaryCardProps {
  entry: BestiaryEntry;
  isChecked: boolean;
  isFocused: boolean;
  spoilerSafe: boolean;
  onToggle: (id: string) => void;
}

const BestiaryCard = memo(function BestiaryCard({
  entry,
  isChecked,
  isFocused,
  spoilerSafe,
  onToggle,
}: BestiaryCardProps) {
  const steals = entry.drops.filter((d) => d.kind === 'steal');
  const drops = entry.drops.filter((d) => d.kind === 'drop');

  return (
    <article
      id={entry.id}
      data-bestiary-no={entry.no}
      className={`ff4-window flex flex-col gap-2.5 p-3.5 scroll-mt-24 ${
        isFocused ? 'ff4-target-highlight' : ''
      }`}
    >
      <CheckBoxRow
        id={`chk-${entry.id}`}
        checked={isChecked}
        onToggle={() => onToggle(entry.id)}
        monoTag={`#${entry.no}`}
        label={
          <SpoilerText
            safeText={entry.name}
            spoilerText={entry.spoilerName}
            spoilerSafe={spoilerSafe}
          />
        }
        badge={
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-indigo-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary dark:bg-violet-300/15 dark:text-violet-200">
              Act {entry.act}
            </span>
            {entry.isMissable && (
              <span className="ff4-pill recovery-missable">
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                <span>Missable</span>
              </span>
            )}
            {entry.isFleeCaution && (
              <span className="rounded bg-amber-300 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                Flee Caution
              </span>
            )}
            {entry.isBoss && (
              <span className="ff4-pill school-ninjutsu">
                <Swords className="h-3 w-3" aria-hidden="true" />
                <span>Boss</span>
              </span>
            )}
            {entry.isRare && (
              <span className="ff4-pill recovery-pre-moon">
                <Flame className="h-3 w-3" aria-hidden="true" />
                <span>Rare{entry.rareRate ? ` · ${entry.rareRate}` : ''}</span>
              </span>
            )}
          </span>
        }
      />

      {/* Missable Cutoff Warning */}
      {(entry.isMissable || entry.isFleeCaution) && entry.missableCutoff && (
        <p className="rounded border border-rose-700/45 bg-rose-700/10 px-2.5 py-1 text-xs font-semibold text-rose-950 dark:border-rose-400/45 dark:bg-rose-500/20 dark:text-rose-100">
          Cutoff: {entry.missableCutoff}
        </p>
      )}

      {/* 3-Column Stat Strip */}
      <dl className="grid grid-cols-3 gap-1.5 text-center font-mono text-xs">
        <div className="ff4-panel-muted p-1.5">
          <dt className="text-[10px] uppercase text-ink-muted">HP</dt>
          <dd className="font-bold text-ink">{entry.hp}</dd>
        </div>
        <div className="ff4-panel-muted p-1.5">
          <dt className="text-[10px] uppercase text-ink-muted">Gil</dt>
          <dd className="font-bold text-paladin">{US_NUMBER.format(entry.gil)}</dd>
        </div>
        <div className="ff4-panel-muted p-1.5">
          <dt className="text-[10px] uppercase text-ink-muted">EXP</dt>
          <dd className="font-bold text-ink">{US_NUMBER.format(entry.exp)}</dd>
        </div>
      </dl>

      {/* Weaknesses / Elemental Resists / Status Immunities */}
      <div className="space-y-1 px-0.5 text-xs">
        <p className="text-ink-secondary">
          <strong className="text-orange-800 dark:text-orange-300">Weaknesses:</strong>{' '}
          {entry.weaknesses}
        </p>
        <p className="text-ink-secondary">
          <strong className="text-indigo-800 dark:text-violet-300">Elemental Resists:</strong>{' '}
          {entry.elementalResistances}
        </p>
        <p className="text-ink-secondary">
          <strong className="text-purple-800 dark:text-purple-300">Status Immunities:</strong>{' '}
          {entry.statusImmunities}
        </p>
      </div>

      {/* Structured Drops & Steals */}
      <div className="space-y-1 px-0.5 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <strong className="text-ink">Drops:</strong>
          {drops.length > 0 ? (
            drops.map((d) => (
              <span
                key={`${entry.id}-drop-${d.item}`}
                className="rounded border border-indigo-700/40 bg-violet-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink dark:border-amber-300/40 dark:bg-violet-400/15 dark:text-violet-100"
              >
                {d.item}
              </span>
            ))
          ) : (
            <span className="text-ink-muted">None</span>
          )}
        </div>

        {steals.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <strong className="text-ink">Steal:</strong>
            {steals.map((s) => (
              <span
                key={`${entry.id}-steal-${s.item}`}
                className="rounded border border-emerald-700/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink dark:border-emerald-300/40 dark:bg-emerald-400/15 dark:text-emerald-100"
              >
                {s.item}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-auto space-y-1 border-t ff4-divider pt-2 text-xs">
        <p className="text-ink-secondary">
          <strong className="text-ink">Locations:</strong> {entry.locations}
        </p>
        <p className="text-ink-muted">{entry.notes}</p>
      </div>
    </article>
  );
});

interface BestiaryViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
  onSetManyChecked: (ids: readonly string[], value: boolean) => void;
}

export function BestiaryView({
  checked,
  spoilerSafe,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
  onSetManyChecked,
}: BestiaryViewProps) {
  const [query, setQuery] = useState('');
  const [actFilter, setActFilter] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [tagFilter, setTagFilter] = useState<
    'all' | 'missable' | 'flee' | 'bosses' | 'rare' | 'drops' | 'remaining' | 'done'
  >('all');
  const [focusedEntryId, setFocusedEntryId] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    if (!highlightId) return;
    if (highlightId === 'missable-bestiary') {
      setActFilter('all');
      setTagFilter('missable');
      setQuery('');
      setFocusedEntryId(null);
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }
    const normalized = highlightId.replace(/^#/, '').padStart(3, '0');
    const matched = BESTIARY.find(
      (entry) =>
        entry.id === highlightId ||
        entry.no === highlightId ||
        entry.no === normalized,
    );
    if (!matched) return;
    setFocusedEntryId(matched.id);
    setActFilter('all');
    setTagFilter('all');
    setQuery('');
    const timerId = window.setTimeout(() => {
      document.getElementById(matched.id)?.scrollIntoView({
        behavior: getScrollBehavior(),
        block: 'center',
      });
    }, 40);
    return () => window.clearTimeout(timerId);
  }, [highlightId, highlightNonce]);

  const stats = useMemo(() => {
    const done = BESTIARY.filter((m) => Boolean(checked[m.id])).length;
    const bosses = BESTIARY.filter((m) => m.isBoss);
    const bossesDone = bosses.filter((m) => Boolean(checked[m.id])).length;
    const missables = BESTIARY.filter((m) => m.isMissable);
    const remainingMissables = missables.filter((m) => !checked[m.id]);
    const fleeCautions = BESTIARY.filter((m) => m.isFleeCaution);
    const rares = BESTIARY.filter((m) => m.isRare);
    const remainingRares = rares.filter((m) => !checked[m.id]);
    return {
      done,
      total: BESTIARY.length,
      percent: Math.round((done / Math.max(BESTIARY.length, 1)) * 100),
      bossesDone,
      bossesTotal: bosses.length,
      missables,
      remainingMissables,
      fleeCautions,
      rares,
      remainingRares,
    };
  }, [checked]);

  const haystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of BESTIARY) {
      const searchableName = spoilerSafe
        ? entry.name
        : `${entry.name} ${entry.spoilerName ?? ''}`;
      const dropsText = entry.drops.map((d) => `${d.kind} ${d.item}`).join(' ');
      map.set(
        entry.id,
        `${entry.no} ${searchableName} ${entry.locations} ${entry.weaknesses} ${entry.elementalResistances} ${entry.statusImmunities} ${dropsText} ${entry.missableCutoff ?? ''} ${entry.notes}`.toLowerCase(),
      );
    }
    return map;
  }, [spoilerSafe]);

  const baseFiltered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase().replace(/^#/, '');
    return BESTIARY.filter((entry) => {
      if (actFilter !== 'all' && entry.act !== actFilter) return false;
      if (tagFilter === 'missable' && !entry.isMissable) return false;
      if (tagFilter === 'flee' && !entry.isFleeCaution) return false;
      if (tagFilter === 'bosses' && !entry.isBoss) return false;
      if (tagFilter === 'rare' && !entry.isRare) return false;
      if (tagFilter === 'drops' && entry.drops.length === 0) return false;
      if (!q) return true;
      return haystacks.get(entry.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, actFilter, tagFilter, haystacks]);

  const filtered = useMemo(() => {
    if (tagFilter === 'remaining') {
      return baseFiltered.filter((entry) => !checked[entry.id]);
    }
    if (tagFilter === 'done') {
      return baseFiltered.filter((entry) => Boolean(checked[entry.id]));
    }
    return baseFiltered;
  }, [baseFiltered, tagFilter, checked]);

  const visibleIds = useMemo(() => filtered.map((e) => e.id), [filtered]);

  return (
    <div className="space-y-6">
      {/* Header & Progress */}
      <section className="ff4-window overflow-hidden">
        <div className="ff4-window-header px-3.5 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                Bestiary Tracker ({BESTIARY.length} Pixel Remaster Entries)
              </h1>
              <p className="mt-1 text-xs text-violet-100 sm:text-sm">
                Complete #001 Goblin through{' '}
                {spoilerSafe
                  ? '#197 Final Lunar Sovereign (True Form)'
                  : '#197 Zeromus (True Form)'}{' '}
                —{' '}
                {MISSABLE_BESTIARY_COUNT} strictly missable + {stats.fleeCautions.length} early flee cautions + {stats.bossesTotal} bosses.
              </p>
            </div>
            <div className="rounded bg-black/30 px-3 py-1.5 text-right font-mono text-xs text-violet-100">
              <div className="text-sm font-bold text-white">
                {stats.done} / {stats.total} ({stats.percent}%)
              </div>
              <div>
                Missables {stats.missables.length - stats.remainingMissables.length}/
                {stats.missables.length} · Bosses {stats.bossesDone}/{stats.bossesTotal}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <progress
            className="ff4-progress ff4-progress-lunar"
            value={stats.done}
            max={Math.max(stats.total, 1)}
            aria-label="Bestiary completion"
          />

          {/* EXP & Global Save Banner */}
          <div className="ff4-lunar-banner flex items-start gap-2.5 rounded-lg p-3 text-xs">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-indigo-800 dark:text-amber-200"
              aria-hidden="true"
            />
            <p className="leading-relaxed text-ink-secondary">
              <strong className="text-ink">EXP &amp; Global Save Note:</strong> Current Pixel
              Remaster builds on all platforms award about{' '}
              <span className="font-mono font-bold text-ink">30% less EXP</span> than the original
              2021 launch release (for example, Goblin gives{' '}
              <span className="font-mono">20</span> instead of <span className="font-mono">28</span>,
              Trap Door gives <span className="font-mono">21,000</span> instead of{' '}
              <span className="font-mono">30,000</span>, and Flan Princess gives{' '}
              <span className="font-mono">7,000</span> instead of{' '}
              <span className="font-mono">10,000</span>). Your Pixel Remaster Bestiary saves{' '}
              <strong className="text-ink">across all save slots</strong>. Defeating{' '}
              {spoilerSafe ? 'the final lunar sovereign' : 'Zeromus'} logs both{' '}
              <span className="font-mono">#196</span> and{' '}
              <span className="font-mono">#197</span>, and{' '}
              <strong className="text-ink">Field Research- Professional</strong> unlocks when you
              return to the Title Screen after the credits.
            </p>
          </div>

          {/* Pixel Remaster ~1.01% 4 Secret Rare-Drop Summons + Pink Tail Siren Farming Guide Card */}
          <section
            aria-label="Pixel Remaster Rare Summon and Pink Tail Siren Farming Guide"
            className="ff4-panel-muted space-y-2.5 p-3.5 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 font-display text-sm font-bold text-ink">
                <Sparkles className="h-4 w-4 text-paladin" aria-hidden="true" />
                <span>
                  Rare Drop Farming Guide (~1.01%): 4 Secret Summons &amp; Pink Tail
                </span>
              </h2>
              <span className="rounded bg-amber-300 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                Hummingway Home: Siren 3,000 Gil
              </span>
            </div>
            <p className="leading-relaxed text-ink-secondary">
              Pixel Remaster raised the drop odds for all{' '}
              <strong className="text-ink">4 Secret Rare-Drop Summons</strong> and{' '}
              <strong className="text-ink">Pink Tail</strong> from 0.09% up to{' '}
              <strong className="text-ink">about 1.01% per kill (~4.95% per 5-Flan battle)</strong>.
              Stock 30+ <strong className="text-ink">Sirens</strong> at Hummingway Home on the Moon:
            </p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              <div className="ff4-panel p-2">
                <p className="font-mono font-bold text-ink">Goblin Summon</p>
                <p className="mt-0.5 text-ink-secondary">
                  #001 Goblin — Siren on Baron Overworld (Goblin ×6) or #148 Li&apos;l Murderer.
                </p>
              </div>
              <div className="ff4-panel p-2">
                <p className="font-mono font-bold text-ink">Cockatrice Summon</p>
                <p className="mt-0.5 text-ink-secondary">
                  #031 Cockatrice — Siren near Mysidia (×3), or #002 Helldiver / #071 Roc Baby.
                </p>
              </div>
              <div className="ff4-panel p-2">
                <p className="font-mono font-bold text-ink">Mind Flayer Summon</p>
                <p className="mt-0.5 text-ink-secondary">
                  #057 Mind Flayer — Siren on Magnetic Cavern B1 (guaranteed Mind Flayer ×2).
                </p>
              </div>
              <div className="ff4-panel p-2">
                <p className="font-mono font-bold text-ink">Bomb Summon</p>
                <p className="mt-0.5 text-ink-secondary">
                  #092 Balloon &amp; #133 Dark Grenade (Moon / Lunar Paths; #027 Bomb does NOT drop!).
                </p>
              </div>
              <div className="ff4-panel border-amber-500/60 p-2">
                <p className="font-mono font-bold text-paladin">Pink Tail (#157)</p>
                <p className="mt-0.5 text-ink-secondary">
                  Grab 2 B7 Ribbons first, then Siren in{' '}
                  {spoilerSafe ? 'Deepest Lunar Vault' : 'Lunar Subterrane'} B5 SE Red Fang room!
                </p>
              </div>
            </div>
            <p className="text-[11px] text-ink-muted">
              <strong className="text-ink">Kill-Order Quirks:</strong> Kill{' '}
              <span className="font-mono">#021 General</span> &amp;{' '}
              <span className="font-mono">#036 Captain</span> before guards (flee caution); leave
              Calcos alive after killing 3 Brinas to log{' '}
              <span className="font-mono">#171 Calcobrena</span>; kill{' '}
              <span className="font-mono">#174 Barnabas</span> BEFORE{' '}
              <span className="font-mono">#173 Doctor</span> to log{' '}
              <span className="font-mono">#176 Barnabas-Z</span>!
            </p>
          </section>

          {/* Permanent Missables & Rare / Siren Watch */}
          {(stats.remainingMissables.length > 0 || stats.remainingRares.length > 0) && (
            <div className="grid gap-3 lg:grid-cols-2">
              {stats.remainingMissables.length > 0 && (
                <div className="ff4-gate-ponr rounded-md p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 font-bold text-ink">
                      <AlertTriangle
                        className="h-4 w-4 shrink-0 text-rose-700 dark:text-rose-300"
                        aria-hidden="true"
                      />
                      <span>
                        Missable Entries Still Unlogged ({stats.remainingMissables.length}/
                        {stats.missables.length})
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setTagFilter('missable')}
                      className="ff4-btn px-2.5 py-1 text-xs"
                    >
                      Filter {stats.missables.length} Missable
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {stats.remainingMissables.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setFocusedEntryId(m.id);
                          setActFilter('all');
                          setTagFilter('all');
                          setQuery(m.no);
                        }}
                        className="min-h-6 rounded border border-rose-700/50 bg-rose-600/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink hover:bg-rose-600/25 dark:border-rose-300/50 dark:text-rose-100"
                      >
                        #{m.no} {resolveSpoilerText(m.name, m.spoilerName, spoilerSafe, false)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {stats.remainingRares.length > 0 && (
                <div className="ff4-gate-pending rounded-md p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 font-bold text-ink">
                      <Sparkles
                        className="h-4 w-4 shrink-0 text-amber-800 dark:text-amber-300"
                        aria-hidden="true"
                      />
                      <span>Rare / Siren Targets Unlogged ({stats.remainingRares.length})</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setTagFilter('rare')}
                      className="ff4-btn px-2.5 py-1 text-xs"
                    >
                      Filter Rare / Siren
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {stats.remainingRares.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setFocusedEntryId(r.id);
                          setActFilter('all');
                          setTagFilter('all');
                          setQuery(r.no);
                        }}
                        className="min-h-6 rounded border border-amber-700/50 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink hover:bg-amber-500/25 dark:border-amber-300/50 dark:text-amber-100"
                      >
                        #{r.no} {resolveSpoilerText(r.name, r.spoilerName, spoilerSafe, false)}
                        {r.rareRate ? ` (${r.rareRate})` : ''}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Search & Act Filters */}
          <div className="flex flex-wrap items-center gap-2 border-t ff4-divider pt-3">
            <div className="relative min-w-[200px] flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search #157, Flan Princess, Pink Tail, Siren, Naga, Mech Dragon, Barnabas-Z..."
                className="ff4-input pl-9"
                aria-label="Search 197 bestiary entries"
              />
            </div>

            <div
              className="flex flex-wrap items-center gap-1"
              role="group"
              aria-label="Filter bestiary by Act"
            >
              {(['all', 1, 2, 3, 4] as const).map((act) => (
                <button
                  key={String(act)}
                  type="button"
                  aria-pressed={actFilter === act}
                  onClick={() => setActFilter(act)}
                  className={`ff4-btn px-2.5 py-1.5 text-xs ${actFilter === act ? 'ff4-btn-baron' : ''}`}
                >
                  {act === 'all' ? 'All Acts' : `Act ${act}`}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Pills & Bulk Check */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter bestiary by category"
            >
              {(
                [
                  ['all', 'All'],
                  ['missable', `Missable (${stats.missables.length})`],
                  ['flee', `Flee Caution (${stats.fleeCautions.length})`],
                  ['bosses', `Bosses (${stats.bossesTotal})`],
                  ['rare', 'Rare / Siren'],
                  ['drops', 'Drops / Steals'],
                  ['remaining', 'Remaining'],
                  ['done', 'Logged'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={tagFilter === key}
                  onClick={() => setTagFilter(key)}
                  className={`ff4-btn px-2.5 py-1 text-xs ${
                    tagFilter === key
                      ? key === 'missable'
                        ? 'ff4-btn-danger'
                        : 'ff4-btn-primary'
                      : ''
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {visibleIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSetManyChecked(visibleIds, true)}
                  className="ff4-btn px-2.5 py-1 text-xs"
                  title="Mark all currently filtered monsters as logged"
                >
                  <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mark {visibleIds.length} Shown</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetManyChecked(visibleIds, false)}
                  className="ff4-btn px-2.5 py-1 text-xs"
                  title="Uncheck all currently filtered monsters"
                >
                  <Square className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear Shown</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bestiary Grid */}
      {filtered.length === 0 ? (
        <div className="ff4-window p-8 text-center">
          <BookOpen className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
          <p className="mt-2 font-display text-base font-bold text-ink">
            No bestiary entries match your filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((entry) => (
            <BestiaryCard
              key={entry.id}
              entry={entry}
              isChecked={Boolean(checked[entry.id])}
              isFocused={focusedEntryId === entry.id}
              spoilerSafe={spoilerSafe}
              onToggle={onToggleChecked}
            />
          ))}
        </div>
      )}
    </div>
  );
}
