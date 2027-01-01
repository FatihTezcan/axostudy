import type { AnswerRecord, PlayerState, ReviewPlan } from '../types';
import { awardBadges } from './badges';
import { localDay } from './classroom';

/** Puan, seri, günlük hedef ve aralıklı tekrar kuralları. Hepsi saf işlev: durumu alır, yenisini döndürür. */

export const XP = {
  /** İlk denemede doğru */
  correct: 10,
  /** Yanlıştan sonra bulunan doğru */
  retry: 4,
  testDone: 20,
  perfectTest: 20,
  unitDone: 50,
  dailyCard: 5,
};
export const GOAL_OPTIONS = [30, 60, 100];
export const GOAL_TOKENS = 10;
export const MAX_FREEZES = 2;
export const FREEZE_COST = 40;
/** Tekrar aralıkları: ertesi gün, 3 gün sonra, 1 hafta sonra. */
export const REVIEW_DAYS = [1, 3, 7] as const;

/* ---- Gün hesabı (YYYY-MM-DD) ---- */

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const dayDiff = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);

/* ---- XP ve seviye ---- */

export const totalXp = (s: Pick<PlayerState, 'xpByDay'>) => Object.values(s.xpByDay).reduce((sum, n) => sum + n, 0);

/** Seviye n'e ulaşmak için gereken toplam XP: 0, 100, 300, 600, 1000… */
const xpForLevel = (level: number) => 50 * level * (level - 1);

export function levelInfo(xp: number): { level: number; into: number; size: number } {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level += 1;
  return { level, into: xp - xpForLevel(level), size: xpForLevel(level + 1) - xpForLevel(level) };
}

/** XP ekler; günün ilk puanı seriyi uzatır, hedef tamamlanınca token verir, hak edilen rozetleri ekler. */
export function addXp(prev: PlayerState, amount: number, today: string): PlayerState {
  if (amount <= 0) return awardBadges(prev, today);
  const state = refreshStreak(prev, today);
  const earned = (state.xpByDay[today] ?? 0) + amount;
  const goalReached = earned >= state.dailyGoal && !state.goalDays.includes(today);
  const firstToday = state.lastStudyDate === null || dayDiff(state.lastStudyDate, today) > 0;
  return awardBadges(
    {
      ...state,
      xpByDay: { ...state.xpByDay, [today]: earned },
      streak: firstToday ? state.streak + 1 : state.streak,
      lastStudyDate: firstToday ? today : state.lastStudyDate,
      goalDays: goalReached ? [...state.goalDays, today] : state.goalDays,
      tokens: state.tokens + (goalReached ? GOAL_TOKENS : 0),
    },
    today
  );
}

/** Hedefi değiştirir; bugün toplanan XP yeni hedefe zaten yetiyorsa ödülü hemen verir. */
export function setDailyGoal(prev: PlayerState, dailyGoal: number, today: string): PlayerState {
  const reached = (prev.xpByDay[today] ?? 0) >= dailyGoal && !prev.goalDays.includes(today);
  return awardBadges(
    {
      ...prev,
      dailyGoal,
      goalDays: reached ? [...prev.goalDays, today] : prev.goalDays,
      tokens: prev.tokens + (reached ? GOAL_TOKENS : 0),
    },
    today
  );
}

/* ---- Seri ---- */

/** Kaçırılan günleri dondurma hakkıyla kapatır; hak yetmiyorsa seri sıfırlanır. */
export function refreshStreak(state: PlayerState, today: string): PlayerState {
  if (state.lastStudyDate === null || state.streak === 0) return state;
  const missed = dayDiff(state.lastStudyDate, today) - 1;
  if (missed <= 0) return state;
  if (missed > state.freezes) return { ...state, streak: 0 };
  const days = Array.from({ length: missed }, (_, i) => addDays(state.lastStudyDate as string, i + 1));
  return {
    ...state,
    freezes: state.freezes - missed,
    frozenDays: [...state.frozenDays, ...days],
    lastStudyDate: days[days.length - 1],
  };
}

export const canBuyFreeze = (s: PlayerState) => s.freezes < MAX_FREEZES && s.tokens >= FREEZE_COST;

export const buyFreeze = (s: PlayerState): PlayerState =>
  canBuyFreeze(s) ? { ...s, tokens: s.tokens - FREEZE_COST, freezes: s.freezes + 1 } : s;

/* ---- Cevap ve aralıklı tekrar ---- */

export function dueReviews(reviews: Record<string, ReviewPlan>, today: string): { id: string; plan: ReviewPlan }[] {
  return Object.entries(reviews)
    .filter(([, plan]) => plan.due <= today)
    .map(([id, plan]) => ({ id, plan }))
    .sort((a, b) => a.plan.due.localeCompare(b.plan.due) || a.id.localeCompare(b.id));
}

export function recordAnswer(prev: PlayerState, answer: AnswerRecord): PlayerState {
  const today = localDay(new Date(answer.at));
  const sameDay = prev.answerLog.filter(
    (a) => a.questionId === answer.questionId && localDay(new Date(a.at)) === today
  );
  const missedToday = sameDay.some((a) => !a.correct);
  const state: PlayerState = { ...prev, answerLog: [...prev.answerLog, answer] };

  if (!answer.correct) {
    // Yanlış ya da boş: takvim baştan başlar
    const plan: ReviewPlan = { unitId: answer.unitId, step: 0, due: addDays(today, REVIEW_DAYS[0]) };
    return { ...state, reviews: { ...prev.reviews, [answer.questionId]: plan } };
  }

  const plan = prev.reviews[answer.questionId];
  if (plan && plan.due <= today && !missedToday) {
    const { [answer.questionId]: _done, ...rest } = prev.reviews;
    state.fixedMistakes += 1;
    if (plan.step === 2) {
      state.reviews = rest;
      state.learnedCount += 1;
    } else {
      const step = (plan.step + 1) as 1 | 2;
      state.reviews = { ...rest, [answer.questionId]: { ...plan, step, due: addDays(today, REVIEW_DAYS[step]) } };
    }
  }
  // Aynı soru gün içinde bir kez puan verir
  const solvedToday = sameDay.some((a) => a.correct);
  return addXp(state, solvedToday ? 0 : missedToday ? XP.retry : XP.correct, today);
}

/** Test bitince: bitirme ve hatasızlık puanı. Aynı test gün içinde bir kez puan verir. */
export function finishTest(prev: PlayerState, firstTryCorrect: number, total: number, today: string): PlayerState {
  if (total === 0) return awardBadges(prev, today);
  const last = prev.answerLog.at(-1)?.questionId ?? '';
  const test = last.replace(/-\d+$/, '');
  const done = prev.testBonuses.day === today ? prev.testBonuses.tests : [];
  if (done.includes(test)) return awardBadges(prev, today);
  const perfect = firstTryCorrect === total;
  return addXp(
    {
      ...prev,
      testBonuses: { day: today, tests: [...done, test] },
      perfectTests: prev.perfectTests + (perfect ? 1 : 0),
    },
    XP.testDone + (perfect ? XP.perfectTest : 0),
    today
  );
}

/* ---- Eski kayıtlar ---- */

/** Puan sistemi gelmeden önceki cevaplardan gün gün XP. */
export function xpFromLog(log: AnswerRecord[]): Record<string, number> {
  const out: Record<string, number> = {};
  const status = new Map<string, 'yanlis' | 'dogru'>();
  for (const a of log) {
    const day = localDay(new Date(a.at));
    const key = `${day}|${a.questionId}`;
    if (a.correct && status.get(key) !== 'dogru') {
      out[day] = (out[day] ?? 0) + (status.has(key) ? XP.retry : XP.correct);
      status.set(key, 'dogru');
    } else if (!a.correct && !status.has(key)) {
      status.set(key, 'yanlis');
    }
  }
  return out;
}

/* ---- İki cihazın kaydını birleştirme ---- */

const union = <T>(a: T[], b: T[]) => [...new Set([...a, ...b])];

function unionById<T extends { id: string }>(a: T[], b: T[]): T[] {
  return [...new Map([...b, ...a].map((x) => [x.id, x])).values()];
}

/** `mine` bu cihazdaki, `other` sunucudaki kayıt. Kazanılan hiçbir şey kaybolmaz; ayarlar bu cihazdan alınır. */
export function mergeStates(mine: PlayerState, other: PlayerState): PlayerState {
  if (!other.hatched) return mine;
  if (!mine.hatched) return other;
  const log = new Map([...other.answerLog, ...mine.answerLog].map((a) => [`${a.questionId}|${a.at}`, a]));
  const days = union(Object.keys(mine.xpByDay), Object.keys(other.xpByDay));
  const nodes = { ...mine.currentNodeBySubject };
  for (const key of Object.keys(nodes) as (keyof typeof nodes)[]) {
    nodes[key] = Math.max(nodes[key], other.currentNodeBySubject[key] ?? 0);
  }
  const given = { ...other.eggsGivenBySubject };
  for (const [key, n] of Object.entries(mine.eggsGivenBySubject) as [keyof typeof given, number][]) {
    given[key] = Math.max(given[key] ?? 0, n);
  }
  const placement = { ...other.placement };
  for (const [key, mark] of Object.entries(mine.placement) as [keyof typeof placement, (typeof placement)['fen']][]) {
    if (mark && mark.at >= (placement[key]?.at ?? '')) placement[key] = mark;
  }
  const reviews = { ...other.reviews };
  for (const [id, plan] of Object.entries(mine.reviews)) {
    if (!reviews[id] || plan.due >= reviews[id].due) reviews[id] = plan;
  }
  const badges = { ...mine.badges };
  for (const [id, day] of Object.entries(other.badges)) if (!badges[id] || day < badges[id]) badges[id] = day;
  const streakOf = (s: PlayerState) => `${s.lastStudyDate ?? ''}|${String(s.streak).padStart(6, '0')}`;
  const streak = streakOf(mine) >= streakOf(other) ? mine : other;

  return {
    ...mine,
    tokens: Math.max(mine.tokens, other.tokens),
    growthXp: Math.max(mine.growthXp, other.growthXp),
    feedCount: Math.max(mine.feedCount, other.feedCount),
    answerLog: [...log.values()].sort((a, b) => a.at.localeCompare(b.at)),
    completedUnits: union(mine.completedUnits, other.completedUnits),
    currentNodeBySubject: nodes,
    solvedDailyWordIds: union(mine.solvedDailyWordIds, other.solvedDailyWordIds),
    solvedDailyIdiomIds: union(mine.solvedDailyIdiomIds, other.solvedDailyIdiomIds),
    collectedIngredients: union(mine.collectedIngredients, other.collectedIngredients),
    unlockedTraits: union(mine.unlockedTraits, other.unlockedTraits),
    unlockedWardrobe: union(mine.unlockedWardrobe, other.unlockedWardrobe),
    unlockedHomes: union(mine.unlockedHomes, other.unlockedHomes),
    unlockedYardItems: union(mine.unlockedYardItems, other.unlockedYardItems),
    claimedAssignmentIds: union(mine.claimedAssignmentIds, other.claimedAssignmentIds),
    noteReads: union((mine.noteReads ?? []).map((n) => JSON.stringify(n)), (other.noteReads ?? []).map((n) => JSON.stringify(n))).map(
      (n) => JSON.parse(n) as { unitId: string; at: string }
    ),
    axolotls: unionById(mine.axolotls, other.axolotls),
    // Bu cihazın henüz bilmediği derslerin yumurtaları da gelir
    eggs: unionById(
      mine.eggs,
      other.eggs.filter((e) => (mine.eggsGivenBySubject[e.subject] ?? 0) < (other.eggsGivenBySubject[e.subject] ?? 0))
    ),
    eggsGivenBySubject: given,
    placement,
    xpByDay: Object.fromEntries(days.map((d) => [d, Math.max(mine.xpByDay[d] ?? 0, other.xpByDay[d] ?? 0)])),
    goalDays: union(mine.goalDays, other.goalDays).sort(),
    streak: streak.streak,
    lastStudyDate: streak.lastStudyDate,
    freezes: Math.min(mine.freezes, other.freezes),
    frozenDays: union(mine.frozenDays, other.frozenDays).sort(),
    reviews,
    fixedMistakes: Math.max(mine.fixedMistakes, other.fixedMistakes),
    learnedCount: Math.max(mine.learnedCount, other.learnedCount),
    perfectTests: Math.max(mine.perfectTests, other.perfectTests),
    badges,
  };
}
