import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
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
    const t = totals.get(a[key]) ?? { correct: 0, wrong: 0 };
    if (a.correct) t.correct += 1;
    else t.wrong += 1;
    totals.set(a[key], t);
  }
  return [...totals]
    .map(([id, t]) => ({ id, ...t, pct: Math.round((t.correct / (t.correct + t.wrong)) * 100) }))
    .sort((a, b) => a.pct - b.pct || b.wrong - a.wrong);
}

export interface SubjectReport {
  subject: SubjectMeta;
  doneUnits: number;
  totalUnits: number;
  correct: number;
  wrong: number;
  /** Hiç cevap yoksa null. */
  pct: number | null;
  strong: string[];
  review: string[];
}

/** Karne: öğrenci ve öğretmen ekranı aynı hesabı kullanır. */
export function buildReport(progress: StudentProgress, subjects: SubjectId[]): SubjectReport[] {
  return SUBJECTS.filter((s) => subjects.includes(s.id)).map((subject) => {
    const units = CURRICULUM_UNITS[subject.id];
    const answers = answersInSubjects(progress, [subject.id]);
    const correct = answers.filter((a) => a.correct).length;
    const rates = new Map(successBy(answers, 'unitId').map((r) => [r.id, r.pct]));
    const titles = (match: (pct: number) => boolean) =>
      units
        .filter((u) => {
          const pct = rates.get(u.id);
          return pct !== undefined && match(pct);
        })
        .map((u) => u.shortTitle);
    return {
      subject,
      doneUnits: units.filter((u) => progress.completedUnits.includes(u.id)).length,
      totalUnits: units.length,
      correct,
      wrong: answers.length - correct,
      pct: answers.length === 0 ? null : Math.round((correct / answers.length) * 100),
      strong: titles((pct) => pct >= 75),
      review: titles((pct) => pct < 75),
    };
  });
}

/** Görev verildikten sonra o üniteden doğru çözülen farklı soru sayısı. */
export function assignmentSolvedCount(assignment: GroupAssignment, progress: StudentProgress): number {
  const since = Date.parse(assignment.createdAt);
  const solved = new Set(
    progress.answerLog
      .filter((a) => a.correct && a.unitId === assignment.unitId && Date.parse(a.at) >= since)
      .map((a) => a.questionId)
  );
  return Math.min(solved.size, assignment.questionCount);
}
