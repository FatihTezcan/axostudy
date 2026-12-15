import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ClipboardCheck,
  Coins,
  Flame,
  FlaskConical,
  Heart,
  Home,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from './data/curriculum';
import {
  SPECIES_MAP,
  STAGE_LABELS,
  getGrowthStage,
} from './data/gameData';
import type {
  CurriculumUnit,
  FenTrait,
  GroupAssignment,
  GrowthStage,
  PlayerState,
  SpeciesId,
  StudentGroup,
  SubjectId,
  WardrobeItem,
} from './types';
import { EggHatchScreen } from './components/EggHatchScreen';
import { HomeView } from './components/HomeView';
import { WaterwayPath } from './components/WaterwayPath';
import { BuddyPanel } from './components/BuddyPanel';
import { LessonModal } from './components/LessonModal';
import { FenLabView } from './components/FenLabView';
import { WardrobeView } from './components/WardrobeView';
import { AxolotlAvatar } from './components/AxolotlAvatar';
import { ReportCard } from './components/ReportCard';
import { SubjectGrid } from './components/SubjectGrid';
import { TeacherPanel } from './components/TeacherPanel';
import { soundEngine } from './utils/sound';
import {
  ASSIGNMENT_REWARD,
  GROUPS_STORAGE_KEY,
  assignmentSolvedCount,
  createId,
  localDay,
  joinGroup,
  loadGroups,
} from './utils/classroom';

const STORAGE_KEY = 'axostudy_state_v1';
const TEACHER_HASH = '#ogretmen';

function todayStr() {
  return localDay(new Date());
}

const DEFAULT_STATE: PlayerState = {
  hatched: false,
  studentName: '',
  species: 'pembe',
  tokens: 40,
  growthXp: 0,
  feedCount: 0,
  streak: 1,
  lastVisitDate: todayStr(),
  soundEnabled: true,
  completedUnits: [],
  currentNodeBySubject: {
    matematik: 0,
    fen: 0,
    turkce: 0,
    sosyal: 0,
    ingilizce: 0,
  },
  solvedDailyWordIds: [],
  solvedDailyIdiomIds: [],
  collectedIngredients: ['kanat'], // starter lab sample so students can test the bubbling tube right away
  unlockedTraits: [],
  equippedTraits: [],
  unlockedWardrobe: ['aq-nilufer'],
  equippedAccessory: null,
  equippedAquarium: 'aq-nilufer',
  studentId: createId(),
  answerLog: [],
  claimedAssignmentIds: [],
};

function loadState(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    const merged: PlayerState = {
      ...DEFAULT_STATE,
      ...parsed,
      currentNodeBySubject: {
        ...DEFAULT_STATE.currentNodeBySubject,
        ...(parsed.currentNodeBySubject || {}),
      },
    };
    // Gentle daily streak update (never resets harshly on same day)
    const today = todayStr();
    if (merged.lastVisitDate !== today) {
      const prev = new Date(merged.lastVisitDate);
      const now = new Date(today);
      const diffDays = Math.round((now.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      merged.streak = diffDays === 1 ? merged.streak + 1 : 1;
      merged.lastVisitDate = today;
    }
    return merged;
  } catch {
    return DEFAULT_STATE;
  }
}

export function App() {
  const [state, setState] = useState<PlayerState>(loadState);
  const [navTab, setNavTab] = useState<'anasayfa' | 'patika' | 'lab' | 'hazine' | 'karne'>('anasayfa');
  // null: Su Patikası'nda önce ders listesi gösterilir
  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId | null>(null);
  const [activeUnitModal, setActiveUnitModal] = useState<CurriculumUnit | null>(null);
  const [growthCelebration, setGrowthCelebration] = useState<GrowthStage | null>(null);

  const [groups, setGroups] = useState<StudentGroup[]>(loadGroups);
  const [teacherMode, setTeacherMode] = useState(() => window.location.hash === TEACHER_HASH);

  useEffect(() => {
    const onHashChange = () => {
      setTeacherMode(window.location.hash === TEACHER_HASH);
      window.scrollTo(0, 0);
    };
    // Öğretmen ve öğrenci ekranı ayrı sekmelerde açıkken birbirinin verisini ezmesin
    const onStorage = (e: StorageEvent) => {
      if (e.newValue === null) return;
      if (e.key === STORAGE_KEY) setState(loadState());
      if (e.key === GROUPS_STORAGE_KEY) setGroups(loadGroups());
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(groups));
    } catch {
      // ignore storage quota errors
    }
  }, [groups]);

  useEffect(() => {
    soundEngine.enabled = state.soundEnabled;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const totalUnits = useMemo(
    () => Object.values(CURRICULUM_UNITS).reduce((sum, list) => sum + list.length, 0),
    []
  );

  const activeSubject = SUBJECTS.find((s) => s.id === activeSubjectId) ?? null;

  const openSubjectPath = (subId: SubjectId) => {
    soundEngine.playSwimRipple();
    setActiveSubjectId(subId);
    setNavTab('patika');
  };

  const goToTab = (tab: typeof navTab) => {
    // Su Patikası sekmesi her açılışta ders listesiyle başlar
    if (tab === 'patika') setActiveSubjectId(null);
    setNavTab(tab);
  };
  const stage = getGrowthStage(state.growthXp);

  if (teacherMode) {
    return <TeacherPanel groups={groups} student={state} onChangeGroups={setGroups} />;
  }

  // First-time egg hatching experience
  if (!state.hatched) {
    return (
      <EggHatchScreen
        initialName={state.studentName}
        onComplete={(species: SpeciesId, studentName: string) => {
          setNavTab('anasayfa');
          setState((prev) => ({
            ...prev,
            hatched: true,
            species,
            studentName,
          }));
        }}
      />
    );
  }

  const handleArriveAndSelectUnit = (unit: CurriculumUnit, index: number, openModal: boolean) => {
    setState((prev) => ({
      ...prev,
      currentNodeBySubject: {
        ...prev.currentNodeBySubject,
        [unit.subject]: index,
      },
    }));
    if (openModal) {
      setActiveUnitModal(unit);
    }
  };

  const handleAnswer = (unit: CurriculumUnit, questionId: string, correct: boolean) => {
    setState((prev) => ({
      ...prev,
      answerLog: [
        ...prev.answerLog,
        { unitId: unit.id, questionId, correct, at: new Date().toISOString() },
      ],
    }));
  };

  /** Hata varsa mesajını, başarılıysa null döndürür. */
  const handleJoinGroup = (code: string, studentName: string): string | null => {
    const result = joinGroup(groups, code, { id: state.studentId, name: studentName });
    if ('error' in result) return result.error;
    setGroups(result.groups);
    setState((prev) => ({ ...prev, studentName }));
    return null;
  };

  const handleLeaveGroup = (groupId: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId ? { ...g, members: g.members.filter((m) => m.id !== state.studentId) } : g
      )
    );
  };

  const handleClaimAssignment = (assignment: GroupAssignment) => {
    setState((prev) =>
      prev.claimedAssignmentIds.includes(assignment.id) ||
      assignmentSolvedCount(assignment, prev) < assignment.questionCount
        ? prev
        : {
            ...prev,
            tokens: prev.tokens + ASSIGNMENT_REWARD,
            claimedAssignmentIds: [...prev.claimedAssignmentIds, assignment.id],
          }
    );
  };

  /** Ödül kuralının tek yeri: ilk denemede doğru her soru 10, ilk bitiriş +15; tekrar bitiriş token vermez. */
  const handleCompleteUnit = (unit: CurriculumUnit, firstTryCorrect: number): number => {
    const earnedTokens = state.completedUnits.includes(unit.id) ? 0 : firstTryCorrect * 10 + 15;
    setState((prev) => {
      const alreadyDone = prev.completedUnits.includes(unit.id);
      const nextCompleted = alreadyDone ? prev.completedUnits : [...prev.completedUnits, unit.id];
      const nextIngredients =
        unit.fenIngredient && !prev.collectedIngredients.includes(unit.fenIngredient.traitId)
          ? [...prev.collectedIngredients, unit.fenIngredient.traitId]
          : prev.collectedIngredients;

      const unitsOfSub = CURRICULUM_UNITS[unit.subject];
      const curIdx = unitsOfSub.findIndex((u) => u.id === unit.id);
      const nextNode = Math.min(unitsOfSub.length - 1, curIdx + 1);

      return {
        ...prev,
        tokens: prev.tokens + earnedTokens,
        completedUnits: nextCompleted,
        collectedIngredients: nextIngredients,
        currentNodeBySubject: {
          ...prev.currentNodeBySubject,
          [unit.subject]: nextNode,
        },
      };
    });
    return earnedTokens;
  };

  const handleFeed = () => {
    const cost = 15;
    if (state.tokens < cost) return;
    const prevStage = getGrowthStage(state.growthXp);
    const nextXp = state.growthXp + 30;
    const nextStage = getGrowthStage(nextXp);

    setState((prev) => ({
      ...prev,
      tokens: prev.tokens - cost,
      growthXp: nextXp,
      feedCount: prev.feedCount + 1,
    }));

    if (nextStage > prevStage) {
      setTimeout(() => {
        soundEngine.playHatchCelebration();
        setGrowthCelebration(nextStage);
      }, 320);
    }
  };

  const handleSolveDailyWord = (id: string) => {
    setState((prev) => ({
      ...prev,
      tokens: prev.tokens + 15,
      solvedDailyWordIds: prev.solvedDailyWordIds.includes(id)
        ? prev.solvedDailyWordIds
        : [...prev.solvedDailyWordIds, id],
    }));
  };

  const handleSolveDailyIdiom = (id: string) => {
    setState((prev) => ({
      ...prev,
      tokens: prev.tokens + 15,
      solvedDailyIdiomIds: prev.solvedDailyIdiomIds.includes(id)
        ? prev.solvedDailyIdiomIds
        : [...prev.solvedDailyIdiomIds, id],
    }));
  };

  const handleUnlockTrait = (trait: FenTrait, usedIngredient: boolean) => {
    setState((prev) => ({
      ...prev,
      tokens: usedIngredient ? prev.tokens : Math.max(0, prev.tokens - trait.tokenCost),
      unlockedTraits: prev.unlockedTraits.includes(trait.id)
        ? prev.unlockedTraits
        : [...prev.unlockedTraits, trait.id],
      equippedTraits: prev.equippedTraits.includes(trait.id)
        ? prev.equippedTraits
        : [...prev.equippedTraits, trait.id],
    }));
  };

  const handleToggleTrait = (traitId: string) => {
    setState((prev) => ({
      ...prev,
      equippedTraits: prev.equippedTraits.includes(traitId)
        ? prev.equippedTraits.filter((id) => id !== traitId)
        : [...prev.equippedTraits, traitId],
    }));
  };

  const handleUnlockWardrobe = (item: WardrobeItem) => {
    if (state.tokens < item.tokenCost) return;
    setState((prev) => ({
      ...prev,
      tokens: prev.tokens - item.tokenCost,
      unlockedWardrobe: prev.unlockedWardrobe.includes(item.id)
        ? prev.unlockedWardrobe
        : [...prev.unlockedWardrobe, item.id],
      equippedAccessory: item.category === 'accessory' ? item.id : prev.equippedAccessory,
      equippedAquarium: item.category === 'aquarium' ? item.id : prev.equippedAquarium,
    }));
  };

  const handleNewEgg = () => {
    if (window.confirm('Yeni bir yumurta çatlatırsan şunlar silinir:\n\n• Tüm tokenlerin\n• Bitirdiğin üniteler ve patikadaki ilerlemen\n• Kazandığın eşyalar, özellikler ve laboratuvar malzemeleri\n• Aksolotlunun büyümesi ve günlük serin\n\nCevap geçmişin ve grup görevlerin korunur. Devam etmek istiyor musun?')) {
      setState({
        ...DEFAULT_STATE,
        studentName: state.studentName,
        soundEnabled: state.soundEnabled,
        // Yeni yumurta maskotu sıfırlar; öğrenci kimliği ve grup görevleri aynı kalır
        studentId: state.studentId,
        answerLog: state.answerLog,
        claimedAssignmentIds: state.claimedAssignmentIds,
      });
    }
  };

  return (
    <div className="app-shell">
      {/* Calm Top Navigation Bar */}
      <header className="top-bar">
        <div className="top-bar-inner">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => setNavTab('anasayfa')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'transparent',
              border: 'none',
              padding: 0,
              textAlign: 'left',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true">
              <circle cx="18" cy="18" r="17" fill="#E3F2F3" stroke="#2A838E" strokeWidth="1.6" />
              <path
                d="M11 20 C11 14, 15 10, 18 8 C21 10, 25 14, 25 20 A7 7 0 0 1 11 20 Z"
                fill="#2A838E"
              />
              <circle cx="15.5" cy="19.5" r="1.4" fill="#FFFFFF" />
              <circle cx="20.5" cy="19.5" r="1.4" fill="#FFFFFF" />
              <path d="M16 22.5 Q18 24 20 22.5" stroke="#FFFFFF" strokeWidth="1.3" fill="none" strokeLinecap="round" />
            </svg>
            <div>
              <div className="font-display" style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.05, color: 'var(--ink-primary)' }}>
                axostudy
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 700 }}>
                {state.studentName ? `${state.studentName} · 5. Sınıf` : '5. Sınıf Eğitim Platformu'}
              </div>
            </div>
          </button>

          {/* Primary Navigation */}
          <nav aria-label="Ana menü" className="top-nav">
            {[
              { id: 'anasayfa', label: 'Anasayfa', icon: Home },
              { id: 'patika', label: 'Su Patikası', icon: Waves },
              { id: 'lab', label: 'Fen Laboratuvarı', icon: FlaskConical },
              { id: 'hazine', label: 'Hazine Köşesi', icon: Heart },
              { id: 'karne', label: 'Karnem', icon: ClipboardCheck },
            ].map((item) => {
              const Icon = item.icon;
              const active = navTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToTab(item.id as typeof navTab)}
                  style={{
                    border: active ? '1px solid #C2DFE2' : '1px solid transparent',
                    background: active ? 'var(--brand-teal-soft)' : 'transparent',
                    color: active ? 'var(--brand-teal-dark)' : 'var(--ink-secondary)',
                    borderRadius: 999,
                    padding: '7px 14px',
                    fontSize: 13.5,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    transition: 'background-color 0.14s ease',
                  }}
                >
                  <Icon size={15} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Quiet Status Cluster */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              className="tabular-nums"
              title="Kazanılan tokenlar"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 11px',
                borderRadius: 999,
                background: 'var(--accent-amber-soft)',
                border: '1px solid #F2DFB8',
                color: '#996314',
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              <Coins size={14} />
              {state.tokens}
            </div>

            <div
              className="tabular-nums"
              title="Günlük seri"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '5px 10px',
                borderRadius: 999,
                background: 'var(--accent-coral-soft)',
                border: '1px solid #F5D2DA',
                color: '#B5485E',
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              <Flame size={14} />
              {state.streak}
            </div>

            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
              aria-label={state.soundEnabled ? 'Sesi kapat' : 'Sesi aç'}
              title={state.soundEnabled ? 'Ses açık (kapat)' : 'Ses kapalı (aç)'}
              style={{
                width: 34,
                height: 34,
                borderRadius: 999,
                border: '1px solid var(--border-hairline)',
                background: '#FFFFFF',
                color: 'var(--ink-secondary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {state.soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>

            <button
              type="button"
              onClick={handleNewEgg}
              aria-label="Yeni yumurta çatlat"
              title="Yeni yumurta çatlat (farklı tür dene)"
              style={{
                width: 34,
                height: 34,
                borderRadius: 999,
                border: '1px solid var(--border-hairline)',
                background: '#FFFFFF',
                color: 'var(--ink-secondary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="main-canvas">
        {navTab === 'anasayfa' && (
          <HomeView
            state={state}
            totalUnits={totalUnits}
            onOpenSubjectPath={openSubjectPath}
            onNavigateTab={goToTab}
            onFeed={handleFeed}
            onSolveWord={handleSolveDailyWord}
            onSolveIdiom={handleSolveDailyIdiom}
            groups={groups}
            onJoinGroup={handleJoinGroup}
            onLeaveGroup={handleLeaveGroup}
            onOpenUnit={setActiveUnitModal}
            onClaimAssignment={handleClaimAssignment}
          />
        )}

        {navTab === 'patika' && !activeSubject && (
          <div className="workspace-grid">
            <section className="surface-card" style={{ padding: 18 }}>
              <h1 style={{ margin: '0 0 4px', fontSize: 21, color: 'var(--ink-primary)' }}>5. Sınıf Dersleri</h1>
              <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                Bir ders seç, aksolotlunla o dersin su patikasına dal!
              </p>
              <SubjectGrid completedUnits={state.completedUnits} onOpenSubject={openSubjectPath} />
            </section>

            <BuddyPanel state={state} totalUnits={totalUnits} onFeed={handleFeed} />
          </div>
        )}

        {navTab === 'patika' && activeSubject && (
          <div className="workspace-grid">
            <section className="surface-card" style={{ padding: 18 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    type="button"
                    className="btn-soft"
                    onClick={() => setActiveSubjectId(null)}
                    style={{ padding: '6px 12px', fontSize: 13 }}
                  >
                    <ArrowLeft size={15} />
                    Dersler
                  </button>
                  <h1 style={{ margin: 0, fontSize: 21, color: 'var(--ink-primary)' }}>
                    {activeSubject.name} Patikası
                  </h1>
                </div>

                {/* Subject Switcher Pills */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {SUBJECTS.map((sub) => {
                    const isActive = sub.id === activeSubjectId;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playSwimRipple();
                          setActiveSubjectId(sub.id);
                        }}
                        style={{
                          border: `1.5px solid ${isActive ? sub.accent : 'var(--border-hairline)'}`,
                          background: isActive ? sub.bankTint : '#FFFFFF',
                          color: isActive ? sub.accent : 'var(--ink-secondary)',
                          borderRadius: 999,
                          padding: '6px 13px',
                          fontSize: 13,
                          fontWeight: 800,
                          transition: 'all 0.14s ease',
                        }}
                      >
                        {sub.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Animated Waterway River Path */}
              <WaterwayPath
                subject={activeSubject}
                units={CURRICULUM_UNITS[activeSubject.id]}
                completedUnits={state.completedUnits}
                currentNodeIndex={state.currentNodeBySubject[activeSubject.id] ?? 0}
                species={state.species}
                stage={stage}
                equippedTraits={state.equippedTraits}
                equippedAccessory={state.equippedAccessory}
                onArriveAndSelectUnit={handleArriveAndSelectUnit}
              />
            </section>

            <BuddyPanel state={state} totalUnits={totalUnits} onFeed={handleFeed} />
          </div>
        )}

        {navTab === 'lab' && (
          <FenLabView
            state={state}
            onUnlockTrait={handleUnlockTrait}
            onToggleTrait={handleToggleTrait}
          />
        )}

        {navTab === 'hazine' && (
          <WardrobeView
            state={state}
            onUnlockWardrobe={handleUnlockWardrobe}
            onEquipAccessory={(id) => setState((p) => ({ ...p, equippedAccessory: id }))}
            onEquipAquarium={(id) => setState((p) => ({ ...p, equippedAquarium: id }))}
          />
        )}

        {navTab === 'karne' && (
          <ReportCard
            studentName={state.studentName}
            progress={state}
            subjects={SUBJECTS.map((s) => s.id)}
          />
        )}
      </main>

      {/* Lesson Summary & Mini Quiz Modal */}
      {activeUnitModal && (
        <LessonModal
          unit={activeUnitModal}
          alreadyCompleted={state.completedUnits.includes(activeUnitModal.id)}
          species={state.species}
          stage={stage}
          equippedTraits={state.equippedTraits}
          equippedAccessory={state.equippedAccessory}
          onClose={() => setActiveUnitModal(null)}
          onAnswer={handleAnswer}
          onCompleteUnit={handleCompleteUnit}
        />
      )}

      {/* Growth Stage Evolution Celebration Modal */}
      {growthCelebration && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(30, 42, 48, 0.45)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setGrowthCelebration(null)}
        >
          <div
            className="surface-card animate-pop-in"
            style={{ maxWidth: 420, width: '100%', padding: 28, textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'var(--brand-teal-soft)',
                color: 'var(--brand-teal-dark)',
                padding: '5px 14px',
                borderRadius: 999,
                fontSize: 12.5,
                fontWeight: 800,
                marginBottom: 10,
              }}
            >
              <Sparkles size={14} />
              Yeni Büyüme Evresi!
            </div>

            <h2 style={{ margin: '0 0 6px', fontSize: 24 }}>
              {SPECIES_MAP[state.species].name} Büyüdü!
            </h2>
            <p style={{ margin: '0 0 18px', fontSize: 14, color: 'var(--ink-secondary)' }}>
              <strong>{STAGE_LABELS[growthCelebration].name}</strong> —{' '}
              {STAGE_LABELS[growthCelebration].subtitle}
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
              <AxolotlAvatar
                species={state.species}
                stage={growthCelebration}
                equippedTraits={state.equippedTraits}
                equippedAccessory={state.equippedAccessory}
                size={190}
                idleAnimate
              />
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={() => setGrowthCelebration(null)}
            >
              Harika! Devam Et
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
