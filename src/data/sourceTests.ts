import fenJson from '../../kaynaklar/fen/fen.json';
import matematikJson from '../../kaynaklar/matematik/matematik.json';
import turkceJson from '../../kaynaklar/turkce/turkce.json';
import sosyalJson from '../../kaynaklar/sosyal/sosyal.json';
import ingilizceJson from '../../kaynaklar/ingilizce/ingilizce.json';
import dinJson from '../../kaynaklar/din/din.json';
import bilisimJson from '../../kaynaklar/bilisim/bilisim.json';
import fenKarisik from '../../kaynaklar/fen/karisik.json';
import matematikKarisik from '../../kaynaklar/matematik/karisik.json';
import turkceKarisik from '../../kaynaklar/turkce/karisik.json';
import sosyalKarisik from '../../kaynaklar/sosyal/karisik.json';
import ingilizceKarisik from '../../kaynaklar/ingilizce/karisik.json';
import dinKarisik from '../../kaynaklar/din/karisik.json';
import bilisimKarisik from '../../kaynaklar/bilisim/karisik.json';
import { CURRICULUM_UNITS } from './curriculum';
import type { AnswerRecord, CurriculumUnit, PlacementLevel, QuizQuestion, SubjectId } from '../types';

/**
 * kaynaklar/ klasöründeki derlenmiş soru bankası (her konuda 4 test x 12 soru).
 * Dersteki "Hadi Teste!" bu sorulardan gelir; kaynağı olmayan üniteler
 * (Fen'deki Lab Güvenliği) eski mini testi kullanır.
 */

interface SourceQuestion {
  id: string;
  s: string; // soru
  c: string[]; // şıklar
  a: string; // doğru şık
  x: string; // açıklama
}

export interface SourceTopic {
  id: string;
  ad: string; // konu adı
  not: string; // konu notu (başlıklı bölümler)
  unite: number;
  /** Okulda işlendiği haftalar, ör. "2-3" (MEB çerçeve yıllık planı). */
  haftalar: string | null;
  testler: { no: number; sorular: SourceQuestion[] }[];
}

interface LevelQuestion extends SourceQuestion {
  konu: string;
  gorsel?: string[];
}

/** Kaynaktaki seviye belirleme sınavı ve puanlama kuralları. */
export interface SourcePlacement {
  puanlama: {
    /** Konudaki doğru sayısı → durum */
    durumlar: Record<string, PlacementLevel>;
    /** Duruma göre başlanacak test no */
    baslangicTesti: Record<PlacementLevel, number>;
    /** 12 soruluk testte bu kadar ilk denemede doğru: durum bir üst seviyeye çıkar */
    seviyeAtlamaTestEsigi: number;
  };
  sorular: LevelQuestion[];
}

export interface SourceSubject {
  ders: SubjectId;
  konular: SourceTopic[];
  seviyeBelirleme?: SourcePlacement;
}

/** Konu sayfasındaki seviye tespiti ile seviye belirleme sınavı aynı durumları kullanır. */
export type LevelStatus = PlacementLevel;

/** kaynaklar/<ders>/gorsel/*.svg → derlenmiş dosya adresi */
const IMAGE_URLS = import.meta.glob('../../kaynaklar/*/gorsel/*.svg', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/** Metindeki `![açıklama](gorsel/x.svg)` yollarını o dersin görsel adresine çevirir. */
function resolveImages(text: string, ders: string): string {
  return text.replace(/\]\((gorsel\/[^)\s]+)\)/g, (all, path: string) => {
    const url = IMAGE_URLS[`../../kaynaklar/${ders}/${path}`];
    return url ? `](${url})` : all;
  });
}

function withImages<Q extends SourceQuestion>(q: Q, ders: string): Q {
  return {
    ...q,
    s: resolveImages(q.s, ders),
    c: q.c.map((c) => resolveImages(c, ders)),
    a: resolveImages(q.a, ders),
    x: resolveImages(q.x, ders),
  };
}

/** Kaynağı bir kez dolaşıp soru, şık ve açıklamalardaki görsel yollarını çözer. */
function prepare(raw: unknown): SourceSubject {
  const subject = raw as SourceSubject;
  const ders = subject.ders;
  return {
    ...subject,
    konular: subject.konular.map((k) => ({
      ...k,
      not: resolveImages(k.not ?? '', ders),
      testler: k.testler.map((t) => ({ ...t, sorular: t.sorular.map((q) => withImages(q, ders)) })),
    })),
    seviyeBelirleme: subject.seviyeBelirleme && {
      ...subject.seviyeBelirleme,
      sorular: subject.seviyeBelirleme.sorular.map((q) => withImages(q, ders)),
    },
  };
}

/** Testleri, notları ve seviye tespiti kaynaktan gelen dersler. */
export const SOURCES = [fenJson, matematikJson, turkceJson, sosyalJson, ingilizceJson, dinJson, bilisimJson].map(prepare);

/** Bir testteki soru sayısı. Çok konulu Fen ünitelerinde de toplam bu kadar olur. */
export const TEST_LENGTH = 12;

const TOPICS_BY_SUBJECT = new Map(SOURCES.map((s) => [s.ders, s.konular]));
const SUBJECT_BY_ID = new Map(SOURCES.map((s) => [s.ders, s]));

/** Kaynak konusunun bağlı olduğu ünite: fen-3 ünitesi = kaynaktaki unite: 3 olan tüm konular. */
export function unitIdOfTopic(subject: SubjectId, topic: SourceTopic): string {
  return subject === 'fen' ? `fen-${topic.unite}` : topic.id;
}

/** Ünite → ona bağlı kaynak konuları. Kaynağı olmayan ünite için boş liste. */
export function topicsOfUnit(unit: CurriculumUnit): SourceTopic[] {
  const topics = TOPICS_BY_SUBJECT.get(unit.subject);
  if (!topics) return [];
  return topics.filter((t) => unitIdOfTopic(unit.subject, t) === unit.id);
}


/** Eşleştirme için: küçük harf, noktalama yok, boşlukları sadeleştirilmiş metin. */
const norm = (s: string) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/[^a-zçğıöşü0-9]+/g, ' ')
    .trim();

/** Dört harften uzun sözcüklerin ilk beş harfi (ek farklarını yutar). */
const stems = (s: string) =>
  new Set(
    norm(s)
      .split(' ')
      .filter((w) => w.length >= 4)
      .map((w) => w.slice(0, 5))
  );

interface NoteSection {
  title: string;
  stems: Set<string>;
}

const SECTIONS = new Map<string, NoteSection[]>();

/** Konu notunu başlıklarına göre bölümlere ayırır (### Başlık veya satırın tamamı **Kalın**). */
function sectionsOf(topic: SourceTopic): NoteSection[] {
  const cached = SECTIONS.get(topic.id);
  if (cached) return cached;
  const out: NoteSection[] = [];
  let title: string | null = null;
  let body: string[] = [];
  const flush = () => {
    if (title) out.push({ title, stems: stems(body.join(' ')) });
  };
  for (const line of (topic.not ?? '').split('\n')) {
    const m = /^\s*(?:#{1,4}\s+(.+?)|\*\*([^*]{2,60})\*\*)\s*$/.exec(line);
    const heading = m ? (m[1] ?? m[2]).replace(/\*\*/g, '').replace(/^\d+\.\s*/, '').trim() : null;
    if (heading && !/[.:?!=]$/.test(heading) && !heading.includes('=')) {
      flush();
      title = heading;
      body = [];
    } else {
      body.push(line);
    }
  }
  flush();
  SECTIONS.set(topic.id, out);
  return out;
}

/** Bir ifade doğru cevabı ele veriyorsa true; ipucuna konmaz. */
function leaksAnswer(text: string, answer: string): boolean {
  const t = norm(text);
  const a = norm(answer);
  if (!t || a.length < 3) return false;
  return t.includes(a) || (t.length >= 4 && a.includes(t));
}

/**
 * Cevabı söylemeyen, gidilecek yolu gösteren ipucu: konu ve (varsa) konu notunun
 * ilgili bölümü. Kaynaktaki açıklama (q.x) cevabı içerdiği için ipucuna konmaz
 * (doğru şık bulununca gösterilir); burada yalnızca hangi bölümle ilgili olduğunu bulmak için kullanılır.
 */
function routeHint(q: SourceQuestion, topic: SourceTopic): string {
  const wanted = stems(`${q.s} ${q.a} ${q.x}`);
  let best: NoteSection | null = null;
  let bestScore = 3; // en az 4 ortak sözcük
  let secondScore = 0;
  for (const sec of sectionsOf(topic)) {
    let score = 0;
    for (const w of sec.stems) if (wanted.has(w)) score++;
    if (score > bestScore) {
      secondScore = bestScore;
      best = sec;
      bestScore = score;
    } else if (score > secondScore) {
      secondScore = score;
    }
  }
  // Eşleşme net değilse bölüm gösterme (yanlış yere yönlendirmesin)
  if (best && bestScore - secondScore < 2) best = null;
  const topicOk = !leaksAnswer(topic.ad, q.a);
  const sectionOk = best !== null && !leaksAnswer(best.title, q.a);
  const finish = 'Sonra bilmediğin şıkları teker teker ele.';
  if (sectionOk && best) {
    return topicOk
      ? `Bu soru “${topic.ad}” konusundaki “${best.title}” bölümüyle ilgili. Önce o bölümü hatırla. ${finish}`
      : `Bu soru “${best.title}” bölümüyle ilgili. Önce o bölümü hatırla. ${finish}`;
  }
  return topicOk
    ? `Bu soru “${topic.ad}” konusundan. Önce konunun ana fikirlerini hatırla. ${finish}`
    : `Önce konunun ana fikirlerini hatırla. ${finish}`;
}

export function toQuizQuestion(q: SourceQuestion, topic: SourceTopic): QuizQuestion | null {
  const correctIndex = q.c.indexOf(q.a);
  if (correctIndex < 0) return null; // bozuk kayıt: teste hiç koyma
  return { id: q.id, prompt: q.s, options: q.c, correctIndex, hint: routeHint(q, topic), explanation: q.x };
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
      const quiz = toQuizQuestion(q, topic);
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
 * Ünitede hiç test çözülmediyse ve seviye sınavı bir başlangıç testi önerdiyse (startTestNo) o verilir.
 */
export function pickSourceTest(
  unit: CurriculumUnit,
  answerLog: AnswerRecord[],
  /** Öğrenci konu sayfasından belli bir testi seçtiyse o test gelir. */
  chosenTestNo?: number,
  /** Ünitede hiç test çözülmediyse seviye sınavının önerdiği başlangıç testi. */
  startTestNo?: number
): QuizQuestion[] | null {
  const topics = topicsOfUnit(unit);
  const numbers = testNumbers(topics);
  if (numbers.length === 0) return null;
  if (chosenTestNo !== undefined && numbers.includes(chosenTestNo)) {
    const chosen = buildTest(topics, chosenTestNo);
    if (chosen.length > 0) return chosen;
  }

  const lastUsed = new Map<number, number>(numbers.map((n) => [n, -1]));
  for (const a of answerLog) {
    if (a.unitId !== unit.id) continue;
    const m = /-t(\d+)-\d+$/.exec(a.questionId);
    if (!m) continue;
    const no = Number(m[1]);
    if (lastUsed.has(no)) lastUsed.set(no, Math.max(lastUsed.get(no) ?? -1, Date.parse(a.at)));
  }
  const untouched = [...lastUsed.values()].every((t) => t === -1);
  const testNo =
    untouched && startTestNo !== undefined && numbers.includes(startTestNo)
      ? startTestNo
      : [...numbers].sort((x, y) => (lastUsed.get(x) ?? -1) - (lastUsed.get(y) ?? -1) || x - y)[0];

  const questions = buildTest(topics, testNo);
  return questions.length > 0 ? questions : null;
}

/** Öğretmenin göreceği hali: öğrenciye gidecek sorular, kaynaktaki açıklamalarıyla. */
export function teacherTestQuestions(unit: CurriculumUnit, testNo?: number): QuizQuestion[] {
  return testNo === undefined ? unit.questions : buildTest(topicsOfUnit(unit), testNo);
}

/* ---- Karışık sorular: doğru/yanlış, boşluk doldurma, eşleştirme (kaynaklar/<ders>/karisik.json) ---- */

interface MixedQuestion {
  id: string;
  konu: string;
  s: string;
  x?: string;
  tur: string; // 'dy' | 'bosluk' | 'eslestirme'
  a?: string | string[];
  c?: string[][];
}

const MIXED_BY_TOPIC = new Map<string, MixedQuestion[]>();
for (const q of [
  fenKarisik, matematikKarisik, turkceKarisik, sosyalKarisik, ingilizceKarisik, dinKarisik, bilisimKarisik,
].flat() as MixedQuestion[]) {
  MIXED_BY_TOPIC.set(q.konu, [...(MIXED_BY_TOPIC.get(q.konu) ?? []), q]);
}

/** Cevabı söylemeyen ipucu: kelimenin ilk harfi ve uzunluğu, sayılarda yalnızca konu. */
function blankHint(answer: string, topic: string): string {
  if (/^\d+$/.test(answer) || answer.length < 4) {
    return leaksAnswer(topic, answer) || norm(topic).split(' ').includes(norm(answer))
      ? 'Konu notlarındaki ilgili bölümü hatırla ve yeniden dene.'
      : `“${topic}” notlarındaki ilgili bölümü hatırla ve yeniden dene.`;
  }
  const size = answer.includes(' ') ? `${answer.split(' ').length} sözcük` : `${answer.length} harfli`;
  return `Cevap “${answer[0].toLocaleUpperCase('tr')}” ile başlıyor, ${size}.`;
}

function toMixedQuiz(q: MixedQuestion, topic: SourceTopic): QuizQuestion {
  const base = { id: q.id, prompt: q.s, explanation: q.x };
  if (q.tur === 'bosluk') {
    const accepted = q.a as string[];
    return { ...base, kind: 'bosluk', options: [], correctIndex: -1, accepted, hint: blankHint(accepted[0], topic.ad) };
  }
  if (q.tur === 'eslestirme') {
    return {
      ...base, kind: 'eslestirme', options: [], correctIndex: -1, pairs: q.c as [string, string][],
      hint: 'Önce en emin olduğun çifti eşleştir, kalanlar kolaylaşır.',
    };
  }
  return {
    ...base, kind: 'dogru-yanlis', options: ['Doğru', 'Yanlış'], correctIndex: q.a === 'Doğru' ? 0 : 1,
    hint: 'İfadeyi bir kez daha, yavaşça oku.',
  };
}

/** Ünitenin karışık soruları (kaynağı yoksa boş). */
export function mixedQuestions(unit: CurriculumUnit): QuizQuestion[] {
  return topicsOfUnit(unit).flatMap((t) => (MIXED_BY_TOPIC.get(t.id) ?? []).map((q) => toMixedQuiz(q, t)));
}

const ALL_UNITS = new Map(Object.values(CURRICULUM_UNITS).flat().map((u) => [u.id, u]));
const QUESTIONS_BY_UNIT = new Map<string, Map<string, QuizQuestion>>();

/** Kimliği bilinen soruyu bulur (hangi testten olursa olsun); soru kaldırıldıysa null. */
export function findQuestion(unitId: string, questionId: string): QuizQuestion | null {
  let index = QUESTIONS_BY_UNIT.get(unitId);
  if (!index) {
    const unit = ALL_UNITS.get(unitId);
    if (!unit) return null;
    const fromTests = topicsOfUnit(unit).flatMap((topic) =>
      topic.testler.flatMap((t) => t.sorular.flatMap((q) => toQuizQuestion(q, topic) ?? []))
    );
    index = new Map([...unit.questions, ...fromTests, ...mixedQuestions(unit)].map((q) => [q.id, q]));
    QUESTIONS_BY_UNIT.set(unitId, index);
  }
  return index.get(questionId) ?? null;
}

/** Raporda tek satır: görseller çıkarılmış ilk paragraf, kalın işaretleri olmadan. */
function plainPrompt(text: string): string {
  const firstLine = text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length > 0);
  if (firstLine) return firstLine.replace(/\*\*/g, '');
  const alt = /!\[([^\]]*)\]/.exec(text)?.[1];
  return alt ? `Görsel: ${alt}` : '';
}

/** Kaynak sorularının metni (öğretmen raporunda "zorlanılan sorular" için). */
export const SOURCE_PROMPTS = new Map<string, string>(
  SOURCES.flatMap((s) =>
    s.konular.flatMap((k) => [
      ...k.testler.flatMap((t) => t.sorular.map((q) => [q.id, plainPrompt(q.s)] as const)),
      ...(MIXED_BY_TOPIC.get(k.id) ?? []).map((q) => [q.id, q.s] as const),
    ])
  )
);

/** Ünitenin her test varyantının soru kimlikleri; bir varyantın tamamı çözüldüyse ünite bitmiştir. */
export function sourceTestIds(unit: CurriculumUnit): string[][] {
  const topics = topicsOfUnit(unit);
  return testNumbers(topics).map((no) => buildTest(topics, no).map((q) => q.id));
}

/** Ünitenin test numaraları (kaynağı yoksa boş). */
export function unitTestNumbers(unit: CurriculumUnit): number[] {
  return testNumbers(topicsOfUnit(unit));
}

export interface TestScore {
  /** Son denemede ilk seferde doğru bilinen soru sayısı */
  correct: number;
  /** Son denemede cevaplanan soru sayısı */
  answered: number;
  total: number;
}

/** Aynı soruya bundan uzun aradan sonra gelen cevap yeni denemedir (yanlışta bırakılıp çıkılan test). */
const NEW_ATTEMPT_GAP_MS = 10 * 60 * 1000;

/**
 * Her denemenin ilk cevabı, kayıt sırasıyla. Yanlıştan sonra doğru şık seçilince iki kayıt düşer;
 * doğru ya da boş bırakılan kayıttan, ya da uzun aradan sonraki ilk kayıt yeni denemedir.
 */
export function attemptStarts(answerLog: AnswerRecord[]): AnswerRecord[] {
  const starts: AnswerRecord[] = [];
  const last = new Map<string, AnswerRecord>();
  for (const a of answerLog) {
    const prev = last.get(a.questionId);
    if (!prev || prev.correct || prev.skipped || Date.parse(a.at) - Date.parse(prev.at) > NEW_ATTEMPT_GAP_MS) {
      starts.push(a);
    }
    last.set(a.questionId, a);
  }
  return starts;
}

/** Her kaynak sorusunun son denemesindeki ilk cevabı (ilk seferde doğru mu). */
function latestAttempts(unit: CurriculumUnit, answerLog: AnswerRecord[]): Map<string, AnswerRecord> {
  const firstOfLast = new Map<string, AnswerRecord>();
  for (const a of attemptStarts(answerLog)) {
    if (a.unitId === unit.id && /-t\d+-\d+$/.test(a.questionId)) firstOfLast.set(a.questionId, a);
  }
  return firstOfLast;
}

function firstTryOfLatest(unit: CurriculumUnit, answerLog: AnswerRecord[]): Map<string, boolean> {
  return new Map([...latestAttempts(unit, answerLog)].map(([id, a]) => [id, a.correct]));
}

/** Her testin son deneme puanı: her sorunun son denemesindeki ilk cevabı sayılır. */
export function testScores(unit: CurriculumUnit, answerLog: AnswerRecord[]): Map<number, TestScore> {
  const firstOfLast = firstTryOfLatest(unit, answerLog);
  const topics = topicsOfUnit(unit);
  const out = new Map<number, TestScore>();
  for (const no of testNumbers(topics)) {
    const ids = buildTest(topics, no).map((q) => q.id);
    const answered = ids.filter((id) => firstOfLast.has(id));
    if (answered.length === 0) continue;
    out.set(no, {
      correct: answered.filter((id) => firstOfLast.get(id)).length,
      answered: answered.length,
      total: ids.length,
    });
  }
  return out;
}

export interface WrongQuestion {
  question: QuizQuestion;
  testNo: number;
  /** Listede gösterilecek tek satır */
  preview: string;
  /** Son denemede boş bırakıldı (yanlış şık seçilmedi) */
  skipped: boolean;
}

/**
 * "Yanlışlarım": son denemesinde ilk seferde bilinemeyen ya da boş bırakılan sorular, test sırasıyla.
 * Tekrar çözülüp ilk seferde bilinince listeden çıkar.
 */
export function wrongQuestions(unit: CurriculumUnit, answerLog: AnswerRecord[]): WrongQuestion[] {
  const latest = latestAttempts(unit, answerLog);
  const out: WrongQuestion[] = [];
  for (const topic of topicsOfUnit(unit)) {
    for (const test of topic.testler) {
      for (const q of test.sorular) {
        const attempt = latest.get(q.id);
        if (!attempt || attempt.correct) continue;
        const quiz = toQuizQuestion(q, topic);
        if (quiz) out.push({ question: quiz, testNo: test.no, preview: plainPrompt(q.s), skipped: attempt.skipped === true });
      }
    }
  }
  return out.sort((x, y) => x.testNo - y.testNo);
}

/** Ünitenin çalışma notları: her kaynak konusu için başlık ve markdown metni. */
export function unitNotes(unit: CurriculumUnit): { title: string; text: string }[] {
  return topicsOfUnit(unit)
    .filter((t) => t.not)
    .map((t) => ({ title: t.ad, text: t.not as string }));
}

export interface LevelCheck {
  questions: (QuizQuestion & { topicId: string })[];
  topics: { id: string; title: string }[];
  /** Bir konudaki doğru sayısı → durum */
  statusOf: (correct: number) => LevelStatus;
  startTestOf: (status: LevelStatus) => number;
}

/** Ünitenin seviye tespit soruları (kaynaktaki seviye belirleme sınavından o konuya düşenler). */
export function unitLevelCheck(unit: CurriculumUnit): LevelCheck | null {
  const seviye = SUBJECT_BY_ID.get(unit.subject)?.seviyeBelirleme;
  const topics = topicsOfUnit(unit);
  if (!seviye || topics.length === 0) return null;
  const ids = new Set(topics.map((t) => t.id));
  const questions = seviye.sorular
    .filter((q) => ids.has(q.konu))
    .map((q) => {
      // Seviye tespitinde açıklama sınav bitince, doğru cevapla birlikte gösterilir;
      // bu yüzden kaynaktaki açıklama (q.x) cevabı ele verse de olduğu gibi kullanılır.
      const correctIndex = q.c.indexOf(q.a);
      if (correctIndex < 0) return null;
      return { id: q.id, prompt: q.s, options: q.c, correctIndex, hint: q.x, topicId: q.konu };
    })
    .filter((q): q is QuizQuestion & { topicId: string } => q !== null);
  if (questions.length === 0) return null;
  const { durumlar, baslangicTesti } = seviye.puanlama;
  const maxKey = Math.max(...Object.keys(durumlar).map(Number));
  return {
    questions,
    topics: topics.map((t) => ({ id: t.id, title: t.ad })),
    statusOf: (correct) => durumlar[String(Math.min(correct, maxKey))] ?? 'eksik',
    startTestOf: (status) => baslangicTesti[status] ?? 1,
  };
}

/** 36 haftalık plan: her haftada işlenen konular (kaynaktaki `haftalar` alanından). */
export function planWeeks(): { week: number; topics: { topicId: string; unitId: string; subject: SubjectId; title: string }[] }[] {
  const all = SOURCES.flatMap((s) =>
    s.konular.flatMap((t) => {
      const [from, to = from] = (t.haftalar ?? '').split('-').map(Number);
      return from ? [{ from, to, topicId: t.id, unitId: unitIdOfTopic(s.ders, t), subject: s.ders, title: t.ad }] : [];
    })
  );
  return Array.from({ length: 36 }, (_, i) => ({
    week: i + 1,
    topics: all
      .filter((t) => t.from <= i + 1 && t.to >= i + 1)
      .map(({ topicId, unitId, subject, title }) => ({ topicId, unitId, subject, title })),
  }));
}

const PDF_URLS = import.meta.glob('../../kaynaklar/{matematik,fen,turkce,sosyal,ingilizce,din,bilisim}/pdf/*-soru-bankasi.pdf', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/** Dersin soru bankası PDF'inin adresi. */
export function subjectPdfUrl(subject: CurriculumUnit['subject']): string | null {
  const key = Object.keys(PDF_URLS).find((k) => k.includes(`/kaynaklar/${subject}/pdf/`));
  return key ? PDF_URLS[key] : null;
}
