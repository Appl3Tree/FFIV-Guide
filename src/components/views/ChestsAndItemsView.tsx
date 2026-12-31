import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  FlaskConical,
  KeyRound,
  Package,
  Search,
  Shield,
  Sparkles,
  Swords,
  Wand2,
} from 'lucide-react';
import { BESTIARY_SPOILER_NAMES, BESTIARY_SUMMARY_ROWS } from '../../data/bestiaryMeta';
import { CHEST_LOCATIONS } from '../../data/chestsAndParty';
import { TOTAL_CHESTS, TOTAL_HIDDEN_ITEMS, TOTAL_MISSABLE_CHESTS } from '../../data/walkthrough';
import { getScrollBehavior } from '../../lib/scroll';
import { resolveSpoilerText } from '../../lib/spoiler';
import type { ChestLocation, ItemCatalogCategory, ItemEncyclopediaEntry } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { RecoveryBadge } from '../ui/RecoveryBadge';

type EncyclopediaTab = 'chests' | ItemCatalogCategory;

interface ChestsAndItemsViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
  onJumpToStep: (stepId: string) => void;
  onJumpToBestiary: (bestiaryNo: string) => void;
}

const CATEGORY_PILL_CLASS: Record<ItemCatalogCategory, string> = {
  weapon: 'school-ninjutsu',
  armor: 'school-black',
  consumable: 'school-summon',
  'key-item': 'school-white',
};

const CATEGORY_META: Record<
  ItemCatalogCategory,
  { heading: string; description: string; placeholder: string }
> = {
  weapon: {
    heading: 'Pixel Remaster Weapons List',
    description:
      'All Pixel Remaster Swords, Holy Swords, Spears, Claws, Bows, Infinite Arrows, Whips, Katanas, Rods, Staves, and Edge\'s missable 255-ATK Knife.',
    placeholder:
      'Search Excalibur, Ragnarok, Holy Lance, Knife, Masamune, Murasame, or enemy...',
  },
  armor: {
    heading: 'Pixel Remaster Armor & Shields List',
    description:
      'Complete Genji, Crystal, Dragon, Ribbon (×2 on B7 plus rare drop), Protect Ring, Cursed Ring, Glass Mask, and Adamant Armor (100 DEF via Pink Tail).',
    placeholder:
      'Search Adamant Armor, Crystal Mail, Ribbon, Genji, Cursed Ring, Glass Mask...',
  },
  consumable: {
    heading: 'Pixel Remaster Consumables & Battle Items',
    description:
      'Sirens (3,000 Gil at Hummingway Home), Apples, Soma Drops, Curtains, Fangs, Stardust, Bacchus\'s Cider, Hermes Shoes, and Rare Summon items (Megalixir does not exist in Pixel Remaster).',
    placeholder:
      'Search Siren, Elixir, Lunar Curtain, Stardust, Golden Apple, Fang, or enemy...',
  },
  'key-item': {
    heading: 'Pixel Remaster Key Items (All 16 Story & Sidequest Items)',
    description:
      'Every Pixel Remaster key item from Bomb Ring, Sand Ruby, Baron Key, and Twin Harp through Rat Tail, Adamantite, Frying Pan, Pink Tail, Crystal, and Dark Matter.',
    placeholder:
      'Search Rat Tail, Adamantite, Frying Pan, Pink Tail, Crystal, Dark Matter, Luca...',
  },
};

const BESTIARY_META_BY_NO: Readonly<Record<string, { id: string; name: string }>> =
  Object.fromEntries(BESTIARY_SUMMARY_ROWS.map(([no, id, name]) => [no, { id, name }]));

interface ChestLocationCardProps {
  loc: ChestLocation;
  isChecked: boolean;
  isFocused: boolean;
  spoilerSafe: boolean;
  onToggle: (id: string) => void;
  onJumpToStep: (stepId: string) => void;
}

const ChestLocationCard = memo(function ChestLocationCard({
  loc,
  isChecked,
  isFocused,
  spoilerSafe,
  onToggle,
  onJumpToStep,
}: ChestLocationCardProps) {
  const countTags: string[] = [];
  if (loc.chestCount > 0) countTags.push(`${loc.chestCount} Chests`);
  if (loc.hiddenItemCount > 0) countTags.push(`${loc.hiddenItemCount} Hidden`);

  return (
    <article
      id={loc.id}
      className={`ff4-window flex flex-col gap-2.5 p-4 scroll-mt-24 ${
        isFocused ? 'ff4-target-highlight' : ''
      }`}
    >
      <CheckBoxRow
        id={`chk-${loc.id}`}
        checked={isChecked}
        onToggle={() => onToggle(loc.id)}
        monoTag={countTags.join(' · ')}
        label={resolveSpoilerText(loc.name, loc.spoilerName, spoilerSafe, false)}
        badge={
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-indigo-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary dark:bg-violet-300/15 dark:text-violet-200">
              Act {loc.act} · {loc.realm}
            </span>
            <RecoveryBadge status={loc.recovery} compact />
            {loc.missableChestCount > 0 && (
              <span className="rounded bg-amber-300 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                {loc.missableChestCount} Missable
              </span>
            )}
          </span>
        }
      />

      <div className="space-y-1.5 px-1 text-xs">
        <p className="text-ink-secondary">
          <strong className="text-ink">Notable Loot:</strong> {loc.notableLoot.join(', ')}
        </p>
        <p className="leading-relaxed text-ink-muted">{loc.notes}</p>
      </div>

      <div className="mt-auto border-t ff4-divider pt-2.5">
        <button
          type="button"
          onClick={() => onJumpToStep(loc.walkthroughStepId)}
          className="ff4-btn px-2.5 py-1 text-xs"
        >
          <span>Open Walkthrough Stop</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
});

interface EncyclopediaItemCardProps {
  item: ItemEncyclopediaEntry;
  isFocused: boolean;
  spoilerSafe: boolean;
  onJumpToBestiary: (no: string) => void;
}

const EncyclopediaItemCard = memo(function EncyclopediaItemCard({
  item,
  isFocused,
  spoilerSafe,
  onJumpToBestiary,
}: EncyclopediaItemCardProps) {
  return (
    <article
      id={item.id}
      className={`ff4-window flex flex-col gap-2.5 p-4 scroll-mt-24 ${
        isFocused ? 'ff4-target-highlight' : ''
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="font-display text-base font-bold text-ink">{item.name}</h2>
            <span className={`ff4-pill ${CATEGORY_PILL_CLASS[item.category]}`}>
              {item.subCategory}
            </span>
            {item.battleCastSpell && (
              <span className="ff4-pill school-white">
                <Wand2 className="h-3 w-3" aria-hidden="true" />
                <span>Casts: {item.battleCastSpell}</span>
              </span>
            )}
            <RecoveryBadge status={item.recovery} compact />
          </div>
          <p className="font-mono text-xs font-semibold text-lunar">{item.stats}</p>
        </div>
        <span className="shrink-0 rounded bg-indigo-950/10 px-2 py-0.5 font-mono text-xs font-bold text-paladin dark:bg-violet-300/15">
          {item.cost}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-ink-secondary">{item.effect}</p>

      <div className="mt-auto space-y-1.5 border-t ff4-divider pt-2.5 text-xs">
        {item.users && (
          <p className="text-ink-secondary">
            <strong className="text-ink">Equippable By:</strong> {item.users}
          </p>
        )}
        <p className="text-ink-secondary">
          <strong className="text-ink">Sources:</strong> {item.sources}
        </p>
        {item.droppedByNos.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <strong className="text-ink">Dropped / Stolen From:</strong>
            {item.droppedByNos.map((rawNo) => {
              const no = rawNo.replace(/^#/, '').padStart(3, '0');
              const meta = BESTIARY_META_BY_NO[no];
              const label = meta
                ? resolveSpoilerText(
                    meta.name,
                    BESTIARY_SPOILER_NAMES[meta.id],
                    spoilerSafe,
                    false,
                  )
                : `Monster #${no}`;
              return (
                <button
                  key={`${item.id}-drop-${no}`}
                  type="button"
                  onClick={() => onJumpToBestiary(no)}
                  className="inline-flex min-h-6 items-center gap-1 rounded border border-indigo-700/45 bg-violet-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink hover:bg-violet-500/25 dark:border-amber-300/45 dark:text-violet-100"
                  title={`Inspect Bestiary entry #${no}`}
                >
                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                  <span>
                    #{no} {label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </article>
  );
});

export function ChestsAndItemsView({
  checked,
  spoilerSafe,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
  onJumpToStep,
  onJumpToBestiary,
}: ChestsAndItemsViewProps) {
  const [activeTab, setActiveTab] = useState<EncyclopediaTab>('chests');
  const [query, setQuery] = useState('');
  const [actFilter, setActFilter] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [realmFilter, setRealmFilter] = useState<'all' | 'Overworld' | 'Underworld' | 'Moon'>(
    'all',
  );
  const [missableOnly, setMissableOnly] = useState(false);
  const [hiddenOnly, setHiddenOnly] = useState(false);
  const [remainingOnly, setRemainingOnly] = useState(false);
  const [subCategoryFilter, setSubCategoryFilter] = useState<string>('all');
  const [dropsOnly, setDropsOnly] = useState(false);
  const [battleUsableOnly, setBattleUsableOnly] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [itemsCatalog, setItemsCatalog] = useState<readonly ItemEncyclopediaEntry[] | null>(null);
  const [itemsLoading, setItemsLoading] = useState(false);
  const itemsRequestedRef = useRef(false);
  const deferredQuery = useDeferredValue(query);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const ensureItemsLoaded = useCallback(() => {
    if (itemsCatalog || itemsRequestedRef.current) return;
    itemsRequestedRef.current = true;
    setItemsLoading(true);
    void import('../../data/itemsEncyclopedia')
      .then((mod) => {
        setItemsCatalog(mod.ITEMS_ENCYCLOPEDIA);
      })
      .catch(() => {
        itemsRequestedRef.current = false;
      })
      .finally(() => {
        setItemsLoading(false);
      });
  }, [itemsCatalog]);

  function handleSelectTab(nextTab: EncyclopediaTab) {
    setActiveTab(nextTab);
    setSubCategoryFilter('all');
    setDropsOnly(false);
    setBattleUsableOnly(false);
    setMissableOnly(false);
    setHiddenOnly(false);
    setFocusedId(null);
    if (nextTab !== 'chests') {
      ensureItemsLoaded();
    }
  }

  useEffect(() => {
    if (!highlightId) return;

    const matchedChest = CHEST_LOCATIONS.find((loc) => loc.id === highlightId);
    if (matchedChest) {
      setActiveTab('chests');
      setQuery('');
      setActFilter('all');
      setRealmFilter('all');
      setMissableOnly(false);
      setHiddenOnly(false);
      setRemainingOnly(false);
      setFocusedId(matchedChest.id);
      const timerId = window.setTimeout(() => {
        document.getElementById(matchedChest.id)?.scrollIntoView({
          behavior: getScrollBehavior(),
          block: 'center',
        });
      }, 50);
      return () => window.clearTimeout(timerId);
    }

    if (highlightId === 'battle-usable-weapons') {
      setActiveTab('weapon');
      setQuery('');
      setSubCategoryFilter('all');
      setDropsOnly(false);
      setMissableOnly(false);
      setBattleUsableOnly(true);
      setFocusedId(null);
      ensureItemsLoaded();
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    // Not a chest ID — lazy-load items encyclopedia and focus when ready
    ensureItemsLoaded();
  }, [highlightId, highlightNonce, ensureItemsLoaded]);

  useEffect(() => {
    if (!highlightId || !itemsCatalog || highlightId === 'battle-usable-weapons') return;
    const matchedItem =
      itemsCatalog.find((item) => item.id === highlightId) ??
      itemsCatalog.find((item) => item.name.toLowerCase() === highlightId.toLowerCase());
    if (!matchedItem) return;

    setActiveTab(matchedItem.category);
    setQuery('');
    setSubCategoryFilter('all');
    setDropsOnly(false);
    setBattleUsableOnly(false);
    setMissableOnly(false);
    setFocusedId(matchedItem.id);
    const timerId = window.setTimeout(() => {
      document.getElementById(matchedItem.id)?.scrollIntoView({
        behavior: getScrollBehavior(),
        block: 'center',
      });
    }, 50);
    return () => window.clearTimeout(timerId);
  }, [highlightId, highlightNonce, itemsCatalog]);

  const totals = useMemo(() => {
    const totalChests = CHEST_LOCATIONS.reduce((sum, l) => sum + l.chestCount, 0);
    const doneChests = CHEST_LOCATIONS.reduce(
      (sum, l) => sum + (checked[l.id] ? l.chestCount : 0),
      0,
    );
    const totalMissableChests = CHEST_LOCATIONS.reduce(
      (sum, l) => sum + l.missableChestCount,
      0,
    );
    const doneMissableChests = CHEST_LOCATIONS.reduce(
      (sum, l) => sum + (checked[l.id] ? l.missableChestCount : 0),
      0,
    );
    const totalHidden = CHEST_LOCATIONS.reduce((sum, l) => sum + l.hiddenItemCount, 0);
    const doneHidden = CHEST_LOCATIONS.reduce(
      (sum, l) => sum + (checked[l.id] ? l.hiddenItemCount : 0),
      0,
    );
    const locationsDone = CHEST_LOCATIONS.filter((l) => Boolean(checked[l.id])).length;
    return {
      totalChests,
      doneChests,
      totalMissableChests,
      doneMissableChests,
      totalHidden,
      doneHidden,
      locationsDone,
    };
  }, [checked]);

  const locationHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const loc of CHEST_LOCATIONS) {
      const displayName = resolveSpoilerText(loc.name, loc.spoilerName, spoilerSafe, false);
      map.set(
        loc.id,
        `${displayName} ${loc.realm} ${loc.notes} ${loc.notableLoot.join(' ')}`.toLowerCase(),
      );
    }
    return map;
  }, [spoilerSafe]);

  const encyclopediaHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    if (!itemsCatalog) return map;
    for (const item of itemsCatalog) {
      const dropperText = item.droppedByNos
        .map((rawNo) => {
          const no = rawNo.replace(/^#/, '').padStart(3, '0');
          const meta = BESTIARY_META_BY_NO[no];
          if (!meta) return `#${no} ${no}`;
          const name = resolveSpoilerText(
            meta.name,
            BESTIARY_SPOILER_NAMES[meta.id],
            spoilerSafe,
            false,
          );
          return `#${no} ${no} ${name}`;
        })
        .join(' ');
      map.set(
        item.id,
        `${item.name} ${item.subCategory} ${item.stats} ${item.cost} ${item.users ?? ''} ${item.effect} ${item.sources} ${item.battleCastSpell ? `battle-usable casts ${item.battleCastSpell}` : ''} ${dropperText}`.toLowerCase(),
      );
    }
    return map;
  }, [itemsCatalog, spoilerSafe]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ItemCatalogCategory, number> = {
      weapon: 0,
      armor: 0,
      consumable: 0,
      'key-item': 0,
    };
    if (!itemsCatalog) return counts;
    for (const item of itemsCatalog) {
      counts[item.category] += 1;
    }
    return counts;
  }, [itemsCatalog]);

  const baseFilteredLocations = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return CHEST_LOCATIONS.filter((loc) => {
      if (actFilter !== 'all' && loc.act !== actFilter) return false;
      if (realmFilter !== 'all' && loc.realm !== realmFilter) return false;
      if (missableOnly && loc.missableChestCount === 0) return false;
      if (hiddenOnly && loc.hiddenItemCount === 0) return false;
      if (!q) return true;
      return locationHaystacks.get(loc.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, actFilter, realmFilter, missableOnly, hiddenOnly, locationHaystacks]);

  const filteredLocations = useMemo(
    () =>
      remainingOnly
        ? baseFilteredLocations.filter((loc) => !checked[loc.id])
        : baseFilteredLocations,
    [baseFilteredLocations, remainingOnly, checked],
  );

  const activeCategoryItems = useMemo(() => {
    if (activeTab === 'chests' || !itemsCatalog) return [];
    return itemsCatalog.filter((item) => item.category === activeTab);
  }, [activeTab, itemsCatalog]);

  const subCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of activeCategoryItems) {
      counts.set(item.subCategory, (counts.get(item.subCategory) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [activeCategoryItems]);

  const hasDropsInCategory = useMemo(
    () => activeCategoryItems.some((item) => item.droppedByNos.length > 0),
    [activeCategoryItems],
  );

  const battleUsableCount = useMemo(
    () => activeCategoryItems.filter((item) => Boolean(item.battleCastSpell)).length,
    [activeCategoryItems],
  );

  const filteredEncyclopediaItems = useMemo(() => {
    if (activeTab === 'chests') return [];
    const q = deferredQuery.trim().toLowerCase();
    return activeCategoryItems.filter((item) => {
      if (subCategoryFilter !== 'all' && item.subCategory !== subCategoryFilter) return false;
      if (dropsOnly && item.droppedByNos.length === 0) return false;
      if (battleUsableOnly && !item.battleCastSpell) return false;
      if (
        missableOnly &&
        item.recovery !== 'permanent-missable' &&
        item.recovery !== 'pre-moon-cutoff'
      ) {
        return false;
      }
      if (!q) return true;
      return encyclopediaHaystacks.get(item.id)?.includes(q) ?? false;
    });
  }, [
    activeTab,
    activeCategoryItems,
    deferredQuery,
    subCategoryFilter,
    dropsOnly,
    battleUsableOnly,
    missableOnly,
    encyclopediaHaystacks,
  ]);

  const activeCategoryMeta = activeTab === 'chests' ? null : CATEGORY_META[activeTab];

  const encyclopediaTabs = useMemo(
    () =>
      [
        {
          id: 'chests' as const,
          label: `${TOTAL_CHESTS} Chests & ${TOTAL_HIDDEN_ITEMS} Hidden`,
          icon: Package,
        },
        {
          id: 'weapon' as const,
          label: itemsCatalog ? `Weapons (${categoryCounts.weapon})` : 'Weapons',
          icon: Swords,
        },
        {
          id: 'armor' as const,
          label: itemsCatalog ? `Armor (${categoryCounts.armor})` : 'Armor',
          icon: Shield,
        },
        {
          id: 'consumable' as const,
          label: itemsCatalog ? `Consumables (${categoryCounts.consumable})` : 'Consumables',
          icon: FlaskConical,
        },
        {
          id: 'key-item' as const,
          label: itemsCatalog ? `Key Items (${categoryCounts['key-item']})` : 'Key Items (16)',
          icon: KeyRound,
        },
      ] as const,
    [categoryCounts, itemsCatalog],
  );

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % encyclopediaTabs.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + encyclopediaTabs.length) % encyclopediaTabs.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = encyclopediaTabs.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const target = encyclopediaTabs[nextIdx];
    if (target) {
      handleSelectTab(target.id);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Roving Tablist */}
      <section className="ff4-window overflow-hidden">
        <div className="ff4-window-header px-3.5 py-4 sm:px-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                {TOTAL_CHESTS} Chests, {TOTAL_HIDDEN_ITEMS} Hidden Items &amp; Item Guide
              </h1>
              <p className="text-xs text-violet-100 sm:text-sm">
                Every Pixel Remaster chest sweep ({TOTAL_MISSABLE_CHESTS} permanently missable) and Item Detector hidden pickup (0 missable), plus complete Weapons, Armor, Consumables, and all 16 Key Items.
              </p>
            </div>
            <div className="rounded bg-black/30 px-3 py-1.5 text-right font-mono text-xs text-violet-100">
              <div className="text-sm font-bold text-white">
                {totals.doneChests}/{totals.totalChests} Chests · {totals.doneHidden}/
                {totals.totalHidden} Hidden
              </div>
              <div>
                Missables {totals.doneMissableChests}/{totals.totalMissableChests} ch · Areas{' '}
                {totals.locationsDone}/{CHEST_LOCATIONS.length}
              </div>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Chests and Item Encyclopedia categories"
            className="mt-4 flex flex-wrap gap-1.5 border-t border-amber-200/25 pt-3"
          >
            {encyclopediaTabs.map((tab, idx) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`ff4-enc-tab-${tab.id}`}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`ff4-enc-panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => handleSelectTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`ff4-rail-btn text-xs ${selected ? 'ff4-rail-btn-active' : ''}`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="space-y-3 p-4 sm:p-5">
          {activeTab === 'chests' ? (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="ff4-panel space-y-1 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink-secondary">Total Chests</span>
                    <span className="font-mono font-bold text-ink">
                      {totals.doneChests} / {totals.totalChests}
                    </span>
                  </div>
                  <progress
                    className="ff4-progress ff4-progress-lunar"
                    value={totals.doneChests}
                    max={Math.max(totals.totalChests, 1)}
                    aria-label="Total chests opened"
                  />
                </div>
                <div className="ff4-panel space-y-1 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 font-semibold text-ink-secondary">
                      <Sparkles className="h-3.5 w-3.5 text-lunar" aria-hidden="true" />
                      <span>Item Detector Hidden</span>
                    </span>
                    <span className="font-mono font-bold text-ink">
                      {totals.doneHidden} / {totals.totalHidden}
                    </span>
                  </div>
                  <progress
                    className="ff4-progress ff4-progress-paladin"
                    value={totals.doneHidden}
                    max={Math.max(totals.totalHidden, 1)}
                    aria-label="Hidden items found"
                  />
                </div>
                <div className="ff4-panel space-y-1 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 font-semibold text-rose-800 dark:text-rose-300">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Permanent Missable ({TOTAL_MISSABLE_CHESTS})</span>
                    </span>
                    <span className="font-mono font-bold text-ink">
                      {totals.doneMissableChests} / {totals.totalMissableChests} ch
                    </span>
                  </div>
                  <progress
                    className="ff4-progress ff4-progress-crimson"
                    value={totals.doneMissableChests}
                    max={Math.max(totals.totalMissableChests, 1)}
                    aria-label="Missable chests cleared"
                  />
                </div>
              </div>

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
                    placeholder="Search Tower of Zot, Babel, Giant, Ribbon, Crystal Mail, Grimoire, or loot..."
                    className="ff4-input pl-9"
                    aria-label="Search chest and hidden item locations"
                  />
                </div>

                <div
                  className="flex flex-wrap items-center gap-1"
                  role="group"
                  aria-label="Filter locations by Act"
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

                <div
                  className="flex flex-wrap items-center gap-1"
                  role="group"
                  aria-label="Filter locations by Realm"
                >
                  {(['all', 'Overworld', 'Underworld', 'Moon'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={realmFilter === r}
                      onClick={() => setRealmFilter(r)}
                      className={`ff4-btn px-2.5 py-1.5 text-xs ${realmFilter === r ? 'ff4-btn-baron' : ''}`}
                    >
                      {r === 'all' ? 'All Realms' : r}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  aria-pressed={missableOnly}
                  onClick={() => setMissableOnly((prev) => !prev)}
                  className={`ff4-btn px-2.5 py-1.5 text-xs ${missableOnly ? 'ff4-btn-danger' : ''}`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Permanent Missable ({TOTAL_MISSABLE_CHESTS})</span>
                </button>

                <button
                  type="button"
                  aria-pressed={hiddenOnly}
                  onClick={() => setHiddenOnly((prev) => !prev)}
                  className={`ff4-btn px-2.5 py-1.5 text-xs ${hiddenOnly ? 'ff4-btn-primary' : ''}`}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Has Hidden ({TOTAL_HIDDEN_ITEMS})</span>
                </button>

                <button
                  type="button"
                  aria-pressed={remainingOnly}
                  onClick={() => setRemainingOnly((prev) => !prev)}
                  className={`ff4-btn px-2.5 py-1.5 text-xs ${remainingOnly ? 'ff4-btn-primary' : ''}`}
                >
                  <span>Remaining Only</span>
                </button>
              </div>
            </>
          ) : (
            activeCategoryMeta && (
              <>
                <div className="ff4-panel-muted p-3 text-xs">
                  <p className="font-display text-sm font-bold text-ink">
                    {activeCategoryMeta.heading}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-ink-secondary">
                    {activeCategoryMeta.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-[200px] flex-1">
                    <Search
                      className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={activeCategoryMeta.placeholder}
                      className="ff4-input pl-9"
                      aria-label={`Search ${activeCategoryMeta.heading}`}
                    />
                  </div>

                  {battleUsableCount > 0 && (
                    <button
                      type="button"
                      aria-pressed={battleUsableOnly}
                      onClick={() => setBattleUsableOnly((prev) => !prev)}
                      className={`ff4-btn px-2.5 py-1.5 text-xs ${battleUsableOnly ? 'ff4-btn-primary' : ''}`}
                    >
                      <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Battle-Usable ({battleUsableCount})</span>
                    </button>
                  )}

                  {hasDropsInCategory && (
                    <button
                      type="button"
                      aria-pressed={dropsOnly}
                      onClick={() => setDropsOnly((prev) => !prev)}
                      className={`ff4-btn px-2.5 py-1.5 text-xs ${dropsOnly ? 'ff4-btn-primary' : ''}`}
                    >
                      <span>Enemy Drops Only</span>
                    </button>
                  )}

                  <button
                    type="button"
                    aria-pressed={missableOnly}
                    onClick={() => setMissableOnly((prev) => !prev)}
                    className={`ff4-btn px-2.5 py-1.5 text-xs ${missableOnly ? 'ff4-btn-danger' : ''}`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Missable / Cutoff</span>
                  </button>
                </div>

                {subCategories.length > 1 && (
                  <div
                    className="flex flex-wrap items-center gap-1.5 border-t ff4-divider pt-2.5"
                    role="group"
                    aria-label="Filter by item subcategory"
                  >
                    <button
                      type="button"
                      aria-pressed={subCategoryFilter === 'all'}
                      onClick={() => setSubCategoryFilter('all')}
                      className={`ff4-btn px-2.5 py-1 text-xs ${subCategoryFilter === 'all' ? 'ff4-btn-baron' : ''}`}
                    >
                      All ({activeCategoryItems.length})
                    </button>
                    {subCategories.map((sub) => (
                      <button
                        key={sub.name}
                        type="button"
                        aria-pressed={subCategoryFilter === sub.name}
                        onClick={() => setSubCategoryFilter(sub.name)}
                        className={`ff4-btn px-2.5 py-1 text-xs ${subCategoryFilter === sub.name ? 'ff4-btn-baron' : ''}`}
                      >
                        {sub.name} ({sub.count})
                      </button>
                    ))}
                  </div>
                )}
              </>
            )
          )}
        </div>
      </section>

      {/* Active Tab Panel */}
      {activeTab === 'chests' ? (
        <div
          id="ff4-enc-panel-chests"
          role="tabpanel"
          aria-labelledby="ff4-enc-tab-chests"
          className="space-y-3"
        >
          {filteredLocations.length === 0 ? (
            <div className="ff4-window p-8 text-center">
              <Package className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No chest or hidden-item locations match your filter.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredLocations.map((loc) => (
                <ChestLocationCard
                  key={loc.id}
                  loc={loc}
                  isChecked={Boolean(checked[loc.id])}
                  isFocused={focusedId === loc.id}
                  spoilerSafe={spoilerSafe}
                  onToggle={onToggleChecked}
                  onJumpToStep={onJumpToStep}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div
          id={`ff4-enc-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`ff4-enc-tab-${activeTab}`}
          className="space-y-3"
        >
          {itemsLoading && !itemsCatalog ? (
            <div className="ff4-window p-8 text-center font-mono text-xs text-ink-muted">
              Loading Pixel Remaster Items Encyclopedia…
            </div>
          ) : filteredEncyclopediaItems.length === 0 ? (
            <div className="ff4-window p-8 text-center">
              <Package className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No encyclopedia entries match your filter.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredEncyclopediaItems.map((item) => (
                <EncyclopediaItemCard
                  key={item.id}
                  item={item}
                  isFocused={focusedId === item.id}
                  spoilerSafe={spoilerSafe}
                  onJumpToBestiary={onJumpToBestiary}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
