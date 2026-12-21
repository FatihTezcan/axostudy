import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import { SOURCE_PROMPTS, attemptStarts, sourceTestIds } from '../data/sourceTests';
import type {
  AnswerRecord,
  CurriculumUnit,
  GroupAssignment,
  GroupMember,
  PlayerState,
  StudentGroup,
  StudentProgress,
  SubjectId,
  SubjectMeta,
} from '../types';

export const GROUPS_STORAGE_KEY = 'axostudy_groups_v1';
export const ASSIGNMENT_REWARD = 20;
/** Günün kelimesi ya da deyimi ilk kez çözülünce verilen token. */
export const DAILY_REWARD = 15;

export const UNITS_BY_ID = new Map<string, CurriculumUnit>(
  Object.values(CURRICULUM_UNITS)
    .flat()
    .map((u) => [u.id, u])
);

export function createId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export function loadGroups(): StudentGroup[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(GROUPS_STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? (parsed as StudentGroup[]) : [];
  } catch {
    return [];
  }
}

/* ---- Tarih ---- */

/** Yerel saate göre YYYY-MM-DD. */
export function localDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Yerel takvim gününün sıra numarası; her gün 1 artar (günün kelimesi/deyimi için). */
export function dayNumber(date: Date = new Date()): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

/** Günün kelimesi/deyimi: listede bugüne düşen sıra. */
export function dailyIndex(length: number, date: Date = new Date()): number {
  return dayNumber(date) % length;
}

export function formatDay(day: string): string {
  return new Date(`${day}T00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
}

/** Pazartesi 00:00 */
function startOfWeek(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/* ---- Katılım ---- */

export function createGroupCode(groups: StudentGroup[]): string {
  let code: string;
  do {
    code = `AXO-${1000 + Math.floor(Math.random() * 9000)}`;
  } while (groups.some((g) => g.code === code));
  return code;
}

export function joinGroup(
  groups: StudentGroup[],
  codeInput: string,
  student: { id: string; name: string }
): { groups: StudentGroup[] } | { error: string } {
  const code = `AXO-${codeInput.replace(/\D/g, '')}`;
  const group = groups.find((g) => g.code === code && !g.archived);
  if (!group) return { error: 'Bu kodla açık bir grup bulamadık. Kodu öğretmeninle kontrol et.' };
  if (group.members.some((m) => m.id === student.id)) return { error: 'Bu gruba zaten katıldın.' };

  const joined: GroupMember = { ...student, joinedAt: new Date().toISOString() };
  // Öğretmen aynı adı listeye önceden eklediyse ikinci satır açma, o satırı sahiplen
  const key = (name: string) => name.trim().toLocaleLowerCase('tr');
  const invitedIdx = group.members.findIndex(
    (m) => m.joinedAt === null && key(m.name) === key(student.name)
  );
  const members =
    invitedIdx === -1
      ? [...group.members, joined]
      : group.members.map((m, i) => (i === invitedIdx ? joined : m));
  return { groups: groups.map((g) => (g.id === group.id ? { ...g, members } : g)) };
}

/* ---- İlerleme ---- */

/** Katılmamış ya da bu cihazda verisi olmayan öğrenci için null. */
export function progressOf(member: GroupMember, student: PlayerState): StudentProgress | null {
  if (member.joinedAt === null) return null;
  return member.id === student.studentId ? student : member.sampleProgress ?? null;
}

/** Öğretmen yalnızca grubun derslerindeki cevapları görür. */
export function answersInSubjects(progress: StudentProgress, subjects: SubjectId[]): AnswerRecord[] {
  return progress.answerLog.filter((a) => {
    const unit = UNITS_BY_ID.get(a.unitId);
    return unit !== undefined && subjects.includes(unit.subject);
  });
}

export function currentUnitOf(progress: StudentProgress, subject: SubjectId): CurriculumUnit {
  const units = CURRICULUM_UNITS[subject];
  return units[progress.currentNodeBySubject[subject]] ?? units[0];
}

export function solvedThisWeek(answers: AnswerRecord[]): number {
  const since = startOfWeek().getTime();
  return answers.filter((a) => a.correct && Date.parse(a.at) >= since).length;
}

export interface SuccessRate {
  id: string;
  correct: number;
  wrong: number;
  pct: number;
}

/** Cevapları üniteye ya da soruya göre toplar; en zorlanılan başta. */
export function successBy(answers: AnswerRecord[], key: 'unitId' | 'questionId'): SuccessRate[] {
  const totals = new Map<string, { correct: number; wrong: number }>();
  for (const a of answers) {
    if (a.skipped) continue; // boş bırakılan yanlış sayılmaz
    const t = totals.get(a[key]) ?? { correct: 0, wrong: 0 };
    if (a.correct) t.correct += 1;
    else t.wrong += 1;
    totals.set(a[key], t);
  }
  return [...totals]
    .map(([id, t]) => ({ id, ...t, pct: Math.round((t.correct / (t.correct + t.wrong)) * 100) }))
    .sort((a, b) => a.pct - b.pct || b.wrong - a.wrong);
}

/** Bu yüzdenin altında kalan konu karnede "tekrar edilmeli" sayılır. */
const REVIEW_BELOW_PCT = 75;

export interface UnitReport {
  id: string;
  title: string;
  status: 'bitti' | 'yarim' | 'baslamadi';
  correct: number;
  wrong: number;
  /** Cevap kaydı yoksa null. */
  pct: number | null;
  needsReview: boolean;
  /** YYYY-MM-DD */
  lastStudied: string | null;
  hardQuestions: string[];
}

export interface SubjectReport {
  subject: SubjectMeta;
  correct: number;
  wrong: number;
  pct: number | null;
  units: UnitReport[];
}

function successPct(correct: number, wrong: number): number | null {
  return correct + wrong === 0 ? null : Math.round((correct / (correct + wrong)) * 100);
}

function buildUnitReport(unit: CurriculumUnit, progress: StudentProgress): UnitReport {
  const answers = progress.answerLog.filter((a) => a.unitId === unit.id);
  const solved = new Set(answers.filter((a) => a.correct).map((a) => a.questionId));
  const missed = new Set(answers.filter((a) => !a.correct).map((a) => a.questionId));
  const correct = answers.filter((a) => a.correct).length;
  const wrong = answers.filter((a) => !a.correct && !a.skipped).length;
  const pct = successPct(correct, wrong);
  // Yeni yumurta completedUnits'i sıfırlar; tüm soruları çözülmüş konu yine de bitmiştir
  const done =
    progress.completedUnits.includes(unit.id) ||
    unit.questions.every((q) => solved.has(q.id)) ||
    // kaynak testi olan ünitede, test varyantlarından biri baştan sona çözüldüyse de bitmiştir
    sourceTestIds(unit).some((ids) => ids.length > 0 && ids.every((id) => solved.has(id)));
  const last = answers.at(-1);
  return {
    id: unit.id,
    title: unit.shortTitle,
    status: done ? 'bitti' : answers.length > 0 ? 'yarim' : 'baslamadi',
    correct,
    wrong,
    pct,
    needsReview: pct !== null && pct < REVIEW_BELOW_PCT,
    lastStudied: last ? localDay(new Date(last.at)) : null,
    hardQuestions: [
      ...unit.questions.filter((q) => missed.has(q.id)).map((q) => q.prompt),
      ...[...missed].flatMap((id) => {
        const prompt = SOURCE_PROMPTS.get(id);
        return prompt ? [prompt] : [];
      }),
    ],
  };
}

/** Karne: öğrenci ve öğretmen ekranı aynı hesabı kullanır. */
export function buildReport(progress: StudentProgress, subjects: SubjectId[]): SubjectReport[] {
  return SUBJECTS.filter((s) => subjects.includes(s.id)).map((subject) => {
    const units = CURRICULUM_UNITS[subject.id].map((u) => buildUnitReport(u, progress));
    const correct = units.reduce((sum, u) => sum + u.correct, 0);
    const wrong = units.reduce((sum, u) => sum + u.wrong, 0);
    return { subject, correct, wrong, pct: successPct(correct, wrong), units };
  });
}

/**
 * Görev verildikten sonra o üniteden ilk denemede doğru çözülen farklı soru sayısı.
 * Yanlıştan sonra bulunan doğru sayılmaz; yoksa şıklara sırayla basarak ödev biter.
 */
export function assignmentSolvedCount(assignment: GroupAssignment, progress: StudentProgress): number {
  const since = Date.parse(assignment.createdAt);
  if (assignment.kind === 'not') {
    return progress.noteReads?.some((r) => r.unitId === assignment.unitId && Date.parse(r.at) >= since) ? 1 : 0;
  }
  const solved = new Set(
    attemptStarts(progress.answerLog)
      .filter(
        (a) =>
          a.correct &&
          a.unitId === assignment.unitId &&
          Date.parse(a.at) >= since &&
          (assignment.testNo === undefined || a.questionId.includes(`-t${assignment.testNo}-`))
      )
      .map((a) => a.questionId)
  );
  return Math.min(solved.size, assignment.questionCount);
}
