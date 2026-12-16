import React, { useState } from 'react';
import { Archive, ArrowLeft, ClipboardList, Home, Plus, Users } from 'lucide-react';
import { SUBJECTS } from '../data/curriculum';
import { createSampleGroup } from '../data/sampleGroup';
import type { PlayerState, StudentGroup, SubjectId } from '../types';
import { UNITS_BY_ID, createGroupCode, createId } from '../utils/classroom';
import { BrandMark } from './BrandMark';
import { GroupDetail, type TeacherTab } from './GroupDetail';
import { HomeworkView } from './HomeworkView';

interface TeacherPanelProps {
  groups: StudentGroup[];
  /** Bu cihazdaki öğrenci; gruba katıldıysa ilerlemesi buradan okunur. */
  student: PlayerState;
  onChangeGroups: (groups: StudentGroup[]) => void;
}

export const TeacherPanel: React.FC<TeacherPanelProps> = ({ groups, student, onChangeGroups }) => {
  const [showArchived, setShowArchived] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [homework, setHomework] = useState(false);
  const [tab, setTab] = useState<TeacherTab>('anasayfa');
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [subjects, setSubjects] = useState<SubjectId[]>([]);

  const visible = groups.filter((g) => g.archived === showArchived);
  const selected = visible.find((g) => g.id === selectedId) ?? visible[0];
  const archivedCount = groups.filter((g) => g.archived).length;

  const addGroup = (group: StudentGroup) => {
    onChangeGroups([...groups, group]);
    setShowArchived(false);
    setSelectedId(group.id);
    setCreating(false);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    addGroup({
      id: createId(),
      name: name.trim(),
      className: className.trim(),
      subjects,
      code: createGroupCode(groups),
      archived: false,
      isSample: false,
      members: [],
      assignments: [],
      messages: [],
    });
    setName('');
    setClassName('');
    setSubjects([]);
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <a href="#tanitim" className="brand-link" aria-label="axostudy tanıtım sayfasına dön" title="Tanıtım sayfası">
              <BrandMark species={null} teacher />
            </a>
            <div className="brand-sub" style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 700 }}>
              Öğretmen Paneli
            </div>
          </div>
          <nav aria-label="Öğretmen menüsü" className="top-nav teacher-nav">
            {[
              { id: 'anasayfa' as const, label: 'Anasayfa', icon: Home },
              { id: 'ogrenciler' as const, label: 'Öğrenciler', icon: Users },
              { id: 'odevler' as const, label: 'Ödevler', icon: ClipboardList },
            ].map(({ id, label, icon: Icon }) => {
              const active = tab === id && !creating;
              return (
                <button
                  key={id}
                  type="button"
                  className="top-nav-btn"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    setTab(id);
                    setHomework(false);
                    setCreating(false);
                    window.scrollTo(0, 0);
                  }}
                  style={{
                    border: '1px solid transparent',
                    background: 'transparent',
                    color: 'var(--ink-secondary)',
                    borderRadius: 999,
                    fontSize: 13.5,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Icon size={15} />
                  {label}
                </button>
              );
            })}
          </nav>
          <a href="#" className="btn-soft" style={{ textDecoration: 'none' }}>
            <ArrowLeft size={15} />
            Öğrenci Ekranı
          </a>
        </div>
      </header>

      {homework && selected ? (
        <main className="main-canvas" style={{ alignContent: 'start' }}>
          <HomeworkView
            group={selected}
            onBack={() => setHomework(false)}
            onAssign={(assignment) => {
              // Gruba eklenmemiş dersten ödev verilirse ders gruba eklenir; karne ve takip o dersi de gösterir
              const subjectId = UNITS_BY_ID.get(assignment.unitId)!.subject;
              onChangeGroups(
                groups.map((g) =>
                  g.id === selected.id
                    ? {
                        ...g,
                        subjects: g.subjects.includes(subjectId) ? g.subjects : [...g.subjects, subjectId],
                        assignments: [...g.assignments, { ...assignment, id: createId(), createdAt: new Date().toISOString() }],
                      }
                    : g
                )
              );
            }}
          />
        </main>
      ) : (
      <main className="main-canvas teacher-grid" style={{ alignContent: 'start' }}>
        <section className="surface-card" style={{ padding: 18 }}>
          <h1 style={{ margin: '0 0 12px', fontSize: 21 }}>
            {showArchived ? 'Arşivlenen Gruplar' : 'Gruplarım'}
          </h1>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {visible.map((g) => {
              const active = !creating && g.id === selected?.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedId(g.id);
                    setCreating(false);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '11px 14px',
                    borderRadius: 14,
                    border: `1px solid ${active ? '#C2DFE2' : 'var(--border-hairline)'}`,
                    background: active ? 'var(--brand-teal-soft)' : '#FFFFFF',
                    color: 'var(--ink-primary)',
                    overflowWrap: 'anywhere',
                  }}
                >
                  <div style={{ fontSize: 14.5, fontWeight: 800 }}>{g.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                    {g.className} · {g.members.length} öğrenci
                  </div>
                </button>
              );
            })}
            {visible.length === 0 && (
              <div style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                {showArchived ? 'Arşivde grup yok.' : 'Henüz grubun yok.'}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
            <button type="button" className="btn-primary" onClick={() => setCreating(true)}>
              <Plus size={15} />
              Grup Oluştur
            </button>
            {(archivedCount > 0 || showArchived) && (
              <button
                type="button"
                className="btn-soft"
                onClick={() => {
                  setShowArchived(!showArchived);
                  setCreating(false);
                }}
              >
                <Archive size={14} />
                {showArchived ? 'Açık Gruplara Dön' : `Arşiv (${archivedCount})`}
              </button>
            )}
          </div>
        </section>

        {creating ? (
          <form
            className="surface-card"
            onSubmit={handleCreate}
            style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}
          >
            <h2 style={{ margin: 0, fontSize: 19 }}>Yeni Grup</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <label className="field-label" style={{ flex: '2 1 220px' }}>
                Grup adı
                <input
                  className="field-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Hafta sonu kursu"
                  maxLength={40}
                  pattern=".*\S.*"
                  title="Grup adı yaz"
                  required
                />
              </label>
              <label className="field-label" style={{ flex: '1 1 120px' }}>
                Sınıf
                <input
                  className="field-input"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="5-A"
                  maxLength={12}
                  pattern=".*\S.*"
                  title="Sınıf yaz"
                  required
                />
              </label>
            </div>
            <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
              <legend className="field-label" style={{ padding: 0, marginBottom: 6 }}>
                Dersler (en az bir tane seç)
              </legend>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {SUBJECTS.map((sub) => {
                  const on = subjects.includes(sub.id);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setSubjects(on ? subjects.filter((s) => s !== sub.id) : [...subjects, sub.id])
                      }
                      style={{
                        border: `1.5px solid ${on ? sub.accent : 'var(--border-hairline)'}`,
                        background: on ? sub.bankTint : '#FFFFFF',
                        color: on ? sub.accent : 'var(--ink-secondary)',
                        borderRadius: 999,
                        padding: '6px 13px',
                        fontSize: 13,
                        fontWeight: 800,
                      }}
                    >
                      {sub.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button type="submit" className="btn-primary" disabled={subjects.length === 0}>
                Grubu Oluştur
              </button>
              <button type="button" className="btn-soft" onClick={() => setCreating(false)}>
                Vazgeç
              </button>
            </div>
          </form>
        ) : selected ? (
          <GroupDetail
            key={selected.id}
            group={selected}
            student={student}
            onChange={(next) => onChangeGroups(groups.map((g) => (g.id === next.id ? next : g)))}
            tab={tab}
            onTab={setTab}
            onOpenHomework={() => {
              setHomework(true);
              window.scrollTo(0, 0);
            }}
          />
        ) : (
          <section className="surface-card" style={{ padding: '36px 24px', textAlign: 'center' }}>
            <Users size={28} color="var(--brand-teal)" />
            <h2 style={{ margin: '8px 0 4px', fontSize: 19 }}>
              {showArchived ? 'Arşiv boş' : 'İlk grubunu oluştur'}
            </h2>
            {!showArchived && (
              <>
                <p style={{ margin: '0 auto 16px', maxWidth: 420, fontSize: 14, color: 'var(--ink-secondary)' }}>
                  Grup açınca sana bir katılım kodu verilir. Öğrencilerin ana ekrandan bu kodla katılır.
                </p>
                <button
                  type="button"
                  className="btn-soft"
                  onClick={() => addGroup(createSampleGroup(groups))}
                >
                  Örnek Grupla Dene
                </button>
              </>
            )}
          </section>
        )}
      </main>
      )}
    </div>
  );
};
