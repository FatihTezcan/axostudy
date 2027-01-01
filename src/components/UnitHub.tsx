import React, { Suspense, lazy, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Check,
  ClipboardList,
  Download,
  FileText,
  Gauge,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import type { AnswerRecord, CurriculumUnit, QuizQuestion, SubjectMeta } from '../types';
import {
  mixedQuestions,
  subjectPdfUrl,
  testScores,
  unitLevelCheck,
  unitNotes,
  unitTestNumbers,
  wrongQuestions,
  type LevelStatus,
  type TestScore,
} from '../data/sourceTests';
import { Inline, RichText } from './RichText';
import { soundEngine } from '../utils/sound';

type HubTab = 'notlar' | 'testler' | 'seviye' | 'yanlislar';

/** Yanlışlarım'da bir seferde tekrar çözülen en çok soru */
const REVIEW_SIZE = 12;

// pdf.js ağır: yalnız PDF açılınca yüklensin
const PdfViewer = lazy(() => import('./PdfViewer'));

// Soru bankası kapakları: kaynaklar/*/pdf içindeki PDF'lerin ilk sayfası
const COVER_FILES = import.meta.glob('../assets/kapaklar/*.jpg', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const COVERS: Record<string, string> = Object.fromEntries(
  Object.entries(COVER_FILES).map(([path, url]) => [path.replace(/^.*\/|\.jpg$/g, ''), url])
);
const COVER_ORDER = ['matematik', 'fen', 'turkce', 'sosyal', 'ingilizce', 'din', 'bilisim'];

/** Öndeki kapak bu dersin, arkadakiler sıradaki iki dersin kitabı. */
export function coverTrio(subjectId: string): string[] | null {
  if (!COVERS[subjectId]) return null;
  const i = COVER_ORDER.indexOf(subjectId);
  const others = [1, 2].map((k) => COVER_ORDER[(i + k) % COVER_ORDER.length]).filter((id) => COVERS[id]);
  return [...others.map((id) => COVERS[id]), COVERS[subjectId]];
}

interface UnitHubProps {
  subject: SubjectMeta;
  unit: CurriculumUnit;
  completed: boolean;
  answerLog: AnswerRecord[];
  onBack: () => void;
  /** testNo yoksa ünitenin kendi mini testi açılır */
  onStartTest: (testNo?: number) => void;
  /** Yanlışlarım: verilen soruları tekrar çöz */
  onStartReview: (questions: QuizQuestion[]) => void;
  /** Karışık alıştırma: doğru/yanlış, boşluk doldurma ve eşleştirme soruları */
  onStartPractice: (questions: QuizQuestion[]) => void;
  /** Okuma ödevinden gelindiyse notlar açık başlar */
  initialTab?: HubTab;
  /** Bekleyen okuma ödevi varsa: notların altındaki "Okudum" */
  onMarkRead?: () => void;
  /** Ortak seviye kaydında bu ünitenin sonucu (ders sınavı ya da bu sayfadaki tespit) */
  placement: SavedLevel;
  onSavePlacement: (level: LevelStatus, correct: number, total: number) => void;
}

/* ---------- Çalışma notu: kaynaktaki kısa markdown ---------- */

/** `**kalın**`, `*eğik*` ve `kod` işaretleri */
const NoteInline: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(`[^`]+`)/g).map((part, i) =>
      part.startsWith('`') && part.endsWith('`') && part.length > 1 ? (
        <code key={i} className="note-code">
          {part.slice(1, -1)}
        </code>
      ) : (
        <React.Fragment key={i}>
          {part.split(/(?<!\*)\*(?!\*)([^*]+?)\*(?!\*)/g).map((p, j) =>
            j % 2 === 1 ? <em key={j}>{p}</em> : <Inline key={j} text={p} />
          )}
        </React.Fragment>
      )
    )}
  </>
);

type NoteBlock =
  | { kind: 'h'; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'ul' | 'ol'; items: string[] }
  | { kind: 'quote'; text: string }
  | { kind: 'table'; text: string };

function parseNote(md: string): NoteBlock[] {
  const out: NoteBlock[] = [];
  const lines = md.split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }
    if (line.startsWith('#')) {
      out.push({ kind: 'h', text: line.replace(/^#+\s*/, '') });
      i++;
    } else if (line.startsWith('|')) {
      const rows: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++].trim());
      out.push({ kind: 'table', text: rows.join('\n') });
    } else if (/^[-*]\s/.test(line) || /^\d+\.\s/.test(line)) {
      const ordered = /^\d+\.\s/.test(line);
      const items: string[] = [];
      while (i < lines.length) {
        const l = lines[i].trim();
        if (ordered ? /^\d+\.\s/.test(l) : /^[-*]\s/.test(l)) {
          items.push(l.replace(/^([-*]|\d+\.)\s+/, ''));
          i++;
        } else break;
      }
      out.push({ kind: ordered ? 'ol' : 'ul', items });
    } else if (line.startsWith('>')) {
      const parts: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        parts.push(lines[i++].trim().replace(/^>\s?/, ''));
      }
      out.push({ kind: 'quote', text: parts.join(' ') });
    } else {
      const parts: string[] = [];
      while (i < lines.length) {
        const l = lines[i].trim();
        if (!l || /^(#|\||>|[-*]\s|\d+\.\s)/.test(l)) break;
        parts.push(l);
        i++;
      }
      out.push({ kind: 'p', text: parts.join(' ') });
    }
  }
  return out;
}

export const NoteBody: React.FC<{ md: string; accent: string }> = ({ md, accent }) => (
  <div className="note-body">
    {parseNote(md).map((b, i) => {
      switch (b.kind) {
        case 'h':
          return (
            <h4 key={i} style={{ color: accent }}>
              <NoteInline text={b.text} />
            </h4>
          );
        case 'p':
          return (
            <p key={i}>
              <NoteInline text={b.text} />
            </p>
          );
        case 'ul':
          return (
            <ul key={i}>
              {b.items.map((it, j) => (
                <li key={j}>
                  <NoteInline text={it} />
                </li>
              ))}
            </ul>
          );
        case 'ol':
          return (
            <ol key={i}>
              {b.items.map((it, j) => (
                <li key={j}>
                  <NoteInline text={it} />
                </li>
              ))}
            </ol>
          );
        case 'quote':
          return (
            <div key={i} className="note-callout" style={{ borderColor: accent }}>
              <NoteInline text={b.text} />
            </div>
          );
        case 'table':
          return <RichText key={i} text={b.text} />;
      }
    })}
  </div>
);

/* ---------- Seviye tespiti ---------- */

/** Ortak seviye kaydındaki sonuç: ders sınavından ya da bu sayfadaki tespitten. */
type SavedLevel = { level: LevelStatus; score?: { correct: number; total: number } } | null;

const STATUS_LABEL: Record<LevelStatus, { text: string; bg: string; fg: string; tip: string }> = {
  eksik: {
    text: 'Eksik',
    bg: '#FCE9E4',
    fg: '#B4492F',
    tip: 'Önce çalışma notunu oku, sonra baştan başla.',
  },
  tekrar: {
    text: 'Tekrar',
    bg: '#FFF3D9',
    fg: '#996314',
    tip: 'Notlara bir göz at, sonra testlerle pekiştir.',
  },
  tamam: {
    text: 'Tamam',
    bg: '#E2F4EA',
    fg: '#2C7250',
    tip: 'Bu konuyu biliyorsun! Zor testle kendini dene.',
  },
};

const StatusChip: React.FC<{ status: LevelStatus }> = ({ status }) => (
  <span
    style={{
      background: STATUS_LABEL[status].bg,
      color: STATUS_LABEL[status].fg,
      borderRadius: 999,
      padding: '3px 10px',
      fontSize: 12.5,
      fontWeight: 800,
    }}
  >
    {STATUS_LABEL[status].text}
  </span>
);

/* ---------- Yanlışlarım ---------- */

type WrongFilter = 'hepsi' | 'yanlis' | 'bos';

const WrongPanel: React.FC<{
  wrong: ReturnType<typeof wrongQuestions>;
  accent: string;
  onStart: (questions: QuizQuestion[]) => void;
  onOpenTests: () => void;
}> = ({ wrong, accent, onStart, onOpenTests }) => {
  const [filter, setFilter] = useState<WrongFilter>('hepsi');
  if (wrong.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '18px 8px' }}>
        <h3 style={{ margin: '0 0 6px', fontSize: 18 }}>Henüz yanlışın yok</h3>
        <p style={{ margin: '0 auto 14px', maxWidth: 380, fontSize: 14, color: 'var(--ink-secondary)' }}>
          Testlerde ilk seferde bilemediğin ve boş bıraktığın sorular burada toplanır. Tekrar çözüp ilk seferde bilince
          listeden çıkar.
        </p>
        <button type="button" className="btn-soft" onClick={onOpenTests}>
          <ClipboardList size={15} /> Testlere git
        </button>
      </div>
    );
  }
  const blankCount = wrong.filter((w) => w.skipped).length;
  const wrongCount = wrong.length - blankCount;
  // Seçili grup boşaldıysa (hepsi düzeltildi) tüm listeye dön
  const active: WrongFilter =
    (filter === 'bos' && blankCount === 0) || (filter === 'yanlis' && wrongCount === 0) ? 'hepsi' : filter;
  const shown = wrong.filter((w) => active === 'hepsi' || (active === 'bos') === w.skipped);
  const batch = Math.min(shown.length, REVIEW_SIZE);
  const filters: { id: WrongFilter; label: string; count: number }[] = [
    { id: 'hepsi', label: 'Hepsi', count: wrong.length },
    { id: 'yanlis', label: 'Yanlışlar', count: wrongCount },
    { id: 'bos', label: 'Boş bıraktıklarım', count: blankCount },
  ];
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)', maxWidth: 420 }}>
          İlk seferde bilemediğin <strong>{wrongCount}</strong>, boş bıraktığın <strong>{blankCount}</strong> soru. Tekrar
          çözüp ilk seferde bildiklerin listeden çıkar.
        </p>
        <button type="button" className="btn-primary" onClick={() => onStart(shown.slice(0, REVIEW_SIZE).map((w) => w.question))}>
          <RotateCcw size={15} /> {shown.length > batch ? `İlk ${batch} soruyu çöz` : 'Hepsini tekrar çöz'}
        </button>
      </div>
      {blankCount > 0 && wrongCount > 0 && (
        <div className="wrong-filters" role="group" aria-label="Listeyi süz">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={active === f.id}
              className={active === f.id ? 'is-active' : undefined}
              onClick={() => setFilter(f.id)}
            >
              {f.label} <span>{f.count}</span>
            </button>
          ))}
        </div>
      )}
      <ol className="wrong-list">
        {shown.map((w) => (
          <li key={w.question.id}>
            <span className="wrong-test" style={{ color: accent }}>
              Test {w.testNo}
            </span>
            <span className="wrong-text">{w.preview}</span>
            {w.skipped && <span className="wrong-blank">Boş</span>}
          </li>
        ))}
      </ol>
    </div>
  );
};

const LevelCheckPanel: React.FC<{
  unit: CurriculumUnit;
  accent: string;
  hasTests: boolean;
  onStartTest: (testNo?: number) => void;
  onReadNotes: () => void;
  saved: SavedLevel;
  onSave: (level: LevelStatus, correct: number, total: number) => void;
}> = ({ unit, accent, hasTests, onStartTest, onReadNotes, saved, onSave }) => {
  const check = useMemo(() => unitLevelCheck(unit), [unit]);
  const [phase, setPhase] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);

  if (!check) {
    return (
      <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: 14 }}>
        Bu konu için seviye tespit soruları henüz hazır değil. Notlara göz atıp testlerle devam edebilirsin.
      </p>
    );
  }

  const q = check.questions[idx];

  const finish = (all: (number | null)[]) => {
    // Konu başına doğru sayısı → durum; ünitenin durumu en zayıf konusudur
    const perTopic = check.topics.map((t) => {
      const qs = check.questions.map((qq, i) => ({ qq, i })).filter(({ qq }) => qq.topicId === t.id);
      const correct = qs.filter(({ qq, i }) => all[i] === qq.correctIndex).length;
      return { ...t, correct, total: qs.length };
    });
    const order: LevelStatus[] = ['eksik', 'tekrar', 'tamam'];
    const worst = perTopic
      .filter((t) => t.total > 0)
      .map((t) => check.statusOf(t.correct))
      .sort((a, b) => order.indexOf(a) - order.indexOf(b))[0] ?? 'eksik';
    onSave(worst, perTopic.reduce((s, t) => s + t.correct, 0), check.questions.length);
    setPhase('result');
    soundEngine.playCorrect();
  };

  const answer = (choice: number | null) => {
    const next = [...answers];
    next[idx] = choice;
    setAnswers(next);
    if (idx < check.questions.length - 1) setIdx(idx + 1);
    else finish(next);
  };

  const start = () => {
    setAnswers([]);
    setIdx(0);
    setPhase('quiz');
  };

  if (phase === 'quiz' && q) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 12.5, fontWeight: 800, color: 'var(--ink-muted)' }}>
          <span>
            Soru {idx + 1}/{check.questions.length}
          </span>
          <span>Cevaplar sonda gösterilecek</span>
        </div>
        <div className="level-progress">
          <i style={{ width: `${(idx / check.questions.length) * 100}%`, background: accent }} />
        </div>
        <div style={{ fontSize: 15, color: 'var(--ink-primary)', margin: '14px 0' }}>
          <RichText text={q.prompt} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {q.options.map((opt, i) => (
            <button key={i} type="button" className="hub-option" onClick={() => answer(i)}>
              <span className="hub-option-letter">{String.fromCharCode(65 + i)}</span>
              <Inline text={opt} />
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
          <button type="button" className="btn-soft" onClick={() => answer(null)} style={{ fontSize: 13 }}>
            Bilmiyorum, boş bırak
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'result' && saved) {
    return (
      <div>
        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          {saved.score && (
            <div style={{ fontSize: 34, fontWeight: 900, color: 'var(--ink-primary)' }}>
              {saved.score.correct}/{saved.score.total}
            </div>
          )}
          <div style={{ margin: '6px 0' }}>
            <StatusChip status={saved.level} />
          </div>
          <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: 14 }}>{STATUS_LABEL[saved.level].tip}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
          {check.questions.map((qq, i) => {
            const given = answers[i];
            const ok = given === qq.correctIndex;
            return (
              <details key={qq.id} className="level-review">
                <summary>
                  <span style={{ color: ok ? '#2C7250' : '#B4492F', fontWeight: 900 }}>{ok ? '✓' : given === null ? '–' : '✗'}</span>{' '}
                  Soru {i + 1}
                  {!ok && (
                    <span style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>
                      {' '}· doğru cevap {String.fromCharCode(65 + qq.correctIndex)}
                    </span>
                  )}
                </summary>
                <div style={{ fontSize: 14, marginTop: 8 }}>
                  <RichText text={qq.prompt} />
                  <p style={{ margin: '8px 0 0', color: 'var(--ink-secondary)' }}>
                    <strong>Doğru: </strong>
                    <Inline text={qq.options[qq.correctIndex]} />
                  </p>
                  {qq.hint && (
                    <p style={{ margin: '6px 0 0', color: 'var(--ink-secondary)' }}>
                      <Inline text={qq.hint} />
                    </p>
                  )}
                </div>
              </details>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          {saved.level !== 'tamam' && (
            <button type="button" className="btn-soft" onClick={onReadNotes}>
              <BookOpen size={15} /> Notları oku
            </button>
          )}
          {hasTests && (
            <button type="button" className="btn-primary" onClick={() => onStartTest(check.startTestOf(saved.level))}>
              Test {check.startTestOf(saved.level)} ile başla <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <Gauge size={34} color={accent} style={{ marginBottom: 6 }} />
      <h3 style={{ margin: '0 0 6px', fontSize: 19 }}>Bu konuda neredesin?</h3>
      <p style={{ margin: '0 auto 14px', maxWidth: 420, color: 'var(--ink-secondary)', fontSize: 14 }}>
        {check.questions.length} kısa soru. Cevaplar sonda gösterilir; bilmiyorsan boş bırak. Sonuca göre sana uygun
        testi önereceğiz.
      </p>
      {saved && (
        <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
          Son sonucun:{saved.score && <strong> {saved.score.correct}/{saved.score.total}</strong>}{' '}
          <StatusChip status={saved.level} />
        </p>
      )}
      {saved && hasTests && (
        <p style={{ margin: '-6px 0 14px', fontSize: 13, color: 'var(--ink-muted)' }}>
          Önerilen başlangıç: Test {check.startTestOf(saved.level)}
        </p>
      )}
      <button type="button" className="btn-primary" onClick={start}>
        {saved ? (
          <>
            <RotateCcw size={15} /> Tekrar çöz
          </>
        ) : (
          <>
            Başla <ArrowRight size={15} />
          </>
        )}
      </button>
    </div>
  );
};

/* ---------- Konu sayfası ---------- */

// kaynaklardaki README "Testlerin zorluğu" tablosundaki adlar
/** Testin son deneme puanı: bittiyse "9/12", yarımsa "Yarım · 5/12". */
const TestScoreBadge: React.FC<{ score: TestScore }> = ({ score }) => {
  const finished = score.answered >= score.total;
  const good = finished && score.correct / score.total >= 0.75;
  return (
    <span
      title={finished ? 'Son denemede ilk seferde doğru bildiğin sorular' : 'Son denemede cevapladığın sorular'}
      style={{ fontSize: 12, fontWeight: 800, color: finished ? (good ? '#2C7250' : '#9A6A16') : 'var(--ink-muted)', whiteSpace: 'nowrap' }}
    >
      {good && <Check size={13} strokeWidth={3} style={{ verticalAlign: -2, marginRight: 2 }} />}
      {finished ? `${score.correct}/${score.total} doğru` : `Yarım · ${score.answered}/${score.total}`}
    </span>
  );
};

export const TEST_LEVELS: Record<number, string> = {
  1: 'Kolay',
  2: 'Orta',
  3: 'Zor',
  4: 'Sınav Tarzı',
};

/** Kartın sağındaki yelpaze gibi açılmış küçük kitap kapakları */
export const CoverStack: React.FC<{
  subjectName: string;
  label: string;
  color: string;
  icon: React.ReactNode;
  /** Gerçek kitap kapakları: [sol, sağ, ön] */
  images?: string[] | null;
}> = ({ subjectName, label, color, icon, images }) =>
  images && images.length === 3 ? (
    <div className="hub-covers" aria-hidden="true">
      {[-1, 1, 0].map((side, i) => (
        <img
          key={side}
          src={images[i]}
          alt=""
          className={`hub-cover hub-cover-photo${side === 0 ? ' hub-cover-front' : ''}`}
          style={{ ['--side' as string]: side }}
        />
      ))}
    </div>
  ) : (
  <div className="hub-covers" aria-hidden="true">
    {[-1, 1, 0].map((side) => (
      <div
        key={side}
        className={`hub-cover${side === 0 ? ' hub-cover-front' : ''}`}
        style={{ ['--side' as string]: side, ['--cover' as string]: color }}
      >
        <div className="hub-cover-top">5. SINIF</div>
        <div className="hub-cover-band">
          {icon}
          <span>{label}</span>
        </div>
        <div className="hub-cover-subject">{subjectName}</div>
        <div className="hub-cover-lines">
          <i />
          <i />
          <i />
        </div>
      </div>
    ))}
  </div>
  );

export const UnitHub: React.FC<UnitHubProps> = ({ subject, unit, completed, answerLog, onBack, onStartTest, onStartReview, onStartPractice, initialTab, onMarkRead, placement, onSavePlacement }) => {
  const notes = useMemo(() => unitNotes(unit), [unit]);
  const tests = useMemo(() => unitTestNumbers(unit), [unit]);
  const scores = useMemo(() => testScores(unit, answerLog), [unit, answerLog]);
  const wrong = useMemo(() => wrongQuestions(unit, answerLog), [unit, answerLog]);
  const mixed = useMemo(() => mixedQuestions(unit), [unit]);
  /** En çok 12 soru: önce hiç çözülmeyenler, sonra en eski çözülenler */
  const startPractice = () => {
    const last = new Map(answerLog.map((a) => [a.questionId, a.at]));
    const picked = new Set(
      [...mixed].sort((a, b) => (last.get(a.id) ?? '').localeCompare(last.get(b.id) ?? '')).slice(0, REVIEW_SIZE)
    );
    onStartPractice(mixed.filter((q) => picked.has(q)));
  };
  const levelCount = useMemo(() => unitLevelCheck(unit)?.questions.length ?? 0, [unit]);
  const pdfUrl = subjectPdfUrl(unit.subject);
  // null: içerik kartları; biri seçilince yalnız o açılır
  const [tab, setTab] = useState<HubTab | null>(initialTab ?? null);
  const [pdfOpen, setPdfOpen] = useState(false);

  const cards: {
    id: HubTab;
    title: string;
    meta: string;
    cover: string;
    icon: React.ReactNode;
    bg: string;
    color: string;
    show: boolean;
  }[] = [
    {
      id: 'notlar',
      title: 'Konu Notları',
      meta: notes.length > 1 ? `${notes.length} konu özeti` : 'Kısa konu özeti',
      cover: 'KONU NOTLARI',
      icon: <BookOpen size={20} />,
      bg: '#2A2F5C',
      color: '#7C86E8',
      show: true,
    },
    {
      id: 'testler',
      title: 'Konu Testleri',
      meta: tests.length > 0 ? `${tests.length} test · ${tests.length * 12} soru` : `Mini test · ${unit.questions.length} soru`,
      cover: 'TESTLER',
      icon: <ClipboardList size={20} />,
      bg: '#1E3A31',
      color: '#3DBF8A',
      show: true,
    },
    {
      id: 'seviye',
      title: 'Seviye Tespit Sınavı',
      meta: placement
        ? `Durumun: ${STATUS_LABEL[placement.level].text} · tekrar çözebilirsin`
        : `${levelCount} soru · sonuçlar sonda`,
      cover: 'SEVİYE TESPİT',
      icon: <Gauge size={20} />,
      bg: '#3A2552',
      color: '#B47AE8',
      show: levelCount > 0,
    },
    {
      id: 'yanlislar',
      title: 'Yanlışlarım',
      meta: wrong.length > 0 ? `${wrong.length} soru tekrar bekliyor` : 'Henüz yanlış ya da boş yok',
      cover: 'YANLIŞLARIM',
      icon: <XCircle size={20} />,
      bg: '#4A2A26',
      color: '#E8896F',
      show: tests.length > 0,
    },
  ];
  const openCard = cards.find((c) => c.id === tab);

  return (
    <div
      className="unit-hub"
      style={{ borderRadius: 18, background: subject.bankTint, border: '1px solid var(--border-hairline)', overflow: 'hidden' }}
    >
      <div style={{ padding: '14px 16px', background: 'rgba(255,255,255,0.62)', borderBottom: '1px solid rgba(36,49,56,0.07)' }}>
        <nav className="hub-crumbs" aria-label="Konum">
          <button type="button" onClick={onBack}>
            {subject.name} Patikası
          </button>
          <ChevronRight size={14} />
          {openCard ? (
            <>
              <button type="button" onClick={() => setTab(null)}>
                Ünite {unit.order}
              </button>
              <ChevronRight size={14} />
              <span style={{ color: subject.accent }}>{openCard.title}</span>
            </>
          ) : (
            <span style={{ color: subject.accent }}>Ünite {unit.order}</span>
          )}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
          <button
            type="button"
            className="btn-soft"
            onClick={() => (openCard ? setTab(null) : onBack())}
            style={{ padding: '6px 12px 6px 8px', fontSize: 13, background: '#fff' }}
          >
            <ArrowLeft size={15} /> {openCard ? 'İçerikler' : 'Patika'}
          </button>
          <h2 style={{ margin: 0, fontSize: 21, color: 'var(--ink-primary)' }}>{unit.title}</h2>
          {completed && (
            <span style={{ fontSize: 12.5, fontWeight: 800, color: '#2C7250' }}>
              <Check size={13} strokeWidth={3} style={{ verticalAlign: -2 }} /> Tamamlandı
            </span>
          )}
        </div>
      </div>

      <div style={{ padding: 16 }}>
        {!openCard ? (
          <div className="hub-grid">
            {cards
              .filter((c) => c.show)
              .map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="hub-tile"
                  style={{ ['--tile-bg' as string]: c.bg, ['--tile-color' as string]: c.color }}
                  onClick={() => setTab(c.id)}
                >
                  <span className="hub-tile-icon">{c.icon}</span>
                  <span className="hub-tile-text">
                    <strong>{c.title}</strong>
                    <span>{c.meta}</span>
                  </span>
                  <CoverStack
                    subjectName={subject.name}
                    label={c.cover}
                    color={c.color}
                    icon={c.icon}
                    images={c.id === 'testler' ? coverTrio(subject.id) : null}
                  />
                </button>
              ))}
          </div>
        ) : (
        <div className="hub-card" role="tabpanel">
          {tab === 'notlar' &&
            (notes.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                {notes.map((n, i) => (
                  <section key={i}>
                    {notes.length > 1 && <h3 style={{ margin: '0 0 8px', fontSize: 17 }}>{n.title}</h3>}
                    <NoteBody md={n.text} accent={subject.accent} />
                  </section>
                ))}
              </div>
            ) : (
              <div className="note-body">
                <ul>
                  {unit.summary.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
                {unit.exampleBox && (
                  <div className="note-callout" style={{ borderColor: subject.accent }}>
                    {unit.exampleBox}
                  </div>
                )}
              </div>
            ))}

          {tab === 'notlar' && onMarkRead && (
            <button type="button" className="btn-primary" style={{ marginTop: 16 }} onClick={onMarkRead}>
              <Check size={15} /> Okudum, ödevi tamamla
            </button>
          )}

          {tab === 'testler' && (
            <div>
              {tests.length > 0 ? (
                <div className="hub-test-grid">
                  {tests.map((no) => (
                    <button key={no} type="button" className="hub-test" onClick={() => onStartTest(no)}>
                      <span className="hub-test-no" style={{ background: subject.accent }}>
                        {no}
                      </span>
                      <span style={{ flex: 1, textAlign: 'left' }}>
                        <strong style={{ display: 'block', fontSize: 15 }}>Test {no}</strong>
                        <span style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                          {TEST_LEVELS[no] ?? 'Karışık'} · 12 soru
                        </span>
                      </span>
                      {scores.has(no) ? (
                        <TestScoreBadge score={scores.get(no)!} />
                      ) : (
                        <ArrowRight size={16} color="var(--ink-muted)" />
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <button type="button" className="hub-test" onClick={() => onStartTest()}>
                  <span className="hub-test-no" style={{ background: subject.accent }}>
                    <ClipboardList size={15} />
                  </span>
                  <span style={{ flex: 1, textAlign: 'left' }}>
                    <strong style={{ display: 'block', fontSize: 15 }}>Mini Test</strong>
                    <span style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>{unit.questions.length} soru</span>
                  </span>
                  <ArrowRight size={16} color="var(--ink-muted)" />
                </button>
              )}
              {mixed.length > 0 && (
                <button type="button" className="hub-test hub-mixed" onClick={startPractice}>
                  <span className="hub-test-no" style={{ background: subject.accent }}>
                    <Shuffle size={16} />
                  </span>
                  <span style={{ flex: 1, textAlign: 'left' }}>
                    <strong style={{ display: 'block', fontSize: 15 }}>Karışık Alıştırma</strong>
                    <span style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                      Doğru/yanlış, boşluk doldurma ve eşleştirme · {Math.min(mixed.length, REVIEW_SIZE)} soru
                    </span>
                  </span>
                  <ArrowRight size={16} color="var(--ink-muted)" />
                </button>
              )}
              <p style={{ margin: '12px 0 0', fontSize: 12.5, color: 'var(--ink-muted)' }}>
                Bir testi bitirince ünite tamamlanır ve token kazanırsın.
              </p>

              {pdfUrl && (
                <div className="pdf-block">
                  {COVERS[subject.id] && (
                    <a
                      href={pdfUrl}
                      className="pdf-cover-link"
                      onClick={(e) => {
                        e.preventDefault();
                        setPdfOpen(true);
                      }}
                    >
                      <img
                        src={COVERS[subject.id]}
                        alt={`${subject.name} 5. Sınıf Soru Bankası kapağı`}
                        className="pdf-cover"
                      />
                    </a>
                  )}
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <h3 style={{ margin: '0 0 4px', fontSize: 17 }}>PDF olarak indir</h3>
                    <p style={{ margin: '0 0 12px', color: 'var(--ink-secondary)', fontSize: 13.5 }}>
                      {subject.name} 5. Sınıf Soru Bankası: bu testler ve bütün konuların notları tek kitapta.
                      Yazdırıp kâğıt üzerinde de çözebilirsin.
                    </p>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <a className="btn-primary" href={pdfUrl} download={`${subject.id}-5-soru-bankasi.pdf`}>
                        <Download size={15} /> PDF'i indir
                      </a>
                      <button type="button" className="btn-soft" onClick={() => setPdfOpen(true)}>
                        <FileText size={15} /> Aç
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'yanlislar' && (
            <WrongPanel
              wrong={wrong}
              accent={subject.accent}
              onStart={onStartReview}
              onOpenTests={() => setTab('testler')}
            />
          )}

          {tab === 'seviye' && (
            <LevelCheckPanel
              key={unit.id}
              unit={unit}
              accent={subject.accent}
              hasTests={tests.length > 0}
              onStartTest={onStartTest}
              onReadNotes={() => setTab('notlar')}
              saved={placement}
              onSave={onSavePlacement}
            />
          )}

        </div>
        )}
      </div>

      {pdfOpen && pdfUrl && (
        <Suspense fallback={null}>
          <PdfViewer
            url={pdfUrl}
            title={`${subject.name} 5. Sınıf Soru Bankası`}
            downloadName={`${subject.id}-5-soru-bankasi.pdf`}
            unitOrder={unit.order > 0 ? unit.order : undefined}
            onClose={() => setPdfOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
};
