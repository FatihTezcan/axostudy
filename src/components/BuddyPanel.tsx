import React, { useState } from 'react';
import { Award, Heart, Sparkles } from 'lucide-react';
import {
  GROWTH_THRESHOLDS,
  SPECIES_MAP,
  STAGE_LABELS,
  getGrowthStage,
} from '../data/gameData';
import type { PlayerState } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { soundEngine } from '../utils/sound';

interface BuddyPanelProps {
  state: PlayerState;
  totalUnits: number;
  onFeed: () => void;
}

const AQUARIUM_STYLES: Record<string, { bg: string; label: string }> = {
  'aq-nilufer': {
    bg: 'radial-gradient(circle at 50% 30%, #EFF9F8 0%, #D9EEEC 100%)',
    label: 'Nilüfer Göleti',
  },
  'aq-mercan': {
    bg: 'radial-gradient(circle at 50% 30%, #FDF2F5 0%, #F3DDE4 100%)',
    label: 'Pastel Mercan Bahçesi',
  },
  'aq-gece': {
    bg: 'radial-gradient(circle at 50% 30%, #E7ECFA 0%, #CED8F0 100%)',
    label: 'Yıldızlı Gece Suyu',
  },
  'aq-sonbahar': {
    bg: 'radial-gradient(circle at 50% 30%, #FAF4E6 0%, #EFE3CC 100%)',
    label: 'Sonbahar Deresi',
  },
};

export const BuddyPanel: React.FC<BuddyPanelProps> = ({ state, totalUnits, onFeed }) => {
  const [justFed, setJustFed] = useState(false);
  const stage = getGrowthStage(state.growthXp);
  const speciesInfo = SPECIES_MAP[state.species];
  const stageInfo = STAGE_LABELS[stage];
  const aq = AQUARIUM_STYLES[state.equippedAquarium] || AQUARIUM_STYLES['aq-nilufer'];

  const feedCost = 15;
  const canFeed = state.tokens >= feedCost;

  const nextThreshold =
    stage === 1 ? GROWTH_THRESHOLDS.stage2 : stage === 2 ? GROWTH_THRESHOLDS.stage3 : GROWTH_THRESHOLDS.stage3;
  const prevThreshold = stage === 1 ? 0 : stage === 2 ? GROWTH_THRESHOLDS.stage2 : GROWTH_THRESHOLDS.stage3;
  const progressPct =
    stage === 3
      ? 100
      : Math.min(100, Math.round(((state.growthXp - prevThreshold) / (nextThreshold - prevThreshold)) * 100));

  const moodMessage = justFed
    ? 'Mmm, çok lezzetliydi! Büyüdüğümü hissediyorum!'
    : state.completedUnits.length === 0
    ? 'Su patikasında bir adaya tıkla, birlikte yüzelim!'
    : stage === 3
    ? 'Kocaman oldum ama hâlâ seninle öğrenmeyi çok seviyorum!'
    : `Bugün ${state.completedUnits.length} ünite bitirdik, harika gidiyoruz!`;

  const handleFeedClick = () => {
    if (!canFeed) return;
    soundEngine.playFeed();
    setJustFed(true);
    onFeed();
    setTimeout(() => setJustFed(false), 1800);
  };

  return (
    <aside className="surface-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Top species header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink-primary)' }}>
            {speciesInfo.name}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-secondary)', fontWeight: 600 }}>
            {stageInfo.name}
          </div>
        </div>
        <span
          style={{
            fontSize: 11.5,
            fontWeight: 800,
            padding: '4px 10px',
            borderRadius: 999,
            background: speciesInfo.softBg,
            color: speciesInfo.accent,
          }}
        >
          {speciesInfo.rarity}
        </span>
      </div>

      {/* Gentle Speech Bubble */}
      <div
        style={{
          background: 'var(--bg-ground)',
          border: '1px solid var(--border-hairline)',
          borderRadius: 14,
          padding: '9px 12px',
          fontSize: 13,
          color: 'var(--ink-primary)',
          lineHeight: 1.4,
        }}
      >
        “{moodMessage}”
      </div>

      {/* Aquarium Showcase Stage */}
      <div
        style={{
          position: 'relative',
          height: 215,
          borderRadius: 18,
          background: aq.bg,
          border: '1px solid var(--border-hairline)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Subtle decorative aquatic bubbles */}
        <svg
          viewBox="0 0 300 220"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        >
          <circle cx="42" cy="54" r="6" fill="rgba(255,255,255,0.65)" />
          <circle cx="56" cy="72" r="3.5" fill="rgba(255,255,255,0.55)" />
          <circle cx="254" cy="48" r="7" fill="rgba(255,255,255,0.6)" />
          <ellipse cx="150" cy="192" rx="68" ry="12" fill="rgba(42, 131, 142, 0.10)" />
        </svg>

        <AxolotlAvatar
          species={state.species}
          stage={stage}
          equippedTraits={state.equippedTraits}
          equippedAccessory={state.equippedAccessory}
          equippedAccessories={state.equippedAccessories}
          size={stage === 1 ? 156 : stage === 2 ? 174 : 188}
          idleAnimate
        />

        {justFed && (
          <div
            className="animate-pop-in"
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              background: '#FFFFFF',
              border: '1px solid #F2CED6',
              color: '#C74F66',
              fontSize: 12,
              fontWeight: 800,
              padding: '4px 10px',
              borderRadius: 999,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Heart size={13} fill="#E26C86" color="#E26C86" />
            +30 Büyüme!
          </div>
        )}
      </div>

      {/* Growth XP Bar + Feed Control */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 12.5,
            fontWeight: 700,
            color: 'var(--ink-secondary)',
            marginBottom: 6,
          }}
        >
          <span>Büyüme İlerlemesi</span>
          <span className="tabular-nums">
            {stage === 3 ? 'Maksimum Evre ★' : `${state.growthXp} / ${nextThreshold} Puan`}
          </span>
        </div>
        <div
          style={{
            height: 9,
            borderRadius: 999,
            background: 'var(--bg-subtle)',
            overflow: 'hidden',
            marginBottom: 12,
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              background: 'var(--brand-teal)',
              borderRadius: 999,
              transition: 'width 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={handleFeedClick}
          disabled={!canFeed}
          style={{ width: '100%' }}
        >
          <Sparkles size={15} />
          Aksolotlunu Besle ({feedCost} Token)
        </button>
        {!canFeed && (
          <div style={{ fontSize: 12, color: 'var(--ink-muted)', textAlign: 'center', marginTop: 6 }}>
            Beslemek için bir mini test veya günün sorusunu çöz!
          </div>
        )}
      </div>

      {/* Calm Progress & Badges Strip */}
      <div
        style={{
          borderTop: '1px solid var(--border-hairline)',
          paddingTop: 12,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 10,
        }}
      >
        <div
          style={{
            background: 'var(--bg-ground)',
            borderRadius: 12,
            padding: '8px 10px',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 700 }}>Ünite Rozeti</div>
          <div
            className="tabular-nums"
            style={{
              fontSize: 17,
              fontWeight: 800,
              color: 'var(--ink-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Award size={15} color="#388E64" />
            {state.completedUnits.length} / {totalUnits}
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg-ground)',
            borderRadius: 12,
            padding: '8px 10px',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 700 }}>Besleme</div>
          <div className="tabular-nums" style={{ fontSize: 17, fontWeight: 800, color: 'var(--ink-primary)' }}>
            {state.feedCount} kez
          </div>
        </div>
      </div>
    </aside>
  );
};
