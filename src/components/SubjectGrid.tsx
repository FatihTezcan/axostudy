import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import type { SubjectId } from '../types';

interface SubjectGridProps {
  completedUnits: string[];
  onOpenSubject: (subjectId: SubjectId) => void;
}

/** 5 dersin kartları: ilerleme ve sıradaki ünite. Anasayfa ve Su Patikası ders listesi ortak kullanır. */
export const SubjectGrid: React.FC<SubjectGridProps> = ({ completedUnits, onOpenSubject }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
      gap: 12,
    }}
  >
    {SUBJECTS.map((sub) => {
      const units = CURRICULUM_UNITS[sub.id];
      const doneCount = units.filter((u) => completedUnits.includes(u.id)).length;
      const nextUnit = units.find((u) => !completedUnits.includes(u.id)) || units[0];
      const pct = Math.round((doneCount / units.length) * 100);

      return (
        <button
          key={sub.id}
          type="button"
          onClick={() => onOpenSubject(sub.id)}
          style={{
            textAlign: 'left',
            padding: '14px 15px',
            borderRadius: 16,
            border: '1px solid var(--border-hairline)',
            background: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 10,
            transition: 'transform 0.14s ease, border-color 0.14s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = sub.accent;
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-hairline)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 6,
              }}
            >
              <span
                style={{
                  fontSize: 15,
                  fontWeight: 800,
                  color: sub.accent,
                }}
              >
                {sub.name}
              </span>
              <span
                className="tabular-nums"
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: sub.bankTint,
                  color: sub.accent,
                }}
              >
                {doneCount}/{units.length}
              </span>
            </div>

            <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.4 }}>
              Sıradaki: <strong style={{ color: 'var(--ink-primary)' }}>{nextUnit.shortTitle}</strong>
            </div>
          </div>

          <div>
            <div
              style={{
                height: 6,
                borderRadius: 999,
                background: 'var(--bg-subtle)',
                overflow: 'hidden',
                marginBottom: 6,
              }}
            >
              <div
                style={{
                  width: `${pct}%`,
                  height: '100%',
                  background: sub.accent,
                  borderRadius: 999,
                }}
              />
            </div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: sub.accent,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              Patikaya git <ArrowRight size={12} />
            </div>
          </div>
        </button>
      );
    })}
  </div>
);
