import React from 'react';
import { ArrowRight, CheckCircle2, Circle, Hourglass, RotateCcw } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { StudentProgress, SubjectId } from '../types';
import { buildReport, formatDay } from '../utils/classroom';
import type { SubjectReport, UnitReport } from '../utils/classroom';

interface ReportCardProps {
  studentName: string;
  progress: StudentProgress;
  /** Öğretmen yalnızca grubunun derslerini, öğrenci tüm derslerini görür. */
  subjects: SubjectId[];
  /** Öğretmen ekranı: yazılar öğrenciye değil öğretmene, ayrıntılar açık. */
  forTeacher?: boolean;
  /** Öğrenci ekranı: karneden konuyu doğrudan açar. */
  onOpenUnit?: (unitId: string) => void;
}

type UnitState = 'tekrar' | UnitReport['status'];

const STATE_META: Record<UnitState, { icon: LucideIcon; color: string; bg: string; student: string; teacher: string }> = {
  bitti: { icon: CheckCircle2, color: '#2C7250', bg: '#E3F4EA', student: 'Bitti', teacher: 'Bitti' },
  yarim: { icon: Hourglass, color: '#2F6690', bg: '#E4EFF8', student: 'Yarım kaldı', teacher: 'Yarım kaldı' },
  tekrar: { icon: RotateCcw, color: '#9A5B0B', bg: '#FCEFD9', student: 'Tekrar et', teacher: 'Tekrar etmeli' },
  baslamadi: { icon: Circle, color: '#5E6B72', bg: '#EEF1F2', student: 'Başlamadın', teacher: 'Başlamadı' },
};

function remark(pct: number): string {
  if (pct >= 75) return 'Çok iyi';
  if (pct >= 50) return 'İyi gidiyor';
  return 'Biraz daha tekrar';
}

/** Öğrenciye tek öneri: önce tekrar, sonra yarım kalan, sonra yeni konu. */
function nextStep(report: SubjectReport[]): { unit: UnitReport; subjectName: string; text: string } | null {
  const pick = (want: UnitState) => {
    for (const r of report) {
      const unit = r.units.find((u) => (want === 'tekrar' ? u.needsReview : !u.needsReview && u.status === want));
      if (unit) return { unit, subjectName: r.subject.name };
    }
    return null;
  };
  const review = pick('tekrar');
  if (review) return { ...review, text: 'konusunu tekrar et, biraz zorlanmışsın.' };
  const half = pick('yarim');
  if (half) return { ...half, text: 'konusunu bitirmene az kaldı.' };
  const fresh = pick('baslamadi');
  if (fresh) return { ...fresh, text: 'konusuna başlayabilirsin.' };
  return null;
}

const StatusBadge: React.FC<{ state: UnitState; forTeacher: boolean }> = ({ state, forTeacher }) => {
  const meta = STATE_META[state];
  const Icon = meta.icon;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 9px',
        borderRadius: 999,
        background: meta.bg,
        color: meta.color,
        fontWeight: 800,
        fontSize: 12.5,
        whiteSpace: 'nowrap',
      }}
    >
      <Icon size={13} aria-hidden="true" />
      {forTeacher ? meta.teacher : meta.student}
    </span>
  );
};

const UnitRow: React.FC<{ unit: UnitReport; forTeacher: boolean; onOpenUnit?: (unitId: string) => void }> = ({
  unit,
  forTeacher,
  onOpenUnit,
}) => {
  const action = unit.needsReview ? 'Tekrar çalış' : unit.status === 'yarim' ? 'Devam et' : null;
  return (
    <li style={{ padding: '9px 0', borderTop: '1px solid var(--border-hairline)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <span style={{ fontWeight: 700, minWidth: 0, overflowWrap: 'anywhere' }}>{unit.title}</span>
        <span style={{ display: 'inline-flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 4 }}>
          <StatusBadge state={unit.status} forTeacher={forTeacher} />
          {unit.needsReview && <StatusBadge state="tekrar" forTeacher={forTeacher} />}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 3 }}>
        <span style={{ color: 'var(--ink-secondary)' }}>
          {unit.pct === null ? 'Henüz soru çözülmedi' : `${unit.correct} doğru, ${unit.wrong} yanlış`}
          {forTeacher && unit.pct !== null && ` · %${unit.pct}`}
          {forTeacher && unit.lastStudied && ` · Son çalışma ${formatDay(unit.lastStudied)}`}
        </span>
        {action && onOpenUnit && (
          <button
            type="button"
            className="btn-soft"
            onClick={() => onOpenUnit(unit.id)}
            style={{ padding: '4px 11px', fontSize: 12.5, flexShrink: 0 }}
          >
            {action}
          </button>
        )}
      </div>
      {unit.hardQuestions.length > 0 && (
        <details style={{ marginTop: 4 }} open={forTeacher}>
          <summary style={{ cursor: 'pointer', fontWeight: 700, color: 'var(--brand-teal-dark)' }}>
            {forTeacher ? 'Zorlandığı sorular' : 'Zorlandığın sorular'} ({unit.hardQuestions.length})
          </summary>
          <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
            {unit.hardQuestions.map((prompt) => (
              <li key={prompt}>{prompt}</li>
            ))}
          </ul>
        </details>
      )}
    </li>
  );
};

export const ReportCard: React.FC<ReportCardProps> = ({
  studentName,
  progress,
  subjects,
  forTeacher = false,
  onOpenUnit,
}) => {
  const report = buildReport(progress, subjects);
  const allUnits = report.flatMap((r) => r.units);
  // Her konu bu üç kutudan yalnızca birinde sayılır; "tekrar et" ayrıca gösterilir
  const counts: Record<UnitReport['status'], number> = { bitti: 0, yarim: 0, baslamadi: 0 };
  for (const u of allUnits) counts[u.status] += 1;
  const reviewCount = allUnits.filter((u) => u.needsReview).length;
  const suggestion = forTeacher ? null : nextStep(report);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
      <section className="surface-card" style={{ padding: '20px 24px' }}>
        <h1 style={{ margin: 0, fontSize: 24, overflowWrap: 'anywhere' }}>
          {studentName ? `${studentName} · Karne` : 'Karnem'}
        </h1>
        <div style={{ color: 'var(--ink-secondary)', fontSize: 13.5, marginBottom: 14 }}>
          {forTeacher ? 'Çözdüğü tüm sorulara göre' : 'Çözdüğün tüm sorulara göre'}
        </div>

        <div
          className="tabular-nums"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 10 }}
        >
          {(['bitti', 'yarim', 'baslamadi'] as const).map((state) => {
            const meta = STATE_META[state];
            const Icon = meta.icon;
            return (
              <div
                key={state}
                style={{
                  background: meta.bg,
                  color: meta.color,
                  borderRadius: 14,
                  padding: '10px 12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 13 }}>
                  <Icon size={15} aria-hidden="true" />
                  {forTeacher ? meta.teacher : meta.student}
                </div>
                <div className="font-display" style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.1 }}>
                  {counts[state]}
                  <span style={{ fontSize: 14, fontWeight: 700, marginLeft: 4 }}>konu</span>
                </div>
              </div>
            );
          })}
        </div>

        {reviewCount > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              marginTop: 10,
              color: STATE_META.tekrar.color,
              fontWeight: 800,
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />
            {forTeacher
              ? `${reviewCount} konuyu tekrar etmeli, bu konularda zorlandı.`
              : `${reviewCount} konuyu tekrar etmelisin, bu konularda biraz zorlandın.`}
          </div>
        )}

        {suggestion && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              marginTop: 14,
              padding: '12px 14px',
              borderRadius: 14,
              background: 'var(--brand-teal-soft)',
            }}
          >
            <span style={{ fontSize: 14.5 }}>
              <strong>Sıradaki adımın:</strong> {suggestion.subjectName} dersinde{' '}
              <strong>{suggestion.unit.title}</strong> {suggestion.text}
            </span>
            {onOpenUnit && (
              <button type="button" className="btn-primary" onClick={() => onOpenUnit(suggestion.unit.id)}>
                Hemen çalış
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        )}
      </section>

      <div className="report-grid">
        {report.map((r) => {
          const studied = r.units.filter((u) => u.status !== 'baslamadi');
          const missing = r.units.filter((u) => u.status === 'baslamadi');
          const doneCount = r.units.filter((u) => u.status === 'bitti').length;
          return (
            <section
              key={r.subject.id}
              className="surface-card tabular-nums"
              style={{ padding: '18px 20px', minWidth: 0, fontSize: 13.5 }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: 18, color: r.subject.accent }}>{r.subject.name}</h2>
                <strong style={{ whiteSpace: 'nowrap' }}>
                  {doneCount}/{r.units.length} konu bitti
                </strong>
              </div>

              {r.pct !== null ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 6 }}>
                    <span style={{ color: 'var(--ink-secondary)' }}>
                      {r.correct} doğru, {r.wrong} yanlış cevap
                    </span>
                    <strong style={{ color: r.subject.accent, whiteSpace: 'nowrap' }}>
                      %{r.pct} · {remark(r.pct)}
                    </strong>
                  </div>
                  <div
                    role="img"
                    aria-label={`Doğru cevap oranı yüzde ${r.pct}`}
                    style={{ height: 8, marginTop: 6, borderRadius: 999, background: 'var(--bg-subtle)', overflow: 'hidden' }}
                  >
                    <div style={{ width: `${r.pct}%`, height: '100%', borderRadius: 999, background: r.subject.accent }} />
                  </div>
                </>
              ) : (
                <div style={{ color: 'var(--ink-secondary)', marginTop: 6 }}>
                  {forTeacher ? 'Bu derse henüz başlamadı.' : 'Bu derse henüz başlamadın.'}
                </div>
              )}

              {studied.length > 0 && (
                <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0 }}>
                  {studied.map((u) => (
                    <UnitRow key={u.id} unit={u} forTeacher={forTeacher} onOpenUnit={onOpenUnit} />
                  ))}
                </ul>
              )}

              {missing.length > 0 && (
                <>
                  <div style={{ marginTop: 12, fontWeight: 800 }}>
                    {forTeacher ? 'Başlamadığı konular' : 'Henüz başlamadığın konular'} ({missing.length})
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                    {missing.map((u) =>
                      onOpenUnit ? (
                        <button
                          key={u.id}
                          type="button"
                          className="btn-soft"
                          onClick={() => onOpenUnit(u.id)}
                          style={{ padding: '4px 11px', fontSize: 12.5 }}
                        >
                          {u.title}
                        </button>
                      ) : (
                        <span
                          key={u.id}
                          style={{ padding: '4px 11px', borderRadius: 999, background: 'var(--bg-subtle)', fontSize: 12.5 }}
                        >
                          {u.title}
                        </span>
                      )
                    )}
                  </div>
                </>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
