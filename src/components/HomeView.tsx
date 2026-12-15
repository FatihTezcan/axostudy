import React, { useEffect, useState } from 'react';
import { ArrowRight, Cookie, Waves } from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import {
  AXO_HOMES,
  GROWTH_THRESHOLDS,
  SPECIES_MAP,
  STAGE_LABELS,
  getGrowthStage,
} from '../data/gameData';
import type { CurriculumUnit, GroupAssignment, PlayerState, StudentGroup, SubjectId } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { DailySpotlight } from './DailySpotlight';
import { HomeHabitatScene } from './HomeHabitatScene';
import { StudentGroupsCard } from './StudentGroupsCard';
import { useBursts } from './useBursts';
import { soundEngine } from '../utils/sound';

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
  const [hop, setHop] = useState(0);
  const [saying, setSaying] = useState<{ key: number; text: string } | null>(null);
  const tapBursts = useBursts();

  useEffect(() => {
    if (!saying) return;
    const t = window.setTimeout(() => setSaying(null), 2600);
    return () => window.clearTimeout(t);
  }, [saying]);

  const sayings = [
    state.studentName ? `Merhaba ${state.studentName}!` : 'Merhaba!',
    'Bugün hangi dersi çözelim?',
    'Karnım zil çalıyor, yuvada kurabiye verir misin?',
    'Test çözdükçe büyüyorum!',
    'Blup blup!',
    'Seninle yüzmeyi çok seviyorum!',
  ];

  const tapAxolotl = () => {
    setHop((h) => h + 1);
    tapBursts.fire(6);
    soundEngine.playBubbles();
    setSaying((prev) => {
      let text = sayings[Math.floor(Math.random() * sayings.length)];
      if (prev && text === prev.text) text = sayings[(sayings.indexOf(text) + 1) % sayings.length];
      return { key: (prev?.key ?? 0) + 1, text };
    });
  };

  const scrollToHomeHabitat = () => {
    const el = document.getElementById('aksolotl-yuvam');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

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

          <div className="tank-growth">
            <div className="tank-growth-label">
              <span>Büyüme</span>
              <span className="tabular-nums">
                {stage === 3 ? 'Final evre' : `${state.growthXp} / ${nextThreshold} puan`}
              </span>
            </div>
            <div className="tank-growth-track" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100} aria-label="Büyüme ilerlemesi">
              <div className="tank-growth-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <div className="tank-hero-actions">
            <button type="button" className="btn-primary" onClick={() => onNavigateTab('patika')}>
              <Waves size={16} />
              Ders Patikasına Dal
              <ArrowRight size={15} />
            </button>
            <button type="button" className="btn-ghost-light" onClick={scrollToHomeHabitat}>
              <Cookie size={15} />
              Yuvada Besle
            </button>
          </div>
        </div>

        <div className="tank-porthole-wrap">
          <i className="bubble b1" />
          <i className="bubble b2" />
          <i className="bubble b3" />
          <div
            className="tank-porthole"
            style={{ background: AQUARIUM_BG[state.equippedAquarium] || AQUARIUM_BG['aq-nilufer'] }}
          >
            <button
              type="button"
              className="home-tap"
              onClick={tapAxolotl}
              aria-label="Aksolotluna dokun, sana bir şey söyleyecek"
            >
              <span key={hop} className={hop ? 'landing-hop' : ''} style={{ display: 'grid' }}>
                <AxolotlAvatar
                  species={state.species}
                  stage={stage}
                  equippedTraits={state.equippedTraits}
                  equippedAccessory={state.equippedAccessory}
                  equippedAccessories={state.equippedAccessories}
                  size={stage === 1 ? 190 : stage === 2 ? 210 : 226}
                  idleAnimate
                />
              </span>
            </button>
            {tapBursts.bursts.map((bu) => (
              <i
                key={bu.id}
                className="burst-bubble"
                style={{ left: `${bu.x}%`, ['--s' as string]: `${bu.size}px`, ['--dur' as string]: `${bu.dur}ms` }}
              />
            ))}
          </div>
          {saying && (
            <span key={saying.key} className="landing-say home-say" role="status">
              {saying.text}
            </span>
          )}
        </div>
      </section>

      {/* Su Altı Yuvam: aksolotl kendi evinin etrafında 2.5D yüzer, kurabiye yakalar ve evde evrimleşir */}
      <section
        id="aksolotl-yuvam"
        className="surface-card"
        aria-label="Aksolotl Yuvası"
        style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 19, color: 'var(--ink-primary)' }}>
              {AXO_HOMES.find((h) => h.id === state.equippedHome)?.name || 'Aksolotl Yuvam'}
            </h2>
            <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
              Kurabiye atınca yakalayıp kalpler saçıyor; yeterince büyüyünce yuvasına girip
              evrimleşiyor!
            </div>
          </div>
          <button
            type="button"
            className="btn-soft"
            onClick={onOpenHomeCustomizer}
            style={{ padding: '7px 15px', fontSize: 13 }}
          >
            Yuvamı Süsle
            <ArrowRight size={14} />
          </button>
        </div>

        <HomeHabitatScene
          species={state.species}
          stage={stage}
          homeId={state.equippedHome}
          yardLeft={state.equippedYardLeft}
          yardRight={state.equippedYardRight}
          aquariumId={state.equippedAquarium}
          equippedTraits={state.equippedTraits}
          equippedAccessories={state.equippedAccessories}
          height={290}
          showFeedBar
          tokens={state.tokens}
          growthXp={state.growthXp}
          onFeed={onFeed}
        />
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
