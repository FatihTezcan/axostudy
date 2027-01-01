import { WARDROBE_ITEMS } from '../data/gameData';
import { attemptStarts } from '../data/sourceTests';
import type { AnswerRecord, EquippedAccessories, HomeId, PlayerState, ReviewPlan, SpeciesId } from '../types';
import { awardBadges } from './badges';
import { UNITS_BY_ID, createId, localDay } from './classroom';
import { awardEggs, ensureCollection } from './eggs';
import { migrateLegacyLevels } from './placement';
import { REVIEW_DAYS, addDays, refreshStreak, xpFromLog } from './progress';
import { readState } from './storage';

/** Okunamayan kaydın yedeği (üzerine varsayılan durum yazılmadan önce) */
const BROKEN_BACKUP_KEY = 'axostudy_state_v1_okunamayan';

/** Yeni öğrencinin durumu. Her çağrıda yeni bir öğrenci kimliği üretir. */
export const defaultState = (): PlayerState => ({
  hatched: false,
  studentName: '',
  species: 'pembe',
  tokens: 40,
  growthXp: 0,
  feedCount: 0,
  streak: 0,
  lastVisitDate: localDay(new Date()),
  soundEnabled: true,
  completedUnits: [],
  currentNodeBySubject: {
    matematik: 0,
    fen: 0,
    turkce: 0,
    sosyal: 0,
    ingilizce: 0,
    din: 0,
    bilisim: 0,
  },
  solvedDailyWordIds: [],
  solvedDailyIdiomIds: [],
  collectedIngredients: ['kanat'], // starter lab sample so students can test the bubbling tube right away
  unlockedTraits: [],
  equippedTraits: [],
  unlockedWardrobe: ['aq-nilufer'],
  equippedAccessory: null,
  equippedAccessories: {},
  equippedAquarium: 'aq-nilufer',
  unlockedHomes: ['shell'],
  equippedHome: 'shell',
  unlockedYardItems: ['lantern'],
  equippedYardLeft: 'lantern',
  equippedYardRight: null,
  studentId: createId(),
  answerLog: [],
  claimedAssignmentIds: [],
  axolotls: [],
  activeAxolotlId: null,
  eggs: [],
  eggsGivenBySubject: {},
  placement: {},
  xpByDay: {},
  dailyGoal: 30,
  goalDays: [],
  lastStudyDate: null,
  freezes: 1,
  frozenDays: [],
  reviews: {},
  fixedMistakes: 0,
  learnedCount: 0,
  perfectTests: 0,
  testBonuses: { day: '', tests: [] },
  badges: {},
});

/** Kaldırılan türlerin eski kayıtları yeni türlere taşınır. */
const LEGACY_SPECIES: Record<string, SpeciesId> = { vahsi: 'galaksi', bakir: 'gokmavisi' };

/** Yuva numaraları değiştiyse eski kayıtlar yeni numaralara taşınır; bilinmeyen yuva kırık resim vermesin. */
const LEGACY_HOMES: Record<string, HomeId> = {
  'yuva-kabuk': 'shell',
  'yuva-nilufer': 'lotus',
  'yuva-mantar': 'mushroom',
  'yuva-caydanlik': 'teapot',
  'yuva-fanus': 'dome',
};
const VALID_HOMES: HomeId[] = ['shell', 'lotus', 'mushroom', 'dome', 'teapot'];
const toHomeId = (id: string): HomeId | null => {
  const mapped = LEGACY_HOMES[id] ?? id;
  return VALID_HOMES.includes(mapped as HomeId) ? (mapped as HomeId) : null;
};

/** Son çalışma gününden geriye doğru aralıksız gün sayısı. */
function streakFromDays(xpByDay: Record<string, number>): Pick<PlayerState, 'streak' | 'lastStudyDate'> {
  const last = Object.keys(xpByDay).sort().at(-1);
  if (!last) return { streak: 0, lastStudyDate: null };
  let streak = 1;
  while (xpByDay[addDays(last, -streak)]) streak += 1;
  return { streak, lastStudyDate: last };
}

/** Tekrar takvimi olmayan eski kayıtta son denemesi yanlış ya da boş olan sorular takvime girer. */
function reviewsFromLog(log: AnswerRecord[]): Record<string, ReviewPlan> {
  const latest = new Map(attemptStarts(log).map((a) => [a.questionId, a]));
  return Object.fromEntries(
    [...latest.values()]
      .filter((a) => !a.correct)
      .map((a) => [a.questionId, { unitId: a.unitId, step: 0 as const, due: addDays(localDay(new Date(a.at)), REVIEW_DAYS[0]) }])
  );
}

/** Kayıttan okunan durumu bugünkü biçime getirir: eksik alanlar, eski sürümler, kaçırılan günler. */
export function normalizeState(parsed: Partial<PlayerState>): PlayerState {
  const defaults = defaultState();
  const merged: PlayerState = {
    ...defaults,
    ...parsed,
    currentNodeBySubject: { ...defaults.currentNodeBySubject, ...parsed.currentNodeBySubject },
  };
  merged.species = LEGACY_SPECIES[merged.species] ?? merged.species;
  const homes = (merged.unlockedHomes ?? []).map(toHomeId).filter((h): h is HomeId => h !== null);
  merged.equippedHome = toHomeId(merged.equippedHome) ?? 'shell';
  merged.unlockedHomes = Array.from(new Set<HomeId>(['shell', merged.equippedHome, ...homes]));
  // Migrate legacy single equippedAccessory into multi-slot equippedAccessories
  const slots: EquippedAccessories = { ...parsed.equippedAccessories };
  if (merged.equippedAccessory && Object.keys(slots).length === 0) {
    const legacyItem = WARDROBE_ITEMS.find((w) => w.id === merged.equippedAccessory);
    if (legacyItem?.slot) slots[legacyItem.slot] = legacyItem.id;
  }
  merged.equippedAccessories = slots;
  // Konu sayfasının eski seviye tespit kaydı ortak seviye kaydına taşınır
  merged.placement = migrateLegacyLevels(merged.placement ?? {}, (id) => UNITS_BY_ID.get(id));
  // Puan sistemi gelmeden önceki kayıt: XP, seri ve tekrar takvimi eski cevaplardan çıkarılır
  if (!parsed.xpByDay) {
    merged.xpByDay = xpFromLog(merged.answerLog);
    Object.assign(merged, streakFromDays(merged.xpByDay));
    merged.reviews = reviewsFromLog(merged.answerLog);
  }
  const today = localDay(new Date());
  merged.lastVisitDate = today;
  // Eski kayıt: çatlamış aksolotl envantere girer, hak edilen yumurtalar ve rozetler verilir
  return awardBadges(awardEggs(ensureCollection(refreshStreak(merged, today))), today);
}

/** Bu cihazdaki kayıt; yoksa ya da okunamıyorsa boş durum. */
export function loadState(userId: string | null): PlayerState {
  const raw = readState(userId);
  if (!raw) return defaultState();
  try {
    return normalizeState(JSON.parse(raw) as Partial<PlayerState>);
  } catch {
    // Boş durum birazdan kaydın üzerine yazılacak: okunamayan kayıt kurtarılabilsin diye önce yedeklenir
    try {
      localStorage.setItem(BROKEN_BACKUP_KEY, raw);
    } catch {
      // depolama yoksa yedek de alınamaz
    }
    return defaultState();
  }
}
