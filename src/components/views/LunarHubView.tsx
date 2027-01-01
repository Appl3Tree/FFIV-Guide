import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Package,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/achievementsAndEditions';
import { BESTIARY_COUNT, BESTIARY_SUMMARY_ROWS } from '../../data/bestiaryMeta';
import { CHEST_LOCATIONS, PARTY_MEMBERS } from '../../data/chestsAndParty';
import { MAGIC_SPELLS } from '../../data/magicAndShops';
import { PLAYSTYLE_META, evaluateGate, getPlaystyleSummary } from '../../data/progressIds';
import {
  TOTAL_CHESTS,
  TOTAL_HIDDEN_ITEMS,
  TOTAL_MISSABLE_CHESTS,
  WALKTHROUGH_STEPS,
} from '../../data/walkthrough';
import type { ActiveView, GuidePlatform, PlaystyleMode, RealmTag } from '../../types/guide';
import { BluePlanetRouteSchematic } from '../ui/BluePlanetRouteSchematic';
import { PlaystyleSelect } from '../ui/PlaystyleSelect';
import { SpoilerText } from '../ui/SpoilerText';
import { TwinMoonCrest } from '../ui/TwinMoonCrest';

interface LunarHubViewProps {
  checked: Record<string, boolean>;
  playstyle: PlaystyleMode;
  spoilerSafe: boolean;
  platform: GuidePlatform;
  onChangePlaystyle: (mode: PlaystyleMode) => void;
  onChangePlatform: (platform: GuidePlatform) => void;
  onNavigate: (view: ActiveView, targetId?: string) => void;
}

const REALM_ORDER: readonly {
  tag: RealmTag;
  safeLabel: string;
  spoilerLabel: string;
  pillClass: string;
  progressClass: string;
  detail: string;
}[] = [
  {
    tag: 'overworld',
    safeLabel: 'Blue Planet Overworld',
    spoilerLabel: 'Blue Planet Overworld',
    pillClass: 'realm-overworld',
    progressClass: 'ff4-progress-emerald',
    detail: 'Baron, Mist, Kaipo, Damcyan, Fabul, Mt. Ordeals, Troia, Magnetic Cavern & Eblan.',
  },
  {
    tag: 'zot-babel',
    safeLabel: 'One-Time Towers (4 Cutoffs)',
    spoilerLabel: 'Zot, Tower & Giant of Babel',
    pillClass: 'realm-zot-babel',
    progressClass: 'ff4-progress-crimson',
    detail:
      'Tower of Zot (6), Babel Lower (16), Babel Upper (8), and Act 4 Colossus (8) = 38 missable chests.',
  },
  {
    tag: 'underworld',
    safeLabel: 'Subterranean Realm',
    spoilerLabel: 'Underworld & Feymarch',
    pillClass: 'realm-underworld',
    progressClass: 'ff4-progress-paladin',
    detail: 'Dwarven Castle, Tomra, Cave & Land of Summons, Sylvan Cave, Kokkol\'s Smithy & Sealed Cavern.',
  },
  {
    tag: 'moon',
    safeLabel: 'Final Celestial Realm',
    spoilerLabel: 'Red Moon & Lunar Subterrane',
    pillClass: 'realm-moon',
    progressClass: 'ff4-progress-lunar',
    detail: 'Hummingway Home (Sirens), Cave of Bahamut, Pink Tail B5 room, 4 sealed weapons & final boss.',
  },
];

export function LunarHubView({
  checked,
  playstyle,
  spoilerSafe,
  platform,
  onChangePlaystyle,
  onChangePlatform,
  onNavigate,
}: LunarHubViewProps) {
  const orderedSteps = useMemo(
    () => [...WALKTHROUGH_STEPS].sort((a, b) => a.order - b.order),
    [],
  );

  const activeSummary = useMemo(
    () => getPlaystyleSummary(playstyle, checked),
    [playstyle, checked],
  );

  const currentStep = useMemo(
    () => orderedSteps.find((s) => !checked[s.checkId]) ?? orderedSteps[orderedSteps.length - 1],
    [orderedSteps, checked],
  );

  const nextGate = useMemo(() => {
    for (const step of orderedSteps) {
      if (!step.gate) continue;
      const res = evaluateGate(step.gate, playstyle, checked);
      if (res.remainingIds.length > 0) {
        return {
          step,
          title: step.gate.title,
          remaining: res.remainingIds.length,
          isPermanentPonr: step.gate.isPermanentPonr,
        };
      }
    }
    return null;
  }, [orderedSteps, playstyle, checked]);

  const metrics = useMemo(() => {
    const stepsDone = orderedSteps.filter((s) => Boolean(checked[s.checkId])).length;
    const totalChests = CHEST_LOCATIONS.reduce((sum, loc) => sum + loc.chestCount, 0);
    const chestsDone = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + (checked[loc.id] ? loc.chestCount : 0),
      0,
    );
    const missableChestsTotal = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + loc.missableChestCount,
      0,
    );
    const missableChestsDone = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + (checked[loc.id] ? loc.missableChestCount : 0),
      0,
    );

    const totalHidden = CHEST_LOCATIONS.reduce((sum, loc) => sum + loc.hiddenItemCount, 0);
    const hiddenDone = CHEST_LOCATIONS.reduce(
      (sum, loc) => sum + (checked[loc.id] ? loc.hiddenItemCount : 0),
      0,
    );

    const bestiaryDone = BESTIARY_SUMMARY_ROWS.filter(([, id]) => Boolean(checked[id])).length;
    const missableBestiary = BESTIARY_SUMMARY_ROWS.filter(([, , , isMissable]) => isMissable);
    const missableBestiaryDone = missableBestiary.filter(([, id]) => Boolean(checked[id])).length;
    const flanRow = BESTIARY_SUMMARY_ROWS.find(([no]) => no === '157');
    const flanDone = flanRow ? Boolean(checked[flanRow[1]]) : false;

    const secretSummons = MAGIC_SPELLS.filter((s) => s.isSecretSummon);
    const secretSummonsDone = secretSummons.filter((s) => Boolean(checked[s.id])).length;

    const spellsDone = MAGIC_SPELLS.filter((s) => Boolean(checked[s.id])).length;
    const partyDone = PARTY_MEMBERS.filter((m) => Boolean(checked[m.checkId])).length;
    const achievementsDone = ACHIEVEMENTS.filter((a) => Boolean(checked[a.checkId])).length;

    return {
      stepsDone,
      totalChests,
      chestsDone,
      missableChestsTotal,
      missableChestsDone,
      totalHidden,
      hiddenDone,
      bestiaryDone,
      missableBestiaryTotal: missableBestiary.length,
      missableBestiaryDone,
      flanDone,
      secretSummonsTotal: secretSummons.length,
      secretSummonsDone,
      spellsDone,
      partyDone,
      achievementsDone,
    };
  }, [orderedSteps, checked]);

  const realmBreakdown = useMemo(() => {
    return REALM_ORDER.map((realm) => {
      const stepsInRealm = orderedSteps.filter((s) => s.realmTag === realm.tag);
      const doneInRealm = stepsInRealm.filter((s) => Boolean(checked[s.checkId])).length;
      const chestsInRealm = stepsInRealm.reduce((sum, s) => sum + s.chestDelta, 0);
      return {
        ...realm,
        stepsDone: doneInRealm,
        stepsTotal: stepsInRealm.length,
        chestsInRealm,
      };
    });
  }, [orderedSteps, checked]);

  const missableCards: readonly {
    key: string;
    title: string;
    done: number;
    total: number;
    detail: string;
    view: ActiveView;
    anchorId?: string;
    progressClass: string;
  }[] = [
    {
      key: 'chests',
      title: 'Missable Chests',
      done: metrics.missableChestsDone,
      total: metrics.missableChestsTotal,
      detail: spoilerSafe
        ? 'Tower of Zot (6) · Babel Lower (16) · Babel Upper + Trap (8) · Act 4 Colossus (8) — 4 hard one-visit locks.'
        : 'Tower of Zot (6) · Babel Lower (16) · Babel Upper + Trap (8) · Giant of Babel (8) — 4 hard one-visit locks.',
      view: 'chests',
      progressClass: 'ff4-progress-crimson',
    },
    {
      key: 'bestiary',
      title: 'Missable Bestiary',
      done: metrics.missableBestiaryDone,
      total: metrics.missableBestiaryTotal,
      detail: spoilerSafe
        ? 'Zot (10) · Babel Lower (5) · Babel Upper (5) · Act 4 Colossus (7) · Calcobrena & Barnabas-Z kill-order (2).'
        : 'Zot (10) · Babel Lower (5) · Babel Upper (5) · Giant of Babel (7) · Calcobrena & Barnabas-Z kill-order (2).',
      view: 'bestiary',
      anchorId: 'missable-bestiary',
      progressClass: 'ff4-progress-crimson',
    },
    {
      key: 'summons',
      title: `${metrics.secretSummonsTotal} Secret Rare-Drop Summons`,
      done: metrics.secretSummonsDone,
      total: metrics.secretSummonsTotal,
      detail:
        'Goblin, Bomb, Cockatrice, and Mind Flayer (~1.01% drop rate in Pixel Remaster). Use each item from your inventory for Summon Collector.',
      view: 'magic',
      anchorId: 'secret-summons',
      progressClass: 'ff4-progress-paladin',
    },
  ];

  const sectionCards = [
    {
      view: 'walkthrough' as const,
      title: 'Chronological Walkthrough',
      icon: Compass,
      count: `${metrics.stepsDone} / ${orderedSteps.length} stops`,
      value: metrics.stepsDone,
      max: orderedSteps.length,
      note: spoilerSafe
        ? '24 step-by-step stops across all 3 realms with live One-Time Cutoff gates and boss quick-cards.'
        : '24 step-by-step stops across Blue Planet, Underworld, and Red Moon with live One-Time Cutoff gates and boss quick-cards.',
    },
    {
      view: 'chests' as const,
      title: `${TOTAL_CHESTS} Chests, ${TOTAL_HIDDEN_ITEMS} Hidden & Items`,
      icon: Package,
      count: `${metrics.chestsDone}/${metrics.totalChests} ch · ${metrics.hiddenDone}/${metrics.totalHidden} hid`,
      value: metrics.chestsDone + metrics.hiddenDone,
      max: metrics.totalChests + metrics.totalHidden,
      note: `All ${TOTAL_CHESTS} chests (${TOTAL_MISSABLE_CHESTS} missable), ${TOTAL_HIDDEN_ITEMS} hidden items (0 missable), plus complete Pixel Remaster Weapons, Armor, Consumables, and 16 Key Items.`,
    },
    {
      view: 'magic' as const,
      title: 'Magic, Summons & 15 Shops',
      icon: Sparkles,
      count: `${metrics.spellsDone} / ${MAGIC_SPELLS.length} spells`,
      value: metrics.spellsDone,
      max: MAGIC_SPELLS.length,
      note: 'All 69 Pixel Remaster abilities (24 White, 24 Black, 15 Summons including 4 secret rare drops, 6 Ninjutsu) and 15 shops.',
    },
    {
      view: 'party' as const,
      title: '12 Party, Gear & Augments',
      icon: Users,
      count: `${metrics.partyDone} / ${PARTY_MEMBERS.length} heroes`,
      value: metrics.partyDone,
      max: PARTY_MEMBERS.length,
      note: 'Interactive 12-character timeline, Pixel Remaster auto-unequip vs. older 2D gear rules, 3D Remake Augments, 13 Namingway steps, and PSP trials.',
    },
    {
      view: 'bestiary' as const,
      title: 'Bestiary Tracker',
      icon: BookOpen,
      count: `${metrics.bestiaryDone} / ${BESTIARY_COUNT} entries`,
      value: metrics.bestiaryDone,
      max: BESTIARY_COUNT,
      note: 'All 197 Pixel Remaster monsters (#001–#197), 29 missables, 2 flee cautions, current EXP values, and Pink Tail Siren farming guide.',
    },
    {
      view: 'achievements' as const,
      title: 'Trophies & Editions',
      icon: Trophy,
      count: `${metrics.achievementsDone} / ${ACHIEVEMENTS.length} trophies`,
      value: metrics.achievementsDone,
      max: ACHIEVEMENTS.length,
      note: 'All 30 PS4/Steam trophies (1P/6G/9S/14B) vs. 29 Xbox achievements (1,000G), plus Pixel Remaster vs. 3D Remake and PSP differences.',
    },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Hero Twin-Moon Baron & Lunar Crystal Observatory */}
      <section className="ff4-window ff4-window-hero overflow-hidden">
        <div className="ff4-window-header px-3.5 py-5 sm:px-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <TwinMoonCrest className="h-12 w-12 shrink-0" decorative={false} />
              <div className="space-y-1">
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-200">
                  Baron &amp; Lunar Crystal Observatory · Zero-Missable Route
                </p>
                <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  Final Fantasy IV · Twin-Moon Paladin 100% Guide
                </h1>
                <p className="max-w-2xl text-xs leading-relaxed text-violet-100 sm:text-sm">
                  Track all {TOTAL_CHESTS} chests ({TOTAL_MISSABLE_CHESTS} missable), {TOTAL_HIDDEN_ITEMS} hidden items, {BESTIARY_COUNT} Bestiary entries, {MAGIC_SPELLS.length} spells and summons, 12 party members, and 30 achievements in Pixel Remaster. Use the edition buttons for 3D Remake or PSP Complete Collection notes.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Guide edition notes"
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
          </div>

          {/* Primary Resume & Progress Row */}
          <div className="mt-5 grid gap-4 border-t border-amber-200/25 pt-4 lg:grid-cols-3">
            <div className="space-y-1.5 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-violet-100">
                <span className="font-semibold">
                  Active Goal:{' '}
                  <strong className="text-amber-200">{PLAYSTYLE_META[playstyle].label}</strong>
                </span>
                <span className="font-mono font-bold text-white">
                  {activeSummary.done} / {activeSummary.total} ({activeSummary.percent}%)
                </span>
              </div>
              <progress
                className="ff4-progress ff4-progress-lunar ff4-progress-header"
                value={activeSummary.done}
                max={Math.max(activeSummary.total, 1)}
                aria-label="Overall playstyle completion"
              />
              {currentStep && (
                <p className="text-xs text-violet-100">
                  <strong>Next Stop:</strong> Step #{String(currentStep.order).padStart(2, '0')} —{' '}
                  <SpoilerText
                    safeText={currentStep.title}
                    spoilerText={currentStep.spoilerTitle}
                    spoilerSafe={spoilerSafe}
                  />
                  {nextGate ? (
                    <span className="ml-2 font-mono text-amber-200">
                      · {nextGate.isPermanentPonr ? 'Next One-Time Cutoff' : 'Next Gate'}:{' '}
                      {nextGate.remaining} remaining
                    </span>
                  ) : (
                    <span className="ml-2 font-mono text-emerald-300">
                      · All Cutoff Gates Cleared
                    </span>
                  )}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-start gap-2 lg:justify-end">
              {currentStep && (
                <button
                  type="button"
                  onClick={() => onNavigate('walkthrough', currentStep.id)}
                  className="ff4-btn ff4-btn-primary px-4 py-2.5 text-sm"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Resume Walkthrough</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Permanent Missables Watch Counter */}
        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle
                className="h-5 w-5 shrink-0 text-rose-700 dark:text-rose-300"
                aria-hidden="true"
              />
              <h2 className="font-display text-base font-bold text-ink">
                Permanent Missables &amp; Rare Drop Watch
              </h2>
            </div>
            <span className="font-mono text-xs text-ink-secondary dark:text-violet-200">
              Return Frying Pan pre-Moon for Edge&apos;s 255-ATK Knife · #157 Flan Princess:{' '}
              <strong
                className={
                  metrics.flanDone
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-paladin'
                }
              >
                {metrics.flanDone ? 'Logged' : 'Unlogged'}
              </strong>
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {missableCards.map((card) => {
              const cleared = card.done >= card.total && card.total > 0;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => onNavigate(card.view, card.anchorId)}
                  className={`flex flex-col gap-2 rounded-lg border-2 p-3.5 text-left transition-colors ${
                    cleared
                      ? 'ff4-gate-safe'
                      : card.key === 'summons'
                        ? 'ff4-gate-pending hover:border-indigo-700 dark:hover:border-amber-300'
                        : 'ff4-gate-ponr hover:border-indigo-700 dark:hover:border-amber-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-ink">{card.title}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-ink">
                      {cleared ? (
                        <CheckCircle2
                          className="h-3.5 w-3.5 text-emerald-800 dark:text-emerald-300"
                          aria-hidden="true"
                        />
                      ) : (
                        <ShieldAlert
                          className="h-3.5 w-3.5 text-rose-700 dark:text-rose-300"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {card.done} / {card.total}
                      </span>
                    </span>
                  </div>
                  <progress
                    className={`ff4-progress ff4-progress-sm ${cleared ? 'ff4-progress-emerald' : card.progressClass}`}
                    value={card.done}
                    max={Math.max(card.total, 1)}
                    aria-label={`${card.title} cleared`}
                  />
                  <p className="text-xs leading-relaxed text-ink-secondary">{card.detail}</p>
                </button>
              );
            })}
          </div>

          {/* Pixel Remaster Mechanics & Active Edition Banner */}
          <div className="ff4-lunar-banner flex flex-wrap items-start gap-3 rounded-lg p-3.5 text-xs">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-indigo-800 dark:text-amber-200"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-bold text-ink">
                Pixel Remaster: Gear, Arrows &amp; Rare Drops
              </p>
              <p className="leading-relaxed text-ink-secondary">
                Departing allies automatically return equipped gear in Pixel Remaster, <strong className="text-ink">Hummingway Home</strong> sells <strong className="text-ink">Sirens (3,000 Gil)</strong>, Arrows are infinite, and all <strong className="text-ink">4 Secret Rare-Drop Summons and Pink Tail</strong> drop at about <strong className="text-ink">1.01%</strong> per kill.
                {platform === '3d-remake'
                  ? ` 3D Remake Active: Plan 2 Augments on departing allies (Yang, Twins, Tellah, Cid, ${spoilerSafe ? 'Lunar Elder' : 'FuSoYa'}) before they leave, steal Darkness from Odin, watch for Dr. Lugae's Reversal Gas, and follow the 13-step Namingway quest.`
                  : platform === 'psp-complete'
                    ? ' PSP Complete Collection Active: Manually strip gear before every departure, unlock Mysidia late-game party swapping, clear Mt. Ordeals Cave of Trials, and tackle the post-game Lunar Ruins & bundled Interlude.'
                    : ' Switch the edition toggle above anytime for 3D Remake or PSP Complete Collection callouts.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Playstyle Goal Cards */}
      <section className="ff4-window p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Choose What to Track
            </h2>
            <p className="text-xs text-ink-muted">
              Pick a goal to change what counts toward your progress. Every goal warns you about things you can miss for good.
            </p>
          </div>
        </div>
        <PlaystyleSelect
          value={playstyle}
          onChange={onChangePlaystyle}
          checked={checked}
          variant="cards"
          idPrefix="hub-playstyle"
        />
      </section>

      {/* Interactive 24-Stop 3-Realm Progression & PONR Schematic */}
      <section
        className="ff4-window p-4 sm:p-5"
        aria-label="3-Realm Progression and Point-of-No-Return schematic"
      >
        <BluePlanetRouteSchematic
          steps={orderedSteps}
          checked={checked}
          activeStepId={currentStep?.id}
          spoilerSafe={spoilerSafe}
          onSelectStep={(stepId) => onNavigate('walkthrough', stepId)}
        />
      </section>

      {/* 4-Realm Checklist Breakdown */}
      <section className="ff4-window p-4 sm:p-5" aria-label="4-Realm completion breakdown">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-ink">
            4-Realm Route Breakdown
          </h2>
          <span className="font-mono text-xs text-ink-secondary dark:text-violet-200">
            {metrics.stepsDone} / {orderedSteps.length} stops cleared
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {realmBreakdown.map((realm) => (
            <div key={realm.tag} className="ff4-panel flex flex-col gap-2 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className={`ff4-pill ${realm.pillClass}`}>
                  {spoilerSafe ? realm.safeLabel : realm.spoilerLabel}
                </span>
                <span className="font-mono text-xs font-bold text-ink">
                  {realm.stepsDone}/{realm.stepsTotal}
                </span>
              </div>
              <progress
                className={`ff4-progress ff4-progress-sm ${realm.progressClass}`}
                value={realm.stepsDone}
                max={Math.max(realm.stepsTotal, 1)}
                aria-label={`${realm.safeLabel} stops cleared`}
              />
              <p className="font-mono text-[11px] font-semibold text-ink-secondary dark:text-violet-200">
                {realm.tag === 'zot-babel'
                  ? `${realm.chestsInRealm} chests across ${realm.stepsTotal} Tower stops + 8 ${spoilerSafe ? 'Act 4 Colossus' : 'Giant of Babel'} chests in Stop #22 = 38 total missable`
                  : `${realm.chestsInRealm} chests across ${realm.stepsTotal} stops`}
              </p>
              <p className="text-xs leading-relaxed text-ink-muted">{realm.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6-Card Section Ledger */}
      <section
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        aria-label="Guide sections overview"
      >
        {sectionCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.view}
              type="button"
              onClick={() => onNavigate(card.view)}
              className="ff4-window flex flex-col gap-2.5 p-4 text-left transition-colors hover:border-indigo-700 dark:hover:border-amber-300"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-ink">
                  <Icon className="h-4 w-4 text-lunar" aria-hidden="true" />
                  <span>{card.title}</span>
                </span>
                <span className="font-mono text-xs font-bold text-lunar">{card.count}</span>
              </div>
              <progress
                className="ff4-progress ff4-progress-sm ff4-progress-lunar"
                value={card.value}
                max={Math.max(card.max, 1)}
                aria-label={`${card.title} progress`}
              />
              <p className="text-xs leading-relaxed text-ink-secondary">{card.note}</p>
            </button>
          );
        })}
      </section>

      {/* Optional Legacy & 3D Bonus Bridge (Zero impact on 438 Pixel Remaster IDs) */}
      <section
        className="ff4-window flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5"
        aria-label="Optional Legacy and 3D Remake bonus guide"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="ff4-pill recovery-3d-psp">GBA · PSP · 3D Only</span>
            <h2 className="font-display text-sm font-bold text-ink">
              Optional Legacy &amp; 3D Remake Bonus Guide
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            Playing GBA Advance, PSP Complete Collection, or 3D Remake? Jump to Mysidia party switching, 8-floor Cave of Trials, Lunar Ruins (9 trials &amp; 9 Lunar Summons), PSP Interlude, and 3D New Game+ Geryon &amp; Proto-Babil. Playing Pixel Remaster? You can skip this section completely.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('legacy-bonus')}
          className="ff4-btn ff4-btn-baron text-xs"
        >
          <span>Open Bonus Guide</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
