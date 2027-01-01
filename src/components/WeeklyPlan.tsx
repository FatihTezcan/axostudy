import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Lock } from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import { planWeeks } from '../data/sourceTests';
import type { CurriculumUnit } from '../types';
import { api } from '../utils/api';
import { UNITS_BY_ID } from '../utils/classroom';
import { schoolWeek } from '../utils/placement';

interface WeeklyPlanProps {
  completedUnits: string[];
  lockedIds: Set<string>;
  /** Sunucu varsa plan oradan (PostgreSQL + Redis), yoksa uygulamanın içinden gelir */
  online: boolean;
  onOpenUnit: (unit: CurriculumUnit) => void;
}

const SUBJECT_BY_ID = new Map(SUBJECTS.map((s) => [s.id, s]));

/** 36 haftalık yol haritası: biten, sıradaki ve kilitli haftalar, toplam ilerleme. */
export const WeeklyPlan: React.FC<WeeklyPlanProps> = ({ completedUnits, lockedIds, online, onOpenUnit }) => {
  const [weeks, setWeeks] = useState(planWeeks);
  const now = schoolWeek();
  const currentRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!online) return;
    let active = true;
    api
      .curriculum()
      .then((plan) => active && setWeeks(plan))
      .catch(() => undefined); // uygulamanın içindeki plan zaten ekranda
    return () => {
      active = false;
    };
  }, [online]);

  const done = useMemo(() => new Set(completedUnits), [completedUnits]);
  const total = Object.values(CURRICULUM_UNITS).flat().length;
  const pct = Math.round((done.size / total) * 100);

  return (
    <div className="plan">
      <div className="plan-total">
        <strong className="tabular-nums">%{pct}</strong>
        <div>
          <span>
            Toplam ilerlemen · {total} üniteden {done.size} tanesi bitti
          </span>
          <span className="report-bar report-bar-big" aria-hidden="true">
            <i style={{ width: `${pct}%` }} />
          </span>
        </div>
        {now >= 1 && now <= 36 && (
          <button
            type="button"
            className="btn-soft"
            onClick={() => currentRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })}
          >
            Bu haftaya git
          </button>
        )}
      </div>
      <ol className="plan-weeks">
        {weeks.map((w) => {
          const units = [...new Set(w.topics.map((t) => t.unitId))];
          const finished = units.length > 0 && units.every((id) => done.has(id));
          const locked = !finished && units.every((id) => lockedIds.has(id));
          const isNow = w.week === now;
          const label = finished ? 'Tamamlandı' : locked ? 'Kilitli' : 'Açık';
          return (
            <li
              key={w.week}
              ref={isNow ? currentRef : undefined}
              className={`plan-week${finished ? ' is-done' : locked ? ' is-locked' : ''}${isNow ? ' is-now' : ''}`}
            >
              <header>
                <span className="plan-no tabular-nums">{w.week}</span>
                <h3>{w.week}. hafta</h3>
                {isNow && <span className="plan-now">Bu hafta okulda</span>}
                <span className="plan-state">
                  {finished && <Check size={14} strokeWidth={3} aria-hidden="true" />}
                  {locked && <Lock size={13} aria-hidden="true" />}
                  {label}
                </span>
              </header>
              <ul>
                {w.topics.map((t) => {
                  const unit = UNITS_BY_ID.get(t.unitId);
                  const unitLocked = lockedIds.has(t.unitId) && !done.has(t.unitId);
                  return (
                    <li key={t.topicId}>
                      <button
                        type="button"
                        disabled={!unit || unitLocked}
                        title={unitLocked ? 'Önceki ünite bitince açılır' : undefined}
                        onClick={() => unit && onOpenUnit(unit)}
                        style={{ ['--sub' as string]: SUBJECT_BY_ID.get(t.subject)?.accent }}
                      >
                        <i className="depth-dot" />
                        <span>
                          <small>{SUBJECT_BY_ID.get(t.subject)?.name}</small>
                          {t.title}
                        </span>
                        {done.has(t.unitId) ? (
                          <Check size={15} strokeWidth={3} aria-label="bitti" />
                        ) : unitLocked ? (
                          <Lock size={14} aria-label="kilitli" />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
