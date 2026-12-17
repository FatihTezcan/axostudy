import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ClipboardList, Megaphone, PartyPopper, Users } from 'lucide-react';
import type { CurriculumUnit, GroupAssignment, PlayerState, StudentGroup } from '../types';
import {
  ASSIGNMENT_REWARD,
  UNITS_BY_ID,
  assignmentSolvedCount,
  formatDay,
  localDay,
} from '../utils/classroom';
import { soundEngine } from '../utils/sound';

interface StudentGroupsCardProps {
  state: PlayerState;
  groups: StudentGroup[];
  onJoinGroup: (code: string, studentName: string) => string | null;
  onLeaveGroup: (groupId: string) => void;
  onOpenUnit: (unit: CurriculumUnit, testNo?: number) => void;
  onReadNotes: (unit: CurriculumUnit) => void;
  onClaimAssignment: (assignment: GroupAssignment) => void;
}

const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 10,
  padding: '11px 14px',
  borderRadius: 14,
  border: '1px solid var(--border-hairline)',
};

export const StudentGroupsCard: React.FC<StudentGroupsCardProps> = ({
  state,
  groups,
  onJoinGroup,
  onLeaveGroup,
  onOpenUnit,
  onReadNotes,
  onClaimAssignment,
}) => {
  const [formOpen, setFormOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState(state.studentName);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const myGroups = groups.filter(
    (g) => !g.archived && g.members.some((m) => m.id === state.studentId)
  );
  const assignments = myGroups.flatMap((g) => g.assignments.map((a) => ({ group: g, assignment: a })));
  const messages = myGroups
    .flatMap((g) => g.messages.map((m) => ({ group: g, message: m })))
    .sort((a, b) => b.message.createdAt.localeCompare(a.message.createdAt))
    .slice(0, 3);
  const today = localDay(new Date());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const problem = onJoinGroup(code, name.trim());
    setError(problem);
    if (problem) return;
    soundEngine.playCorrect();
    setFormOpen(false);
    setCode('');
    setConsent(false);
  };

  return (
    <section className="surface-card" style={{ padding: '18px 20px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 19, color: 'var(--ink-primary)' }}>Günün Görevleri</h2>
          <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
            {myGroups.length === 0
              ? 'Öğretmenin sana bir kod verdiyse grubuna katıl, görevlerin burada görünsün.'
              : assignments.length === 0
              ? 'Şu an bekleyen görevin yok.'
              : 'Öğretmeninin verdiği görevleri bitir, token kazan!'}
          </div>
        </div>
        {!formOpen && (
          <button
            type="button"
            className="btn-soft"
            onClick={() => {
              setName(state.studentName);
              setError(null);
              setFormOpen(true);
            }}
          >
            <Users size={15} />
            Kodla Gruba Katıl
          </button>
        )}
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          style={{
            marginTop: 14,
            padding: 14,
            borderRadius: 14,
            border: '1px solid var(--border-hairline)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <label className="field-label" style={{ flex: '1 1 180px' }}>
              Adın
              <input
                className="field-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
                pattern=".*\S.*"
                title="Adını yaz"
                required
              />
            </label>
            <label className="field-label" style={{ flex: '1 1 180px' }}>
              Katılım kodu
              <input
                className="field-input"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="AXO-4821"
                autoComplete="off"
                maxLength={12}
                required
              />
            </label>
          </div>
          <label style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--ink-secondary)' }}>
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              required
              style={{ marginTop: 3, flexShrink: 0 }}
            />
            <span>
              Velimin izni var. Öğretmenim adımı, son giriş günümü ve yalnızca bu grubun derslerindeki
              ilerlememi görebilir.
            </span>
          </label>
          {error && (
            <div role="alert" style={{ fontSize: 13, fontWeight: 700, color: '#B5485E' }}>
              {error}
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="submit" className="btn-primary">
              Gruba Katıl
            </button>
            <button type="button" className="btn-soft" onClick={() => setFormOpen(false)}>
              Vazgeç
            </button>
          </div>
        </form>
      )}

      {(messages.length > 0 || assignments.length > 0) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
          {messages.map(({ group, message }) => {
            const Icon = message.kind === 'tebrik' ? PartyPopper : Megaphone;
            return (
              <div
                key={message.id}
                style={{
                  ...rowStyle,
                  justifyContent: 'flex-start',
                  flexWrap: 'nowrap',
                  alignItems: 'flex-start',
                  background: message.kind === 'tebrik' ? 'var(--accent-amber-soft)' : 'var(--bg-tint)',
                }}
              >
                <Icon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: 13.5, minWidth: 0, overflowWrap: 'anywhere' }}>
                  <strong>{group.name}:</strong> {message.text}
                </div>
              </div>
            );
          })}

          {assignments.map(({ group, assignment }) => {
            const unit = UNITS_BY_ID.get(assignment.unitId);
            if (!unit) return null;
            const solved = assignmentSolvedCount(assignment, state);
            const claimed = state.claimedAssignmentIds.includes(assignment.id);
            const late = assignment.dueDate < today;
            return (
              <div key={assignment.id} style={rowStyle}>
                <div style={{ display: 'flex', gap: 10, minWidth: 0, flex: '1 1 260px' }}>
                  <ClipboardList
                    size={17}
                    color="var(--brand-teal)"
                    style={{ flexShrink: 0, marginTop: 2 }}
                  />
                  <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                    <div style={{ fontSize: 14, fontWeight: 800 }}>
                      {unit.shortTitle}{assignment.testNo ? ` · Test ${assignment.testNo}` : ''}:{' '}
                      {assignment.kind === 'not' ? 'konu anlatımını oku' : `${assignment.questionCount} soru çöz`}
                    </div>
                    <div className="tabular-nums" style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                      {group.name} · {assignment.kind === 'not' ? '' : `${solved}/${assignment.questionCount} soru · `}
                      {late && !claimed
                        ? 'Son gün geçti ama yine de bitirebilirsin'
                        : `Son gün ${formatDay(assignment.dueDate)}`}
                    </div>
                  </div>
                </div>
                {claimed ? (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: 'var(--accent-sage)',
                    }}
                  >
                    <CheckCircle2 size={15} />
                    Tamamlandı (+{ASSIGNMENT_REWARD} Token)
                  </span>
                ) : solved >= assignment.questionCount ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      soundEngine.playCorrect();
                      onClaimAssignment(assignment);
                    }}
                  >
                    {ASSIGNMENT_REWARD} Token Al
                  </button>
                ) : (
                  <button type="button" className="btn-soft" onClick={() => (assignment.kind === 'not' ? onReadNotes(unit) : onOpenUnit(unit, assignment.testNo))}>
                    Göreve Başla
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          marginTop: 14,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {myGroups.map((g) => (
            <span
              key={g.id}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '4px 12px',
                borderRadius: 999,
                background: 'var(--brand-teal-soft)',
                color: 'var(--brand-teal-dark)',
                fontSize: 12.5,
                fontWeight: 700,
                overflowWrap: 'anywhere',
              }}
            >
              {g.name}
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`"${g.name}" grubundan ayrılmak istiyor musun?`)) onLeaveGroup(g.id);
                }}
                aria-label={`${g.name} grubundan ayrıl`}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  color: 'inherit',
                  fontSize: 12.5,
                  fontWeight: 700,
                  textDecoration: 'underline',
                  textUnderlineOffset: 3,
                }}
              >
                Ayrıl
              </button>
            </span>
          ))}
        </div>
        <a href="#ogretmen" className="text-link">
          Öğretmen paneli
        </a>
      </div>
    </section>
  );
};
