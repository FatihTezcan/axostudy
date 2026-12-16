import React, { useMemo, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { CURRICULUM_UNITS } from '../data/curriculum';
import { teacherTestQuestions, unitTestNumbers } from '../data/sourceTests';
import type { CurriculumUnit, GroupAssignment, SubjectMeta } from '../types';
import { Inline, RichText } from './RichText';

interface AssignmentBuilderProps {
  subjects: SubjectMeta[];
  today: string;
  onAssign: (assignment: Pick<GroupAssignment, 'unitId' | 'testNo' | 'questionCount' | 'dueDate'>) => void;
}

const chipStyle = (active: boolean, accent: string): React.CSSProperties => ({
  background: active ? accent : '#fff',
  color: active ? '#fff' : 'var(--ink-primary)',
  border: `1px solid ${active ? accent : 'var(--border-hairline)'}`,
  borderRadius: 999,
  padding: '7px 14px',
  fontSize: 13.5,
  fontWeight: 800,
});

/** Öğretmenin ünite ve test seçip soruları doğru cevaplarıyla gördüğü ödev formu (patika yok). */
export const AssignmentBuilder: React.FC<AssignmentBuilderProps> = ({ subjects, today, onAssign }) => {
  const [subjectId, setSubjectId] = useState(subjects[0].id);
  const subject = subjects.find((s) => s.id === subjectId) ?? subjects[0];
  const units = CURRICULUM_UNITS[subject.id];
  const [unitId, setUnitId] = useState(units[0].id);
  const unit: CurriculumUnit = units.find((u) => u.id === unitId) ?? units[0];
  const [testNo, setTestNo] = useState(1);
  const numbers = unitTestNumbers(unit);
  // Kaynağı olmayan ünitede test numarası yok; ünitenin mini testi gösterilir
  const chosenTest = numbers.length === 0 ? undefined : numbers.includes(testNo) ? testNo : numbers[0];
  const questions = useMemo(() => teacherTestQuestions(unit, chosenTest), [unit, chosenTest]);
  // null: testin tamamı
  const [count, setCount] = useState<number | null>(null);
  const questionCount = Math.min(count ?? questions.length, questions.length);
  const [dueDate, setDueDate] = useState(today);
  const [sent, setSent] = useState('');

  const pick = (nextUnitId: string, nextTestNo = 1) => {
    setUnitId(nextUnitId);
    setTestNo(nextTestNo);
    setCount(null);
    setSent('');
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onAssign({ unitId: unit.id, testNo: chosenTest, questionCount, dueDate });
    setSent(`${unit.shortTitle}${chosenTest ? ` · Test ${chosenTest}` : ''} görev olarak verildi.`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} role="group" aria-label="Ders">
        {subjects.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === subject.id}
            style={chipStyle(s.id === subject.id, s.accent)}
            onClick={() => {
              setSubjectId(s.id);
              pick(CURRICULUM_UNITS[s.id][0].id);
            }}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: 6 }} role="group" aria-label="Ünite">
          {units.map((u) => (
            <button
              key={u.id}
              type="button"
              aria-pressed={u.id === unit.id}
              onClick={() => pick(u.id)}
              style={{ ...chipStyle(u.id === unit.id, subject.accent), borderRadius: 12, textAlign: 'left' }}
            >
              <span style={{ opacity: 0.75, marginRight: 6 }}>{u.order}.</span>
              {u.shortTitle}
            </button>
          ))}
        </div>

        <div style={{ flex: '3 1 380px', minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }} role="group" aria-label="Test">
            {numbers.length === 0 ? (
              <span style={chipStyle(true, subject.accent)}>Mini Test</span>
            ) : (
              numbers.map((no) => (
                <button
                  key={no}
                  type="button"
                  aria-pressed={no === chosenTest}
                  style={chipStyle(no === chosenTest, subject.accent)}
                  onClick={() => pick(unit.id, no)}
                >
                  Test {no}
                </button>
              ))
            )}
          </div>

          {/* key: test değişince liste başa sarar */}
          <ol
            key={`${unit.id}-${chosenTest}`}
            aria-label="Testin soruları"
            tabIndex={0}
            style={{
              margin: 0,
              padding: '4px 14px 4px 34px',
              maxHeight: 420,
              overflowY: 'auto',
              background: 'var(--bg-ground)',
              border: '1px solid var(--border-hairline)',
              borderRadius: 14,
              fontSize: 14,
            }}
          >
            {questions.map((q) => (
              <li key={q.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border-hairline)' }}>
                <RichText text={q.prompt} />
                <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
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
                  <details style={{ marginTop: 6, color: 'var(--ink-secondary)', fontSize: 13 }}>
                    <summary style={{ cursor: 'pointer' }}>Açıklama</summary>
                    <RichText text={q.explanation} />
                  </details>
                )}
              </li>
            ))}
          </ol>

          <form onSubmit={submit} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end', marginTop: 12 }}>
            <label className="field-label" style={{ flex: '1 1 100px' }}>
              Soru sayısı
              <select className="field-input" value={questionCount} onChange={(e) => setCount(Number(e.target.value))}>
                {questions.map((q, i) => (
                  <option key={q.id} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
            <label className="field-label" style={{ flex: '1 1 140px' }}>
              Son gün
              <input type="date" className="field-input" value={dueDate} min={today} onChange={(e) => setDueDate(e.target.value)} required />
            </label>
            <button type="submit" className="btn-primary">
              <Plus size={14} />
              Görev Ver
            </button>
          </form>
          <div aria-live="polite" style={{ marginTop: 8, fontSize: 13, fontWeight: 700, color: '#2C7250' }}>
            {sent}
          </div>
        </div>
      </div>
    </div>
  );
};
