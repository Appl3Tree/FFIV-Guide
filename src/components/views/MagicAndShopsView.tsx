import { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Coins,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { CHARACTER_LEARNSETS, MAGIC_SPELLS, TOWN_SHOPS } from '../../data/magicAndShops';
import { getScrollBehavior } from '../../lib/scroll';
import { resolveSpoilerText } from '../../lib/spoiler';
import type { GuidePlatform, MagicSpell, SpellSchool, TownShopEntry } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { SpoilerText } from '../ui/SpoilerText';

const US_NUMBER = new Intl.NumberFormat('en-US');

interface MagicAndShopsViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  platform: GuidePlatform;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
}

const MAGIC_TABS = ['spells', 'learnsets', 'shops'] as const;
type MagicTab = (typeof MAGIC_TABS)[number];
const SHOP_REGIONS: readonly TownShopEntry['region'][] = [
  'Overworld',
  'Underworld',
  'Moon & Endgame',
];

const SCHOOL_BADGE: Record<SpellSchool, { label: string; className: string }> = {
  white: { label: 'White', className: 'school-white' },
  black: { label: 'Black', className: 'school-black' },
  summon: { label: 'Summon', className: 'school-summon' },
  ninjutsu: { label: 'Ninjutsu', className: 'school-ninjutsu' },
};

interface SpellCardProps {
  spell: MagicSpell;
  isChecked: boolean;
  isFocused: boolean;
  spoilerSafe: boolean;
  onToggle: (id: string) => void;
}

const SpellCard = memo(function SpellCard({
  spell,
  isChecked,
  isFocused,
  spoilerSafe,
  onToggle,
}: SpellCardProps) {
  const badge = SCHOOL_BADGE[spell.school];
  return (
    <article
      id={spell.id}
      className={`ff4-window flex flex-col gap-2.5 p-4 scroll-mt-24 ${
        isFocused ? 'ff4-target-highlight' : ''
      }`}
    >
      <CheckBoxRow
        id={`chk-${spell.id}`}
        checked={isChecked}
        onToggle={() => onToggle(spell.id)}
        monoTag={`${spell.mp} MP`}
        label={
          <SpoilerText
            safeText={spell.name}
            spoilerText={spell.spoilerName}
            spoilerSafe={spoilerSafe}
          />
        }
        badge={
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className={`ff4-pill ${badge.className}`}>{badge.label}</span>
            {spell.isSecretSummon && (
              <span className="rounded bg-amber-300 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                Secret Drop · Slot 3
              </span>
            )}
            {spell.recommended && (
              <span className="ff4-pill recovery-pre-moon">
                <Star className="h-3 w-3" aria-hidden="true" />
                <span>Core Pick</span>
              </span>
            )}
          </span>
        }
      />

      <p className="px-1 text-xs leading-relaxed text-ink-secondary">{spell.effect}</p>
      <div className="mt-auto space-y-1 border-t ff4-divider px-1 pt-2 text-xs">
        <p className="text-ink-secondary">
          <strong className="text-ink">Source / Unlock:</strong> {spell.source}
        </p>
        <p className="text-ink-muted">
          <strong className="text-ink">Learners:</strong> {spell.learners}
        </p>
      </div>
    </article>
  );
});

export function MagicAndShopsView({
  checked,
  spoilerSafe,
  platform,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
}: MagicAndShopsViewProps) {
  const [activeTab, setActiveTab] = useState<MagicTab>('spells');
  const [query, setQuery] = useState('');
  const [school, setSchool] = useState<'all' | SpellSchool>('all');
  const [secretSummonsOnly, setSecretSummonsOnly] = useState(false);
  const [recommendedOnly, setRecommendedOnly] = useState(false);
  const [remainingOnly, setRemainingOnly] = useState(false);
  const [selectedCasterId, setSelectedCasterId] = useState<string>('all');
  const [regionFilter, setRegionFilter] = useState<'all' | TownShopEntry['region']>('all');
  const [selectedTownId, setSelectedTownId] = useState<string>('all');
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!highlightId) return;

    if (highlightId === 'character-learnsets') {
      setActiveTab('learnsets');
      setQuery('');
      setSelectedCasterId('all');
      setFocusedId(null);
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    const matchedLearnset = CHARACTER_LEARNSETS.find((ls) => ls.id === highlightId);
    if (matchedLearnset) {
      setActiveTab('learnsets');
      setQuery('');
      setSelectedCasterId(matchedLearnset.id);
      setFocusedId(matchedLearnset.id);
      const timerId = window.setTimeout(() => {
        document.getElementById(matchedLearnset.id)?.scrollIntoView({
          behavior: getScrollBehavior(),
          block: 'start',
        });
      }, 40);
      return () => window.clearTimeout(timerId);
    }

    const lowerHighlight = highlightId.toLowerCase();
    const matchedTown = TOWN_SHOPS.find(
      (t) =>
        t.id === highlightId ||
        t.town.toLowerCase() === lowerHighlight ||
        (!spoilerSafe && t.spoilerTown?.toLowerCase() === lowerHighlight),
    );
    if (matchedTown) {
      setActiveTab('shops');
      setQuery('');
      setRegionFilter('all');
      setSelectedTownId(matchedTown.id);
      setFocusedId(matchedTown.id);
      const timerId = window.setTimeout(() => {
        document.getElementById(matchedTown.id)?.scrollIntoView({
          behavior: getScrollBehavior(),
          block: 'start',
        });
      }, 40);
      return () => window.clearTimeout(timerId);
    }

    if (highlightId === 'secret-summons') {
      setActiveTab('spells');
      setQuery('');
      setSchool('summon');
      setSecretSummonsOnly(true);
      setRecommendedOnly(false);
      setRemainingOnly(false);
      setFocusedId(null);
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    const matchedSpell = MAGIC_SPELLS.find(
      (s) => s.id === highlightId || s.name.toLowerCase() === lowerHighlight,
    );
    if (matchedSpell) {
      setActiveTab('spells');
      setQuery('');
      setSchool('all');
      setSecretSummonsOnly(false);
      setRecommendedOnly(false);
      setRemainingOnly(false);
      setFocusedId(matchedSpell.id);
      const timerId = window.setTimeout(() => {
        document.getElementById(matchedSpell.id)?.scrollIntoView({
          behavior: getScrollBehavior(),
          block: 'center',
        });
      }, 40);
      return () => window.clearTimeout(timerId);
    }
  }, [highlightId, highlightNonce, spoilerSafe]);

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % MAGIC_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + MAGIC_TABS.length) % MAGIC_TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = MAGIC_TABS.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const nextTab = MAGIC_TABS[nextIdx];
    if (nextTab) {
      setActiveTab(nextTab);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  const counts = useMemo(() => {
    const white = MAGIC_SPELLS.filter((s) => s.school === 'white');
    const black = MAGIC_SPELLS.filter((s) => s.school === 'black');
    const summon = MAGIC_SPELLS.filter((s) => s.school === 'summon');
    const ninjutsu = MAGIC_SPELLS.filter((s) => s.school === 'ninjutsu');
    const secretSummons = MAGIC_SPELLS.filter((s) => Boolean(s.isSecretSummon));
    const standardSummons = summon.filter((s) => !s.isSecretSummon);
    return {
      totalDone: MAGIC_SPELLS.filter((s) => Boolean(checked[s.id])).length,
      whiteDone: white.filter((s) => Boolean(checked[s.id])).length,
      blackDone: black.filter((s) => Boolean(checked[s.id])).length,
      summonDone: summon.filter((s) => Boolean(checked[s.id])).length,
      ninjutsuDone: ninjutsu.filter((s) => Boolean(checked[s.id])).length,
      secretDone: secretSummons.filter((s) => Boolean(checked[s.id])).length,
      whiteTotal: white.length,
      blackTotal: black.length,
      summonTotal: summon.length,
      standardSummonTotal: standardSummons.length,
      secretSummonTotal: secretSummons.length,
      ninjutsuTotal: ninjutsu.length,
    };
  }, [checked]);

  const spellHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const spell of MAGIC_SPELLS) {
      const searchableName = spoilerSafe
        ? spell.name
        : `${spell.name} ${spell.spoilerName ?? ''}`;
      map.set(
        spell.id,
        `${spell.mp} mp ${searchableName} ${spell.school} ${spell.source} ${spell.learners} ${spell.effect} ${spell.isSecretSummon ? 'secret rare drop summon collector' : ''}`.toLowerCase(),
      );
    }
    return map;
  }, [spoilerSafe]);

  const townHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const shop of TOWN_SHOPS) {
      const parts = [
        shop.town,
        !spoilerSafe && shop.spoilerTown ? shop.spoilerTown : '',
        shop.region,
        shop.availabilityNote ?? '',
        ...shop.weapons.map((w) => `${w.name} ${w.note ?? ''}`),
        ...shop.armor.map((a) => `${a.name} ${a.note ?? ''}`),
        ...shop.items.map((it) => `${it.name} ${it.note ?? ''}`),
      ];
      map.set(shop.id, parts.join(' ').toLowerCase());
    }
    return map;
  }, [spoilerSafe]);

  const learnsetHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const ls of CHARACTER_LEARNSETS) {
      const searchableName = spoilerSafe ? ls.name : `${ls.name} ${ls.spoilerName ?? ''}`;
      const rowsText = ls.rows
        .map((r) => `${r.trigger} ${r.school} ${r.spells} ${r.note ?? ''}`)
        .join(' ');
      map.set(
        ls.id,
        `${searchableName} ${ls.roleSummary} ${ls.schoolSummary} ${ls.caveat} ${rowsText}`.toLowerCase(),
      );
    }
    return map;
  }, [spoilerSafe]);

  const baseFilteredSpells = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return MAGIC_SPELLS.filter((spell: MagicSpell) => {
      if (school !== 'all' && spell.school !== school) return false;
      if (secretSummonsOnly && !spell.isSecretSummon) return false;
      if (recommendedOnly && !spell.recommended) return false;
      if (!q) return true;
      return spellHaystacks.get(spell.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, school, secretSummonsOnly, recommendedOnly, spellHaystacks]);

  const filteredSpells = useMemo(
    () =>
      remainingOnly
        ? baseFilteredSpells.filter((spell) => !checked[spell.id])
        : baseFilteredSpells,
    [baseFilteredSpells, remainingOnly, checked],
  );

  const visibleLearnsets = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return CHARACTER_LEARNSETS.filter((ls) => {
      if (selectedCasterId !== 'all' && ls.id !== selectedCasterId) return false;
      if (!q) return true;
      return learnsetHaystacks.get(ls.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, selectedCasterId, learnsetHaystacks]);

  const visibleTowns = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return TOWN_SHOPS.filter((shop) => {
      if (regionFilter !== 'all' && shop.region !== regionFilter) return false;
      if (selectedTownId !== 'all' && shop.id !== selectedTownId) return false;
      if (!q) return true;
      return townHaystacks.get(shop.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, regionFilter, selectedTownId, townHaystacks]);

  return (
    <div className="space-y-6">
      {/* Header Window */}
      <section className="ff4-window overflow-hidden">
        <div className="ff4-window-header flex flex-wrap items-center justify-between gap-3 px-3.5 py-4 sm:px-5">
          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Magic, Summons ({MAGIC_SPELLS.length}) &amp; 15-Shop Directory
            </h1>
            <p className="text-xs text-violet-100 sm:text-sm">
              All {counts.whiteTotal} White, {counts.blackTotal} Black, {counts.summonTotal} Summons ({counts.standardSummonTotal} standard including Sylph and {counts.secretSummonTotal} secret rare drops), {counts.ninjutsuTotal} Ninjutsu, and all {TOWN_SHOPS.length} Pixel Remaster shops.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Magic spells, Character learnsets, or Town shops"
          >
            <button
              id="ff4-magic-tab-spells"
              ref={(el) => {
                tabRefs.current[0] = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeTab === 'spells'}
              aria-controls="ff4-magic-panel-spells"
              tabIndex={activeTab === 'spells' ? 0 : -1}
              onClick={() => setActiveTab('spells')}
              onKeyDown={(e) => handleTabKeyDown(e, 0)}
              className={`ff4-rail-btn ${activeTab === 'spells' ? 'ff4-rail-btn-active' : ''}`}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{MAGIC_SPELLS.length} Spells &amp; Summons</span>
            </button>
            <button
              id="ff4-magic-tab-learnsets"
              ref={(el) => {
                tabRefs.current[1] = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeTab === 'learnsets'}
              aria-controls="ff4-magic-panel-learnsets"
              tabIndex={activeTab === 'learnsets' ? 0 : -1}
              onClick={() => setActiveTab('learnsets')}
              onKeyDown={(e) => handleTabKeyDown(e, 1)}
              className={`ff4-rail-btn ${activeTab === 'learnsets' ? 'ff4-rail-btn-active' : ''}`}
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Character Learnsets ({CHARACTER_LEARNSETS.length})</span>
            </button>
            <button
              id="ff4-magic-tab-shops"
              ref={(el) => {
                tabRefs.current[2] = el;
              }}
              type="button"
              role="tab"
              aria-selected={activeTab === 'shops'}
              aria-controls="ff4-magic-panel-shops"
              tabIndex={activeTab === 'shops' ? 0 : -1}
              onClick={() => setActiveTab('shops')}
              onKeyDown={(e) => handleTabKeyDown(e, 2)}
              className={`ff4-rail-btn ${activeTab === 'shops' ? 'ff4-rail-btn-active' : ''}`}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>{TOWN_SHOPS.length} Shops</span>
            </button>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Summon Trophy & Casting Callout */}
          <div className="ff4-panel-muted space-y-1.5 p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="font-display text-sm text-ink">
                {platform === '3d-remake'
                  ? 'Pixel Remaster Magic & Summons (3D Remake Notes)'
                  : 'Pixel Remaster Magic, Summon Trophies & Shop Availability'}
              </strong>
              <span className="font-mono font-bold text-lunar">
                White {counts.whiteDone}/{counts.whiteTotal} · Black {counts.blackDone}/
                {counts.blackTotal} · Summons {counts.summonDone}/{counts.summonTotal} · Ninjutsu{' '}
                {counts.ninjutsuDone}/{counts.ninjutsuTotal}
              </span>
            </div>
            <p className="leading-relaxed text-ink-secondary">
              <strong className="text-ink">Summon Master</strong> tracks all{' '}
              <strong className="text-ink">{counts.standardSummonTotal} non-secret summons</strong>{' '}
              (including <strong className="text-ink">Sylph</strong>, which is not missable in Pixel Remaster).{' '}
              <strong className="text-ink">Summon Collector</strong> tracks the{' '}
              <strong className="text-ink">
                {counts.secretSummonTotal} Secret Rare-Drop Summons
              </strong>{' '}
              (<strong className="text-ink">Goblin, Bomb, Cockatrice, Mind Flayer</strong> — about a{' '}
              <span className="font-mono">1.01%</span> drop rate per kill in Pixel Remaster; remember to <em>use each item from the Items menu</em>).
              Tellah&apos;s MP caps at <span className="font-mono">90 MP</span> (cannot menu-cast 99-MP Meteor), and Palom + Porom&apos;s{' '}
              <strong className="text-ink">Twincast</strong> rolls{' '}
              <span className="font-mono">74.6%</span> Pyro (10 MP each) /{' '}
              <span className="font-mono">25%</span> Comet (20 MP each, ignores Reflect) /{' '}
              <span className="font-mono">0.4%</span> Fail — NOT 50-MP Flare.
              {platform === '3d-remake'
                ? ' (3D Remake adds Whyt, starts Edge with Shadowbind/Mirage, and lowers Blitz to 20 MP.)'
                : ''}
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink-secondary">
                Magic &amp; Summon Tracking Progress
              </span>
              <span className="font-mono font-bold text-ink">
                {counts.totalDone} / {MAGIC_SPELLS.length} ({counts.secretDone}/
                {counts.secretSummonTotal} Secret Summons)
              </span>
            </div>
            <progress
              className="ff4-progress ff4-progress-lunar"
              value={counts.totalDone}
              max={Math.max(MAGIC_SPELLS.length, 1)}
              aria-label="Magic spells and summons tracked"
            />
          </div>

          {/* Search & Tab-Specific Filters */}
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
                placeholder={
                  activeTab === 'spells'
                    ? 'Search Curaja, Holy, Bahamut, Sylph, Mind Flayer, Blitz, Reflect, or caster...'
                    : activeTab === 'learnsets'
                      ? 'Search Rosa, Rydia, Tellah, Palom, Porom, Edge, Curaja, Meteor, Lv 38...'
                      : spoilerSafe
                        ? 'Search town, Hummingway Siren (3,000G), Awakened Colossus, Kokkol, Fuma Shuriken...'
                        : 'Search town, Hummingway Siren (3,000G), Giant of Babel, Kokkol, Fuma Shuriken...'
                }
                className="ff4-input pl-9"
                aria-label="Filter magic spells, character learnsets, or shops"
              />
            </div>

            {activeTab === 'spells' ? (
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter spells by school"
              >
                {(
                  [
                    ['all', `All (${MAGIC_SPELLS.length})`],
                    ['white', `White (${counts.whiteTotal})`],
                    ['black', `Black (${counts.blackTotal})`],
                    ['summon', `Summons (${counts.summonTotal})`],
                    ['ninjutsu', `Ninjutsu (${counts.ninjutsuTotal})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={school === key}
                    onClick={() => {
                      setSchool(key);
                      if (key !== 'all' && key !== 'summon') {
                        setSecretSummonsOnly(false);
                      }
                    }}
                    className={`ff4-btn px-2.5 py-1.5 text-xs ${school === key ? 'ff4-btn-baron' : ''}`}
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={secretSummonsOnly}
                  onClick={() => {
                    setSecretSummonsOnly((prev) => {
                      const next = !prev;
                      if (next) setSchool('summon');
                      return next;
                    });
                  }}
                  className={`ff4-btn px-2.5 py-1.5 text-xs ${secretSummonsOnly ? 'ff4-btn-primary' : ''}`}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{counts.secretSummonTotal} Secret Rare-Drop Summons</span>
                </button>
                <button
                  type="button"
                  aria-pressed={recommendedOnly}
                  onClick={() => setRecommendedOnly((prev) => !prev)}
                  className={`ff4-btn px-2.5 py-1.5 text-xs ${recommendedOnly ? 'ff4-btn-primary' : ''}`}
                >
                  <Star className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Core Picks</span>
                </button>
                <button
                  type="button"
                  aria-pressed={remainingOnly}
                  onClick={() => setRemainingOnly((prev) => !prev)}
                  className={`ff4-btn px-2.5 py-1.5 text-xs ${remainingOnly ? 'ff4-btn-primary' : ''}`}
                >
                  <span>Remaining</span>
                </button>
              </div>
            ) : activeTab === 'learnsets' ? (
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Select spellcaster learnset"
              >
                <button
                  type="button"
                  aria-pressed={selectedCasterId === 'all'}
                  onClick={() => setSelectedCasterId('all')}
                  className={`ff4-btn px-2.5 py-1.5 text-xs ${selectedCasterId === 'all' ? 'ff4-btn-baron' : ''}`}
                >
                  All {CHARACTER_LEARNSETS.length} Casters
                </button>
                {CHARACTER_LEARNSETS.map((ls) => (
                  <button
                    key={ls.id}
                    type="button"
                    aria-pressed={selectedCasterId === ls.id}
                    onClick={() =>
                      setSelectedCasterId((prev) => (prev === ls.id ? 'all' : ls.id))
                    }
                    className={`ff4-btn px-2.5 py-1.5 text-xs ${selectedCasterId === ls.id ? 'ff4-btn-primary' : ''}`}
                  >
                    {resolveSpoilerText(ls.name, ls.spoilerName, spoilerSafe, false)}
                  </button>
                ))}
              </div>
            ) : (
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter town shops by region"
              >
                <button
                  type="button"
                  aria-pressed={regionFilter === 'all' && selectedTownId === 'all'}
                  onClick={() => {
                    setRegionFilter('all');
                    setSelectedTownId('all');
                  }}
                  className={`ff4-btn px-2.5 py-1.5 text-xs ${
                    regionFilter === 'all' && selectedTownId === 'all' ? 'ff4-btn-baron' : ''
                  }`}
                >
                  All Regions
                </button>
                {SHOP_REGIONS.map((region) => (
                  <button
                    key={region}
                    type="button"
                    aria-pressed={regionFilter === region}
                    onClick={() => {
                      setSelectedTownId('all');
                      setRegionFilter(region);
                    }}
                    className={`ff4-btn px-2.5 py-1.5 text-xs ${regionFilter === region ? 'ff4-btn-baron' : ''}`}
                  >
                    {region}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeTab === 'shops' && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Jump to town shop">
              <button
                type="button"
                aria-pressed={selectedTownId === 'all'}
                onClick={() => setSelectedTownId('all')}
                className={`ff4-btn px-2.5 py-1 text-xs ${selectedTownId === 'all' ? 'ff4-btn-primary' : ''}`}
              >
                All Towns
              </button>
              {TOWN_SHOPS.map((shop) => (
                <button
                  key={shop.id}
                  type="button"
                  aria-pressed={selectedTownId === shop.id}
                  onClick={() => {
                    setRegionFilter('all');
                    setSelectedTownId((prev) => (prev === shop.id ? 'all' : shop.id));
                  }}
                  className={`ff4-btn px-2.5 py-1 text-xs ${selectedTownId === shop.id ? 'ff4-btn-primary' : ''}`}
                >
                  <span>{resolveSpoilerText(shop.town, shop.spoilerTown, spoilerSafe, false)}</span>
                  {shop.isMissable && (
                    <span className="rounded bg-amber-300 px-1 py-0.5 font-mono text-[9px] font-bold text-slate-950">
                      Cutoff
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Active Panel */}
      {activeTab === 'spells' ? (
        <div
          id="ff4-magic-panel-spells"
          role="tabpanel"
          aria-labelledby="ff4-magic-tab-spells"
          className="grid gap-3 md:grid-cols-2"
        >
          {filteredSpells.length === 0 ? (
            <div className="ff4-window col-span-full p-8 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No spells or summons match your filter.
              </p>
            </div>
          ) : (
            filteredSpells.map((spell) => (
              <SpellCard
                key={spell.id}
                spell={spell}
                isChecked={Boolean(checked[spell.id])}
                isFocused={focusedId === spell.id}
                spoilerSafe={spoilerSafe}
                onToggle={onToggleChecked}
              />
            ))
          )}
        </div>
      ) : activeTab === 'learnsets' ? (
        <div
          id="ff4-magic-panel-learnsets"
          role="tabpanel"
          aria-labelledby="ff4-magic-tab-learnsets"
          className="space-y-4"
        >
          {visibleLearnsets.length === 0 ? (
            <div className="ff4-window p-8 text-center">
              <BookOpen className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No character learnsets match your filter.
              </p>
            </div>
          ) : (
            visibleLearnsets.map((ls) => {
              const displayName = resolveSpoilerText(ls.name, ls.spoilerName, spoilerSafe, false);
              return (
                <article
                  key={ls.id}
                  id={ls.id}
                  className={`ff4-window overflow-hidden scroll-mt-24 ${
                    focusedId === ls.id ? 'ff4-target-highlight' : ''
                  }`}
                >
                  <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-3.5 py-3 sm:px-5">
                    <div className="space-y-0.5">
                      <h2 className="font-display text-base font-bold text-white">
                        <SpoilerText
                          safeText={ls.name}
                          spoilerText={ls.spoilerName}
                          spoilerSafe={spoilerSafe}
                        />
                      </h2>
                      <p className="text-xs text-violet-100">{ls.roleSummary}</p>
                    </div>
                    <span className="rounded-full bg-black/30 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-200">
                      {ls.schoolSummary}
                    </span>
                  </div>

                  <div className="space-y-3 p-4 sm:p-5">
                    <p className="ff4-panel-muted px-3 py-2 text-xs leading-relaxed text-ink-secondary">
                      <strong className="text-ink">Pixel Remaster Note:</strong> {ls.caveat}
                    </p>

                    <div
                      className="overflow-x-auto"
                      tabIndex={0}
                      role="region"
                      aria-label={`${displayName} Pixel Remaster spell learnset table`}
                    >
                      <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b-2 ff4-divider font-display text-[11px] uppercase tracking-wider text-lunar">
                            <th className="py-2 pr-3">Level / Unlock</th>
                            <th className="py-2 pr-3">School</th>
                            <th className="py-2 pr-3">Spells Learned</th>
                            <th className="py-2">Notes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y ff4-divider">
                          {ls.rows.map((row) => {
                            const badge = SCHOOL_BADGE[row.school];
                            return (
                              <tr key={`${ls.id}-${row.trigger}-${row.school}`}>
                                <td className="whitespace-nowrap py-2 pr-3 font-mono font-semibold text-ink">
                                  {row.trigger}
                                </td>
                                <td className="py-2 pr-3">
                                  <span className={`ff4-pill ${badge.className}`}>
                                    {badge.label}
                                  </span>
                                </td>
                                <td className="py-2 pr-3 font-medium text-ink-secondary">
                                  {row.spells}
                                </td>
                                <td className="py-2 text-ink-muted">{row.note ?? '—'}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      ) : (
        <div
          id="ff4-magic-panel-shops"
          role="tabpanel"
          aria-labelledby="ff4-magic-tab-shops"
          className="space-y-4"
        >
          {visibleTowns.length === 0 ? (
            <div className="ff4-window p-8 text-center">
              <ShoppingBag className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No shops match your filter.
              </p>
            </div>
          ) : (
            visibleTowns.map((shop) => (
              <article
                key={shop.id}
                id={shop.id}
                className={`ff4-window overflow-hidden scroll-mt-24 ${
                  focusedId === shop.id ? 'ff4-target-highlight' : ''
                }`}
              >
                <div className="ff4-window-header flex flex-wrap items-center justify-between gap-2 px-3.5 py-3 sm:px-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Coins className="h-4 w-4 text-amber-200" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold text-white">
                      <SpoilerText
                        safeText={shop.town}
                        spoilerText={shop.spoilerTown}
                        spoilerSafe={spoilerSafe}
                      />
                    </h2>
                    <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-[11px] text-violet-100">
                      Act {shop.act}
                    </span>
                    {shop.isMissable && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-300 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        <span>Permanently Missable Shop</span>
                      </span>
                    )}
                  </div>
                  <span className="rounded-full bg-black/30 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-200">
                    {shop.region}
                  </span>
                </div>

                <div className="space-y-3 p-4 sm:p-5">
                  {shop.availabilityNote && (
                    <p
                      className={`rounded-md px-3 py-2 text-xs font-medium ${
                        shop.isMissable
                          ? 'ff4-ponr-banner'
                          : 'ff4-lunar-banner text-ink-secondary'
                      }`}
                    >
                      <strong className="text-ink">Availability:</strong> {shop.availabilityNote}
                    </p>
                  )}

                  <div className="grid gap-3 md:grid-cols-3">
                    {(
                      [
                        ['Weapons', shop.weapons],
                        ['Armor & Shields', shop.armor],
                        ['Items', shop.items],
                      ] as const
                    ).map(([title, list]) => (
                      <div key={`${shop.id}-${title}`} className="ff4-panel space-y-2 p-3">
                        <h3 className="border-b ff4-divider pb-1 font-display text-xs font-bold uppercase tracking-wider text-lunar">
                          {title}
                        </h3>
                        {list.length === 0 ? (
                          <p className="text-xs text-ink-muted">Not stocked here.</p>
                        ) : (
                          <ul className="space-y-1.5 text-xs">
                            {list.map((entry) => (
                              <li
                                key={`${shop.id}-${title}-${entry.name}`}
                                className="flex items-start justify-between gap-2"
                              >
                                <span className="min-w-0 text-ink">
                                  <span className="font-medium">{entry.name}</span>
                                  {entry.note && (
                                    <span className="block text-[11px] text-ink-muted">
                                      {entry.note}
                                    </span>
                                  )}
                                </span>
                                <span className="shrink-0 font-mono font-semibold text-paladin">
                                  {US_NUMBER.format(entry.cost)}G
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}
