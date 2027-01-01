export type ActiveView =
  | 'lunarhub'
  | 'walkthrough'
  | 'chests'
  | 'magic'
  | 'party'
  | 'bestiary'
  | 'achievements'
  | 'legacy-bonus';

export type PlaystyleMode = 'story' | 'platinum' | '100%';
export type GuideTheme = 'dark' | 'light';
export type GuidePlatform = 'pixel-remaster' | '3d-remake' | 'psp-complete';

export type RecoveryStatus =
  | 'permanent-missable'
  | 'pre-moon-cutoff'
  | 'revisitable'
  | '3d-psp-only';

export type RealmTag = 'overworld' | 'zot-babel' | 'underworld' | 'moon';

export interface GuidePreferences {
  theme: GuideTheme;
  spoilerSafe: boolean;
  platform: GuidePlatform;
}

export interface PersistedGuideState {
  schemaVersion: 2;
  guideSlug: 'ff4';
  checked: Record<string, boolean>;
  preferences: GuidePreferences;
  notes: string;
  updatedAt: number;
}

export interface CompanionState {
  playstyle: PlaystyleMode;
  focusMode: boolean;
  currentLabel: string;
  nextCutoff: string;
  updatedAt: number;
}

export type SyncStatus =
  | 'local-only'
  | 'signed-out'
  | 'syncing'
  | 'synced'
  | 'conflict'
  | 'error';

export interface SyncConflict {
  localState: PersistedGuideState;
  cloudState: PersistedGuideState;
  onlyLocalIds: string[];
  onlyCloudIds: string[];
}

export interface BossQuickCard {
  id: string;
  bestiaryNo: string;
  name: string;
  spoilerName?: string;
  hp: string;
  weaknesses: string;
  elementalResistances: string;
  statusImmunities: string;
  recommendedParty: string;
  killMoveWarning: string;
  tactics: string;
  recovery: RecoveryStatus;
}

export interface InlineShopBuy {
  name: string;
  cost: string;
  note: string;
  priority: 'essential' | 'recommended' | 'optional';
}

export interface InlineShopStop {
  town: string;
  targetShopId?: string;
  shopKinds: string;
  cutoffWarning?: string;
  recommendedBuys: readonly InlineShopBuy[];
  tip?: string;
}

export interface RoutePickupCheck {
  id: string;
  label: string;
  location: string;
  category: 'chest-sweep' | 'hidden-item' | 'key-item' | 'missable-bestiary' | 'rare-drop' | 'summon';
  recovery: RecoveryStatus;
  note?: string;
}

export interface PreCutoffGate {
  id: string;
  title: string;
  warning: string;
  recovery: RecoveryStatus;
  isPermanentPonr: boolean;
  requiredCheckIds: readonly string[];
}

export interface WalkthroughStep {
  id: string;
  order: number;
  act: 1 | 2 | 3 | 4;
  actTitle: string;
  realmTag: RealmTag;
  title: string;
  spoilerTitle?: string;
  location: string;
  recommendedLevel: string;
  partyChangeNote?: string;
  chestDelta: number;
  cumulativeChests: number;
  hiddenItemDelta: number;
  cumulativeHiddenItems: number;
  missableChestCount: number;
  isOneTimeDungeon?: boolean;
  summary: string;
  directions: readonly string[];
  editionDirections?: Partial<Record<Exclude<GuidePlatform, 'pixel-remaster'>, readonly string[]>>;
  inlineShops?: readonly InlineShopStop[];
  bossCards?: readonly BossQuickCard[];
  linkedBestiaryNos?: readonly string[];
  linkedSpellIds?: readonly string[];
  linkedChestLocationIds?: readonly string[];
  linkedPartyIds?: readonly string[];
  linkedAchievementIds?: readonly string[];
  pickupChecks: readonly RoutePickupCheck[];
  gate?: PreCutoffGate;
  checkId: string;
}

export interface BestiaryDrop {
  item: string;
  kind: 'drop' | 'steal';
}

export interface BestiaryEntry {
  no: string;
  id: string;
  name: string;
  spoilerName?: string;
  hp: string;
  exp: number;
  gil: number;
  locations: string;
  weaknesses: string;
  elementalResistances: string;
  statusImmunities: string;
  drops: readonly BestiaryDrop[];
  notes: string;
  isBoss?: boolean;
  isMissable?: boolean;
  isFleeCaution?: boolean;
  missableCutoff?: string;
  isRare?: boolean;
  rareRate?: string;
  act: 1 | 2 | 3 | 4;
}

export type ItemCatalogCategory = 'weapon' | 'armor' | 'consumable' | 'key-item';

export interface ItemEncyclopediaEntry {
  id: string;
  name: string;
  category: ItemCatalogCategory;
  subCategory: string;
  stats: string;
  cost: string;
  users?: string;
  effect: string;
  sources: string;
  droppedByNos: readonly string[];
  recovery: RecoveryStatus;
  battleCastSpell?: string;
}

export type SpellSchool = 'white' | 'black' | 'summon' | 'ninjutsu';

export interface MagicSpell {
  id: string;
  school: SpellSchool;
  mp: number;
  name: string;
  spoilerName?: string;
  source: string;
  learners: string;
  effect: string;
  isSecretSummon?: boolean;
  recommended: boolean;
}

export interface TownShopEntry {
  id: string;
  town: string;
  spoilerTown?: string;
  act: 1 | 2 | 3 | 4;
  region: 'Overworld' | 'Underworld' | 'Moon & Endgame';
  availabilityNote?: string;
  isMissable?: boolean;
  weapons: readonly { name: string; cost: number; note?: string }[];
  armor: readonly { name: string; cost: number; note?: string }[];
  items: readonly { name: string; cost: number; note?: string }[];
}

export interface ChestLocation {
  id: string;
  name: string;
  spoilerName?: string;
  act: 1 | 2 | 3 | 4;
  realm: 'Overworld' | 'Underworld' | 'Moon';
  chestCount: number;
  hiddenItemCount: number;
  missableChestCount: number;
  notableLoot: readonly string[];
  walkthroughStepId: string;
  notes: string;
  recovery: RecoveryStatus;
}

export interface CharacterCommandMechanic {
  name: string;
  ct: string;
  prMechanics: string;
  delta3d: string;
}

export interface PartyMemberEntry {
  id: string;
  name: string;
  spoilerName?: string;
  jobTitle: string;
  joinAct: 1 | 2 | 3 | 4;
  status: 'final-five' | 'temporary-departs';
  introTip: string;
  joinLeaveTimeline: string;
  gearStripNote: string;
  signatureCommands: readonly string[];
  prCommands: readonly CharacterCommandMechanic[];
  roleTips: string;
  augments3d: string;
  pspNote: string;
  checkId: string;
}

export interface CharacterLearnsetRow {
  trigger: string;
  school: SpellSchool;
  spells: string;
  note?: string;
}

export interface CharacterLearnset {
  id: string;
  memberId: string;
  name: string;
  spoilerName?: string;
  roleSummary: string;
  schoolSummary: string;
  caveat: string;
  rows: readonly CharacterLearnsetRow[];
}

export interface Lv70StatGrowthEntry {
  id: string;
  memberId: string;
  name: string;
  spoilerName?: string;
  lv70Base: string;
  growthPatterns: readonly string[];
  recommendedPlan: string;
  targetLv99: string;
  notes: string;
}

export interface ChocoboMechanicEntry {
  id: string;
  kind: string;
  locations: string;
  effect: string;
  rules: string;
}

export interface DevelopersOfficeDelta {
  location: string;
  prStatus: string;
  prPlaque: string;
  legacyMainFloor: string;
  legacyStaffBattles: readonly { name: string; hp: string; note: string }[];
  legacySideRooms: string;
  remake3dNote: string;
}

export interface Augment3dEntry {
  num: number;
  id: string;
  name: string;
  type: 'Plot' | 'Inherited' | 'Quest' | 'Completion' | 'Clear Reward';
  source: string;
  spoilerSource?: string;
  effect: string;
  statBonus: string;
  romVerifiedCorrection?: boolean;
  missable: boolean;
  missableDetail: string;
  maxPerSave: string;
}

export interface AchievementEntry {
  id: string;
  name: string;
  spoilerName?: string;
  description: string;
  category: 'story' | 'exploration' | 'bestiary' | 'summons' | 'combat' | 'platinum';
  psGrade: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
  xboxGamerscore: number | null;
  missable: boolean;
  secret?: boolean;
  howToUnlock: string;
  linkedView: ActiveView;
  linkedAnchor?: string;
  checkId: string;
}

export interface EditionDeltaEntry {
  id: string;
  topic: string;
  pixelRemaster: string;
  remake3d: string;
  pspComplete: string;
  spoilerPspComplete?: string;
}

export interface SearchDocument {
  id: string;
  kind:
    | 'walkthrough'
    | 'bestiary'
    | 'item'
    | 'spell'
    | 'shop'
    | 'chest'
    | 'party'
    | 'achievement'
    | 'legacy-bonus';
  title: string;
  spoilerTitle?: string;
  subtitle: string;
  keywords: string;
  spoilerKeywords?: string;
  view: ActiveView;
  anchorId?: string;
  badge?: string;
}
