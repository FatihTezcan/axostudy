import React, { useState } from 'react';
import { Archive, ArchiveRestore, ArrowLeft, CheckCircle2, Copy, Plus, Send } from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import { SOURCE_PROMPTS, sourceTestSize } from '../data/sourceTests';
import type { CurriculumUnit, GroupMember, GroupMessage, PlayerState, StudentGroup } from '../types';
import {
  UNITS_BY_ID,
  answersInSubjects,
  assignmentSolvedCount,
  createId,
  currentUnitOf,
  formatDay,
  localDay,
  progressOf,
  solvedThisWeek,
  successBy,
} from '../utils/classroom';
import { ReportCard } from './ReportCard';

interface GroupDetailProps {
  group: StudentGroup;
  student: PlayerState;
  onChange: (group: StudentGroup) => void;
}

const QUESTION_PROMPTS = new Map([
  ...[...UNITS_BY_ID.values()].flatMap((u) => u.questions.map((q) => [q.id, q.prompt] as const)),
  ...SOURCE_PROMPTS,
]);

/** Ödevde seçilebilecek en çok soru: kaynak testi varsa onun uzunluğu, yoksa mini test. */
function maxQuestionsOf(unit: CurriculumUnit | undefined): number {
  if (!unit) return 1;
  return sourceTestSize(unit) ?? unit.questions.length;
}

const cardStyle: React.CSSProperties = { padding: '18px 20px', minWidth: 0 };
const headingStyle: React.CSSProperties = { margin: '0 0 10px', fontSize: 17 };
const mutedStyle: React.CSSProperties = { fontSize: 13, color: 'var(--ink-secondary)' };
const linkButtonStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  padding: '2px 4px',
  fontSize: 12.5,
  fontWeight: 700,
  color: 'var(--ink-secondary)',
  textDecoration: 'underline',
  textUnderlineOffset: 3,
};

export const GroupDetail: React.FC<GroupDetailProps> = ({ group, student, onChange }) => {
  const today = localDay(new Date());
  const subjects = SUBJECTS.filter((s) => group.subjects.includes(s.id));
  const groupUnits = subjects.flatMap((s) => CURRICULUM_UNITS[s.id]);

  const [copied, setCopied] = useState(false);
  const [newStudent, setNewStudent] = useState('');
  const [openMemberId, setOpenMemberId] = useState<string | null>(null);
  const [reportMemberId, setReportMemberId] = useState<string | null>(null);
  const [unitId, setUnitId] = useState(groupUnits[0].id);
  const [questionCount, setQuestionCount] = useState(maxQuestionsOf(groupUnits[0]));
  const [dueDate, setDueDate] = useState(today);
  const [messageKind, setMessageKind] = useState<GroupMessage['kind']>('duyuru');
  const [messageText, setMessageText] = useState('');

  // Sıralama tablosu yok: öğrenciler başarıya göre değil ada göre listelenir
  const rows = [...group.members]
    .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
    .map((member) => {
      const progress = progressOf(member, student);
      return {
        member,
        progress,
        answers: progress ? answersInSubjects(progress, group.subjects) : [],
      };
    });
  const tracked = rows.flatMap((r) => (r.progress ? [r.progress] : []));
  const openRow = rows.find((r) => r.member.id === openMemberId);
  const openProgress = openRow?.progress;
  const reportRow = rows.find((r) => r.member.id === reportMemberId);
  const openRates = new Map(successBy(openRow?.answers ?? [], 'unitId').map((r) => [r.id, r]));
  const groupAnswers = rows.flatMap((r) => r.answers);
  const hardUnits = successBy(groupAnswers, 'unitId').filter((r) => r.wrong > 0).slice(0, 4);
  const hardQuestions = successBy(groupAnswers, 'questionId').filter((r) => r.wrong > 0).slice(0, 3);
  const selectedUnit = UNITS_BY_ID.get(unitId) ?? groupUnits[0];

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(group.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Pano izni yoksa kod ekranda seçilebilir durumda
    }
  };

  const addStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const member: GroupMember = { id: createId(), name: newStudent.trim(), joinedAt: null };
    onChange({ ...group, members: [...group.members, member] });
    setNewStudent('');
  };

  const removeStudent = (member: GroupMember) => {
    if (!window.confirm(`${member.name} gruptan çıkarılsın mı?`)) return;
    onChange({ ...group, members: group.members.filter((m) => m.id !== member.id) });
  };

  const addAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    onChange({
      ...group,
      assignments: [
        ...group.assignments,
        { id: createId(), unitId, questionCount, dueDate, createdAt: new Date().toISOString() },
      ],
    });
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    onChange({
      ...group,
      messages: [
        { id: createId(), kind: messageKind, text: messageText.trim(), createdAt: new Date().toISOString() },
        ...group.messages,
      ],
    });
    setMessageText('');
  };

  if (reportRow?.progress) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
        <button
          type="button"
          className="btn-soft"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => setReportMemberId(null)}
        >
          <ArrowLeft size={15} />
          {group.name} grubuna dön
        </button>
        <ReportCard
          studentName={reportRow.member.name}
          progress={reportRow.progress}
          subjects={group.subjects}
          forTeacher
        />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
      {/* Grup bilgisi ve katılım kodu */}
      <section
        className="surface-card"
        style={{
          ...cardStyle,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <h2 style={{ margin: 0, fontSize: 22 }}>{group.name}</h2>
          <div style={mutedStyle}>
            {group.className} · {subjects.map((s) => s.name).join(', ')}
          </div>
          {group.isSample && (
            <div style={{ ...mutedStyle, color: '#996314', fontWeight: 700 }}>
              Örnek veri: hazır gelen öğrenciler gerçek değil.
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          {group.archived ? (
            <span style={mutedStyle}>Arşivde, katılıma kapalı</span>
          ) : (
            <>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-secondary)' }}>
                  Katılım kodu
                </div>
                <div
                  className="font-display tabular-nums"
                  style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1, color: 'var(--brand-teal-dark)' }}
                >
                  {group.code}
                </div>
              </div>
              <button type="button" className="btn-soft" onClick={copyCode}>
                <Copy size={14} />
                <span aria-live="polite">{copied ? 'Kopyalandı' : 'Kopyala'}</span>
              </button>
            </>
          )}
          <button
            type="button"
            className="btn-soft"
            onClick={() => onChange({ ...group, archived: !group.archived })}
          >
            {group.archived ? <ArchiveRestore size={14} /> : <Archive size={14} />}
            {group.archived ? 'Arşivden Çıkar' : 'Arşivle'}
          </button>
        </div>
      </section>

      {/* Öğrenci listesi */}
      <section className="surface-card" style={cardStyle}>
        <h3 style={headingStyle}>Öğrenciler ({rows.length})</h3>
        {rows.length === 0 ? (
          <div style={mutedStyle}>
            Henüz öğrenci yok. Katılım kodunu paylaş ya da aşağıdan öğrenci ekle.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="student-table">
              <thead>
                <tr>
                  <th scope="col">Öğrenci</th>
                  <th scope="col">Patikadaki ünitesi</th>
                  <th scope="col">Son giriş</th>
                  <th scope="col">Bu hafta çözülen</th>
                  <th scope="col">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ member, progress, answers }) => (
                  <tr key={member.id}>
                    <td style={{ fontWeight: 800 }}>{member.name}</td>
                    {progress ? (
                      <>
                        <td>
                          {subjects.map((s) => (
                            <div key={s.id}>
                              <span style={{ color: s.accent, fontWeight: 700 }}>{s.name}:</span>{' '}
                              {currentUnitOf(progress, s.id).shortTitle}
                            </div>
                          ))}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {progress.lastVisitDate === today ? 'Bugün' : formatDay(progress.lastVisitDate)}
                        </td>
                        <td className="tabular-nums">{solvedThisWeek(answers)} soru</td>
                      </>
                    ) : (
                      <td colSpan={3} style={{ color: 'var(--ink-secondary)' }}>
                        {member.joinedAt ? 'Bu cihazda ilerleme verisi yok' : 'Henüz kodla katılmadı'}
                      </td>
                    )}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {progress && (
                        <button
                          type="button"
                          style={{ ...linkButtonStyle, color: 'var(--brand-teal-dark)' }}
                          aria-label={`${member.name} karnesi`}
                          onClick={() => {
                            setReportMemberId(member.id);
                            window.scrollTo(0, 0);
                          }}
                        >
                          Karne
                        </button>
                      )}
                      {progress && (
                        <button
                          type="button"
                          style={{ ...linkButtonStyle, color: 'var(--brand-teal-dark)' }}
                          aria-expanded={openMemberId === member.id}
                          aria-label={`${member.name} detayı`}
                          onClick={() => setOpenMemberId(openMemberId === member.id ? null : member.id)}
                        >
                          {openMemberId === member.id ? 'Kapat' : 'Detay'}
                        </button>
                      )}
                      {!group.archived && (
                        <button
                          type="button"
                          style={linkButtonStyle}
                          aria-label={`${member.name} adlı öğrenciyi çıkar`}
                          onClick={() => removeStudent(member)}
                        >
                          Çıkar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Öğrenci detayı: ünite ünite ilerleme */}
        {openRow && openProgress && (
          <div
            style={{
              marginTop: 14,
              padding: 16,
              borderRadius: 14,
              background: 'var(--bg-ground)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <h4 style={{ margin: '0 0 2px', fontSize: 16 }}>{openRow.member.name}</h4>
            <div className="tabular-nums" style={{ ...mutedStyle, marginBottom: 12 }}>
              Toplam {openRow.answers.filter((a) => a.correct).length} doğru,{' '}
              {openRow.answers.filter((a) => !a.correct).length} yanlış cevap
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                gap: 18,
              }}
            >
              {subjects.map((s) => (
                <div key={s.id}>
                  <div style={{ fontSize: 13.5, fontWeight: 800, color: s.accent, marginBottom: 6 }}>
                    {s.name}
                  </div>
                  {CURRICULUM_UNITS[s.id].map((u) => {
                    const rate = openRates.get(u.id);
                    const done = openProgress.completedUnits.includes(u.id);
                    return (
                      <div
                        key={u.id}
                        className="tabular-nums"
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: '4px 0',
                          fontSize: 13,
                          color: done || rate ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          {u.shortTitle}
                          {done && (
                            <CheckCircle2
                              size={14}
                              color="#388E64"
                              role="img"
                              aria-label="tamamlandı"
                              style={{ flexShrink: 0 }}
                            />
                          )}
                        </span>
                        <span style={{ whiteSpace: 'nowrap' }}>
                          {rate
                            ? `${rate.correct} doğru, ${rate.wrong} yanlış`
                            : done
                            ? 'Tamamlandı'
                            : 'Başlamadı'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {!group.archived && (
          <form onSubmit={addStudent} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
            <input
              className="field-input"
              style={{ flex: '1 1 200px', width: 'auto' }}
              value={newStudent}
              onChange={(e) => setNewStudent(e.target.value)}
              placeholder="Öğrencinin adı"
              aria-label="Eklenecek öğrencinin adı"
              maxLength={24}
              pattern=".*\S.*"
              title="Öğrencinin adını yaz"
              required
            />
            <button type="submit" className="btn-soft">
              <Plus size={14} />
              Öğrenci Ekle
            </button>
          </form>
        )}
      </section>

      {/* Konu bazlı başarı */}
      <section className="surface-card" style={cardStyle}>
        <h3 style={headingStyle}>Grubun Zorlandığı Konular</h3>
        {hardUnits.length === 0 ? (
          <div style={mutedStyle}>Öğrenciler soru çözdükçe en çok yanlış yapılan konular burada görünür.</div>
        ) : (
          <div className="teacher-pair-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {hardUnits.map((r) => (
                <div key={r.id}>
                  <div
                    className="tabular-nums"
                    style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13.5 }}
                  >
                    <strong>{UNITS_BY_ID.get(r.id)?.shortTitle}</strong>
                    <span style={{ whiteSpace: 'nowrap' }}>%{r.pct} doğru</span>
                  </div>
                  <div
                    style={{
                      height: 8,
                      marginTop: 4,
                      borderRadius: 999,
                      background: 'var(--bg-subtle)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${r.pct}%`,
                        height: '100%',
                        borderRadius: 999,
                        background: 'var(--accent-amber)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 800 }}>En çok zorlanılan sorular</div>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13.5 }}>
                {hardQuestions.map((r) => (
                  <li key={r.id} style={{ marginBottom: 6 }}>
                    {QUESTION_PROMPTS.get(r.id)}{' '}
                    <span style={{ color: 'var(--ink-secondary)' }}>({r.wrong} yanlış cevap)</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      <div className="teacher-pair-grid">
        {/* Görevler */}
        <section className="surface-card" style={cardStyle}>
          <h3 style={headingStyle}>Görevler</h3>
          {group.assignments.length === 0 && <div style={mutedStyle}>Henüz görev vermedin.</div>}
          {group.assignments.map((a) => (
            <div
              key={a.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 10,
                padding: '8px 0',
                borderBottom: '1px solid var(--border-hairline)',
              }}
            >
              <div className="tabular-nums">
                <div style={{ fontSize: 13.5, fontWeight: 800 }}>
                  {UNITS_BY_ID.get(a.unitId)?.shortTitle}: {a.questionCount} soru
                </div>
                <div style={mutedStyle}>
                  Son gün {formatDay(a.dueDate)} ·{' '}
                  {tracked.filter((p) => assignmentSolvedCount(a, p) >= a.questionCount).length}/
                  {tracked.length} öğrenci bitirdi
                </div>
              </div>
              {!group.archived && (
                <button
                  type="button"
                  style={linkButtonStyle}
                  aria-label={`${UNITS_BY_ID.get(a.unitId)?.shortTitle} görevini kaldır`}
                  onClick={() => {
                    if (window.confirm('Bu görev öğrencilerden kaldırılsın mı?')) {
                      onChange({ ...group, assignments: group.assignments.filter((x) => x.id !== a.id) });
                    }
                  }}
                >
                  Kaldır
                </button>
              )}
            </div>
          ))}

          {!group.archived && (
            <form
              onSubmit={addAssignment}
              style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}
            >
              <label className="field-label">
                Ünite
                <select
                  className="field-input"
                  value={unitId}
                  onChange={(e) => {
                    setUnitId(e.target.value);
                    setQuestionCount(maxQuestionsOf(UNITS_BY_ID.get(e.target.value)));
                  }}
                >
                  {subjects.map((s) => (
                    <optgroup key={s.id} label={s.name}>
                      {CURRICULUM_UNITS[s.id].map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.shortTitle}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <label className="field-label" style={{ flex: '1 1 100px' }}>
                  Soru sayısı
                  <select
                    className="field-input"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                  >
                    {Array.from({ length: maxQuestionsOf(selectedUnit) }, (_, i) => (
                      <option key={i} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field-label" style={{ flex: '1 1 140px' }}>
                  Son gün
                  <input
                    type="date"
                    className="field-input"
                    value={dueDate}
                    min={today}
                    onChange={(e) => setDueDate(e.target.value)}
                    required
                  />
                </label>
              </div>
              <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start' }}>
                <Plus size={14} />
                Görev Ver
              </button>
            </form>
          )}
        </section>

        {/* Duyuru ve tebrik */}
        <section className="surface-card" style={cardStyle}>
          <h3 style={headingStyle}>Duyurular</h3>
          {group.messages.length === 0 && <div style={mutedStyle}>Henüz mesaj göndermedin.</div>}
          {group.messages.map((m) => (
            <div
              key={m.id}
              style={{
                padding: '8px 0',
                borderBottom: '1px solid var(--border-hairline)',
                fontSize: 13.5,
                overflowWrap: 'anywhere',
              }}
            >
              <strong>{m.kind === 'tebrik' ? 'Tebrik' : 'Duyuru'}:</strong> {m.text}
              <div style={mutedStyle}>{formatDay(localDay(new Date(m.createdAt)))}</div>
            </div>
          ))}

          {!group.archived && (
            <form
              onSubmit={sendMessage}
              style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}
            >
              <label className="field-label">
                Mesaj türü
                <select
                  className="field-input"
                  value={messageKind}
                  onChange={(e) => setMessageKind(e.target.value as GroupMessage['kind'])}
                >
                  <option value="duyuru">Duyuru</option>
                  <option value="tebrik">Tebrik</option>
                </select>
              </label>
              <label className="field-label">
                Mesaj
                <textarea
                  className="field-input"
                  rows={3}
                  maxLength={200}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  required
                />
              </label>
              <button
                type="submit"
                className="btn-primary"
                disabled={messageText.trim() === ''}
                style={{ alignSelf: 'flex-start' }}
              >
                <Send size={14} />
                Gruba Gönder
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
