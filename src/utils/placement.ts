import { SOURCES, TEST_LENGTH, toQuizQuestion, topicsOfUnit, unitIdOfTopic } from '../data/sourceTests';
import type { SourcePlacement } from '../data/sourceTests';
import type { CurriculumUnit, PlacementLevel, PlacementResult, PlayerState, QuizQuestion, SubjectId } from '../types';
import { dayNumber } from './classroom';

/**
 * Seviye belirleme sınavı (kaynaklar/<ders>/<ders>.json → seviyeBelirleme).
 * Puanlama kuralları kaynaktaki `puanlama` alanından okunur; burada yalnızca uygulanır.
 */

const PLACEMENT_BY_SUBJECT = new Map<SubjectId, SourcePlacement>(
  SOURCES.flatMap((s) => (s.seviyeBelirleme ? [[s.ders, s.seviyeBelirleme] as const] : []))
);

const TOPICS_BY_ID = new Map(SOURCES.flatMap((s) => s.konular.map((t) => [t.id, { subject: s.ders, topic: t }])));

/** Seviye sınavı olan dersler (kaynağında seviyeBelirleme bulunanlar). */
export const PLACEMENT_SUBJECTS: SubjectId[] = [...PLACEMENT_BY_SUBJECT.keys()];

export interface PlacementQuestion {
  unitId: string;
  topicId: string;
  quiz: QuizQuestion;
}

/** Dersin seviye sorularını okuldaki sırayla verir. Kimlikler derse göre önekli (seviye-01 her derste var). */
export function placementQuestions(subject: SubjectId): PlacementQuestion[] {
  const source = PLACEMENT_BY_SUBJECT.get(subject);
  if (!source) return [];
  return source.sorular.flatMap((q) => {
    const entry = TOPICS_BY_ID.get(q.konu);
    const quiz = entry && toQuizQuestion(q, entry.topic);
    if (!quiz || !entry) return [];
    return [
      {
        unitId: unitIdOfTopic(subject, entry.topic),
        topicId: q.konu,
        quiz: { ...quiz, id: `${subject}:${q.id}` },
      },
    ];
  });
}

const RANK: Record<PlacementLevel, number> = { eksik: 0, tekrar: 1, tamam: 2 };
const LEVELS: PlacementLevel[] = ['eksik', 'tekrar', 'tamam'];

/**
 * Doğru bilinen soru kimliklerinden ünite durumları. Her konu kendi doğru sayısıyla puanlanır;
 * birkaç konusu olan Fen ünitesi en zayıf konusunun durumunu alır.
 */
export function scorePlacement(subject: SubjectId, correctIds: Set<string>): PlacementResult {
  const source = PLACEMENT_BY_SUBJECT.get(subject);
  const questions = placementQuestions(subject);
  const correctByTopic = new Map<string, number>();
  for (const q of questions) {
    correctByTopic.set(q.topicId, (correctByTopic.get(q.topicId) ?? 0) + (correctIds.has(q.quiz.id) ? 1 : 0));
  }
  const units: Record<string, PlacementLevel> = {};
  const scores: Record<string, { correct: number; total: number }> = {};
  for (const q of questions) {
    const level = source?.puanlama.durumlar[String(correctByTopic.get(q.topicId) ?? 0)] ?? 'eksik';
    const prev = units[q.unitId];
    if (!prev || RANK[level] < RANK[prev]) units[q.unitId] = level;
    const score = scores[q.unitId] ?? { correct: 0, total: 0 };
    scores[q.unitId] = { correct: score.correct + (correctIds.has(q.quiz.id) ? 1 : 0), total: score.total + 1 };
  }
  return { at: new Date().toISOString(), units, scores };
}

/**
 * Konu sayfasındaki seviye tespitinin sonucu: ders sınavıyla aynı kayda yazılır,
 * böylece patika, karne ve başlangıç testi ikisinden de haberdar olur.
 */
export function withUnitResult(
  placement: PlayerState['placement'],
  unit: CurriculumUnit,
  level: PlacementLevel,
  correct: number,
  total: number
): PlayerState['placement'] {
  const prev = placement[unit.subject];
  return {
    ...placement,
    [unit.subject]: {
      at: new Date().toISOString(),
      units: { ...prev?.units, [unit.id]: level },
      scores: { ...prev?.scores, [unit.id]: { correct, total } },
    },
  };
}

/** Bir ünitenin kayıtlı seviyesi ve puanı (ders sınavından ya da konu sayfasından). */
export function unitPlacement(
  placement: PlayerState['placement'],
  unit: CurriculumUnit
): { level: PlacementLevel; score?: { correct: number; total: number } } | null {
  const result = placement[unit.subject];
  const level = result?.units[unit.id];
  return level ? { level, score: result?.scores?.[unit.id] } : null;
}

/** Konu sayfasının eski, ayrı kaydı (PR #47). İlk açılışta ortak kayda taşınır. */
const LEGACY_LEVEL_KEY = 'axostudy-seviye-v1';

export function migrateLegacyLevels(
  placement: PlayerState['placement'],
  unitById: (id: string) => CurriculumUnit | undefined
): PlayerState['placement'] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(LEGACY_LEVEL_KEY);
  } catch {
    return placement;
  }
  if (!raw) return placement;
  let next = placement;
  try {
    const old = JSON.parse(raw) as Record<string, { correct: number; total: number; status: PlacementLevel }>;
    for (const [unitId, r] of Object.entries(old)) {
      const unit = unitById(unitId);
      // Ders sınavının sonucu varsa o kalır
      if (!unit || !RANK.hasOwnProperty(r.status) || next[unit.subject]?.units[unitId]) continue;
      next = withUnitResult(next, unit, r.status, r.correct, r.total);
    }
  } catch {
    // bozuk eski kayıt: yok say
  }
  localStorage.removeItem(LEGACY_LEVEL_KEY);
  return next;
}

/* ---- Okul haftası (MEB 2026-2027 çalışma takvimi) ---- */

const SCHOOL_START = new Date(2026, 8, 14); // 14 Eylül 2026 Pazartesi
/** Ara tatil ve yarıyıl haftalarının pazartesileri: bu haftalar ders haftası sayılmaz. */
const BREAK_WEEKS = ['2026-11-16', '2027-01-25', '2027-02-01', '2027-03-08'].map((d) => new Date(`${d}T00:00`));

/** Bugün okulun kaçıncı ders haftası (açılıştan önce 0). */
export function schoolWeek(date: Date = new Date()): number {
  if (date < SCHOOL_START) return 0;
  const weeks = Math.floor((dayNumber(date) - dayNumber(SCHOOL_START)) / 7) + 1;
  return weeks - BREAK_WEEKS.filter((w) => w <= date).length;
}

/** Ünite okulda işlendi mi? Hafta bilgisi olmayan derslerde (Matematik, Türkçe) işlenmiş sayılır. */
export function isTaught(unit: CurriculumUnit, date: Date = new Date()): boolean {
  const starts = topicsOfUnit(unit)
    .map((t) => (t.haftalar ? parseInt(t.haftalar, 10) : NaN))
    .filter((n) => !Number.isNaN(n));
  return starts.length === 0 || Math.min(...starts) <= schoolWeek(date);
}

/** Patikada ve karnede gösterilen durum. "yakinda": okulda henüz işlenmedi, eksik diye gösterilmez. */
export type PlacementMark = PlacementLevel | 'yakinda';

export function placementMark(placement: PlayerState['placement'], unit: CurriculumUnit): PlacementMark | null {
  const level = placement[unit.subject]?.units[unit.id];
  if (!level) return null;
  if (level !== 'tamam' && !isTaught(unit)) return 'yakinda';
  return level;
}

export const PLACEMENT_LABEL: Record<PlacementMark, string> = {
  eksik: 'Önce buna bakalım',
  tekrar: 'Tekrar edelim',
  tamam: 'Biliyorsun',
  yakinda: 'Yakında okulda',
};

/** Seviyeye göre başlanacak test (eksik → Test 1, tekrar → Test 2 ...). */
export function startTestFor(placement: PlayerState['placement'], unit: CurriculumUnit): number | undefined {
  const level = placement[unit.subject]?.units[unit.id];
  return level ? PLACEMENT_BY_SUBJECT.get(unit.subject)?.puanlama.baslangicTesti[level] : undefined;
}

/** Konu testinde 12'de eşik ve üstü ilk denemede doğru: durum bir seviye yükselir. Değişmezse null. */
export function levelAfterTest(
  placement: PlayerState['placement'],
  unit: CurriculumUnit,
  firstTryCorrect: number,
  total: number
): PlacementLevel | null {
  const level = placement[unit.subject]?.units[unit.id];
  const threshold = PLACEMENT_BY_SUBJECT.get(unit.subject)?.puanlama.seviyeAtlamaTestEsigi;
  if (!level || level === 'tamam' || threshold === undefined) return null;
  if (total !== TEST_LENGTH || firstTryCorrect < threshold) return null;
  return LEVELS[RANK[level] + 1];
}
