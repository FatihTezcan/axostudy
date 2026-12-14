import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { StudentProgress, SubjectId } from '../types';
import { buildReport } from '../utils/classroom';

interface ReportCardProps {
  studentName: string;
  progress: StudentProgress;
  /** Öğretmen yalnızca grubunun derslerini, öğrenci tüm derslerini görür. */
  subjects: SubjectId[];
  onClose: () => void;
}

function remark(pct: number): string {
  if (pct >= 75) return 'Çok iyi';
  if (pct >= 50) return 'İyi gidiyor';
  return 'Tekrarla güçlenecek';
}

export const ReportCard: React.FC<ReportCardProps> = ({ studentName, progress, subjects, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="surface-card report-dialog animate-pop-in"
      aria-labelledby="report-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div style={{ padding: '24px 26px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <h2 id="report-title" style={{ margin: 0, fontSize: 22 }}>
              {studentName ? `${studentName} · Karne` : 'Karnem'}
            </h2>
            <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
              Bugüne kadar çözülen tüm sorulara göre
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Karneyi kapat"
            style={{
              width: 34,
              height: 34,
              flexShrink: 0,
              borderRadius: 999,
              border: '1px solid var(--border-hairline)',
              background: 'var(--bg-ground)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--ink-secondary)',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {buildReport(progress, subjects).map((r) => (
          <section
            key={r.subject.id}
            className="tabular-nums"
            style={{ padding: '13px 0', borderTop: '1px solid var(--border-hairline)', fontSize: 13.5 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16, color: r.subject.accent }}>{r.subject.name}</h3>
              {r.pct !== null && (
                <strong style={{ whiteSpace: 'nowrap' }}>
                  %{r.pct} · {remark(r.pct)}
                </strong>
              )}
            </div>

            {r.pct === null && r.doneUnits === 0 ? (
              <div style={{ color: 'var(--ink-secondary)' }}>Henüz başlamadı</div>
            ) : (
              <>
                <div style={{ color: 'var(--ink-secondary)' }}>
                  {r.doneUnits}/{r.totalUnits} ünite bitti
                  {r.pct !== null && ` · ${r.correct} doğru, ${r.wrong} yanlış cevap`}
                </div>
                {r.pct !== null && (
                  <div
                    style={{
                      height: 8,
                      margin: '8px 0',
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
                )}
                {r.strong.length > 0 && (
                  <div>
                    <strong>Güçlü olduğu konular:</strong> {r.strong.join(', ')}
                  </div>
                )}
                {r.review.length > 0 && (
                  <div>
                    <strong>Tekrar edilecek konular:</strong> {r.review.join(', ')}
                  </div>
                )}
              </>
            )}
          </section>
        ))}
      </div>
    </dialog>
  );
};
