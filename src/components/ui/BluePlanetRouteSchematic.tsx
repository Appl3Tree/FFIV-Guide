import { useId } from 'react';
import { TOTAL_CHESTS, TOTAL_HIDDEN_ITEMS, TOTAL_MISSABLE_CHESTS } from '../../data/walkthrough';
import type { RealmTag, WalkthroughStep } from '../../types/guide';

interface BluePlanetRouteSchematicProps {
  steps: readonly WalkthroughStep[];
  checked: Record<string, boolean>;
  activeStepId?: string;
  spoilerSafe: boolean;
  onSelectStep: (stepId: string) => void;
}

const NODE_W = 166;
const NODE_H = 74;
const COL_XS = [28, 217, 406, 595, 784] as const;
const ROW_YS = [90, 192, 294, 396, 498] as const;

function realmOrbClass(tag: RealmTag): string {
  switch (tag) {
    case 'zot-babel':
      return 'svg-realm-zot';
    case 'underworld':
      return 'svg-realm-underworld';
    case 'moon':
      return 'svg-realm-moon';
    default:
      return 'svg-realm-overworld';
  }
}

function realmShortLabel(tag: RealmTag, spoilerSafe: boolean): string {
  switch (tag) {
    case 'zot-babel':
      return 'One-Time Tower';
    case 'underworld':
      return spoilerSafe ? 'Subterranean' : 'Underworld';
    case 'moon':
      return spoilerSafe ? 'Final Realm' : 'Red Moon';
    default:
      return 'Overworld';
  }
}

const CURATED_NODE_LABELS: Readonly<Record<string, { safe: string; spoiler: string }>> = {
  'step-01-baron-opening': { safe: 'Baron Opening', spoiler: 'Baron Opening' },
  'step-02-mist-cave': { safe: 'Mist Cave', spoiler: 'Mist Cave' },
  'step-03-kaipo': { safe: 'Kaipo Oasis', spoiler: 'Kaipo Oasis' },
  'step-04-waterway-lake': { safe: 'Waterway & Lake', spoiler: 'Waterway & Lake' },
  'step-05-damcyan': { safe: 'Damcyan Castle', spoiler: 'Damcyan Castle' },
  'step-06-antlion-cave': { safe: 'Antlion Cave', spoiler: 'Antlion Cave' },
  'step-07-mt-hobs': { safe: 'Mt. Hobs', spoiler: 'Mt. Hobs' },
  'step-08-fabul-defense': { safe: 'Fabul Defense', spoiler: 'Fabul Defense' },
  'step-09-mysidia': { safe: 'Mysidia', spoiler: 'Mysidia' },
  'step-10-mt-ordeals': { safe: 'Mt. Ordeals', spoiler: 'Mt. Ordeals' },
  'step-11-baron-return': { safe: 'Baron Return', spoiler: 'Baron Return' },
  'step-12-enterprise-sweep': { safe: 'Airship Sweep', spoiler: 'Airship Sweep' },
  'step-13-troia-chocobo': { safe: 'Troia & Village', spoiler: 'Troia & Village' },
  'step-14-magnetic-cavern': { safe: 'Magnetic Cavern', spoiler: 'Magnetic Cavern' },
  'step-15-tower-of-zot': { safe: 'Tower of Zot', spoiler: 'Tower of Zot' },
  'step-16-dwarven-castle': { safe: 'Dwarven Castle', spoiler: 'Dwarven Castle' },
  'step-17-babel-underworld': { safe: 'Babel (Lower)', spoiler: 'Babel (Lower)' },
  'step-18-cave-of-eblan': { safe: 'Cave of Eblan', spoiler: 'Cave of Eblan' },
  'step-19-babel-overworld': { safe: 'Babel (Upper)', spoiler: 'Babel (Upper)' },
  'step-20-underworld-sidequests': { safe: 'Feymarch/Sylph', spoiler: 'Feymarch/Sylph' },
  'step-21-sealed-cavern': { safe: 'Sealed Cavern', spoiler: 'Sealed Cavern' },
  'step-22-moon-giant-babel': { safe: 'Act 4 Colossus', spoiler: 'Moon & Giant' },
  'step-23-post-giant-cleanup': { safe: 'Odin & Cleanup', spoiler: 'Odin & Cleanup' },
  'step-24-lunar-subterrane': { safe: 'Final Dungeon', spoiler: 'Lunar Subterr.' },
};

function shortNodeLabel(step: WalkthroughStep, spoilerSafe: boolean): string {
  const curated = CURATED_NODE_LABELS[step.id];
  if (curated) {
    return spoilerSafe ? curated.safe : curated.spoiler;
  }
  const raw = spoilerSafe ? step.location : step.spoilerTitle ?? step.location;
  const cleaned = raw.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 15) return cleaned;
  return `${cleaned.slice(0, 14).replace(/[\s/→—–-]+$/g, '')}…`;
}

function nodeFooterLeft(step: WalkthroughStep, spoilerSafe: boolean): string {
  if (step.missableChestCount > 0) {
    return `${step.missableChestCount}m chests`;
  }
  return realmShortLabel(step.realmTag, spoilerSafe);
}

export function BluePlanetRouteSchematic({
  steps,
  checked,
  activeStepId,
  spoilerSafe,
  onSelectStep,
}: BluePlanetRouteSchematicProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const arrowId = `${uid}-ff4-route-arrow`;
  const ordered = [...steps].sort((a, b) => a.order - b.order).slice(0, 24);

  const positions = ordered.map((step, idx) => {
    const row = Math.floor(idx / 5);
    const colInRow = idx % 5;
    const col = row % 2 === 1 ? 4 - colInRow : colInRow;
    const x = COL_XS[col] ?? 28;
    const y = ROW_YS[row] ?? 90;
    return { step, idx, row, col, x, y };
  });

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 980 656"
        className="h-auto w-full min-w-[700px] select-none"
        role="group"
        aria-label="Interactive Final Fantasy IV 3-Realm Progression and Point-of-No-Return Schematic showing all 24 chronological stops and 4 crimson One-Time Cutoff dungeons"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <marker
            id={arrowId}
            viewBox="0 0 8 8"
            refX="6"
            refY="4"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 7 4 L 0 7 z" className="svg-title" />
          </marker>
        </defs>

        {/* Outer Observatory Plate */}
        <rect
          x="6"
          y="6"
          width="968"
          height="644"
          rx="12"
          strokeWidth="2.2"
          className="svg-bg-plate"
        />
        <rect
          x="12"
          y="12"
          width="956"
          height="632"
          rx="9"
          strokeWidth="1.2"
          className="svg-bg-inner"
        />

        {/* Header */}
        <text x="28" y="38" fontSize="14.5" className="svg-title">
          {spoilerSafe
            ? 'BLUE PLANET · SUBTERRANEAN · FINAL REALM — 24-STOP CUTOFF SCHEMATIC'
            : 'BLUE PLANET · UNDERWORLD · RED MOON — 24-STOP CUTOFF SCHEMATIC'}
        </text>
        <text x="952" y="38" fontSize="10.5" textAnchor="end" className="svg-mono">
          3-REALM ROUTE · NOT A GEOGRAPHIC MAP
        </text>
        <text x="28" y="58" fontSize="11" className="svg-subtitle">
          24 Chronological Stops · {TOTAL_CHESTS} Chests ({TOTAL_MISSABLE_CHESTS} Missable) ·{' '}
          {TOTAL_HIDDEN_ITEMS} Hidden Items (0 Missable) · Click any stop to jump
        </text>
        <line
          x1="28"
          y1="72"
          x2="952"
          y2="72"
          strokeWidth="1"
          className="svg-accent-stroke"
          opacity="0.7"
        />

        {/* Route Connectors */}
        {positions.slice(0, -1).map((curr, idx) => {
          const next = positions[idx + 1];
          if (!next) return null;

          if (curr.row === next.row) {
            const goingRight = next.x > curr.x;
            const x1 = goingRight ? curr.x + NODE_W : curr.x;
            const x2 = goingRight ? next.x : next.x + NODE_W;
            const y = curr.y + NODE_H / 2;
            return (
              <line
                key={`edge-${curr.step.id}-${next.step.id}`}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                strokeWidth="2.1"
                markerEnd={`url(#${arrowId})`}
                className="svg-route-line"
              />
            );
          }

          const cx = curr.x + NODE_W / 2;
          return (
            <line
              key={`edge-${curr.step.id}-${next.step.id}`}
              x1={cx}
              y1={curr.y + NODE_H}
              x2={cx}
              y2={next.y}
              strokeWidth="2.3"
              strokeDasharray="5 3"
              markerEnd={`url(#${arrowId})`}
              className="svg-route-branch"
            />
          );
        })}

        {/* 24 Stop Nodes */}
        {positions.map(({ step, x, y }) => {
          const isDone = Boolean(checked[step.checkId]);
          const isActive = activeStepId === step.id;
          const ponr = Boolean(step.gate?.isPermanentPonr || step.isOneTimeDungeon);

          const boxClass = isActive
            ? 'svg-node-box svg-node-active'
            : isDone
              ? 'svg-node-box svg-node-done'
              : ponr
                ? 'svg-node-box svg-node-ponr'
                : 'svg-node-box';

          const orderTag = `#${String(step.order).padStart(2, '0')}`;
          const displayTitle = spoilerSafe ? step.title : step.spoilerTitle ?? step.title;
          const footerLeft = nodeFooterLeft(step, spoilerSafe);
          const footerRight = isDone ? 'DONE' : `${step.cumulativeChests}/${TOTAL_CHESTS}`;

          return (
            <g
              key={step.id}
              role="button"
              tabIndex={0}
              aria-label={`Jump to step ${step.order}: ${displayTitle}${ponr ? ' (Permanent Point of No Return)' : ''} (${step.cumulativeChests} of ${TOTAL_CHESTS} chests)`}
              className="svg-node-btn"
              onClick={() => onSelectStep(step.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectStep(step.id);
                }
              }}
            >
              <title>
                {`Step ${step.order}: ${displayTitle} (${step.location}) — ${step.cumulativeChests}/${TOTAL_CHESTS} chests, ${step.cumulativeHiddenItems}/${TOTAL_HIDDEN_ITEMS} hidden${ponr ? ' · POINT OF NO RETURN' : ''}`}
              </title>

              <rect
                x={x}
                y={y}
                width={NODE_W}
                height={NODE_H}
                rx="7"
                strokeWidth={isActive ? '2.4' : ponr ? '1.9' : '1.4'}
                className={boxClass}
              />

              {/* Top Row */}
              <circle cx={x + 13} cy={y + 15} r="4.5" className={realmOrbClass(step.realmTag)} />
              <text x={x + 23} y={y + 19} fontSize="10" className="svg-mono">
                {orderTag}
              </text>

              {ponr && (
                <g aria-hidden="true">
                  <rect
                    x={x + NODE_W - 52}
                    y={y + 7}
                    width="44"
                    height="15"
                    rx="4"
                    className="svg-ponr-badge"
                  />
                  <text
                    x={x + NODE_W - 30}
                    y={y + 17.5}
                    fontSize="8.5"
                    textAnchor="middle"
                    className="svg-ponr-text"
                  >
                    CUTOFF
                  </text>
                </g>
              )}

              {/* Middle Row */}
              <text x={x + 10} y={y + 43} fontSize="11.5" className="svg-label">
                {shortNodeLabel(step, spoilerSafe)}
              </text>

              {/* Bottom Row */}
              <text x={x + 10} y={y + 62} fontSize="9.2" className="svg-subtitle">
                {footerLeft}
              </text>
              <text
                x={x + NODE_W - 10}
                y={y + 62}
                fontSize="9.2"
                textAnchor="end"
                className="svg-mono"
              >
                {footerRight}
              </text>
            </g>
          );
        })}

        {/* 25th Slot: Compact 4-PONR Lock Summary Card */}
        <g aria-hidden="true">
          <rect
            x="784"
            y="498"
            width={NODE_W}
            height={NODE_H}
            rx="7"
            strokeWidth="1.5"
            className="svg-tier-band"
          />
          <text x="794" y="516" fontSize="9.5" className="svg-mono">
            4 ONE-TIME CUTOFFS
          </text>
          <text x="794" y="534" fontSize="10" className="svg-label">
            Zot (6) · Babel (24)
          </text>
          <text x="794" y="550" fontSize="10" className="svg-label">
            {spoilerSafe ? 'Act 4 Colossus (8)' : 'Giant of Babel (8)'}
          </text>
          <text x="794" y="564" fontSize="8.8" className="svg-subtitle">
            38 ch · 29 Bestiary · 0 hid
          </text>
        </g>

        {/* Legend Strip */}
        <line
          x1="28"
          y1="596"
          x2="952"
          y2="596"
          strokeWidth="1"
          className="svg-accent-stroke"
          opacity="0.55"
        />

        <rect x="28" y="610" width="46" height="16" rx="4" className="svg-ponr-badge" />
        <text x="51" y="621" fontSize="8.5" textAnchor="middle" className="svg-ponr-text">
          CUTOFF
        </text>
        <text x="81" y="622" fontSize="10.2" className="svg-subtitle">
          One-Time Dungeon
        </text>

        <circle cx="198" cy="618" r="5" className="svg-realm-overworld" />
        <text x="208" y="622" fontSize="10.2" className="svg-subtitle">
          Overworld
        </text>

        <circle cx="292" cy="618" r="5" className="svg-realm-underworld" />
        <text x="302" y="622" fontSize="10.2" className="svg-subtitle">
          {spoilerSafe ? 'Subterranean' : 'Underworld'}
        </text>

        <circle cx="404" cy="618" r="5" className="svg-realm-moon" />
        <text x="414" y="622" fontSize="10.2" className="svg-subtitle">
          {spoilerSafe ? 'Final Realm' : 'Red Moon'}
        </text>

        <rect x="506" y="611" width="14" height="14" rx="3" strokeWidth="1.4" className="svg-node-done" />
        <text x="526" y="622" fontSize="10.2" className="svg-subtitle">
          Cleared
        </text>

        <rect x="594" y="611" width="14" height="14" rx="3" strokeWidth="1.8" className="svg-node-active" />
        <text x="614" y="622" fontSize="10.2" className="svg-subtitle">
          Current Stop
        </text>
      </svg>
    </div>
  );
}
