import React from 'react';
import type { StudentProgress, SubjectId } from '../types';
import { buildReport, formatDay } from '../utils/classroom';
import type { UnitReport } from '../utils/classroom';

interface ReportCardProps {
  studentName: string;
  progress: StudentProgress;
  /** Öğretmen yalnızca grubunun derslerini, öğrenci tüm derslerini görür. */
  subjects: SubjectId[];
}

function remark(pct: number): string {
  if (pct >= 75) return 'Çok iyi';
  if (pct >= 50) return 'İyi gidiyor';
  return 'Tekrarla güçlenecek';
}

const groupTitleStyle: React.CSSProperties = { marginTop: 12, fontSize: 13.5, fontWeight: 800 };
const secondaryStyle: React.CSSProperties = { color: 'var(--ink-secondary)' };

const StudiedUnit: React.FC<{ unit: UnitReport }> = ({ unit }) => (
  <li style={{ padding: '7px 0' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
      <span style={{ fontWeight: 700 }}>{unit.title}</span>
      <span
        style={{
          whiteSpace: 'nowrap',
          fontWeight: 700,
          color: unit.needsReview ? '#996314' : unit.status === 'bitti' ? '#2C7250' : 'var(--ink-secondary)',
        }}
      >
        {unit.needsReview ? 'Tekrar edilmeli' : unit.status === 'bitti' ? 'Bitti' : 'Yarım kaldı'}
      </span>
    </div>
    <div style={secondaryStyle}>
      {unit.pct === null
        ? 'Soru kaydı yok'
        : `%${unit.pct} başarı · ${unit.correct} doğru, ${unit.wrong} yanlış cevap`}
      {unit.needsReview && unit.status === 'yarim' && ' · Yarım kaldı'}
      {unit.lastStudied && ` · Son çalışma ${formatDay(unit.lastStudied)}`}
    </div>
    {unit.hardQuestions.length > 0 && (
      <details style={{ marginTop: 3 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700, color: 'var(--brand-teal-dark)' }}>
          Zorlanılan sorular ({unit.hardQuestions.length})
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

export const ReportCard: React.FC<ReportCardProps> = ({ studentName, progress, subjects }) => {
  const report = buildReport(progress, subjects);
  const allUnits = report.flatMap((r) => r.units);
  const totals = [
    { label: 'Biten konu', value: allUnits.filter((u) => u.status === 'bitti').length },
    { label: 'Yarım kalan', value: allUnits.filter((u) => u.status === 'yarim').length },
    { label: 'Tekrar edilmeli', value: allUnits.filter((u) => u.needsReview).length },
    { label: 'Eksik konu', value: allUnits.filter((u) => u.status === 'baslamadi').length },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
      <section className="surface-card" style={{ padding: '20px 24px' }}>
        <h1 style={{ margin: 0, fontSize: 24, overflowWrap: 'anywhere' }}>
          {studentName ? `${studentName} · Karne` : 'Karnem'}
        </h1>
        <div style={{ ...secondaryStyle, fontSize: 13.5, marginBottom: 14 }}>
          Bugüne kadar çözülen tüm sorulara göre
        </div>
        <p className="report-sentence tabular-nums">
          <strong>{totals[0].value}</strong> konu bitti, <strong>{totals[1].value}</strong> yarım kaldı,{' '}
          <strong>{totals[2].value}</strong> konuyu tekrar etmelisin ve <strong>{totals[3].value}</strong> konuya
          henüz başlamadın.
        </p>
      </section>

      <div className="report-grid">
        {report.map((r) => {
          const studied = r.units.filter((u) => u.status !== 'baslamadi');
          const missing = r.units.filter((u) => u.status === 'baslamadi');
          return (
            <section
              key={r.subject.id}
              className="surface-card tabular-nums"
              style={{ padding: '18px 20px', minWidth: 0, fontSize: 13.5 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: 18, color: r.subject.accent }}>{r.subject.name}</h2>
                <strong style={{ whiteSpace: 'nowrap' }}>
                  {r.pct !== null
                    ? `%${r.pct} · ${remark(r.pct)}`
                    : studied.length === 0 && 'Henüz başlamadı'}
                </strong>
              </div>

              {r.pct !== null && (
                <>
                  <div style={secondaryStyle}>
                    {r.correct} doğru, {r.wrong} yanlış cevap
                  </div>
                  <div
                    style={{
                      height: 8,
                      marginTop: 8,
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
                        background: r.subject.accent,
                      }}
                    />
                  </div>
                </>
              )}

              {studied.length > 0 && (
                <>
                  <div style={groupTitleStyle}>Çalışılan konular ({studied.length})</div>
                  <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                    {studied.map((u) => (
                      <StudiedUnit key={u.id} unit={u} />
                    ))}
                  </ul>
                </>
              )}

              {missing.length > 0 && (
                <>
                  <div style={groupTitleStyle}>Eksik konular ({missing.length})</div>
                  <ul style={{ ...secondaryStyle, margin: '4px 0 0', paddingLeft: 18 }}>
                    {missing.map((u) => (
                      <li key={u.id}>{u.title}</li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
