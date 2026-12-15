import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import type { SubjectId } from '../types';

interface SubjectListProps {
  completedUnits: string[];
  onOpenSubject: (subjectId: SubjectId) => void;
}

/** Derslerin satırları: sıradaki ünite ve ilerleme. Anasayfa ve Su Patikası ders listesi ortak kullanır. */
export const SubjectList: React.FC<SubjectListProps> = ({ completedUnits, onOpenSubject }) => (
  <ul className="depth-list">
    {SUBJECTS.map((sub) => {
      const units = CURRICULUM_UNITS[sub.id];
      const doneCount = units.filter((u) => completedUnits.includes(u.id)).length;
      const nextUnit = units.find((u) => !completedUnits.includes(u.id)) || units[0];
      const pct = Math.round((doneCount / units.length) * 100);
      return (
        <li key={sub.id}>
          <button
            type="button"
            className="depth-row"
            style={{ ['--sub' as string]: sub.accent }}
            onClick={() => onOpenSubject(sub.id)}
          >
            <span className="depth-name">
              <i className="depth-dot" />
              {sub.name}
            </span>
            <span className="depth-next">
              Sıradaki: <strong>{nextUnit.shortTitle}</strong>
            </span>
            <span className="depth-bar" aria-hidden="true">
              <i style={{ width: `${pct}%` }} />
            </span>
            <span className="depth-count tabular-nums">
              {doneCount}/{units.length}
            </span>
            <ArrowRight size={16} className="depth-go" aria-hidden="true" />
          </button>
        </li>
      );
    })}
  </ul>
);
