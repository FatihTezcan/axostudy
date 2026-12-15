import { createGroupCode, createId, localDay } from '../utils/classroom';
import type { AnswerRecord, GroupMember, StudentGroup, SubjectId } from '../types';
import { CURRICULUM_UNITS } from './curriculum';

const SUBJECTS: SubjectId[] = ['matematik', 'fen'];

/** Her sütun: ad, biten matematik / fen ünitesi, kaç gün önce girdi, kaç soruda bir yanlış yaptı */
const STUDENTS: [string, number, number, number, number][] = [
  ['Örnek Öğrenci 1', 3, 4, 0, 5],
  ['Örnek Öğrenci 2', 2, 2, 1, 2],
  ['Örnek Öğrenci 3', 4, 3, 0, 4],
  ['Örnek Öğrenci 4', 1, 2, 6, 2],
  ['Örnek Öğrenci 5', 2, 3, 2, 3],
];

/** Paneli tek cihazda gösterebilmek için kurgusal öğrencilerle dolu grup. */
export function createSampleGroup(groups: StudentGroup[]): StudentGroup {
  const now = Date.now();
  const members = STUDENTS.map(([name, mathDone, fenDone, daysAgo, wrongEvery]): GroupMember => {
    const at = new Date(now - daysAgo * 86_400_000).toISOString();
    const units = [
      ...CURRICULUM_UNITS.matematik.slice(0, mathDone),
      ...CURRICULUM_UNITS.fen.slice(0, fenDone),
    ];
    const answerLog: AnswerRecord[] = units
      .flatMap((u) => u.questions.map((q) => ({ unitId: u.id, questionId: q.id })))
      .flatMap((q, i) => [
        ...(i % wrongEvery === 1 ? [{ ...q, correct: false, at }] : []),
        { ...q, correct: true, at },
      ]);
    return {
      id: createId(),
      name,
      joinedAt: at,
      sampleProgress: {
        completedUnits: units.map((u) => u.id),
        currentNodeBySubject: { matematik: mathDone, fen: fenDone, turkce: 0, sosyal: 0, ingilizce: 0, din: 0, bilisim: 0 },
        lastVisitDate: localDay(new Date(at)),
        answerLog,
      },
    };
  });

  return {
    id: createId(),
    name: 'Örnek Grup',
    className: '5-A',
    subjects: SUBJECTS,
    code: createGroupCode(groups),
    archived: false,
    isSample: true,
    members,
    assignments: [],
    messages: [],
  };
}
