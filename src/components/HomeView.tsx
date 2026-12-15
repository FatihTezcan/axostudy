import React from 'react';
import { ArrowRight, Waves } from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import {
  AXO_HOMES,
  SPECIES_MAP,
  STAGE_LABELS,
  getGrowthStage,
} from '../data/gameData';
import type { CurriculumUnit, GroupAssignment, PlayerState, StudentGroup, SubjectId } from '../types';
import { DailySpotlight } from './DailySpotlight';
import { HomeHabitatScene } from './HomeHabitatScene';
import { StudentGroupsCard } from './StudentGroupsCard';

interface HomeViewProps {
  state: PlayerState;
  totalUnits: number;
  onOpenSubjectPath: (subjectId: SubjectId) => void;
  onNavigateTab: (tab: 'patika' | 'lab' | 'hazine') => void;
  onOpenHomeCustomizer: () => void;
  onFeed: () => void;
  onSolveWord: (id: string) => void;
  onSolveIdiom: (id: string) => void;
  groups: StudentGroup[];
  onJoinGroup: (code: string, studentName: string) => string | null;
  onLeaveGroup: (groupId: string) => void;
  onOpenUnit: (unit: CurriculumUnit) => void;
  onClaimAssignment: (assignment: GroupAssignment) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  totalUnits,
  onOpenSubjectPath,
  onNavigateTab,
  onOpenHomeCustomizer,
  onFeed,
  onSolveWord,
  onSolveIdiom,
  groups,
  onJoinGroup,
  onLeaveGroup,
  onOpenUnit,
  onClaimAssignment,
}) => {
  const stage = getGrowthStage(state.growthXp);
  const speciesInfo = SPECIES_MAP[state.species];
  const stageInfo = STAGE_LABELS[stage];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Akvaryum: aksolotl denizcamında, selam ve ana eylemler suyun içinde */}
      <section className="tank-hero" aria-label="Aksolotlun">
        <div className="tank-hero-copy">
          <h1>{state.studentName ? `Hoş geldin, ${state.studentName}!` : 'Hoş geldin!'}</h1>
          <p className="tank-hero-meta">
            {speciesInfo.name} · {stageInfo.name} · {state.completedUnits.length}/{totalUnits} ünite tamamlandı
          </p>
          <p className="tank-hero-lead">
            {speciesInfo.name} arkadaşın seni bekliyor. Patikada yüzerek yeni bir ünite keşfet ya da
            günün kelimesiyle hızlıca token kazan.
          </p>

          <div className="tank-hero-actions">
            <button type="button" className="btn-primary" onClick={() => onNavigateTab('patika')}>
              <Waves size={16} />
              Ders Patikasına Dal
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        <div className="tank-scene" id="aksolotl-yuvam">
          <div className="tank-scene-head">
            <h2>{AXO_HOMES.find((h) => h.id === state.equippedHome)?.name || 'Aksolotl Yuvam'}</h2>
            <button type="button" className="btn-ghost-light" onClick={onOpenHomeCustomizer}>
              Yuvamı Süsle
              <ArrowRight size={14} />
            </button>
          </div>
          <div className="tank-scene-body">
            <HomeHabitatScene
              species={state.species}
              stage={stage}
              homeId={state.equippedHome}
              yardLeft={state.equippedYardLeft}
              yardRight={state.equippedYardRight}
              aquariumId={state.equippedAquarium}
              equippedTraits={state.equippedTraits}
              equippedAccessories={state.equippedAccessories}
              height={250}
              compact
              showFeedBar
              onHouseClick={onOpenHomeCustomizer}
              tokens={state.tokens}
              growthXp={state.growthXp}
              onFeed={onFeed}
            />
          </div>
        </div>
      </section>

      {/* Dersler derinlik ölçeği gibi: satır satır, ne kadar daldığın görünür */}
      <section className="surface-card depth-panel" aria-label="Derslerin">
        <header className="depth-head">
          <h2>5. Sınıf Derslerin</h2>
          <span>2026–2027 MEB konu sırası</span>
        </header>
        <ul className="depth-list">
          {SUBJECTS.map((sub) => {
            const units = CURRICULUM_UNITS[sub.id];
            const doneCount = units.filter((u) => state.completedUnits.includes(u.id)).length;
            const nextUnit = units.find((u) => !state.completedUnits.includes(u.id)) || units[0];
            const pct = Math.round((doneCount / units.length) * 100);
            return (
              <li key={sub.id}>
                <button
                  type="button"
                  className="depth-row"
                  style={{ ['--sub' as string]: sub.accent }}
                  onClick={() => onOpenSubjectPath(sub.id)}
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
      </section>

      {/* Günün kelimesi ve deyimi: tek panel, iki yarım */}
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

      {/* İki kapı: ikon kutusuz, koyu su üstünde büyük başlıklar */}
      <section className="portals" aria-label="Diğer alanlar">
        <button type="button" className="portal" onClick={() => onNavigateTab('lab')}>
          <span className="portal-title">Fen Laboratuvarı</span>
          <span className="portal-text">Deney tüpünde karışım yap, maskotuna kanat ve parlayan solungaç ekle.</span>
          <ArrowRight size={20} className="portal-go" aria-hidden="true" />
        </button>
        <button type="button" className="portal" onClick={() => onNavigateTab('hazine')}>
          <span className="portal-title">Hazine Köşesi</span>
          <span className="portal-text">Aksesuarlar, akvaryum ortamları, 10 aksolotl türü ve biriken defterin.</span>
          <ArrowRight size={20} className="portal-go" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
};
