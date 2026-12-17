import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, ClipboardList, Plus } from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import { teacherTestQuestions, unitNotes, unitTestNumbers } from '../data/sourceTests';
import type { CurriculumUnit, GroupAssignment, StudentGroup, SubjectId } from '../types';
import { formatDay, localDay } from '../utils/classroom';
import { Inline, RichText } from './RichText';
import { CoverStack, NoteBody, TEST_LEVELS, coverTrio } from './UnitHub';

type NewAssignment = Omit<GroupAssignment, 'id' | 'createdAt'>;

interface HomeworkViewProps {
  group: StudentGroup;
  onBack: () => void;
  onAssign: (assignment: NewAssignment) => void;
}

/** Seçilen içeriğin hemen üstündeki "ödev ver" şeridi. total yoksa okuma ödevidir. */
const AssignBar: React.FC<{ label: string; total?: number; onAssign: (questionCount: number, dueDate: string) => void }> = ({
  label,
  total,
  onAssign,
}) => {
  const today = localDay(new Date());
  const [count, setCount] = useState(total ?? 1);
  const [dueDate, setDueDate] = useState(today);
  const [sent, setSent] = useState('');

  return (
    <form
      className="surface-card"
      onSubmit={(e) => {
        e.preventDefault();
        onAssign(total === undefined ? 1 : count, dueDate);
        setSent(`Ödev verildi: ${label}, son gün ${formatDay(dueDate)}.`);
      }}
      style={{ padding: 14, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end', marginBottom: 14 }}
    >
      <strong style={{ flex: '1 1 220px', fontSize: 16, alignSelf: 'center' }}>{label}</strong>
      {total !== undefined && (
        <label className="field-label" style={{ flex: '0 1 120px' }}>
          Soru sayısı
          <select className="field-input" value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {Array.from({ length: total }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="field-label" style={{ flex: '0 1 170px' }}>
        Son gün
        <input type="date" className="field-input" value={dueDate} min={today} onChange={(e) => setDueDate(e.target.value)} required />
      </label>
      <button type="submit" className="btn-primary">
        <Plus size={15} />
        Ödev Ver
      </button>
      <div aria-live="polite" style={{ flexBasis: '100%', fontSize: 13.5, fontWeight: 800, color: '#2C7250' }}>
        {sent}
      </div>
    </form>
  );
};

const QuestionList: React.FC<{ unit: CurriculumUnit; testNo?: number }> = ({ unit, testNo }) => (
  <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
    {teacherTestQuestions(unit, testNo).map((q, index) => (
      <li key={q.id} className="hub-card" style={{ fontSize: 14.5 }}>
        <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink-muted)', marginBottom: 6 }}>Soru {index + 1}</div>
        <RichText text={q.prompt} />
        <ul style={{ listStyle: 'none', margin: '10px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
          {q.options.map((option, i) => {
            const right = i === q.correctIndex;
            return (
              <li key={i} style={{ color: right ? '#2C7250' : 'var(--ink-secondary)', fontWeight: right ? 800 : 500 }}>
                {String.fromCharCode(65 + i)}) <Inline text={option} />
                {right && <Check size={15} strokeWidth={3} role="img" aria-label="doğru cevap" style={{ verticalAlign: -2, marginLeft: 6 }} />}
              </li>
            );
          })}
        </ul>
        {q.explanation && (
          <details style={{ marginTop: 8, color: 'var(--ink-secondary)', fontSize: 13 }}>
            <summary style={{ cursor: 'pointer' }}>Açıklama</summary>
            <RichText text={q.explanation} />
          </details>
        )}
      </li>
    ))}
  </ol>
);

/**
 * Öğretmenin ödev ekranı: öğrenci ekranındaki akışın patikasız hali.
 * Ders → ünite → konu anlatımı ya da test; ödev, içeriğin açıldığı yerden verilir.
 */
export const HomeworkView: React.FC<HomeworkViewProps> = ({ group, onBack, onAssign }) => {
  const [subjectId, setSubjectId] = useState<SubjectId | null>(null);
  const [unit, setUnit] = useState<CurriculumUnit | null>(null);
  const [panel, setPanel] = useState<'notlar' | 'testler' | null>(null);
  const [testNo, setTestNo] = useState<number | null>(null);
  const subject = SUBJECTS.find((s) => s.id === subjectId) ?? null;

  const openSubject = (id: SubjectId | null) => {
    setSubjectId(id);
    setUnit(null);
    setPanel(null);
    setTestNo(null);
  };
  const openUnit = (next: CurriculumUnit | null) => {
    setUnit(next);
    setPanel(null);
    setTestNo(null);
  };
  const openPanel = (next: 'notlar' | 'testler' | null) => {
    setPanel(next);
    setTestNo(null);
  };

  /** Bir adım geri: test → test listesi → kartlar → üniteler → dersler → grup */
  const back = () => {
    if (testNo !== null) setTestNo(null);
    else if (panel) setPanel(null);
    else if (unit) openUnit(null);
    else if (subject) openSubject(null);
    else onBack();
  };

  const numbers = unit ? unitTestNumbers(unit) : [];
  const notes = unit ? unitNotes(unit) : [];
  // Kaynağı olmayan ünitede tek "mini test" var
  const chosenTest = numbers.length === 0 ? undefined : testNo ?? undefined;
  const showQuestions = panel === 'testler' && (testNo !== null || numbers.length === 0);
  const testName = chosenTest ? `Test ${chosenTest}` : 'Mini Test';

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
      <div className="surface-card" style={{ padding: '14px 18px' }}>
        <nav className="hub-crumbs" aria-label="Konum">
          <button type="button" onClick={onBack}>
            {group.name}
          </button>
          <ChevronRight size={14} />
          <button type="button" onClick={() => openSubject(null)}>
            Dersler
          </button>
          {subject && (
            <>
              <ChevronRight size={14} />
              <button type="button" onClick={() => openUnit(null)}>
                {subject.name}
              </button>
            </>
          )}
          {unit && (
            <>
              <ChevronRight size={14} />
              <span style={{ color: subject?.accent }}>{unit.shortTitle}</span>
            </>
          )}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
          <button type="button" className="btn-soft" onClick={back} style={{ padding: '6px 12px 6px 8px', fontSize: 13 }}>
            <ArrowLeft size={15} /> Geri
          </button>
          <h2 style={{ margin: 0, fontSize: 21 }}>
            {unit ? unit.title : subject ? `${subject.name}: hangi ünite?` : 'Hangi dersten ödev vereceksin?'}
          </h2>
        </div>
        {subject && !group.subjects.includes(subject.id) && (
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--ink-secondary)' }}>
            {subject.name} bu grubun dersleri arasında yok. Ödev verebilirsin; ama öğrenciler yalnızca grubun derslerini
            paylaşmaya onay verdiği için bu dersten sadece ödevi kimin bitirdiğini görürsün.
          </p>
        )}
      </div>

      {!subject && (
        <div className="surface-card depth-panel" style={{ width: '100%' }}>
          <ul className="depth-list">
            {SUBJECTS.map((s) => (
              <li key={s.id}>
                <button type="button" className="depth-row" style={{ ['--sub' as string]: s.accent }} onClick={() => openSubject(s.id)}>
                  <span className="depth-name">
                    <i className="depth-dot" />
                    {s.name}
                  </span>
                  <span className="depth-next">{CURRICULUM_UNITS[s.id].length} ünite</span>
                  <ArrowRight size={16} className="depth-go" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {subject && !unit && (
        <div className="surface-card depth-panel" style={{ width: '100%' }}>
          <ul className="depth-list">
            {CURRICULUM_UNITS[subject.id].map((u) => (
              <li key={u.id}>
                <button type="button" className="depth-row" style={{ ['--sub' as string]: subject.accent }} onClick={() => openUnit(u)}>
                  <span className="depth-name">
                    <i className="depth-dot" />
                    {u.order}. {u.shortTitle}
                  </span>
                  <span className="depth-next">
                    {unitTestNumbers(u).length > 0 ? `Konu anlatımı · ${unitTestNumbers(u).length} test` : 'Konu anlatımı · mini test'}
                  </span>
                  <ArrowRight size={16} className="depth-go" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {subject && unit && (
        <div className="unit-hub" style={{ borderRadius: 18, background: subject.bankTint, padding: 16 }}>
          {!panel && (
            <div className="hub-grid">
              {[
                {
                  id: 'notlar' as const,
                  title: 'Konu Anlatımı',
                  meta: notes.length > 1 ? `${notes.length} konu özeti` : 'Kısa konu özeti',
                  cover: 'KONU NOTLARI',
                  icon: <BookOpen size={20} />,
                  bg: '#2A2F5C',
                  color: '#7C86E8',
                },
                {
                  id: 'testler' as const,
                  title: 'Konu Testleri',
                  meta: numbers.length > 0 ? `${numbers.length} test · ${numbers.length * 12} soru` : `Mini test · ${unit.questions.length} soru`,
                  cover: 'TESTLER',
                  icon: <ClipboardList size={20} />,
                  bg: '#1E3A31',
                  color: '#3DBF8A',
                },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="hub-tile"
                  style={{ ['--tile-bg' as string]: c.bg, ['--tile-color' as string]: c.color }}
                  onClick={() => openPanel(c.id)}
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
          )}

          {panel === 'notlar' && (
            <>
              <AssignBar
                key={unit.id}
                label={`${unit.shortTitle} · Konu anlatımını oku`}
                onAssign={(questionCount, dueDate) => onAssign({ unitId: unit.id, kind: 'not', questionCount, dueDate })}
              />
              <div className="hub-card">
                {notes.length > 0 ? (
                  notes.map((n, i) => (
                    <section key={i}>
                      {notes.length > 1 && <h3 style={{ margin: '0 0 8px', fontSize: 17 }}>{n.title}</h3>}
                      <NoteBody md={n.text} accent={subject.accent} />
                    </section>
                  ))
                ) : (
                  <div className="note-body">
                    <ul>
                      {unit.summary.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}

          {panel === 'testler' && !showQuestions && (
            <div className="hub-card">
              <div className="hub-test-grid">
                {numbers.map((no) => (
                  <button key={no} type="button" className="hub-test" onClick={() => setTestNo(no)}>
                    <span className="hub-test-no" style={{ background: subject.accent }}>
                      {no}
                    </span>
                    <span style={{ flex: 1, textAlign: 'left' }}>
                      <strong style={{ display: 'block', fontSize: 15 }}>Test {no}</strong>
                      <span style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>{TEST_LEVELS[no] ?? 'Karışık'} · 12 soru</span>
                    </span>
                    <ArrowRight size={16} color="var(--ink-muted)" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {showQuestions && (
            <>
              <AssignBar
                key={`${unit.id}-${chosenTest}`}
                label={`${unit.shortTitle} · ${testName}`}
                total={teacherTestQuestions(unit, chosenTest).length}
                onAssign={(questionCount, dueDate) => onAssign({ unitId: unit.id, testNo: chosenTest, questionCount, dueDate })}
              />
              <QuestionList unit={unit} testNo={chosenTest} />
            </>
          )}
        </div>
      )}
    </section>
  );
};
