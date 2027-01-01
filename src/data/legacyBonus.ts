export type LegacyBonusEdition = 'gba-psp' | 'psp' | '3d-remake';

export type LegacyBonusSubTab =
  | 'cave-of-trials'
  | 'lunar-ruins'
  | 'interlude'
  | 'remake-3d-ng';

export type LegacyBonusCheckId =
  | 'lb-check-mysidia-swap'
  | 'lb-check-cave-of-trials'
  | 'lb-check-lunar-trials'
  | 'lb-check-brachioraidos'
  | 'lb-check-lunar-final-eg'
  | 'lb-check-interlude'
  | 'lb-check-3d-dark-matter'
  | 'lb-check-3d-augments'
  | 'lb-check-3d-geryon'
  | 'lb-check-3d-proto-babil';

export interface LegacyBonusMilestone {
  readonly id: LegacyBonusCheckId;
  readonly edition: LegacyBonusEdition;
  readonly subTab: LegacyBonusSubTab;
  readonly label: string;
  readonly spoilerLabel?: string;
  readonly detail: string;
  readonly spoilerDetail?: string;
}

export interface LegacyEditionRow {
  readonly id: string;
  readonly edition: string;
  readonly mysidiaPartySwap: boolean;
  readonly caveOfTrials: boolean;
  readonly lunarRuins: boolean;
  readonly interlude: boolean;
  readonly remake3dNgPlus: boolean;
  readonly bestiarySummary: string;
  readonly developersOffice: string;
  readonly uniqueHighlights: string;
  readonly bonusContentNote: string;
}

export interface MysidiaPartySwapRules {
  readonly title: string;
  readonly unlockTiming: string;
  readonly spoilerUnlockTiming: string;
  readonly location: string;
  readonly lockedMember: string;
  readonly returningReserves: readonly string[];
  readonly swappableMainMembers: readonly string[];
  readonly minimumTripsNote: string;
  readonly spoilerMinimumTripsNote: string;
  readonly reserveExpFormula: string;
  readonly reserveExpWarning: string;
  readonly equipmentWarning: string;
}

export interface GbaPspVersionNote {
  readonly id: string;
  readonly version: 'GBA Advance' | 'GBA v1.0' | 'PSP Complete Collection';
  readonly title: string;
  readonly summary: string;
  readonly tip: string;
}

export interface CaveOfTrialsOverview {
  readonly title: string;
  readonly editions: readonly string[];
  readonly unlock: string;
  readonly spoilerUnlock: string;
  readonly entrance: string;
  readonly floorCount: number;
  readonly chestCount: number;
  readonly pedestalCount: number;
  readonly escapeRule: string;
  readonly pedestalRule: string;
  readonly localizationNote: string;
}

export interface CaveOfTrialsItem {
  readonly pspName: string;
  readonly gbaNaName?: string;
  readonly wearer?: string;
  readonly effect?: string;
  readonly quantity?: number;
}

export interface CaveOfTrialsFloor {
  readonly floor: string;
  readonly chestCount: number;
  readonly chests: readonly CaveOfTrialsItem[];
  readonly secretWallNote: string;
}

export interface GoldenToadFarmCard {
  readonly name: string;
  readonly pspBestiaryNo: number;
  readonly floors: string;
  readonly hp: number;
  readonly exp: number;
  readonly gil: number;
  readonly defenses: string;
  readonly tactics: string;
  readonly drops: string;
}

export interface GbaPspBossStats {
  readonly str: number;
  readonly def: number;
  readonly mag: number;
  readonly mdef: number;
}

export interface CaveOfTrialsBoss {
  readonly id: string;
  readonly character: string;
  readonly name: string;
  readonly gbaNaName?: string;
  readonly pspBestiaryNo: number;
  readonly gbaBestiaryNo: number;
  readonly hp: number;
  readonly stats: GbaPspBossStats;
  readonly exp: number;
  readonly gil: number;
  readonly weaknesses: readonly string[];
  readonly absorbs: readonly string[];
  readonly statusNote: string;
  readonly pedestalRewardPsp: string;
  readonly pedestalRewardGbaNa?: string;
  readonly rewardEffect: string;
  readonly tactics: string;
  readonly versionCaveat?: string;
}

export interface LunarRuinsRandomFloorNote {
  readonly name: string;
  readonly detail: string;
  readonly spoilerDetail?: string;
}

export interface LunarRuinsOverview {
  readonly title: string;
  readonly editions: readonly string[];
  readonly unlock: string;
  readonly spoilerUnlock: string;
  readonly trialDoorUnlockRule: string;
  readonly spoilerTrialDoorUnlockRule: string;
  readonly location: string;
  readonly floorSets: number;
  readonly traversableMaps: number;
  readonly totalMapsWithTrialInteriors: number;
  readonly floorStructureSummary: string;
  readonly reentryRule: string;
  readonly notableRandomFloors: readonly LunarRuinsRandomFloorNote[];
}

export interface LunarRuinsTrial {
  readonly order: number;
  readonly characters: readonly string[];
  readonly bossName: string;
  readonly objective: string;
  readonly spoilerObjective?: string;
  readonly primaryRewardPsp: string;
  readonly primaryRewardGbaNa?: string;
  readonly rewardEffect: string;
  readonly secondClearBonusPsp: string;
  readonly secondClearBonusGbaNa?: string;
  readonly summonBookCode: string;
  readonly summonBookEffect: string;
  readonly spoilerSummonBookEffect?: string;
  readonly orderOrVersionCaveat?: string;
}

export interface LunarSummonBoss {
  readonly id: string;
  readonly name: string;
  readonly trialOwner: string;
  readonly pspBestiaryNo: number;
  readonly gbaBestiaryNo: number;
  readonly hp: number;
  readonly stats: GbaPspBossStats;
  readonly exp: number;
  readonly gil: number;
  readonly weaknesses: readonly string[];
  readonly absorbs: readonly string[];
  readonly guaranteedDrop: string;
  readonly tactics: string;
  readonly versionCaveat?: string;
}

export interface BossPhaseNote {
  readonly name: string;
  readonly detail: string;
}

export interface BrachioraidosBoss {
  readonly id: string;
  readonly name: string;
  readonly pspBestiaryNo: number;
  readonly gbaBestiaryNo: number;
  readonly hp: number;
  readonly creatureType: string;
  readonly stats: GbaPspBossStats;
  readonly exp: number;
  readonly gil: number;
  readonly weaknesses: readonly string[];
  readonly absorbs: readonly string[];
  readonly statusNote: string;
  readonly location: string;
  readonly phases: readonly BossPhaseNote[];
  readonly recommendedParty: string;
  readonly reflectStrategy: string;
  readonly abelsLanceStrategy: string;
  readonly reward: string;
}

export interface SummonBookEffectRow {
  readonly code: string;
  readonly summonName: string;
  readonly effect: string;
}

export interface LunarFinalSuperboss {
  readonly id: string;
  readonly name: string;
  readonly spoilerName: string;
  readonly pspBestiaryNo: number;
  readonly gbaBestiaryNo: number;
  readonly hp: number;
  readonly stats: GbaPspBossStats;
  readonly exp: number;
  readonly gil: number;
  readonly expGilCaveat: string;
  readonly weaknesses: readonly string[];
  readonly absorbs: readonly string[];
  readonly statusNote: string;
  readonly location: string;
  readonly spoilerLocation: string;
  readonly phases: readonly BossPhaseNote[];
  readonly summonBookEffects: readonly SummonBookEffectRow[];
  readonly standardStrategy: string;
  readonly cheeseStrategy: string;
  readonly reward: string;
}

export interface InterludeOverview {
  readonly title: string;
  readonly edition: string;
  readonly storyPlacement: string;
  readonly access: string;
  readonly playtime: string;
  readonly bestiaryCount: number;
  readonly playableRoster: readonly string[];
  readonly linearityWarning: string;
  readonly developersOfficeNote: string;
  readonly completionRewards: string;
}

export interface InterludeStop {
  readonly order: number;
  readonly location: string;
  readonly summary: string;
  readonly keyWarning?: string;
}

export interface InterludeBoss {
  readonly id: string;
  readonly name: string;
  readonly spoilerName?: string;
  readonly bestiaryNo?: number;
  readonly hp?: number;
  readonly location: string;
  readonly weaknesses: readonly string[];
  readonly gauntletOrder?: number;
  readonly tactics: string;
  readonly spoilerTactics?: string;
}

export interface InterludeMissable {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
}

export interface Remake3DCarryOverRow {
  readonly category: string;
  readonly carriesOver: string;
  readonly resets: string;
}

export interface Remake3DVersionDiffRow {
  readonly topic: string;
  readonly dsVersion: string;
  readonly spoilerDsVersion?: string;
  readonly mobileSteamVersion: string;
  readonly spoilerMobileSteamVersion?: string;
}

export interface Remake3DNgRules {
  readonly title: string;
  readonly maxPlaythroughs: number;
  readonly cycleCapNote: string;
  readonly appleHoardingRule: string;
  readonly carryOverVsReset: readonly Remake3DCarryOverRow[];
  readonly versionDifferences: readonly Remake3DVersionDiffRow[];
}

export interface Remake3DAugmentCard {
  readonly id: string;
  readonly name: string;
  readonly source: string;
  readonly spoilerSource?: string;
  readonly effect: string;
  readonly superbossRole: string;
}

export interface Remake3DPrepTip {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly spoilerDetail?: string;
}

export interface Remake3DKeyAugmentsGuide {
  readonly augments: readonly Remake3DAugmentCard[];
  readonly prepTips: readonly Remake3DPrepTip[];
}

export interface Remake3DBossStats {
  readonly str: number;
  readonly sta: number;
  readonly spd: number;
  readonly int: number;
  readonly spi: number;
  readonly atk: number;
  readonly acc: number;
  readonly def: number;
  readonly eva: number;
  readonly mdef: number;
  readonly meva: number;
}

export interface BossLocationSpot {
  readonly label: string;
  readonly spoilerLabel?: string;
  readonly detail: string;
  readonly spoilerDetail?: string;
}

export interface Geryon3DBoss {
  readonly id: string;
  readonly name: string;
  readonly bestiaryNo: number;
  readonly level: number;
  readonly hp: number;
  readonly stats: Remake3DBossStats;
  readonly unlock: string;
  readonly locations: readonly BossLocationSpot[];
  readonly weaknesses: readonly string[];
  readonly absorbs: readonly string[];
  readonly statusVulnerabilities: readonly string[];
  readonly moveset: readonly string[];
  readonly counterMechanic: string;
  readonly recommendedSetup: string;
  readonly rewards: {
    readonly exp: number;
    readonly gil: number;
    readonly itemDrop: string;
    readonly achievement: string;
  };
}

export interface ProtoBabilPhase {
  readonly phaseName: string;
  readonly hpRange: string;
  readonly turn1: string;
  readonly turn2: string;
  readonly counter: string;
}

export interface ProtoBabilRoleCard {
  readonly character: string;
  readonly loadout: string;
}

export interface ProtoBabil3DBoss {
  readonly id: string;
  readonly name: string;
  readonly bestiaryNo: number;
  readonly level: number;
  readonly hp: number;
  readonly phase2HpThreshold: number;
  readonly stats: Remake3DBossStats;
  readonly unlock: string;
  readonly spoilerUnlock: string;
  readonly weaknesses: readonly string[];
  readonly absorbs: readonly string[];
  readonly elementalNote: string;
  readonly statusVulnerabilities: readonly string[];
  readonly phases: readonly ProtoBabilPhase[];
  readonly recommendedRoles: readonly ProtoBabilRoleCard[];
  readonly phaseSkipMath: {
    readonly summary: string;
    readonly setupDamage: number;
    readonly parkedHp: number;
    readonly step1: string;
    readonly step2: string;
  };
  readonly rewards: {
    readonly exp: number;
    readonly gil: number;
    readonly steal: string;
    readonly itemDrop: string;
    readonly achievement: string;
  };
}

export const LEGACY_BONUS_MILESTONES: readonly LegacyBonusMilestone[] = [
  {
    id: 'lb-check-mysidia-swap',
    edition: 'gba-psp',
    subTab: 'cave-of-trials',
    label: 'Unlock Mysidia party switching',
    detail:
      'Return to the Lunar Whale after clearing the Act 4 Awakened Colossus, then visit the Prayer Dais behind the Crystal Chamber in Mysidia.',
    spoilerDetail:
      'Return to the Lunar Whale after destroying the Giant of Babil, then visit the Prayer Dais behind the Crystal Chamber in Mysidia.',
  },
  {
    id: 'lb-check-cave-of-trials',
    edition: 'gba-psp',
    subTab: 'cave-of-trials',
    label: 'Clear all 5 Cave of Trials boss pedestals',
    detail:
      'Defeat Storm Dragon, Gigas Worm, Flan Master, Tyrannosaurus, and Death Machine on B8F with Yang, Edward, Palom, Porom, and Cid in your active party.',
  },
  {
    id: 'lb-check-lunar-trials',
    edition: 'gba-psp',
    subTab: 'lunar-ruins',
    label: 'Complete all 9 Lunar Ruins character trials',
    detail:
      'Beat the final boss at least twice with different active allies so all 9 trial doors (covering all 10 playable characters) unlock inside the Stone Face.',
    spoilerDetail:
      'Defeat Zeromus at least twice with different active allies so all 9 trial doors (covering all 10 playable characters) unlock inside the Stone Face.',
  },
  {
    id: 'lb-check-brachioraidos',
    edition: 'gba-psp',
    subTab: 'lunar-ruins',
    label: 'Defeat Brachioraidos & claim Hero’s Shield',
    detail:
      'Find the optional Dragon superboss on a random lower floor of the Lunar Ruins and beat it for a guaranteed Hero’s Shield drop.',
  },
  {
    id: 'lb-check-lunar-final-eg',
    edition: 'gba-psp',
    subTab: 'lunar-ruins',
    label: 'Defeat the True Lunar Final Boss (EG)',
    spoilerLabel: 'Defeat Zeromus EG',
    detail:
      'Clear the final Lunar Ruins trial floor to earn Bestiary #259 (PSP) / #253 (GBA) and open the exit back to the Lunar Surface.',
    spoilerDetail:
      'Defeat Zeromus EG on the final Lunar Ruins trial floor to earn Bestiary #259 (PSP) / #253 (GBA) and open the exit back to the Lunar Surface.',
  },
  {
    id: 'lb-check-interlude',
    edition: 'psp',
    subTab: 'interlude',
    label: 'Finish FFIV -Interlude- & log all 73 Bestiary entries',
    detail:
      'Complete the PSP-exclusive bridge story between FFIV and The After Years while catching missable Trap Door and solo-segment enemies.',
  },
  {
    id: 'lb-check-3d-dark-matter',
    edition: '3d-remake',
    subTab: 'remake-3d-ng',
    label: 'Steal Dark Matter & carry it into New Game+',
    detail:
      'Have Edge steal Dark Matter (50% rate) from the Final Lunar Sovereign’s true form after using the Crystal, then save clear data for Playthrough 2.',
    spoilerDetail:
      'Have Edge steal Dark Matter (50% rate) from Zeromus’s true form after using the Crystal, then save clear data for Playthrough 2.',
  },
  {
    id: 'lb-check-3d-augments',
    edition: '3d-remake',
    subTab: 'remake-3d-ng',
    label: 'Assemble the 3D New Game+ superboss Augment setup',
    detail:
      'Collect Limit Break, Dualcast, Cry, Draw Attacks, Phoenix, Darkness, Focus, Fast Talker, Omnicasting, and Bless across your New Game+ runs.',
  },
  {
    id: 'lb-check-3d-geryon',
    edition: '3d-remake',
    subTab: 'remake-3d-ng',
    label: 'Defeat Geryon (#199) in 3D New Game+',
    detail:
      'Challenge the combined Archfiends superboss inside the Act 4 Awakened Colossus or at Mount Ordeals Summit during Playthrough 2 or 3.',
    spoilerDetail:
      'Challenge the combined Archfiends superboss inside the Giant of Babil or at Mount Ordeals Summit during Playthrough 2 or 3.',
  },
  {
    id: 'lb-check-3d-proto-babil',
    edition: '3d-remake',
    subTab: 'remake-3d-ng',
    label: 'Defeat Proto-Babil (#200) on the Moon',
    detail:
      'Use Dark Matter at the Face on the Moon in Playthrough 2 or 3 and take down the 400,000 HP superboss.',
  },
];

export const ALL_LEGACY_BONUS_CHECK_IDS: readonly LegacyBonusCheckId[] =
  LEGACY_BONUS_MILESTONES.map((milestone) => milestone.id);

export const LEGACY_EDITION_MATRIX: readonly LegacyEditionRow[] = [
  {
    id: 'edition-classic-2d',
    edition: 'SNES / PS1 / WonderSwan Color',
    mysidiaPartySwap: false,
    caveOfTrials: false,
    lunarRuins: false,
    interlude: false,
    remake3dNgPlus: false,
    bestiarySummary: 'No in-game Bestiary (including PS1).',
    developersOffice:
      'Included in Japanese Super Famicom, PS1, and WonderSwan Color; cut from North American SNES.',
    uniqueHighlights:
      'Final 5 party members stay locked; PS1 adds FMV cutscenes and Memo Save.',
    bonusContentNote:
      'Classic story only — no Mysidia party switching, bonus dungeons, Interlude, or New Game+ superbosses.',
  },
  {
    id: 'edition-gba-advance',
    edition: 'GBA Advance (2005–2006)',
    mysidiaPartySwap: true,
    caveOfTrials: true,
    lunarRuins: true,
    interlude: false,
    remake3dNgPlus: false,
    bestiarySummary: 'In-game Bestiary (253 entries in North American GBA releases).',
    developersOffice: 'Included in Dwarven Castle.',
    uniqueHighlights:
      'Adds Music Player, Quicksave, Mysidia party switching, 8-floor Cave of Trials, and the Lunar Ruins postgame.',
    bonusContentNote:
      'Includes Mysidia party switching, Cave of Trials, and Lunar Ruins (no Interlude or 3D New Game+).',
  },
  {
    id: 'edition-psp-complete',
    edition: 'PSP Complete Collection (2011)',
    mysidiaPartySwap: true,
    caveOfTrials: true,
    lunarRuins: true,
    interlude: true,
    remake3dNgPlus: false,
    bestiarySummary:
      '259 FFIV entries plus 73 Interlude entries stored in shared System Data across all bundled games.',
    developersOffice:
      'Included in FFIV, plus a separate Developers’ Office variant on B10F of Interlude.',
    uniqueHighlights:
      'Bundles FFIV, the exclusive Interlude bridge story, and The After Years, plus Art Gallery, Auto-Battle, green cast-time bar, Data Install, and soundtrack toggle.',
    bonusContentNote:
      'Includes every GBA bonus dungeon plus the PSP-exclusive Interlude story (no 3D New Game+ Augments or 3D superbosses).',
  },
  {
    id: 'edition-3d-remake',
    edition: '3D Remake (DS / Mobile / Steam)',
    mysidiaPartySwap: false,
    caveOfTrials: false,
    lunarRuins: false,
    interlude: false,
    remake3dNgPlus: true,
    bestiarySummary:
      '200 entries (includes Mopingway #198, Geryon #199, and Proto-Babil #200).',
    developersOffice: 'Included in Dwarven Castle (Mopingway fight and Reach Augment).',
    uniqueHighlights:
      '3-cycle New Game+, customizable Augment abilities, Namingway sidequest, infinite arrows, Whyt (DS only), Normal/Hard difficulty (Mobile/Steam), and Geryon & Proto-Babil.',
    bonusContentNote:
      'Separate 3D bonus loop — final 5 stay locked, with no Cave of Trials, Lunar Ruins, or Interlude.',
  },
  {
    id: 'edition-pixel-remaster',
    edition: 'Pixel Remaster (2021–2023)',
    mysidiaPartySwap: false,
    caveOfTrials: false,
    lunarRuins: false,
    interlude: false,
    remake3dNgPlus: false,
    bestiarySummary: '197 entries, shared across save files.',
    developersOffice: 'Removed (replaced by a short memorial plaque).',
    uniqueHighlights:
      'Mini-maps, Auto-Battle, 0×–4× EXP/Gil boosts, infinite arrows, automatic gear unequip on departures, and boosted ~1.01% rare-drop odds.',
    bonusContentNote:
      'Pixel Remaster has NONE of these bonus modes: no Mysidia party switching, no Cave of Trials, no Lunar Ruins, no Interlude, and no 3D New Game+ superbosses.',
  },
];

export const MYSIDIA_PARTY_SWAP_RULES: MysidiaPartySwapRules = {
  title: 'Mysidia Party Switching (GBA Advance & PSP Complete Collection)',
  unlockTiming:
    'Unlocks right after you clear the Act 4 Awakened Colossus and return to the Lunar Whale. A message lets you know former allies are waiting in Mysidia.',
  spoilerUnlockTiming:
    'Unlocks right after you destroy the Giant of Babil and return to the Lunar Whale. A message lets you know former allies are waiting in Mysidia.',
  location:
    'Mysidia → Hall of Prayer → Crystal Chamber → Prayer Dais (walk north behind the Crystal Room).',
  lockedMember: 'Cecil (permanently locked in the active party)',
  returningReserves: ['Yang', 'Palom', 'Porom', 'Edward', 'Cid'],
  swappableMainMembers: ['Kain', 'Rosa', 'Rydia', 'Edge'],
  minimumTripsNote:
    'Plan on at least 2 trips to Cave of Trials to clear all 5 B8F boss pedestals, and at least 2 final-boss clears to open all 9 Lunar Ruins trial doors (Palom and Porom share one trial).',
  spoilerMinimumTripsNote:
    'Plan on at least 2 trips to Cave of Trials to clear all 5 B8F boss pedestals, and at least 2 Zeromus clears to open all 9 Lunar Ruins trial doors (Palom and Porom share one trial).',
  reserveExpFormula:
    'Inactive characters parked in Mysidia still earn full Party EXP (Battle EXP divided by the number of living, non-petrified active party members) without being counted in the split.',
  reserveExpWarning:
    'Because parked allies level up quietly in Mysidia, players optimizing Level 71–99 random stat rolls should check Mysidia regularly or manage who levels when.',
  equipmentWarning:
    'GBA and PSP do NOT automatically unequip leaving party members. Strip gear manually before mid-game story departures. Once Mysidia switching opens, pull spare gear from Fat Chocobo or restock in Tomra and the Feymarch before heading into Cave of Trials.',
};

export const GBA_PSP_VERSION_NOTES: readonly GbaPspVersionNote[] = [
  {
    id: 'note-gba-atb-glitch',
    version: 'GBA Advance',
    title: 'GBA ATB Turn-Order Glitch',
    summary:
      'High battle speed combined with rapid menu input gives your party extra turns (gauges can jump ahead around one-third full) while enemies act sluggishly. Timed abilities like Kain’s Jump or Yang’s Focus feel slower only because they run at normal speed.',
    tip: 'Lower Battle Speed in the config menu if you want closer-to-normal pacing.',
  },
  {
    id: 'note-yang-lv60-hp',
    version: 'GBA v1.0',
    title: 'Yang’s Level 60 HP Cap Bug',
    summary:
      'Yang stops gaining maximum HP past Level 60 on North American and Japanese v1.0 GBA cartridges. This bug is fixed in GBA JP v1.1, European (PAL) GBA, and PSP.',
    tip: 'On North American GBA, equip Yang with HP-friendly armor or Golden/Silver Apples if you bring him to endgame superbosses.',
  },
  {
    id: 'note-gba-nirvana-freeze',
    version: 'GBA v1.0',
    title: 'Lunar Ruins Doll House Nirvana Chest Freeze',
    summary:
      'Opening or equipping Porom’s Nirvana staff from the Doll House room in Lunar Ruins can freeze GBA v1.0 cartridges.',
    tip: 'Always save at the nearest Gateway floor before entering the Doll House on GBA.',
  },
  {
    id: 'note-gba-v10-quirks',
    version: 'GBA v1.0',
    title: 'Master Flan Targeting, Back-Row Weapons & Save-Menu Warning',
    summary:
      'In GBA v1.0, Flan Master (Master Flan) cannot be targeted until at least one flanking flan is defeated; back-row weapons lose their range protection (fixed in v1.1/PAL); Mystery Egg hatches skip Bestiary credit; and using Item → Order (moving a hero to an empty slot) → Item in a 1–4 person party can wipe saves.',
    tip: 'Exit the menu cleanly right after changing party Order on GBA, and clear flanking flans before targeting Flan Master.',
  },
  {
    id: 'note-psp-enhancements',
    version: 'PSP Complete Collection',
    title: 'PSP Cast-Time Bar, Naming Updates & Shared Bestiary',
    summary:
      'PSP adds a second green bar showing spell and skill cast time, Select-button Auto-Battle, Porom’s Cry updated to group Confuse, updated 3D-style names (such as Summon Book instead of Grimoire), and a shared Bestiary saved in System Data across FFIV, Interlude, and The After Years.',
    tip: 'Use our PSP / GBA North America alias tags below whenever an item or boss name differs between cartridges.',
  },
];

export const CAVE_OF_TRIALS_OVERVIEW: CaveOfTrialsOverview = {
  title: 'Cave of Trials (Mount Ordeals)',
  editions: ['GBA Advance', 'PSP Complete Collection'],
  unlock:
    'After clearing the Act 4 Awakened Colossus, visit Mysidia’s Prayer Dais and talk to the party-switching allies. A White Mage rushes in warning the Elder of dark clouds over Mount Ordeals.',
  spoilerUnlock:
    'After destroying the Giant of Babil, visit Mysidia’s Prayer Dais and talk to the party-switching allies. A White Mage rushes in warning the Elder of dark clouds over Mount Ordeals.',
  entrance:
    'Walk into Mount Ordeals — lightning strikes and blasts open a new doorway to the west on the very first screen.',
  floorCount: 8,
  chestCount: 21,
  pedestalCount: 5,
  escapeRule:
    'Teleport, Warp, and Emergency Exit are disabled inside Cave of Trials. Push through to B8F and step onto the right-hand warp circle to exit safely.',
  pedestalRule:
    'All 5 weapon pedestals on B8F require the matching character (Yang, Edward, Palom, Porom, or Cid) in your active party to start their guardian fight. B8F has zero random encounters, so rest with a Cottage on the left Save Circle between bosses.',
  localizationNote:
    'Several chests, rewards, and bosses were renamed between GBA North America and PSP — both versions are shown below.',
};

export const CAVE_OF_TRIALS_FLOORS: readonly CaveOfTrialsFloor[] = [
  {
    floor: 'B1F',
    chestCount: 2,
    chests: [
      { pspName: 'X-Potion' },
      {
        pspName: 'Red Jacket',
        wearer: 'Edward',
        effect: 'Fire resist; STR/AGI +15',
      },
    ],
    secretWallNote: 'Reach Red Jacket through a hidden passage in the east wall.',
  },
  {
    floor: 'B2F',
    chestCount: 3,
    chests: [
      { pspName: 'Remedy' },
      { pspName: 'Phoenix Down' },
      {
        pspName: 'Hypnocrown',
        gbaNaName: 'Coronet',
        wearer: 'Palom',
        effect: 'Toad/Mini/Pig immune; INT +10',
      },
    ],
    secretWallNote: 'Reach Hypnocrown (Coronet) through a secret wall in the southwest.',
  },
  {
    floor: 'B3F',
    chestCount: 3,
    chests: [
      {
        pspName: 'Cat-Ear Hood',
        gbaNaName: 'Cat Hood',
        wearer: 'Porom',
        effect: 'Ice resist; AGI +5',
      },
      { pspName: 'Remedy' },
      {
        pspName: 'White Tiger Mask',
        gbaNaName: 'Funny Mask',
        wearer: 'Yang',
        effect: 'Paralyze immune; STR +5',
      },
    ],
    secretWallNote:
      'Cat-Ear Hood (Cat Hood) sits behind an east secret passage; White Tiger Mask (Funny Mask) sits along the north wall.',
  },
  {
    floor: 'B4F',
    chestCount: 4,
    chests: [
      {
        pspName: 'Red Cap',
        wearer: 'Edward',
        effect: 'Fire resist; STA +10',
      },
      { pspName: 'Cottage' },
      { pspName: 'Siren' },
      {
        pspName: 'Brave Suit',
        gbaNaName: 'Courageous Suit',
        wearer: 'Yang',
        effect: 'Curse immune; STR/AGI/STA +10',
      },
    ],
    secretWallNote:
      'Red Cap is hidden behind the south wall; Brave Suit (Courageous Suit) is behind the east wall just before the stairs.',
  },
  {
    floor: 'B5F',
    chestCount: 4,
    chests: [
      { pspName: 'Siren' },
      { pspName: 'Remedy' },
      {
        pspName: 'Robe of Lords',
        gbaNaName: "Lord's Robe",
        wearer: 'Porom',
        effect: 'Fire/Ice/Lightning resist; STA/SPR +10',
      },
      {
        pspName: "Sage's Robe",
        wearer: 'Palom',
        effect: 'Silence immune; AGI/INT +10',
      },
    ],
    secretWallNote: 'Both robes hide behind slightly discolored shadow passages.',
  },
  {
    floor: 'B6F',
    chestCount: 3,
    chests: [
      {
        pspName: 'Grand Helm',
        wearer: 'Cid',
        effect: 'Lightning resist; AGI/SPR +5',
      },
      {
        pspName: 'Grand Armor',
        wearer: 'Cid',
        effect: 'Lightning resist; STA/SPR +15',
      },
      { pspName: 'Dry Ether' },
    ],
    secretWallNote: 'Both Grand pieces for Cid are tucked behind the northwest secret wall.',
  },
  {
    floor: 'B7F',
    chestCount: 2,
    chests: [{ pspName: 'Megalixir', quantity: 2 }],
    secretWallNote:
      'Take the left and right side staircases to grab both Megalixirs, then use the center path down to B8F.',
  },
  {
    floor: 'B8F',
    chestCount: 0,
    chests: [],
    secretWallNote:
      'No random encounters. Use the left Save Circle (and Cottages) between bosses, the right Warp Circle to leave, and bring each ally to claim their weapon pedestal.',
  },
];

export const GOLDEN_TOAD_FARM_CARD: GoldenToadFarmCard = {
  name: 'Golden Toad',
  pspBestiaryNo: 146,
  floors: 'B5F–B7F (rare random spawn, or guaranteed encounter with a Siren on B5F–B7F)',
  hp: 7777,
  exp: 65000,
  gil: 65000,
  defenses: 'Resists physical hits and absorbs Fire, Ice, Lightning, Dark, and Holy.',
  tactics:
    'Golden Toad casts Toad and flees quickly. Open immediately with Stop or an Hourglass (Palom or Edge), then finish it cleanly with two casts of Bahamut.',
  drops: 'Golden Apple (some GBA reports also list Golden Hourglass and Megalixir).',
};

export const CAVE_OF_TRIALS_BOSSES: readonly CaveOfTrialsBoss[] = [
  {
    id: 'cot-boss-storm-dragon',
    character: 'Yang',
    name: 'Storm Dragon',
    pspBestiaryNo: 228,
    gbaBestiaryNo: 222,
    hp: 40000,
    stats: { str: 139, def: 4, mag: 22, mdef: 33 },
    exp: 32000,
    gil: 0,
    weaknesses: ['Ice'],
    absorbs: ['Fire'],
    statusNote: 'Immune to all standard status ailments.',
    pedestalRewardPsp: 'Godhand',
    pedestalRewardGbaNa: 'Hand of the Gods',
    rewardEffect: 'STR/AGI/STA +15',
    tactics:
      'Hits with double physical strikes (700–1,000 damage), Tornado, and Maelstrom (drops the whole party to critical HP). Spam Blizzaga (up to 9,999 damage), Excalibur/physical hits, and Curaja every turn.',
  },
  {
    id: 'cot-boss-gigas-worm',
    character: 'Edward',
    name: 'Gigas Worm',
    pspBestiaryNo: 229,
    gbaBestiaryNo: 223,
    hp: 55000,
    stats: { str: 155, def: 4, mag: 34, mdef: 44 },
    exp: 32000,
    gil: 0,
    weaknesses: [],
    absorbs: [],
    statusNote: 'Immune to all standard status ailments.',
    pedestalRewardPsp: "Apollo's Harp",
    rewardEffect: 'STR/AGI/SPR +15; massive Attack jump for Edward',
    tactics:
      'Deals heavy physical hits (~1,500 damage), uses Vampire, and counters every hit it takes. Layer Blink, Protect, Haste, and steady Curaja while damaging it with physical attacks and Bahamut.',
  },
  {
    id: 'cot-boss-flan-master',
    character: 'Palom',
    name: 'Flan Master',
    gbaNaName: 'Master Flan',
    pspBestiaryNo: 230,
    gbaBestiaryNo: 224,
    hp: 35000,
    stats: { str: 130, def: 4, mag: 34, mdef: 38 },
    exp: 32000,
    gil: 0,
    weaknesses: [],
    absorbs: [],
    statusNote: 'Immune to all standard status ailments; permanent Reflect.',
    pedestalRewardPsp: "Triton's Dagger",
    rewardEffect: 'INT +15; casts Flood when used as an item',
    tactics:
      'Flanked by 2× Black Flan (1,357 HP) and 2× White Mousse (298 HP, Ice-weak). You cannot target the boss until at least 1 helper falls, yet killing all 4 triggers Re-Form to respawn them. Because Flan Master has permanent Reflect (bouncing Thundaga, Flare, and Drain off itself), use group Firaga, Quake, Titan, or Bahamut to knock out 3 helpers, leave 1 alive, and finish the boss with physicals.',
    versionCaveat:
      'PSP Bestiary lists STR 130 / MDEF 38; in GBA v1.0, Master Flan stays untargetable until flanking flans fall.',
  },
  {
    id: 'cot-boss-tyrannosaurus',
    character: 'Porom',
    name: 'Tyrannosaurus',
    gbaNaName: 'T-Rex',
    pspBestiaryNo: 231,
    gbaBestiaryNo: 225,
    hp: 60000,
    stats: { str: 148, def: 3, mag: 34, mdef: 54 },
    exp: 32000,
    gil: 0,
    weaknesses: [],
    absorbs: [],
    statusNote: 'Immune to all standard status ailments (NOT Undead).',
    pedestalRewardPsp: "Seraphim's Mace",
    rewardEffect: 'SPR +15; casts Esuna when used as an item',
    tactics:
      'Pre-cast Float on the whole party to completely negate Earthquake. Hits for ~1,000 physical damage and counters elemental spells with Flame, Ice Storm, or Lightning. Stick to non-elemental magic (Bahamut, Flare, Quake) alongside Haste, Blink, and Berserk on physical attackers.',
    versionCaveat:
      'Despite its look, it is NOT Undead (GBA Bestiary also mislabels its reptile type as Insect).',
  },
  {
    id: 'cot-boss-death-machine',
    character: 'Cid',
    name: 'Death Machine',
    gbaNaName: 'Death Mech',
    pspBestiaryNo: 232,
    gbaBestiaryNo: 226,
    hp: 50000,
    stats: { str: 135, def: 4, mag: 34, mdef: 54 },
    exp: 32000,
    gil: 0,
    weaknesses: [],
    absorbs: [],
    statusNote: 'Immune to all standard status ailments.',
    pedestalRewardPsp: "Thor's Hammer",
    rewardEffect: 'STR +15; casts Blitz when used as an item',
    tactics:
      'Slow turn speed, but Globe 199 and Laser instant-KO single targets while Piercing Laser and Flame hit the entire party. Keep Blink active, stay ready with Phoenix Downs, and burst it with Firaga/-ga spells and heavy physicals.',
  },
];

export const LUNAR_RUINS_OVERVIEW: LunarRuinsOverview = {
  title: 'Lunar Ruins (Red Moon Postgame)',
  editions: ['GBA Advance', 'PSP Complete Collection'],
  unlock: 'Beat the final boss and load the clear save file.',
  spoilerUnlock: 'Defeat Zeromus and load the clear save file.',
  trialDoorUnlockRule:
    'Each character’s trial door only opens after you defeat the final boss with that character in your active party. Because Cecil is locked and bringing either Palom or Porom unlocks their shared trial, you need at least 2 final-boss clears to open all 9 doors (for example, main 5 first, then Cecil + Yang + Cid + Edward + Porom).',
  spoilerTrialDoorUnlockRule:
    'Each character’s trial door only opens after you defeat Zeromus with that character in your active party. Because Cecil is locked and bringing either Palom or Porom unlocks their shared trial, you need at least 2 Zeromus clears to open all 9 doors (for example, main 5 first, then Cecil + Yang + Cid + Edward + Porom).',
  location:
    'Enter the Stone Face (Moai) on the Red Moon, located northeast of the Crystal Palace (about three seconds north and two seconds east — NOT south).',
  floorSets: 10,
  traversableMaps: 41,
  totalMapsWithTrialInteriors: 50,
  floorStructureSummary:
    '10 fixed sets totaling 41 traversable maps (50 if counting the 9 trial interiors): 1 Entrance floor, 9 sets of 3 randomized normal floors plus 1 Gateway/Trial floor, and a final set of 3 randomized floors leading into the Final Trial floor. Every Gateway floor includes a Save Point, an Exit Warp (leaving restarts from the top), the Trial Door, and stairs down.',
  reentryRule:
    'You can carry only 1 copy of each Lunar Summon Book (GBA: Grimoire) at a time. To re-enter a cleared trial for another book or its second-clear item, use that Summon Book in battle, exit the Lunar Ruins, and re-enter.',
  notableRandomFloors: [
    {
      name: 'Floors of Remembrance',
      detail:
        'Remixed classic dungeons holding rare treasures: Caesar’s Plate at Mount Ordeals Summit, Mutsunokami in the Act 4 Colossus chest, Dragoon Plate in Sealed Cave, Hog Call (GBA: Piggy’s Stick) in Chocobo Forest, and Dragon Claw in Sylph Cave.',
      spoilerDetail:
        'Remixed classic dungeons holding rare treasures: Caesar’s Plate at Mount Ordeals Summit, Mutsunokami in the Giant of Babil chest, Dragoon Plate in Sealed Cave, Hog Call (GBA: Piggy’s Stick) in Chocobo Forest, and Dragon Claw in Sylph Cave.',
    },
    {
      name: 'Villages of the Moon',
      detail:
        'Two ultra-expensive lunar shops selling Assassin Dagger (420,000 Gil), Tiger Fangs (450,000 Gil), Gigant Axe (480,000 Gil), Maximillian (520,000 Gil), and Megalixir (650,000 Gil).',
    },
    {
      name: 'Sylph Shrines, Flan Floors & Puzzle Rooms',
      detail:
        'Random stops include Sylph healing shrines, magic-resistant Flan floors, Quiz / Red & Blue Door rooms, Platinum Toad (Ribbon) rooms, and Proto Deathmask / Vishnu Vest treasure rooms.',
    },
    {
      name: 'Doll House (GBA v1.0 Freeze Warning!)',
      detail:
        'Defeat 3× Grudge Puppet (18,929 HP, weak to Odin) and Death Puppet (60,702 HP) to spawn Porom’s Nirvana chest. Save at a Gateway floor first on GBA v1.0 because opening or equipping Nirvana can freeze the cartridge.',
    },
    {
      name: 'Looping Teleporter Room',
      detail:
        'A Serpent-Road-style looping fork that traps players who pick the same branch twice — alternate directions to break the loop.',
    },
    {
      name: 'Brachioraidos Random Floor',
      detail:
        'Optional Dragon superboss floor near the bottom sets. An old man warns you at the entrance; dodge the field sprite to skip, and expect it to appear randomly rather than on every run.',
    },
  ],
};

export const LUNAR_RUINS_TRIALS: readonly LunarRuinsTrial[] = [
  {
    order: 1,
    characters: ['Yang'],
    bossName: 'Lunar Titan',
    objective:
      'Fight 6 waves of 8 monks (2 waves of 8 Soldier/Monk Warriors [6,000 HP], 2 waves of 8 Super Monks [8,000 HP], and 2 waves of 8 Drillmasters/Master Instructors [10,000 HP] — all weak to Fire).',
    primaryRewardPsp: 'Martial Armlet',
    primaryRewardGbaNa: 'Discipline Armlet',
    rewardEffect: 'Upgrades Focus/Power into Deadly (3× Attack instead of 2×).',
    secondClearBonusPsp: 'Silver Apple',
    summonBookCode: 'LT',
    summonBookEffect:
      'Summons Lunar Titan for 9,999 damage; inflicts Mini (100%) on the True Lunar Final Boss (EG).',
    spoilerSummonBookEffect:
      'Summons Lunar Titan for 9,999 damage; inflicts Mini (100%) on Zeromus EG.',
  },
  {
    order: 2,
    characters: ['Edward'],
    bossName: 'Lunar Shiva',
    objective:
      'Explore a frozen Damcyan illusion: equip Requiem Harp, defeat each Specter (23,511 HP), and use Sing (Requiem) to lay all souls to rest across the castle and underground waterway.',
    primaryRewardPsp: 'Harmony Ring',
    primaryRewardGbaNa: 'Harmonious Ring',
    rewardEffect: 'Upgrades Sing into Chant (casts Protect and Shell on the whole party).',
    secondClearBonusPsp: 'Gold Hourglass',
    summonBookCode: 'LS',
    summonBookEffect: 'Summons Lunar Shiva in battle.',
  },
  {
    order: 3,
    characters: ['Rydia'],
    bossName: 'Lunar Dragon',
    objective:
      'Inside a Mist cave illusion, Rydia reverts to a child and temporarily loses 4 summons. Defeat Titan (75,000 HP), Ifrit (70,000 HP, Ice-weak), Shiva (64,000 HP, Fire-weak), and Ramuh (60,000 HP).',
    primaryRewardPsp: 'Mist Ring',
    rewardEffect: 'Boosts Mist Dragon summon damage and grants party-wide Blink.',
    secondClearBonusPsp: 'Soma Drop',
    summonBookCode: 'LD',
    summonBookEffect:
      'Summons Lunar Dragon; inflicts Toad (100%) on the True Lunar Final Boss (EG), dropping its Attack and Defense to 1 and blocking skills.',
    spoilerSummonBookEffect:
      'Summons Lunar Dragon; inflicts Toad (100%) on Zeromus EG, dropping its Attack and Defense to 1 and blocking skills.',
    orderOrVersionCaveat:
      'Watch out for a known summon-list bug affecting the bottom-right summon slot during Rydia’s trial; some GBA guides also list Ramuh as Fire-weak while others list no weakness.',
  },
  {
    order: 4,
    characters: ['Cecil'],
    bossName: 'Lunar Odin',
    objective:
      'Inside the Castle of Virtue, pass 5 randomly picked Light-Ascended Knight virtue tests out of 11 (confess the broken vase, wait patiently guarding a chest, stop pig bullies, help soldiers vs. Giant Warriors, stay still on guard, leave a Megalixir on the mountain, save a drowning kid, refuse a Bandit [14,651 HP], leave a sleeping man’s chest alone, gather 5 chocobos, or spare a Goblin).',
    spoilerObjective:
      'Inside the Castle of Virtue, pass 5 randomly picked Paladin virtue tests out of 11 (confess the broken vase, wait patiently guarding a chest, stop pig bullies, help soldiers vs. Giant Warriors, stay still on guard, leave a Megalixir on the mountain, save a drowning kid, refuse a Bandit [14,651 HP], leave a sleeping man’s chest alone, gather 5 chocobos, or spare a Goblin).',
    primaryRewardPsp: 'Lightbringer',
    rewardEffect:
      'Graded by tests passed: 0 Scrap Metal, 1 Dark Sword, 2 Shadowblade, 3 Excalipoor/Caliburn, 4 Index Finger/Flandango, 5 Lightbringer (casts Holy on hit).',
    secondClearBonusPsp: 'Lunar Curtain',
    summonBookCode: 'LO',
    summonBookEffect: 'Summons Lunar Odin in battle.',
  },
  {
    order: 5,
    characters: ['Rosa'],
    bossName: 'Lunar Asura',
    objective:
      'Timed ruined-town rescue: heal every injured villager while skipping 4 disguised Metamorpha (21,231 HP). Rescue all 14 villagers (13 after the opening NPC in some GBA counts) for the top prize.',
    primaryRewardPsp: 'White Ring',
    rewardEffect:
      'Graded by rescues (0–1 Nothing, 2–4 X-Potion, 5–7 Dry Ether, 8–10 Elixir, 11–12 Megalixir, all 13/14 White Ring: upgrades Pray into Miracle — 50% Cura or 50% Curaga + Esuna).',
    secondClearBonusPsp: 'Perseus Arrow (×10 on PSP; ×1 in some GBA reports)',
    summonBookCode: 'LA',
    summonBookEffect:
      'Summons Lunar Asura; inflicts Poison on the True Lunar Final Boss (EG) (minimal damage).',
    spoilerSummonBookEffect:
      'Summons Lunar Asura; inflicts Poison on Zeromus EG (minimal damage).',
  },
  {
    order: 6,
    characters: ['Edge'],
    bossName: 'Lunar Ifrit',
    objective:
      'Work through a trap-filled castle labyrinth with hidden passages, switches, cracked falling floors, lava hazards, and Palace Guards (10,633 HP, weak to Break/Stone, drop Keys).',
    primaryRewardPsp: "Hanzo's Gloves",
    primaryRewardGbaNa: 'Hanzo Gloves',
    rewardEffect:
      'Upgrades Steal into Plunder (attacks while stealing at higher odds; boosts Magic Defense and Magic Evasion).',
    secondClearBonusPsp: 'Lustful Lali-Ho',
    secondClearBonusGbaNa: 'Magazine',
    summonBookCode: 'LI',
    summonBookEffect:
      'Summons Lunar Ifrit; inflicts Stop (100%) on the True Lunar Final Boss (EG).',
    spoilerSummonBookEffect:
      'Summons Lunar Ifrit; inflicts Stop (100%) on Zeromus EG.',
  },
  {
    order: 7,
    characters: ['Kain'],
    bossName: 'Lunar Bahamut',
    objective:
      'Solo trial! Investigate a 4-day Baron murder mystery leading to the Devil’s Road mirror room. Answer "NO" to Dark Kain (answering "YES" ends the trial permanently with no prize!), then defeat Dark Kain and Lunar Bahamut.',
    primaryRewardPsp: "Abel's Lance + Dragoon Gloves",
    rewardEffect:
      'Abel’s Lance randomly casts Tornado (even bypassing immunity on superbosses!), and Dragoon Gloves upgrade Jump into Double Jump.',
    secondClearBonusPsp: 'Megalixir',
    summonBookCode: 'LB',
    summonBookEffect: 'Summons Lunar Bahamut in battle.',
    orderOrVersionCaveat:
      'PSP and most GBA guides place Kain’s trial 7th and Cid’s 8th; a few older GBA guides list Cid 7th and Kain 8th. Put Kain in the back row on GBA v1.0.',
  },
  {
    order: 8,
    characters: ['Cid'],
    bossName: 'Lunar Ramuh',
    objective:
      'Timed Enterprise ferry run across 5 legs with Sight and Dwarven Bread disabled: Mysidia (1:30), Troia (1:00), Fabul (0:45 — 0:40 in some GBA guides), Kaipo (0:35), and Agart (0:30).',
    primaryRewardPsp: 'Flare Sledgehammer',
    primaryRewardGbaNa: 'Fiery Hammer',
    rewardEffect:
      'Awarded only if all 5 legs beat the clock. Fire-elemental hammer that randomly casts Flare, adds +15 STR/STA/INT/SPR, and deals bonus damage to mechanical foes.',
    secondClearBonusPsp: 'Stardust',
    summonBookCode: 'LR',
    summonBookEffect:
      'Summons Lunar Ramuh; inflicts Silence on the True Lunar Final Boss (EG) (warning: Silence triggers more physical attacks!).',
    spoilerSummonBookEffect:
      'Summons Lunar Ramuh; inflicts Silence on Zeromus EG (warning: Silence triggers more physical attacks!).',
    orderOrVersionCaveat:
      'PSP and most GBA guides place Cid’s trial 8th right after Kain; some older GBA guides list Cid 7th and Kain 8th.',
  },
  {
    order: 9,
    characters: ['Palom', 'Porom'],
    bossName: 'Lunar Leviathan',
    objective:
      'Requires BOTH twins in your active party. Swap between them with L/R across linked mazes using Mini, Float, Toad, and Pig status panels, cracked floors, and shared switches.',
    primaryRewardPsp: 'Twin Stars (×2)',
    rewardEffect:
      'Equip both twins to cast Double-Meteor (GBA: Twin Meteor) via the Twin command.',
    secondClearBonusPsp: 'Golden Apple + Silver Apple',
    summonBookCode: 'LL',
    summonBookEffect:
      'Summons Lunar Leviathan; inflicts Slow (100%) on the True Lunar Final Boss (EG).',
    spoilerSummonBookEffect:
      'Summons Lunar Leviathan; inflicts Slow (100%) on Zeromus EG.',
  },
];

export const LUNAR_SUMMON_BOSSES: readonly LunarSummonBoss[] = [
  {
    id: 'lunar-summon-bahamut',
    name: 'Lunar Bahamut',
    trialOwner: 'Kain (solo)',
    pspBestiaryNo: 250,
    gbaBestiaryNo: 244,
    hp: 50000,
    stats: { str: 213, def: 2, mag: 18, mdef: 24 },
    exp: 65000,
    gil: 65000,
    weaknesses: [],
    absorbs: [],
    guaranteedDrop: 'Summon Book LB / Grimoire LB (100%)',
    tactics:
      'Uses a shortened 3-2-1 Megaflare countdown and counters every attack with 2 physical hits. Bounce Megaflare with Lunar or Light Curtains plus Hermes Shoes, or time Jump between 2 and 1.',
    versionCaveat:
      'PSP and GBA Bestiaries list no elemental weakness (one older GBA guide claims Ice/Water weakness).',
  },
  {
    id: 'lunar-summon-leviathan',
    name: 'Lunar Leviathan',
    trialOwner: 'Palom & Porom',
    pspBestiaryNo: 251,
    gbaBestiaryNo: 245,
    hp: 135000,
    stats: { str: 205, def: 3, mag: 38, mdef: 51 },
    exp: 65000,
    gil: 65000,
    weaknesses: ['Lightning'],
    absorbs: [],
    guaranteedDrop: 'Summon Book LL / Grimoire LL (100%)',
    tactics:
      'Opens with Tidal Wave (1,300–2,100 damage) and mixes Blizzaga, Maelstrom, and Entangle. Spam Thundaga and Curaja.',
  },
  {
    id: 'lunar-summon-odin',
    name: 'Lunar Odin',
    trialOwner: 'Cecil',
    pspBestiaryNo: 252,
    gbaBestiaryNo: 246,
    hp: 95000,
    stats: { str: 191, def: 2, mag: 95, mdef: 48 },
    exp: 65000,
    gil: 65000,
    weaknesses: ['Lightning'],
    absorbs: [],
    guaranteedDrop: 'Summon Book LO / Grimoire LO (100%)',
    tactics:
      'Uses fast Zantetsuken (~3,000 party damage), Holy, and Haste. Scripted kill: cast Slow, hit him with Lightning, and survive to turn 8 — lightning courses through Odin for an automatic KO!',
    versionCaveat:
      'PSP Bestiary lists 65,000 EXP / 65,000 Gil and STR 191 / DEF 2 / MAG 95 / MDEF 48 (one GBA guide prints 45,000 EXP / 50,000 Gil).',
  },
  {
    id: 'lunar-summon-asura',
    name: 'Lunar Asura',
    trialOwner: 'Rosa',
    pspBestiaryNo: 253,
    gbaBestiaryNo: 247,
    hp: 130000,
    stats: { str: 183, def: 3, mag: 55, mdef: 40 },
    exp: 65000,
    gil: 65000,
    weaknesses: [],
    absorbs: [],
    guaranteedDrop: 'Summon Book LA / Grimoire LA (100%)',
    tactics:
      'Spams -ga spells and Restore (9,999 HP), counters physicals with spells/statuses, and counters magic with Object/Globe 199. Put Reflect on your own party so her spells bounce right back.',
  },
  {
    id: 'lunar-summon-titan',
    name: 'Lunar Titan',
    trialOwner: 'Yang',
    pspBestiaryNo: 254,
    gbaBestiaryNo: 248,
    hp: 120000,
    stats: { str: 196, def: 2, mag: 35, mdef: 37 },
    exp: 65000,
    gil: 65000,
    weaknesses: [],
    absorbs: [],
    guaranteedDrop: 'Summon Book LT / Grimoire LT (100%)',
    tactics:
      'Pre-cast Float to nullify Earthquake, watch for Stone/Gradual Petrify Gaze, and revive quickly after Crush (instant KO).',
  },
  {
    id: 'lunar-summon-dragon',
    name: 'Lunar Dragon',
    trialOwner: 'Rydia',
    pspBestiaryNo: 255,
    gbaBestiaryNo: 249,
    hp: 105000,
    stats: { str: 180, def: 2, mag: 254, mdef: 44 },
    exp: 65000,
    gil: 65000,
    weaknesses: [],
    absorbs: ['Holy'],
    guaranteedDrop: 'Summon Book LD / Grimoire LD (100%)',
    tactics:
      'Shifts into Mist form (counters attacks with Cold Mist) and uses Poison Gas, Slow, and Restore (9,999 HP). Unequip Lightbringer or any Holy gear and lean on Bahamut and non-elemental physicals.',
  },
  {
    id: 'lunar-summon-ifrit',
    name: 'Lunar Ifrit',
    trialOwner: 'Edge',
    pspBestiaryNo: 256,
    gbaBestiaryNo: 250,
    hp: 110000,
    stats: { str: 198, def: 2, mag: 40, mdef: 35 },
    exp: 65000,
    gil: 65000,
    weaknesses: ['Ice'],
    absorbs: ['Fire'],
    guaranteedDrop: 'Summon Book LI / Grimoire LI (100%)',
    tactics:
      'Uses Flame, Inferno, Fira, and Firaga; counters Ice with Glare/Inferno and counters physical hits. Slow him first, then burn him down with Bahamut and physicals (or Blizzaga with steady Curaja support).',
    versionCaveat:
      'Confirmed at 110,000 HP across PSP and GBA Bestiaries (one older GBA walkthrough lists 130,000 HP).',
  },
  {
    id: 'lunar-summon-ramuh',
    name: 'Lunar Ramuh',
    trialOwner: 'Cid',
    pspBestiaryNo: 257,
    gbaBestiaryNo: 251,
    hp: 90000,
    stats: { str: 178, def: 2, mag: 44, mdef: 48 },
    exp: 65000,
    gil: 65000,
    weaknesses: [],
    absorbs: ['Lightning'],
    guaranteedDrop: 'Summon Book LR / Grimoire LR (100%)',
    tactics:
      'Casts Lightning, Thundaga, and Blitz; counters physicals with Thundaga and magic with Blitz. Stick to non-elemental heavy hitters like Bahamut, Yang’s Deadly, and Flare.',
  },
  {
    id: 'lunar-summon-shiva',
    name: 'Lunar Shiva',
    trialOwner: 'Edward',
    pspBestiaryNo: 258,
    gbaBestiaryNo: 252,
    hp: 100000,
    stats: { str: 173, def: 2, mag: 36, mdef: 55 },
    exp: 65000,
    gil: 65000,
    weaknesses: ['Fire'],
    absorbs: ['Ice'],
    guaranteedDrop: 'Summon Book LS / Grimoire LS (100%)',
    tactics:
      'Uses Ice Storm, Blizzaga, and Blaze; counters magic by casting Blizzaga on herself to heal (~2,700 HP). Overwhelm her with Firaga, physical hits, and Yang’s Deadly.',
  },
];

export const BRACHIORAIDOS_BOSS: BrachioraidosBoss = {
  id: 'boss-brachioraidos',
  name: 'Brachioraidos',
  pspBestiaryNo: 191,
  gbaBestiaryNo: 188,
  hp: 180000,
  creatureType:
    'Dragon (takes 4× damage from Dragon-slaying weapons and deals ¼ damage against Dragon armor)',
  stats: { str: 225, def: 5, mag: 212, mdef: 125 },
  exp: 65000,
  gil: 65000,
  weaknesses: [],
  absorbs: [],
  statusNote: 'Immune to all standard status ailments.',
  location:
    'Random lower floor of Lunar Ruins (commonly near the final set after Palom & Porom’s trial). An old man warns you at the floor entrance; steer clear of the field sprite(s) to skip. Not guaranteed to spawn every run.',
  phases: [
    {
      name: 'Phase 1 — Physical Phase (Opening)',
      detail:
        'Inferno (heavy Fire AoE that one-shots without resist) → 1× physical → 2× physical → Inferno → 2× physical → Countdown 3-2-1 → Megaflare → repeats. Attacking during the countdown shifts phases (physicals enter Magic Phase, magic enters Status Phase; some releases also counter countdown attacks with Globe 199 or self-Reflect -aga spells).',
    },
    {
      name: 'Phase 2 — Magic Phase',
      detail:
        'Doublecasts Protect + Reflect on itself, bounces triple Firaga/Blizzaga/Thundaga off itself, clears party buffs with Black Hole, then triplecasts Bio/Holy/Flare and -aga spells before counting down. Using any Summon here triggers Object/Globe 199 counters on every hit.',
    },
    {
      name: 'Phase 3 — Status Phase',
      detail:
        'Uses Cursed Elegy (Slow), Maelstrom (single-digit HP), party Toad, Bio, and self-bounced Confuse/Berserk/Break before counting down, countering every hit with Restore (9,999 HP).',
    },
  ],
  recommendedParty:
    'Cecil (Cursed Ring + Dragon Armor to absorb Inferno and Cover allies), Rosa, Porom, Kain (Abel’s Lance), plus Yang or Edge.',
  reflectStrategy:
    'Reflect-Megaflare Lock: Stop attacking right after the second Inferno when the 3-2-1 countdown starts, put Reflect on the whole party so Megaflare bounces back onto Brachioraidos, and keep it locked in its tame Physical Phase while Kain uses Double Jump and Rosa/Porom rotate Curaja, Full-Life, and Megalixirs.',
  abelsLanceStrategy:
    'Abel’s Lance Tornado Bypass: Although Brachioraidos is normally immune to Tornado, the added Tornado spell from Kain’s Abel’s Lance bypasses that immunity and can instant-KO it.',
  reward:
    'Hero’s Shield (100% guaranteed drop, farmable on repeat runs) — equippable by all 10 party members including mages, delivering huge Defense/Evasion boosts and turning resisted elements into absorption.',
};

export const LUNAR_FINAL_SUPERBOSS: LunarFinalSuperboss = {
  id: 'boss-lunar-final-eg',
  name: 'True Lunar Final Boss (EG)',
  spoilerName: 'Zeromus EG',
  pspBestiaryNo: 259,
  gbaBestiaryNo: 253,
  hp: 200000,
  stats: { str: 225, def: 3, mag: 45, mdef: 202 },
  exp: 0,
  gil: 0,
  expGilCaveat:
    'PSP Bestiary and most GBA guides list 0 EXP and 0 Gil (one North American GBA walkthrough prints 65,000 EXP and 65,000 Gil).',
  weaknesses: [],
  absorbs: [],
  statusNote: 'Immune to standard status ailments (vulnerable to Lunar Summon Books!).',
  location:
    'Fixed Final Trial floor at the very bottom of Lunar Ruins, with a Save Point directly south of the boss room.',
  spoilerLocation:
    'Fixed Final Trial floor at the very bottom of Lunar Ruins (styled after the Lunar Subterrane final chamber), with a Save Point directly south of the boss room.',
  phases: [
    {
      name: 'Phase 1',
      detail:
        'Loops Big Bang → Toad + Mini combo → Whirl/Tornado → Flare → Drain → Osmose → Earthquake/Lightning/Flame triple combo. Counters Black and White Magic with self-Reflect plus a physical strike.',
    },
    {
      name: 'Phase 2 (Low HP)',
      detail:
        'Loops Tidal Wave/Tornado combo → 2-hit physical → 5-hit physical → Fira/Blizzara/Thundara combo → Black Hole. Counters any hit with Absorb/Leech, bypassing Reflect.',
    },
    {
      name: 'Near-Death (Under ~10,000 HP)',
      detail:
        'Can unleash a 10-hit physical flurry (~8,000–9,000 damage, often aimed at Cecil).',
    },
  ],
  summonBookEffects: [
    { code: 'LI', summonName: 'Lunar Ifrit', effect: '100% Stop — freezes the boss completely.' },
    {
      code: 'LD',
      summonName: 'Lunar Dragon',
      effect: '100% Toad — drops Attack and Defense to 1 and disables skills.',
    },
    { code: 'LT', summonName: 'Lunar Titan', effect: '100% Mini — weakens physical strikes.' },
    { code: 'LL', summonName: 'Lunar Leviathan', effect: '100% Slow — eases healing pressure.' },
    { code: 'LA', summonName: 'Lunar Asura', effect: 'Poison (very minor damage).' },
    {
      code: 'LR',
      summonName: 'Lunar Ramuh',
      effect: 'Silence — avoid using casually because it pushes the boss into faster physicals!',
    },
  ],
  standardStrategy:
    'Unequip added-spell weapons (except Kain’s Abel’s Lance) so procs do not bounce off Reflect. Cast Float against Earthquake, use Cecil, Yang (Deadly), Kain (Double Jump), Edge (Fuma Shuriken), and Rosa or Porom on Curaja duty, or bypass Reflect with Meteor and Bahamut.',
  cheeseStrategy:
    'Use Summon Book LI (Stop) or LD (Toad) to lock the boss down effortlessly. Kain’s Abel’s Lance Tornado proc can also instant-KO this fight.',
  reward:
    'Drops NO item and NO Summon Book/Grimoire! Defeating it awards only its Bestiary entry (#259 on PSP / #253 on GBA) and activates the exit teleporter back to the Lunar Surface.',
};

export const INTERLUDE_OVERVIEW: InterludeOverview = {
  title: 'Final Fantasy IV -Interlude-',
  edition: 'PSP Complete Collection exclusive (2011)',
  storyPlacement:
    'Set about 1 year after FFIV, bridging the original adventure directly into Final Fantasy IV: The After Years (ending with Ursula’s birth, Rosa’s big reveal, and Kain hearing a voice on Mount Ordeals).',
  access:
    'Independently selectable from the PSP Complete Collection main menu — no FFIV clear save is required.',
  playtime: 'Roughly 2 to 4 hours.',
  bestiaryCount: 73,
  playableRoster: [
    'Cecil',
    'Rosa',
    'Rydia',
    'Yang',
    'Cid',
    'Palom',
    'Porom',
    'Edge',
    'Monk A (temporary)',
    'Monk B (temporary)',
  ],
  linearityWarning:
    'Interlude is strictly linear: NPCs fly the airship and you cannot return to earlier areas. Note that the Village of Mist does NOT appear in Interlude.',
  developersOfficeNote:
    'Talk to the Hummingway on Tower of Babil B10F to enter an optional Interlude-only Developers’ Office with a different staff layout and a club that trades a Golden Apple for Lustful Lali-Ho.',
  completionRewards:
    'Clearing credits saves clear data; finishing Interlude with 100% Bestiary unlocks shared Art Gallery illustrations 005–006, 010, 075, and 114–118.',
};

export const INTERLUDE_STOPS: readonly InterludeStop[] = [
  {
    order: 1,
    location: 'Baron Castle',
    summary: 'Opening celebration and dream sequence one year after the main story.',
  },
  {
    order: 2,
    location: 'The Feymarch',
    summary: 'Check on Rydia and Asura in the underground land of summons.',
  },
  {
    order: 3,
    location: 'Damcyan Castle',
    summary: 'Attend Edward’s reconstruction ceremony and catch up with returning allies.',
  },
  {
    order: 4,
    location: 'Mount Hobs',
    summary: 'Rescue Yang’s monks (Monk A and Monk B temporarily join) and defeat Dad Bomb.',
  },
  {
    order: 5,
    location: 'Fabul Castle / Falcon',
    summary: 'Celebrate Ursula’s birth as Cid, Palom, Porom, and Luca arrive aboard the Falcon.',
  },
  {
    order: 6,
    location: 'Sealed Cave',
    summary: 'Investigate the Dark Crystal, beat Demon Wall, and find Rydia collapsed inside.',
    keyWarning:
      'Log Trap Door spawns (Yellow Dragon and Chimera Brain) and Gigas Gator before leaving — no backtracking!',
  },
  {
    order: 7,
    location: 'Cave of Eblan / Tower of Babil',
    summary:
      'Play Edge’s solo Cave of Eblan run, climb the Underworld Tower of Babil, visit the optional B10F Developers’ Office, defeat Deus Ex Machina, survive the 4-Eidolon gauntlet, and clear the climax.',
    keyWarning:
      'Log the rare golem during Edge’s solo Cave of Eblan segment and visit the B10F Hummingway before finishing the summit.',
  },
];

export const INTERLUDE_BOSSES: readonly InterludeBoss[] = [
  {
    id: 'interlude-dad-bomb',
    name: 'Dad Bomb',
    bestiaryNo: 63,
    hp: 12200,
    location: 'Mount Hobs',
    weaknesses: ['Dark'],
    tactics:
      'Hit hard with Dark attacks and steady healing while Monk A and Monk B back up the party; finish it quickly before bomb blasts mount up.',
  },
  {
    id: 'interlude-demon-wall',
    name: 'Demon Wall',
    bestiaryNo: 61,
    location: 'Sealed Cave',
    weaknesses: [],
    tactics:
      'Classic advancing-wall DPS race: open with Slow, Haste your physical attackers, and burn it down before Crush wipes the party.',
  },
  {
    id: 'interlude-deus-ex-machina',
    name: 'Deus Ex Machina',
    bestiaryNo: 69,
    location: 'Tower of Babil (Cannon Room)',
    weaknesses: [],
    tactics:
      'Merged cannon-room guards fought as Edge joins (preceded by Frostbeast2 #64, Green Dragon #65, Flamehound2 #66, Tunneler2 #67, and Android Soldier #68). Keep party HP topped off and focus steady damage.',
  },
  {
    id: 'interlude-shiva',
    name: 'Shiva (Gauntlet 1 of 4)',
    bestiaryNo: 70,
    hp: 12800,
    location: 'Tower of Babil Summit',
    weaknesses: ['Fire'],
    gauntletOrder: 1,
    tactics:
      'First of 4 back-to-back Eidolon fights with no free breaks. Spam Firaga and keep HP/MP healthy for Ramuh next.',
  },
  {
    id: 'interlude-ramuh',
    name: 'Ramuh (Gauntlet 2 of 4)',
    bestiaryNo: 71,
    hp: 12000,
    location: 'Tower of Babil Summit',
    weaknesses: [],
    gauntletOrder: 2,
    tactics:
      'Second consecutive fight. Use non-elemental heavy attacks and heals while saving MP for Ifrit and Titan.',
  },
  {
    id: 'interlude-ifrit',
    name: 'Ifrit (Gauntlet 3 of 4)',
    bestiaryNo: 72,
    hp: 14000,
    location: 'Tower of Babil Summit',
    weaknesses: ['Ice'],
    gauntletOrder: 3,
    tactics:
      'Third consecutive fight. Hit hard with Blizzaga and consider pre-casting Float before finishing so Titan’s Earthquake cannot catch you off guard.',
  },
  {
    id: 'interlude-titan',
    name: 'Titan (Gauntlet 4 of 4)',
    bestiaryNo: 73,
    hp: 15000,
    location: 'Tower of Babil Summit',
    weaknesses: [],
    gauntletOrder: 4,
    tactics:
      'Fourth consecutive fight. Keep Float up to negate Earthquake and heal up before delivering the final blow.',
  },
  {
    id: 'interlude-final-boss',
    name: 'Mysterious Imposter (Final Boss)',
    spoilerName: 'Rydia? (Maenad)',
    location: 'Tower of Babil Summit',
    weaknesses: [],
    tactics:
      'Climactic story encounter immediately after the 4-Eidolon gauntlet (unnumbered in the 73-entry Bestiary). Stabilize HP/MP and weather the scripted finale.',
    spoilerTactics:
      'Climactic clash against the Maenad imposter disguised as Rydia immediately after the 4-Eidolon gauntlet (unnumbered in the 73-entry Bestiary).',
  },
];

export const INTERLUDE_MISSABLES: readonly InterludeMissable[] = [
  {
    id: 'interlude-miss-bestiary',
    title: 'All 73 Bestiary Entries (Zero Backtracking)',
    detail:
      'Bestiary progress saves into shared PSP System Data, but because Interlude never lets you fly back to finished stops, any missed enemy requires a quick second run.',
  },
  {
    id: 'interlude-miss-trap-doors',
    title: 'Sealed Cave Trap Door Spawns (Yellow Dragon & Chimera Brain)',
    detail:
      'Let Trap Doors summon Yellow Dragon and Chimera Brain before destroying them, or both entries vanish once you leave Sealed Cave.',
  },
  {
    id: 'interlude-miss-gigas-gator',
    title: 'Gigas Gator',
    detail:
      'Uncommon mid-game encounter that is easy to skip if you rush through dungeons — hunt it down before moving on.',
  },
  {
    id: 'interlude-miss-edge-eblan',
    title: 'Edge’s Solo Cave of Eblan Rare Golem',
    detail:
      'Spend a few extra battles during Edge’s solo Cave of Eblan segment to log its rare golem before climbing Tower of Babil.',
  },
  {
    id: 'interlude-miss-dev-office',
    title: 'Tower of Babil B10F Developers’ Office',
    detail:
      'Speak to the Hummingway on B10F before clearing the summit to visit Interlude’s unique Developers’ Office (including the Miu-P club Golden Apple trade for Lustful Lali-Ho).',
  },
  {
    id: 'interlude-miss-art-gallery',
    title: 'Shared Art Gallery Unlocks',
    detail:
      'Clearing Interlude and completing all 73 Bestiary entries unlocks Art Gallery pieces 005–006, 010, 075, and 114–118.',
  },
];

export const REMAKE_3D_NG_RULES: Remake3DNgRules = {
  title: '3D Remake New Game+ Rules (DS / Mobile / Steam)',
  maxPlaythroughs: 3,
  cycleCapNote:
    'One save file supports a maximum of 3 playthroughs. Finishing Playthrough 3 gives no clear-save prompt, so Playthrough 4 is impossible.',
  appleHoardingRule:
    'Hoard every Golden Apple, Silver Apple, and Soma Drop until Playthrough 3! Unconsumed items carry over to New Game+, whereas stat boosts already eaten in Runs 1–2 are wiped when levels reset. Save non-tail rare-drop farms (Crystal Ring, Artemis’s Bow, Glass Mask, Rune Axe, Wyvern Lance) for Playthrough 3 too.',
  carryOverVsReset: [
    {
      category: 'Augments & Rare Summons',
      carriesOver:
        'All learned Augments, unused Augment items, and item-learned rare Summons (Goblin, Cockatrice, Mind Flayer, Bomb).',
      resets: 'Story-learned summons and level-based spells.',
    },
    {
      category: 'Levels & Character Stats',
      carriesOver: 'Nothing — every hero resets to their starting level.',
      resets:
        'Character Levels, HP/MP, and base stats (including HP/MP gained from consumed Apples and Soma Drops!).',
    },
    {
      category: 'Items, Tails & Key Carry Gear',
      carriesOver:
        'All unconsumed Golden/Silver Apples and Soma Drops, all Tails EXCEPT Rat Tail, all Tail-exchange gear EXCEPT Adamantite (Adamant Armor and Onion gear carry over!), rare summon items, and Dark Matter.',
      resets:
        'Normal weapons/armor/consumables, Gil, Rat Tail, Adamantite, and non-tail rare drops (Crystal Ring, Artemis’s Bow, Glass Mask, Rune Axe, Wyvern Lance).',
    },
    {
      category: 'Maps, Namingway & Records',
      carriesOver:
        'Wayfarer’s Map 100% completions, Namingway quest progress (Eye Gouge, ????’s Love, and Safe Travel are once per save), ????’s Love bonus count, Bestiary, Event Theater, Music Box/Jukebox, play time, and Whyt data (DS).',
      resets: 'Story flags and dungeon treasure chests.',
    },
  ],
  versionDifferences: [
    {
      topic: 'Difficulty Modes',
      dsVersion: 'Single difficulty (matches Hard mode on later ports).',
      mobileSteamVersion:
        'Normal (rebalanced easier) and Hard (original DS balance). You can switch difficulty between New Game+ runs; clearing Hard unlocks the Bitter Battle achievement.',
    },
    {
      topic: 'Limit Break Copies',
      dsVersion: '2 total per save (start of Playthrough 2 and start of Playthrough 3).',
      mobileSteamVersion: '1 total per save (start of Playthrough 2 only).',
    },
    {
      topic: 'Piercing Magic Unlock',
      dsVersion: 'Visit Whyt’s mother in the Feymarch after beating Bahamut.',
      mobileSteamVersion:
        'Complete the 8-Eidolon search sidequest first (Whyt is removed on Mobile/Steam).',
    },
    {
      topic: '????’s Love Power-Up',
      dsVersion: 'Powered up via Whyt Wi-Fi battles (up to +99 Attack).',
      mobileSteamVersion:
        'Powered up by battles where Cecil actually triggers Cover (+1 per battle, up to +99).',
    },
    {
      topic: 'Dark Matter Steal Rule',
      dsVersion:
        'Edge steals Dark Matter (50% rate) from the Final Lunar Sovereign (#197).',
      spoilerDsVersion: 'Edge steals Dark Matter (50% rate) from Zeromus (#197).',
      mobileSteamVersion:
        'Can ONLY be stolen (50% rate) from the Final Lunar Sovereign’s true form AFTER Cecil uses the Crystal.',
      spoilerMobileSteamVersion:
        'Can ONLY be stolen (50% rate) from Zeromus’s true form AFTER Cecil uses the Crystal.',
    },
    {
      topic: 'Developers’ Office Reach Augment',
      dsVersion: 'Requires placing Lustful Lali-Ho on the counter.',
      mobileSteamVersion: 'No magazine placement required.',
    },
  ],
};

export const REMAKE_3D_KEY_AUGMENTS: Remake3DKeyAugmentsGuide = {
  augments: [
    {
      id: 'aug-3d-limit-break',
      name: 'Limit Break',
      source:
        'Clear reward at the start of Playthrough 2 (DS also grants a second copy on Playthrough 3; Mobile/Steam grants 1 total).',
      effect: 'Raises BOTH damage and healing caps to 99,999.',
      superbossRole: 'Core engine for Proto-Babil’s 99,999 Phase-Skip burst.',
    },
    {
      id: 'aug-3d-cry',
      name: 'Cry',
      source:
        'Mysidia Elder after Cagnazzo (give at least 1 Augment to Porom or 2 to Palom).',
      effect: 'Cuts enemy Defense AND Magic Defense by 50% (100% hit rate; works on superbosses!).',
      superbossRole: 'Lets Rydia hit 9,999 × 2 with Dualcast Meteor and boosts physical bursts.',
    },
    {
      id: 'aug-3d-dualcast',
      name: 'Dualcast',
      source:
        'Mysidia Elder after Cagnazzo (give 3+ total Augments across both twins with at least 1 each — 1+2 or 2+1, NOT 0+3/3+0; locks out Hide until Run 2).',
      effect: 'Casts 2 spells in one turn (no Summons; wait time averages both spells).',
      superbossRole: 'Double Curaja/buffs on Rosa and double Meteor on Rydia.',
    },
    {
      id: 'aug-3d-phoenix',
      name: 'Phoenix',
      source: 'Crystal Palace after CPU (give at least 2 Augments to the Lunar Elder).',
      spoilerSource: 'Crystal Palace after CPU (give at least 2 Augments to FuSoYa).',
      effect: 'On KO, spends all remaining MP to revive every other fallen ally (HP% equals MP% spent).',
      superbossRole: 'Emergency party wipe insurance when paired with Bless.',
    },
    {
      id: 'aug-3d-draw-attacks',
      name: 'Draw Attacks',
      source: 'Dwarven Castle (King Giott after Golbez).',
      effect:
        'Pulls single-target physical hits plus Proto-Babil’s Light of Babil and Ninth Dimension onto the tank.',
      superbossRole: 'Mandatory on Cecil (paired with Brace) to lock down Proto-Babil Phase 1.',
    },
    {
      id: 'aug-3d-counter',
      name: 'Counter',
      source: 'Fabul (automatic from Sheila at the ship departure scene).',
      effect: 'Counters physical hits with the top battle command (even Item: Stardust).',
      superbossRole: 'Extra free turns on physical tanks.',
    },
    {
      id: 'aug-3d-darkness',
      name: 'Darkness',
      source: 'Steal from Odin in Baron Castle B2F (one chance per playthrough).',
      effect: 'Lasts 5 turns, doubles physical damage (2×), adds Dark element, and costs 10% max HP per hit.',
      superbossRole: 'Stacks with Focus (4.5×) and Limit Break for 99,999 Proto-Babil hits.',
    },
    {
      id: 'aug-3d-focus',
      name: 'Focus',
      source: 'Sylvan Cave (wake Yang with Frying Pan before the Moon cutoff).',
      effect: 'Stacks up to 3 charges: 2× → 3.3× → 4.5× physical damage (sets Defense to 1 while charging).',
      superbossRole: 'Primary multiplier for 99,999 Limit Break strikes.',
    },
    {
      id: 'aug-3d-fast-talker',
      name: 'Fast Talker',
      source: 'Tower of Zot 6F sparkle (give at least 2 Augments to Tellah; missable).',
      effect: 'Halves casting time for MP-consuming spells and abilities.',
      superbossRole: 'Speeds up Rosa’s buffs/heals and Rydia’s Dualcast Meteor.',
    },
    {
      id: 'aug-3d-omnicasting',
      name: 'Omnicasting',
      source: 'Crystal Palace after CPU (give at least 1 Augment to the Lunar Elder).',
      spoilerSource: 'Crystal Palace after CPU (give at least 1 Augment to FuSoYa).',
      effect: 'Turns single-target White and Black Magic into party-wide or group spells.',
      superbossRole: 'Group Blink, group Haste, and group Shell on Rosa in a single turn.',
    },
    {
      id: 'aug-3d-piercing-magic',
      name: 'Piercing Magic',
      source:
        'Feymarch (Whyt’s house post-Bahamut on DS; finish the 8-Eidolon search quest first on Mobile/Steam).',
      effect: 'Allows spells to ignore Reflect.',
      superbossRole: 'Clean spellcasting through Reflect barriers.',
    },
    {
      id: 'aug-3d-hp-50',
      name: 'HP +50%',
      source: 'Castle Baron roof soldier after CPU.',
      effect: 'Increases maximum HP by 50%.',
      superbossRole: 'Helps reach 9,999 HP smoothly before Playthrough 3 Apple hoarding pays off.',
    },
    {
      id: 'aug-3d-adrenaline',
      name: 'Adrenaline',
      source: 'Dwarven Castle (give at least 2 Augments to Cid after the Falcon lava upgrade).',
      effect: 'Doubles physical and magical damage while at critical HP.',
      superbossRole: 'Optional high-risk burst option for speed-kills.',
    },
    {
      id: 'aug-3d-bless',
      name: 'Bless',
      source: 'Crystal Palace sparkle after CPU.',
      effect:
        'Gradually restores 5–10 MP to the party — keeps ticking even if the caster is Petrified!',
      superbossRole: 'Infinite MP engine for Dualcast and Phoenix recovery loops.',
    },
    {
      id: 'aug-3d-reach',
      name: 'Reach',
      source:
        'Dwarven Castle Developers’ Office (DS requires placing Lustful Lali-Ho on the counter; Mobile/Steam does not).',
      effect: 'Deals full physical damage from the back row.',
      superbossRole: 'Halves incoming physical damage on attackers without losing DPS.',
    },
    {
      id: 'aug-3d-bardsong-hide',
      name: 'Bardsong & Hide',
      source:
        'Troia Castle infirmary after Dark Elf (Edward: Bardsong free, Salve ≥1 Augment, Hide ≥2 Augments).',
      effect:
        'Bardsong unlocks 8 songs without a harp; Hide makes the user untargetable while Aim and Throw still work.',
      superbossRole: 'Hide protects Edge from Divine Judgment if Proto-Babil ever reaches Phase 2.',
    },
  ],
  prepTips: [
    {
      id: 'prep-3d-dark-matter',
      title: 'Dark Matter (50% Steal for Proto-Babil)',
      detail:
        'Have Edge use Steal on the Final Lunar Sovereign’s true form (#197) AFTER Cecil uses the Crystal (50% steal rate; Mobile/Steam requires using the Crystal first). Dark Matter carries automatically into Playthroughs 2 and 3.',
      spoilerDetail:
        'Have Edge use Steal on Zeromus’s true form (#197) AFTER Cecil uses the Crystal (50% steal rate; Mobile/Steam requires using the Crystal first). Dark Matter carries automatically into Playthroughs 2 and 3.',
    },
    {
      id: 'prep-3d-rainbow-pudding',
      title: 'Rainbow Pudding & Flan Princess Farm',
      detail:
        'Rainbow Pudding drops at 0.4% from Red Mousse (#011), Yellow Jelly (#021 — great 4-pack Siren farm in Antlion’s Den B2F), Purple Bavarois (#059), White Mousse (#091), and Black Flan (#131), or from Flan Princess (#145, Deepest Lunar Vault B5F southeast chest room via Siren — 1% to 5% depending on version; Pink Tail is 0.4%). Equip Treasure Hunter to double every rate.',
      spoilerDetail:
        'Rainbow Pudding drops at 0.4% from Red Mousse (#011), Yellow Jelly (#021 — great 4-pack Siren farm in Antlion’s Den B2F), Purple Bavarois (#059), White Mousse (#091), and Black Flan (#131), or from Flan Princess (#145, Lunar Subterrane B5F southeast chest room via Siren — 1% to 5% depending on version; Pink Tail is 0.4%). Equip Treasure Hunter to double every rate.',
    },
    {
      id: 'prep-3d-treasure-hunter',
      title: 'Treasure Hunter (100% Floor Maps)',
      detail:
        'Map 100% of every dungeon floor in one run to unlock Treasure Hunter, doubling rare-drop odds (0.4% → 0.8%). Do not skip one-time dungeons: Tower of Zot, Tower of Babil, and the Act 4 Awakened Colossus.',
      spoilerDetail:
        'Map 100% of every dungeon floor in one run to unlock Treasure Hunter, doubling rare-drop odds (0.4% → 0.8%). Do not skip one-time dungeons: Tower of Zot, Tower of Babil, and the Giant of Babil.',
    },
    {
      id: 'prep-3d-going-my-way',
      title: 'Going-my-Way (Safe Travel Spawn Spots)',
      detail:
        'Namingway’s final step (Step 13 → Safe Travel) spawns in 5 fixed locations: any Chocobo Forest (right edge), Subterranean Lake B1F (left of bridge), Mount Hobs Summit (top right), Sylph Cave B2F (secret passage area), or Lair of the Father B1F (right behind-wall passage). Some DS guides also report north Troia; Baron, Kaipo, Mysidia, and Dwarven Castle are NOT valid spawn spots.',
    },
  ],
};

export const GERYON_3D_BOSS: Geryon3DBoss = {
  id: 'boss-3d-geryon',
  name: 'Geryon',
  bestiaryNo: 199,
  level: 99,
  hp: 200000,
  stats: {
    str: 89,
    sta: 89,
    spd: 89,
    int: 89,
    spi: 89,
    atk: 160,
    acc: 130,
    def: 150,
    eva: 30,
    mdef: 99,
    meva: 20,
  },
  unlock:
    'Playthrough 2 or 3 (New Game+). Infinitely repeatable for fast EXP and Gil farming.',
  locations: [
    {
      label: 'Act 4 Awakened Colossus',
      spoilerLabel: 'Giant of Babil',
      detail:
        'Examine the darker center floor tile right after defeating the Four Elemental Archfiends.',
    },
    {
      label: 'Mount Ordeals Summit',
      detail:
        'Examine the stone slab where Cecil ascended to a Light-Ascended Knight (available after the Act 4 Colossus closes).',
      spoilerDetail:
        'Examine the stone slab where Cecil became a Paladin (available after the Giant of Babil closes).',
    },
  ],
  weaknesses: [],
  absorbs: ['Fire', 'Earth', 'Water', 'Wind'],
  statusVulnerabilities: ['Slow'],
  moveset: [
    'Attack',
    'Lightning',
    'Inferno (heals Geryon ~4,500 HP)',
    'Tsunami (guaranteed party KO at Lv. 89 or lower without instant-death resistance)',
    'Curse',
    'Stone Touch',
    'Maelstrom',
    'Gas',
  ],
  counterMechanic:
    '40% counter rate to any regular physical attack with Cursed Elegy (party-wide Slow). Edge’s Throw completely bypasses this counter!',
  recommendedSetup:
    'Equip Adamant Armor + Cursed Ring on all 5 allies to absorb Fire, Ice, Lightning, Earth, Water, and Wind while blocking Tsunami instant-KO and Curse (budget options: Ribbon, Crystal Shield, or Onion Shield). Give Rosa Dualcast + Omnicasting (Slow, group Blink, Haste, Curaja), Rydia Dualcast + Fast Talker (Cry then double Meteor), Edge Throw (Fuma Shuriken/Knife — never triggers Cursed Elegy!) plus optional Hide, and Cecil/Kain Phoenix + Bless (a Petrified Bless caster still feeds infinite party MP!).',
  rewards: {
    exp: 800000,
    gil: 99999,
    itemDrop: 'None (no item drop, no Steal, and no Augment drop)',
    achievement: 'Defeated Geryon (Steam / Mobile) + Bestiary #199',
  },
};

export const PROTO_BABIL_3D_BOSS: ProtoBabil3DBoss = {
  id: 'boss-3d-proto-babil',
  name: 'Proto-Babil',
  bestiaryNo: 200,
  level: 99,
  hp: 400000,
  phase2HpThreshold: 120000,
  stats: {
    str: 99,
    sta: 99,
    spd: 99,
    int: 99,
    spi: 99,
    atk: 200,
    acc: 130,
    def: 200,
    eva: 40,
    mdef: 99,
    meva: 30,
  },
  unlock:
    'Playthrough 2 or 3 (New Game+): fly to the Face on the Moon (far north, slightly east rock formation on the Moon surface) and use Dark Matter (stolen from the Final Lunar Sovereign on an earlier run). Infinitely repeatable once unlocked (some older guides claim one fight per Dark Matter, though repeat fights work freely).',
  spoilerUnlock:
    'Playthrough 2 or 3 (New Game+): fly to the Face on the Moon (far north, slightly east rock formation on the Moon surface) and use Dark Matter (stolen from Zeromus #197 on an earlier run). Infinitely repeatable once unlocked (some older guides claim one fight per Dark Matter, though repeat fights work freely).',
  weaknesses: [],
  absorbs: [],
  elementalNote: 'Neutral (100%) to all 8 elements; immune to every status ailment except Slow.',
  statusVulnerabilities: ['Slow'],
  phases: [
    {
      phaseName: 'Phase 1',
      hpRange: 'HP 400,000 down to 120,001 (first 279,999 damage)',
      turn1:
        'Light of Babil — single-target heavy nuke (Power 300, hits ~9,999 even through Adamant Armor; Brace cuts it to ~2,500). Not a heal!',
      turn2:
        'Ninth Dimension — single-target instant KO (blocked by Adamant Armor, Crystal Shield, or Onion Shield).',
      counter: '30% counter on any damage: Laser Barrage / Piercing Laser (party-wide attack).',
    },
    {
      phaseName: 'Phase 2',
      hpRange: 'HP 120,000 and below (after 280,000+ damage)',
      turn1:
        'Divine Judgment — massive party-wide nuke (Power 600, ~6,000–8,000+ damage — near-guaranteed wipe).',
      turn2: 'Heal — restores 1/14 of max HP (28,571 HP).',
      counter:
        '30% counter on any damage: Object 199 (single-target 9,999 damage; softened by Lunar Curtain).',
    },
  ],
  recommendedRoles: [
    {
      character: 'Cecil (Back-Row Tank)',
      loadout:
        'Draw Attacks + Brace + Adamant Armor + Crystal/Onion Shield — absorbs every Light of Babil (~2,500 damage with Brace) and blocks Ninth Dimension.',
    },
    {
      character: 'Kain (or Cecil on Mobile/Steam w/ ????’s Love)',
      loadout:
        'Limit Break + Focus (3× = 4.5×) + Darkness (2×) + Jump/Attack with Onion Sword for 99,999 per hit.',
    },
    {
      character: 'Rydia',
      loadout:
        'Cry (-50% Defense and Magic Defense) + Dualcast + Fast Talker → double Meteor (9,999 × 2 at 99 INT).',
    },
    {
      character: 'Rosa',
      loadout:
        'Dualcast + Omnicasting + Fast Talker → Slow, group Shell, group Haste, then standby Curaja.',
    },
    {
      character: 'Edge',
      loadout:
        'Steal Megalixir (20% rate), Bless, Phoenix safety net, and Throw or Red/White/Blue Fang finisher (use Hide to dodge Divine Judgment on Mobile/Steam where only 1 Limit Break exists).',
    },
  ],
  phaseSkipMath: {
    summary:
      'Park Proto-Babil right above 120,000 HP so Phase 2 never triggers, then burst all 120,010 remaining HP right after it acts:',
    setupDamage: 279990,
    parkedHp: 120010,
    step1:
      'Deal exactly 279,990 damage in Phase 1: 8× Meteor (79,992) + 2× charged 99,999 hits (199,998) = 279,990 → leaves Proto-Babil at 120,010 HP (still Phase 1!). Alternative: land 1–2 charged 99,999 hits, use 2 Elixirs (Item, +9,999 HP each) on Proto-Babil before landing the 3rd 99,999 hit, and park at 120,001 HP.',
    step2:
      'Wait for Proto-Babil to finish its turn, then immediately unleash 2× Meteor (19,998) + 1× charged 99,999 hit (119,997 total) + a Red, White, or Blue Fang (fixed HP-based item damage ignoring Defense) for a clean KO with zero Divine Judgment turns.',
  },
  rewards: {
    exp: 2000000,
    gil: 99999,
    steal: 'Megalixir (20% rate)',
    itemDrop: 'None (no item drop and no Augment drop)',
    achievement: 'Defeated Proto-Babil (Steam / Mobile) + Bestiary #200',
  },
};
