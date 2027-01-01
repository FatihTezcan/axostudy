import React from 'react';
import { Check, Flame, RotateCcw, Snowflake, Target } from 'lucide-react';
import type { PlayerState } from '../types';
import { localDay } from '../utils/classroom';
import {
  FREEZE_COST,
  GOAL_OPTIONS,
  GOAL_TOKENS,
  MAX_FREEZES,
  addDays,
  canBuyFreeze,
  levelInfo,
  refreshStreak,
  totalXp,
} from '../utils/progress';

const WEEKDAYS = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

interface GoalPanelProps {
  state: PlayerState;
  onSetGoal: (xp: number) => void;
  onBuyFreeze: () => void;
  /** Bugün tekrar günü gelen hatalı soru sayısı */
  dueCount: number;
  onStartReview: () => void;
}

/** Anasayfa: seri, günlük hedef, seviye ve "Hatalarımı Tekrar Çöz". */
export const GoalPanel: React.FC<GoalPanelProps> = ({ state, onSetGoal, onBuyFreeze, dueCount, onStartReview }) => {
  const today = localDay(new Date());
  const { streak, lastStudyDate, freezes, frozenDays } = refreshStreak(state, today);
  const earned = state.xpByDay[today] ?? 0;
  const pct = Math.min(100, Math.round((earned / state.dailyGoal) * 100));
  const xp = totalXp(state);
  const level = levelInfo(xp);
  const studiedToday = lastStudyDate === today;
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const waiting = Object.values(state.reviews).filter((r) => r.due > today);
  const nextDue = waiting.map((r) => r.due).sort()[0];

  return (
    <div className="goal-grid">
      <section className="surface-card goal-card" aria-label="Serin">
        <h2>
          <Flame size={22} className="goal-flame" aria-hidden="true" />
          {streak === 0
            ? 'Yeni bir seri başlat!'
            : studiedToday
              ? `${streak} gündür aralıksız çalışıyorsun!`
              : `${streak} günlük serin var`}
        </h2>
        <p>
          {studiedToday
            ? 'Bugün çalıştın, serin güvende. Yarın yine bekleriz.'
            : streak === 0
              ? 'Bugün bir soru çözmen yeter.'
              : 'Bugün bir soru çöz, serin uzasın.'}
        </p>
        <ol className="streak-week">
          {week.map((day) => {
            const look = state.xpByDay[day] ? 'is-on' : frozenDays.includes(day) ? 'is-frozen' : '';
            return (
              <li key={day} className={look}>
                <span className="streak-dot" title={look === 'is-on' ? 'Çalıştın' : look === 'is-frozen' ? 'Seri donduruldu' : 'Çalışılmadı'}>
                  {look === 'is-on' && <Check size={14} strokeWidth={3} aria-label="çalıştın" />}
                  {look === 'is-frozen' && <Snowflake size={14} aria-label="donduruldu" />}
                </span>
                {day === today ? 'Bugün' : WEEKDAYS[new Date(`${day}T00:00`).getDay()]}
              </li>
            );
          })}
        </ol>
        <div className="freeze-row">
          <span>
            <Snowflake size={16} aria-hidden="true" /> Seri dondurma: <strong>{freezes}/{MAX_FREEZES}</strong>
            <small>Çalışamadığın günde serini kendiliğinden korur.</small>
          </span>
          {freezes < MAX_FREEZES && (
            <button type="button" className="btn-soft" disabled={!canBuyFreeze({ ...state, freezes })} onClick={onBuyFreeze}>
              {FREEZE_COST} token'a al
            </button>
          )}
        </div>
      </section>

      <section className="surface-card goal-card" aria-label="Günlük hedefin">
        <h2>
          <Target size={22} aria-hidden="true" />
          Günlük hedefin
        </h2>
        <p>
          {pct >= 100
            ? `Bugünkü hedefini tamamladın! ${GOAL_TOKENS} token kazandın.`
            : `${state.dailyGoal - earned} XP daha topla, ${GOAL_TOKENS} token kazan.`}
        </p>
        <div className="goal-bar-row tabular-nums">
          <span
            className="report-bar report-bar-big"
            role="progressbar"
            aria-label="Günlük hedef"
            aria-valuemin={0}
            aria-valuemax={state.dailyGoal}
            aria-valuenow={Math.min(earned, state.dailyGoal)}
          >
            <i style={{ width: `${pct}%` }} />
          </span>
          <strong>
            {earned}/{state.dailyGoal} XP
          </strong>
        </div>
        <div className="goal-options" role="group" aria-label="Hedefini seç">
          {GOAL_OPTIONS.map((xpGoal, i) => (
            <button
              key={xpGoal}
              type="button"
              aria-pressed={state.dailyGoal === xpGoal}
              // Bugünün hedefi tamamlandıysa ödül verildi; hedef yarın değiştirilebilir
              disabled={state.goalDays.includes(today) && state.dailyGoal !== xpGoal}
              onClick={() => onSetGoal(xpGoal)}
            >
              {['Rahat', 'Düzenli', 'Azimli'][i]} <small>{xpGoal} XP</small>
            </button>
          ))}
        </div>
        <p className="goal-level tabular-nums">
          <strong>Seviye {level.level}</strong>
          <span className="report-bar" aria-hidden="true">
            <i style={{ width: `${Math.round((level.into / level.size) * 100)}%` }} />
          </span>
          {level.size - level.into} XP sonra Seviye {level.level + 1}
        </p>
      </section>

      <section className={`surface-card goal-card review-card${dueCount > 0 ? ' is-due' : ''}`} aria-label="Hatalarımı tekrar çöz">
        <div>
          <h2>
            <RotateCcw size={22} aria-hidden="true" />
            Hatalarımı Tekrar Çöz
          </h2>
          <p>
            {dueCount > 0
              ? `Bugün ${dueCount} soru seni bekliyor. Bu sefer bulacaksın!`
              : nextDue
                ? `Bugün tekrar yok. Sıradaki: ${nextDue === addDays(today, 1) ? 'yarın' : new Date(`${nextDue}T00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}, ${waiting.filter((r) => r.due === nextDue).length} soru.`
                : 'Kaçırdığın sorular burada toplanır; ertesi gün, 3 gün ve 1 hafta sonra yeniden sorulur.'}
          </p>
        </div>
        {dueCount > 0 && (
          <button type="button" className="btn-primary" onClick={onStartReview}>
            <RotateCcw size={16} /> Tekrar çöz
          </button>
        )}
      </section>
    </div>
  );
};
