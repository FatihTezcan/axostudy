import fenJson from '../../kaynaklar/fen/fen.json';
import matematikJson from '../../kaynaklar/matematik/matematik.json';
import turkceJson from '../../kaynaklar/turkce/turkce.json';
import type { AnswerRecord, CurriculumUnit, QuizQuestion } from '../types';

/**
 * kaynaklar/ klasöründeki derlenmiş soru bankası (her konuda 4 test x 12 soru).
 * Dersteki "Hadi Teste!" bu sorulardan gelir; kaynağı olmayan üniteler
 * (Sosyal, İngilizce, Lab Güvenliği) eski mini testi kullanır.
 */

interface SourceQuestion {
  id: string;
  s: string; // soru
  c: string[]; // şıklar
  a: string; // doğru şık
  x: string; // açıklama
}

interface SourceTopic {
  id: string;
  unite: number;
  testler: { no: number; sorular: SourceQuestion[] }[];
}

interface SourceSubject {
  ders: string;
  konular: SourceTopic[];
}

const SOURCES = [fenJson, matematikJson, turkceJson] as unknown as SourceSubject[];

/** Bir testteki soru sayısı. Çok konulu Fen ünitelerinde de toplam bu kadar olur. */
export const TEST_LENGTH = 12;

const TOPICS_BY_SUBJECT = new Map(SOURCES.map((s) => [s.ders, s.konular]));

/** Ünite → ona bağlı kaynak konuları. Kaynağı olmayan ünite için boş liste. */
function topicsOfUnit(unit: CurriculumUnit): SourceTopic[] {
  const topics = TOPICS_BY_SUBJECT.get(unit.subject);
  if (!topics) return [];
  if (unit.subject === 'fen') {
    // fen-3 ünitesi = kaynaktaki unite: 3 olan tüm konular
    return topics.filter((t) => `fen-${t.unite}` === unit.id);
  }
  return topics.filter((t) => t.id === unit.id);
}

function toQuizQuestion(q: SourceQuestion): QuizQuestion | null {
  const correctIndex = q.c.indexOf(q.a);
  if (correctIndex < 0) return null; // bozuk kayıt: teste hiç koyma
  return { id: q.id, prompt: q.s, options: q.c, correctIndex, hint: q.x };
}

/** Bir ünitenin test no'suna göre soru listesi (çok konuluysa konulara eşit dağıtılır). */
function buildTest(topics: SourceTopic[], testNo: number): QuizQuestion[] {
  const base = Math.floor(TEST_LENGTH / topics.length);
  const extra = TEST_LENGTH % topics.length;
  const out: QuizQuestion[] = [];
  topics.forEach((topic, i) => {
    const quota = base + (i < extra ? 1 : 0);
    const test = topic.testler.find((t) => t.no === testNo);
    for (const q of (test?.sorular ?? []).slice(0, quota)) {
      const quiz = toQuizQuestion(q);
      if (quiz) out.push(quiz);
    }
  });
  return out;
}

function testNumbers(topics: SourceTopic[]): number[] {
  return topics[0]?.testler.map((t) => t.no) ?? [];
}

/** Bu ünitenin kaynak testi var mı, kaç soru. Yoksa null. */
export function sourceTestSize(unit: CurriculumUnit): number | null {
  const topics = topicsOfUnit(unit);
  if (topics.length === 0) return null;
  const no = testNumbers(topics)[0];
  return no === undefined ? null : buildTest(topics, no).length || null;
}

/**
 * Öğrenciye verilecek test. Daha önce hiç çözülmemiş en küçük numaralı testle başlar,
 * hepsi çözüldüyse en eski çözüleni tekrar verir; böylece her seferinde başka sorular gelir.
 */
export function pickSourceTest(
  unit: CurriculumUnit,
  answerLog: AnswerRecord[]
): QuizQuestion[] | null {
  const topics = topicsOfUnit(unit);
  const numbers = testNumbers(topics);
  if (numbers.length === 0) return null;

  const lastUsed = new Map<number, number>(numbers.map((n) => [n, -1]));
  for (const a of answerLog) {
    if (a.unitId !== unit.id) continue;
    const m = /-t(\d+)-\d+$/.exec(a.questionId);
    if (!m) continue;
    const no = Number(m[1]);
    if (lastUsed.has(no)) lastUsed.set(no, Math.max(lastUsed.get(no) ?? -1, Date.parse(a.at)));
  }
  const testNo = [...numbers].sort(
    (x, y) => (lastUsed.get(x) ?? -1) - (lastUsed.get(y) ?? -1) || x - y
  )[0];

  const questions = buildTest(topics, testNo);
  return questions.length > 0 ? questions : null;
}

/** Raporda tek satır: ilk paragraf, kalın işaretleri olmadan. */
function plainPrompt(text: string): string {
  return text.split('\n')[0].replace(/\*\*/g, '').trim();
}

/** Kaynak sorularının metni (öğretmen raporunda "zorlanılan sorular" için). */
export const SOURCE_PROMPTS = new Map<string, string>(
  SOURCES.flatMap((s) =>
    s.konular.flatMap((k) => k.testler.flatMap((t) => t.sorular.map((q) => [q.id, plainPrompt(q.s)] as const)))
  )
);

/** Ünitenin her test varyantının soru kimlikleri; bir varyantın tamamı çözüldüyse ünite bitmiştir. */
export function sourceTestIds(unit: CurriculumUnit): string[][] {
  const topics = topicsOfUnit(unit);
  return testNumbers(topics).map((no) => buildTest(topics, no).map((q) => q.id));
}
