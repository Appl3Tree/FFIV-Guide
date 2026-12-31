import { useId } from 'react';
import type { GuidePlatform, PartyMemberEntry } from '../../types/guide';

interface PartyTimelineAndAugmentSchematicProps {
  members: readonly PartyMemberEntry[];
  checked: Record<string, boolean>;
  platform: GuidePlatform;
  spoilerSafe: boolean;
  selectedMemberId?: string | null;
  onSelectMember: (memberId: string) => void;
}

interface TimelineSpan {
  startStop: number;
  endStop: number;
  kind: 'final' | 'temp' | 'paladin';
  label: string;
  safeLabel?: string;
}

interface TimelineRowMeta {
  memberId: string;
  shortName: string;
  spoilerShortName?: string;
  safeRole: string;
  spoilerRole: string;
  spans: readonly TimelineSpan[];
  stripStops: readonly number[];
  augmentBadge: string;
}

const TRACK_X = 224;
const TRACK_W = 600;
const TOTAL_STOPS = 24;
const ROW_START_Y = 112;
const ROW_H = 34;
const ROW_GAP = 4;

const TIMELINE_ROWS: readonly TimelineRowMeta[] = [
  {
    memberId: 'party-cecil',
    shortName: 'Cecil',
    safeRole: 'Dark Knight → Hero',
    spoilerRole: 'Dark Knight → Paladin',
    spans: [
      { startStop: 1, endStop: 9, kind: 'final', label: 'Dark Knight' },
      {
        startStop: 10,
        endStop: 24,
        kind: 'paladin',
        label: 'Paladin (Permanent)',
        safeLabel: 'Light-Ascended (Perm.)',
      },
    ],
    stripStops: [],
    augmentBadge: 'Final Five',
  },
  {
    memberId: 'party-kain',
    shortName: 'Kain',
    safeRole: 'Dragoon',
    spoilerRole: 'Dragoon',
    spans: [
      { startStop: 1, endStop: 2, kind: 'final', label: 'Intro' },
      { startStop: 15, endStop: 21, kind: 'final', label: 'Zot → Sealed' },
      { startStop: 22, endStop: 24, kind: 'final', label: 'Endgame' },
    ],
    stripStops: [2, 21],
    augmentBadge: 'Final Five',
  },
  {
    memberId: 'party-rydia',
    shortName: 'Rydia',
    safeRole: 'Summoner',
    spoilerRole: 'Child → Adult Summoner',
    spans: [
      { startStop: 3, endStop: 8, kind: 'final', label: 'Child' },
      { startStop: 16, endStop: 24, kind: 'final', label: 'Adult (Permanent)' },
    ],
    stripStops: [8],
    augmentBadge: 'Final Five',
  },
  {
    memberId: 'party-tellah',
    shortName: 'Tellah',
    safeRole: 'Sage (Temporary)',
    spoilerRole: 'Sage (Departs Zot)',
    spans: [
      { startStop: 4, endStop: 5, kind: 'temp', label: 'Waterway' },
      { startStop: 10, endStop: 15, kind: 'temp', label: 'Ordeals → Zot' },
    ],
    stripStops: [5, 15],
    augmentBadge: '3D: 3 Inherit',
  },
  {
    memberId: 'party-edward',
    shortName: 'Edward',
    safeRole: 'Bard (Temporary)',
    spoilerRole: 'Bard (Departs Sea)',
    spans: [{ startStop: 5, endStop: 8, kind: 'temp', label: 'Damcyan → Sea' }],
    stripStops: [8],
    augmentBadge: '3D: 3 Inherit',
  },
  {
    memberId: 'party-rosa',
    shortName: 'Rosa',
    safeRole: 'White Mage',
    spoilerRole: 'White Mage',
    spans: [
      { startStop: 6, endStop: 8, kind: 'final', label: 'Kaipo' },
      { startStop: 15, endStop: 24, kind: 'final', label: 'Zot → Finale (Permanent)' },
    ],
    stripStops: [8],
    augmentBadge: 'Final Five',
  },
  {
    memberId: 'party-yang',
    shortName: 'Yang',
    safeRole: 'Monk (Temporary)',
    spoilerRole: 'Monk (Departs Babel)',
    spans: [
      { startStop: 7, endStop: 8, kind: 'temp', label: 'Hobs' },
      { startStop: 11, endStop: 17, kind: 'temp', label: 'Baron → Babel UW' },
    ],
    stripStops: [8, 17],
    augmentBadge: '3D: 3 (Miss!)',
  },
  {
    memberId: 'party-palom',
    shortName: 'Palom',
    safeRole: 'Black Mage (Temp)',
    spoilerRole: 'Black Mage (Baron)',
    spans: [{ startStop: 9, endStop: 11, kind: 'temp', label: 'Mysidia' }],
    stripStops: [11],
    augmentBadge: '3D: Dualcast',
  },
  {
    memberId: 'party-porom',
    shortName: 'Porom',
    safeRole: 'White Mage (Temp)',
    spoilerRole: 'White Mage (Baron)',
    spans: [{ startStop: 9, endStop: 11, kind: 'temp', label: 'Mysidia' }],
    stripStops: [11],
    augmentBadge: '3D: Dualcast',
  },
  {
    memberId: 'party-cid',
    shortName: 'Cid',
    safeRole: 'Engineer (Temp)',
    spoilerRole: 'Engineer (Underworld)',
    spans: [{ startStop: 11, endStop: 16, kind: 'temp', label: 'Baron → Dwarven' }],
    stripStops: [16],
    augmentBadge: '3D: 3 Inherit',
  },
  {
    memberId: 'party-edge',
    shortName: 'Edge',
    safeRole: 'Ninja',
    spoilerRole: 'Ninja',
    spans: [{ startStop: 18, endStop: 24, kind: 'final', label: 'Eblan → Finale' }],
    stripStops: [],
    augmentBadge: 'Final Five',
  },
  {
    memberId: 'party-fusoya',
    shortName: 'Lunar Elder',
    spoilerShortName: 'FuSoYa',
    safeRole: 'Lunar Sage (Temp)',
    spoilerRole: 'Lunarian (Giant)',
    spans: [{ startStop: 22, endStop: 22.8, kind: 'temp', label: 'Act 4' }],
    stripStops: [22.8],
    augmentBadge: '3D: Phoenix',
  },
];

function stopToX(stop: number): number {
  const clamped = Math.max(1, Math.min(TOTAL_STOPS + 1, stop));
  return TRACK_X + ((clamped - 1) / TOTAL_STOPS) * TRACK_W;
}

export function PartyTimelineAndAugmentSchematic({
  members,
  checked,
  platform,
  spoilerSafe,
  selectedMemberId,
  onSelectMember,
}: PartyTimelineAndAugmentSchematicProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const headerGradId = `${uid}-act-line`;

  const memberById = new Map(members.map((m) => [m.id, m]));

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 980 612"
        className="h-auto w-full min-w-[720px] select-none"
        role="group"
        aria-label="Interactive 12-Character Final Fantasy IV Party Join, Leave, Gear-Strip, and 3D Remake Augment Timeline across all 4 Acts"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={headerGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="35%" stopColor="#f43f5e" />
            <stop offset="68%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
        </defs>

        {/* Outer Plate */}
        <rect
          x="6"
          y="6"
          width="968"
          height="600"
          rx="12"
          strokeWidth="2.2"
          className="svg-bg-plate"
        />
        <rect
          x="12"
          y="12"
          width="956"
          height="588"
          rx="9"
          strokeWidth="1.2"
          className="svg-bg-inner"
        />

        {/* Header */}
        <text x="28" y="38" fontSize="14.5" className="svg-title">
          12-CHARACTER PARTY TIMELINE, GEAR-STRIP &amp; 3D AUGMENT MATRIX
        </text>
        <text x="952" y="38" fontSize="10.2" textAnchor="end" className="svg-mono">
          {platform === 'pixel-remaster'
            ? 'PIXEL REMASTER: AUTO-UNEQUIP ON DEPARTURE'
            : platform === '3d-remake'
              ? '3D REMAKE: GIVE 2 AUGMENTS BEFORE EXIT'
              : 'PSP: MANUAL UNEQUIP + MYSIDIA SWAP'}
        </text>
        <text x="28" y="56" fontSize="11" className="svg-subtitle">
          Final Five permanence vs. Temporary Departures · Crimson diamonds mark departure gear-strip windows in older 2D / PSP · Click any row to inspect
        </text>
        <line
          x1="28"
          y1="68"
          x2="952"
          y2="68"
          stroke={`url(#${headerGradId})`}
          strokeWidth="2"
        />

        {/* 4 Act Column Headers & Guides — aligned to true stopToX(startStop) coordinates */}
        {(
          [
            { startStop: 1, label: 'ACT 1 · BARON / FABUL', sub: 'Stops 01–06' },
            { startStop: 7, label: 'ACT 2 · ORDEALS / ZOT', sub: 'Stops 07–15' },
            { startStop: 16, label: 'ACT 3 · UNDERWORLD', sub: 'Stops 16–21' },
            { startStop: 22, label: 'ACT 4', sub: 'Stops 22–24' },
          ] as const
        ).map((col) => {
          const cx = stopToX(col.startStop);
          return (
            <g key={col.label} aria-hidden="true">
              <line
                x1={cx}
                y1="78"
                x2={cx}
                y2="568"
                strokeWidth="1"
                strokeDasharray="3 3"
                className="svg-accent-stroke"
                opacity="0.55"
              />
              <text x={cx + 6} y="89" fontSize="9.2" className="svg-mono">
                {col.label}
              </text>
              <text x={cx + 6} y="102" fontSize="8.8" className="svg-subtitle">
                {col.sub}
              </text>
            </g>
          );
        })}

        <line
          x1={TRACK_X + TRACK_W}
          y1="78"
          x2={TRACK_X + TRACK_W}
          y2="568"
          strokeWidth="1"
          className="svg-accent-stroke"
          opacity="0.65"
        />
        <text x="894" y="89" fontSize="9.2" textAnchor="middle" className="svg-mono">
          STATUS / 3D
        </text>
        <text x="894" y="102" fontSize="8.8" textAnchor="middle" className="svg-subtitle">
          Augments
        </text>

        {/* 12 Character Rows */}
        {TIMELINE_ROWS.map((row, idx) => {
          const y = ROW_START_Y + idx * (ROW_H + ROW_GAP);
          const member = memberById.get(row.memberId);
          const isChecked = member ? Boolean(checked[member.checkId]) : false;
          const isSelected = selectedMemberId === row.memberId;

          const displayName = spoilerSafe
            ? row.shortName
            : (row.spoilerShortName ?? row.shortName);
          const displayRole = spoilerSafe ? row.safeRole : row.spoilerRole;

          const rowBgClass = isSelected
            ? 'svg-node-active'
            : isChecked
              ? 'svg-node-done'
              : 'svg-tier-band';

          return (
            <g
              key={row.memberId}
              role="button"
              tabIndex={0}
              className="svg-node-btn"
              aria-label={`Inspect ${displayName} (${displayRole}) — ${row.augmentBadge}`}
              onClick={() => onSelectMember(row.memberId)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectMember(row.memberId);
                }
              }}
            >
              <title>{`${displayName}: ${displayRole} (${row.augmentBadge})`}</title>

              {/* Row Plate */}
              <rect
                x="24"
                y={y}
                width="932"
                height={ROW_H}
                rx="6"
                strokeWidth={isSelected ? '2.1' : '1.1'}
                className={`${rowBgClass} svg-row-plate`}
              />

              {/* Name & Role */}
              <text x="34" y={y + 15} fontSize="11.5" className="svg-label">
                {displayName}
              </text>
              <text x="34" y={y + 28} fontSize="9.2" className="svg-subtitle">
                {spoilerSafe ? row.safeRole : row.spoilerRole}
              </text>

              {/* Timeline Bars */}
              {row.spans.map((span) => {
                const x1 = stopToX(span.startStop);
                const x2 = stopToX(span.endStop + 1);
                const width = Math.max(24, x2 - x1);
                const barClass =
                  span.kind === 'paladin'
                    ? 'svg-bar-paladin'
                    : span.kind === 'final'
                      ? 'svg-bar-final'
                      : 'svg-bar-temp';
                return (
                  <g key={`${row.memberId}-${span.startStop}-${span.endStop}`} aria-hidden="true">
                    <rect
                      x={x1}
                      y={y + 7}
                      width={width}
                      height="20"
                      rx="4"
                      strokeWidth="1.2"
                      className={barClass}
                    />
                    {width >= 54 && (
                      <text
                        x={x1 + width / 2}
                        y={y + 20.5}
                        fontSize="8.8"
                        textAnchor="middle"
                        className={
                          span.kind === 'temp'
                            ? 'svg-label'
                            : span.kind === 'paladin'
                              ? 'svg-bar-paladin-text'
                              : 'svg-bar-final-text'
                        }
                      >
                        {spoilerSafe ? (span.safeLabel ?? span.label) : span.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Departure Gear-Strip Crimson Diamond Markers */}
              {row.stripStops.map((stop) => {
                const dx = stopToX(stop + 1);
                const dy = y + 17;
                return (
                  <polygon
                    key={`${row.memberId}-strip-${stop}`}
                    points={`${dx},${dy - 6.5} ${dx + 6.5},${dy} ${dx},${dy + 6.5} ${dx - 6.5},${dy}`}
                    strokeWidth="1.2"
                    className="svg-strip-marker"
                  />
                );
              })}

              {/* Right Column: Final Five / 3D Augment Badge */}
              <rect
                x="836"
                y={y + 6}
                width="112"
                height="22"
                rx="5"
                strokeWidth="1.1"
                className="svg-aug-badge"
              />
              <text
                x="892"
                y={y + 20.5}
                fontSize="9.2"
                textAnchor="middle"
                className="svg-mono"
              >
                {row.augmentBadge}
              </text>
            </g>
          );
        })}

        {/* Legend Strip */}
        <line
          x1="28"
          y1="574"
          x2="952"
          y2="574"
          strokeWidth="1"
          className="svg-accent-stroke"
          opacity="0.55"
        />

        <rect x="28" y="582" width="16" height="12" rx="3" strokeWidth="1.2" className="svg-bar-final" />
        <text x="50" y="592" fontSize="10" className="svg-subtitle">
          Final Five
        </text>

        <rect x="130" y="582" width="16" height="12" rx="3" strokeWidth="1.2" className="svg-bar-paladin" />
        <text x="152" y="592" fontSize="10" className="svg-subtitle">
          {spoilerSafe ? 'Trial of Light Arc' : 'Paladin Arc'}
        </text>

        <rect x="242" y="582" width="16" height="12" rx="3" strokeWidth="1.2" className="svg-bar-temp" />
        <text x="264" y="592" fontSize="10" className="svg-subtitle">
          Temporary Member
        </text>

        <polygon points="402,582 408,588 402,594 396,588" strokeWidth="1.2" className="svg-strip-marker" />
        <text x="415" y="592" fontSize="10" className="svg-subtitle">
          Departure (Pixel Remaster returns gear automatically; older 2D / PSP require manual unequip)
        </text>
      </svg>
    </div>
  );
}
