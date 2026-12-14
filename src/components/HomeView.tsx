import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  ClipboardCheck,
  FlaskConical,
  Heart,
  Sparkles,
  Waves,
} from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import {
  GROWTH_THRESHOLDS,
  SPECIES_MAP,
  STAGE_LABELS,
  getGrowthStage,
} from '../data/gameData';
import type { CurriculumUnit, GroupAssignment, PlayerState, StudentGroup, SubjectId } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { DailySpotlight } from './DailySpotlight';
import { ReportCard } from './ReportCard';
import { StudentGroupsCard } from './StudentGroupsCard';

interface HomeViewProps {
  state: PlayerState;
  totalUnits: number;
  onOpenSubjectPath: (subjectId: SubjectId) => void;
  onNavigateTab: (tab: 'patika' | 'lab' | 'hazine') => void;
  onFeed: () => void;
  onSolveWord: (id: string) => void;
  onSolveIdiom: (id: string) => void;
  groups: StudentGroup[];
  onJoinGroup: (code: string, studentName: string) => string | null;
  onLeaveGroup: (groupId: string) => void;
  onOpenUnit: (unit: CurriculumUnit) => void;
  onClaimAssignment: (assignment: GroupAssignment) => void;
}

const AQUARIUM_BG: Record<string, string> = {
  'aq-nilufer': 'radial-gradient(circle at 50% 35%, #EFF9F8 0%, #D9EEEC 100%)',
  'aq-mercan': 'radial-gradient(circle at 50% 35%, #FDF2F5 0%, #F3DDE4 100%)',
  'aq-gece': 'radial-gradient(circle at 50% 35%, #E7ECFA 0%, #CED8F0 100%)',
  'aq-sonbahar': 'radial-gradient(circle at 50% 35%, #FAF4E6 0%, #EFE3CC 100%)',
};

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  totalUnits,
  onOpenSubjectPath,
  onNavigateTab,
  onFeed,
  onSolveWord,
  onSolveIdiom,
  groups,
  onJoinGroup,
  onLeaveGroup,
  onOpenUnit,
  onClaimAssignment,
}) => {
  const [reportOpen, setReportOpen] = useState(false);
  const stage = getGrowthStage(state.growthXp);
  const speciesInfo = SPECIES_MAP[state.species];
  const stageInfo = STAGE_LABELS[stage];
  const canFeed = state.tokens >= 15;

  const nextThreshold =
    stage === 1
      ? GROWTH_THRESHOLDS.stage2
      : stage === 2
      ? GROWTH_THRESHOLDS.stage3
      : GROWTH_THRESHOLDS.stage3;
  const prevThreshold = stage === 1 ? 0 : stage === 2 ? GROWTH_THRESHOLDS.stage2 : GROWTH_THRESHOLDS.stage3;
  const progressPct =
    stage === 3
      ? 100
      : Math.min(100, Math.round(((state.growthXp - prevThreshold) / (nextThreshold - prevThreshold)) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Calm Welcome Hero + Companion Showcase */}
      <section
        className="surface-card home-hero-grid"
        style={{
          padding: '22px 24px',
          background: 'linear-gradient(135deg, #FFFFFF 0%, #F6FBF9 100%)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12.5,
                fontWeight: 800,
                padding: '4px 12px',
                borderRadius: 999,
                background: speciesInfo.softBg,
                color: speciesInfo.accent,
              }}
            >
              <Sparkles size={13} />
              {speciesInfo.name} · {stageInfo.name}
            </span>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-muted)' }}>
              {state.completedUnits.length}/{totalUnits} ünite tamamlandı
            </span>
          </div>

          <h1 style={{ margin: 0, fontSize: 28, lineHeight: 1.2, color: 'var(--ink-primary)' }}>
            {state.studentName ? `Hoş geldin, ${state.studentName}!` : 'Hoş geldin!'}
          </h1>

          <p style={{ margin: 0, maxWidth: 520, fontSize: 14.5, color: 'var(--ink-secondary)' }}>
            5. sınıf yolculuğunda {speciesInfo.name.toLowerCase()} arkadaşın seni bekliyor.
            İster ders patikasında yüzerek yeni bir ünite keşfet, ister günün kelimesi ve deyimiyle
            hızlıca token kazan!
          </p>

          {/* Compact Growth Progress */}
          <div style={{ maxWidth: 380 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--ink-secondary)',
                marginBottom: 5,
              }}
            >
              <span>Büyüme İlerlemesi</span>
              <span className="tabular-nums">
                {stage === 3 ? 'Final Evre ★' : `${state.growthXp} / ${nextThreshold} Puan`}
              </span>
            </div>
            <div
              style={{
                height: 8,
                borderRadius: 999,
                background: 'var(--bg-subtle)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  background: 'var(--brand-teal)',
                  borderRadius: 999,
                  transition: 'width 0.35s ease',
                }}
              />
            </div>
          </div>

          {/* Primary Actions */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigateTab('patika')}
              style={{ padding: '11px 22px', fontSize: 14.5 }}
            >
              <Waves size={16} />
              Ders Patikasına Git
              <ArrowRight size={15} />
            </button>

            <button
              type="button"
              className="btn-soft"
              onClick={onFeed}
              disabled={!canFeed}
              style={{ padding: '10px 18px', fontSize: 14, background: '#FFFFFF' }}
            >
              <Heart size={15} color="#DE6B7F" />
              Besle (15 Token)
            </button>
          </div>
        </div>

        {/* Right: Companion in Aquarium */}
        <div
          style={{
            height: 210,
            borderRadius: 20,
            border: '1px solid var(--border-hairline)',
            background: AQUARIUM_BG[state.equippedAquarium] || AQUARIUM_BG['aq-nilufer'],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <svg
            viewBox="0 0 280 210"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
          >
            <circle cx="38" cy="48" r="6" fill="rgba(255,255,255,0.65)" />
            <circle cx="52" cy="68" r="3.5" fill="rgba(255,255,255,0.55)" />
            <circle cx="242" cy="44" r="7" fill="rgba(255,255,255,0.6)" />
          </svg>
          <AxolotlAvatar
            species={state.species}
            stage={stage}
            equippedTraits={state.equippedTraits}
            equippedAccessory={state.equippedAccessory}
            size={stage === 1 ? 154 : stage === 2 ? 172 : 186}
            idleAnimate
          />
        </div>
      </section>

      {/* Prominent Daily Word & Daily Idiom Cards */}
      <DailySpotlight
        solvedWordIds={state.solvedDailyWordIds}
        solvedIdiomIds={state.solvedDailyIdiomIds}
        onSolveWord={onSolveWord}
        onSolveIdiom={onSolveIdiom}
      />

      {/* Günün Görevleri: öğretmen grupları, görevler ve duyurular */}
      <StudentGroupsCard
        state={state}
        groups={groups}
        onJoinGroup={onJoinGroup}
        onLeaveGroup={onLeaveGroup}
        onOpenUnit={onOpenUnit}
        onClaimAssignment={onClaimAssignment}
      />

      {/* 5. Sınıf Dersleri — Quick Subject Jump Grid */}
      <section className="surface-card" style={{ padding: '18px 20px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 14,
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 19, color: 'var(--ink-primary)' }}>
              5. Sınıf Derslerin
            </h2>
            <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
              Bir ders seç, aksolotlunla su patikasına dal!
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <span style={{ fontSize: 12, color: 'var(--ink-muted)', fontWeight: 700 }}>
              2026–2027 MEB Konu Sırası
            </span>
            <button type="button" className="btn-soft" onClick={() => setReportOpen(true)}>
              <ClipboardCheck size={15} />
              Karnem
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
            gap: 12,
          }}
        >
          {SUBJECTS.map((sub) => {
            const units = CURRICULUM_UNITS[sub.id];
            const doneCount = units.filter((u) => state.completedUnits.includes(u.id)).length;
            const nextUnit = units.find((u) => !state.completedUnits.includes(u.id)) || units[0];
            const pct = Math.round((doneCount / units.length) * 100);

            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onOpenSubjectPath(sub.id)}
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
      </section>

      {/* Bottom 2 Feature Portals: Fen Laboratuvarı & Hazine Köşesi */}
      <section className="daily-cards-grid" style={{ marginBottom: 0 }}>
        <button
          type="button"
          className="surface-card"
          onClick={() => onNavigateTab('lab')}
          style={{
            padding: '16px 18px',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            background: 'linear-gradient(180deg, #FFFFFF 0%, #F4FAF7 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: '#E3F3EC',
                color: '#288C6F',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <FlaskConical size={20} />
            </div>
            <div>
              <div style={{ fontSize: 15.5, fontWeight: 800, color: 'var(--ink-primary)' }}>
                Fen Laboratuvarı
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                Deney tüpünde karışım yap, maskotuna kanat ve parlayan solungaç ekle.
              </div>
            </div>
          </div>
          <ArrowRight size={17} color="#288C6F" style={{ flexShrink: 0 }} />
        </button>

        <button
          type="button"
          className="surface-card"
          onClick={() => onNavigateTab('hazine')}
          style={{
            padding: '16px 18px',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            background: 'linear-gradient(180deg, #FFFFFF 0%, #FDF8F5 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: 'var(--accent-coral-soft)',
                color: '#C25368',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Award size={20} />
            </div>
            <div>
              <div style={{ fontSize: 15.5, fontWeight: 800, color: 'var(--ink-primary)' }}>
                Hazine Köşesi & Defterim
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                Aksesuarlar, akvaryum ortamları, 10 aksolotl türü ve biriken defterin.
              </div>
            </div>
          </div>
          <ArrowRight size={17} color="#C25368" style={{ flexShrink: 0 }} />
        </button>
      </section>

      {reportOpen && (
        <ReportCard
          studentName={state.studentName}
          progress={state}
          subjects={SUBJECTS.map((s) => s.id)}
          onClose={() => setReportOpen(false)}
        />
      )}
    </div>
  );
};
