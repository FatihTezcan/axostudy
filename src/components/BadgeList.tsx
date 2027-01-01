import React from 'react';
import {
  ArrowUp, Brain, Check, Compass, Flame, Footprints, Search, Sparkles, Target, Trophy, type LucideIcon,
} from 'lucide-react';
import type { PlayerState } from '../types';
import { BADGES, type BadgeInfo } from '../utils/badges';
import { formatDay } from '../utils/classroom';

const ICONS: Record<BadgeInfo['icon'], LucideIcon> = {
  footprints: Footprints, flame: Flame, search: Search, sparkles: Sparkles, target: Target,
  brain: Brain, compass: Compass, check: Check, trophy: Trophy, 'arrow-up': ArrowUp,
};

/** Karne: kazanılan ve sıradaki rozetler. */
export const BadgeList: React.FC<{ state: PlayerState }> = ({ state }) => {
  const earned = BADGES.filter((b) => state.badges[b.id]).length;
  return (
    <section className="surface-card badge-panel" aria-label="Rozetlerim">
      <header className="depth-head">
        <h2>Rozetlerim</h2>
        <span>
          {BADGES.length} rozetten {earned} tanesi senin
        </span>
      </header>
      <ul className="badge-grid">
        {BADGES.map((b) => {
          const Icon = ICONS[b.icon];
          const day = state.badges[b.id];
          const value = Math.min(b.goal, b.value?.(state) ?? 0);
          return (
            <li key={b.id} className={day ? 'is-earned' : ''}>
              <span className="badge-icon">
                <Icon size={24} aria-hidden="true" />
              </span>
              <strong>{b.name}</strong>
              <span className="badge-text">{b.text}</span>
              <small className="tabular-nums">
                {day ? `${formatDay(day)} kazandın` : b.value && b.goal > 1 ? `${value}/${b.goal}` : 'Seni bekliyor'}
              </small>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
