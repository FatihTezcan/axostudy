import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ClipboardCheck,
  Coins,
  Flame,
  FlaskConical,
  Heart,
  Home,
  LogIn,
  LogOut,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import { CURRICULUM_UNITS, SUBJECTS } from './data/curriculum';
import {
  DAILY_IDIOMS,
  DAILY_WORDS,
  SPECIES_MAP,
  STAGE_LABELS,
  getGrowthStage,
} from './data/gameData';
import type {
  AccessorySlot,
  CurriculumUnit,
  EquippedAccessories,
  FenTrait,
  GroupAssignment,
  GrowthStage,
  HomeCatalogItem,
  HomeId,
  PlacementResult,
  PlayerState,
  QuizQuestion,
  SpeciesId,
  StudentGroup,
  SubjectId,
  WardrobeItem,
  YardCatalogItem,
  YardItemId,
} from './types';
import { EggHatchScreen } from './components/EggHatchScreen';
import { EggHome } from './components/EggHome';
import { EggVisual } from './components/EggVisual';
import { useScrollLock } from './components/useScrollLock';
import { BrandMark } from './components/BrandMark';
import { WaterHost, runWaterTransition } from './components/WaterTransition';
import { LandingPage } from './components/LandingPage';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomeView } from './components/HomeView';
import { WaterwayPath } from './components/WaterwayPath';
import { SubjectList } from './components/SubjectList';
import { LessonModal, type CustomLesson } from './components/LessonModal';
import { UnitHub } from './components/UnitHub';
import { FenLabView } from './components/FenLabView';
import { WardrobeView } from './components/WardrobeView';
import { AxolotlAvatar } from './components/AxolotlAvatar';
import { ReportCard } from './components/ReportCard';
import { TeacherPanel } from './components/TeacherPanel';
import { soundEngine } from './utils/sound';
import { awardEggs, newAxolotl, pickEggSpecies } from './utils/eggs';
import { AxolotlInventory } from './components/AxolotlInventory';
import { PlacementTest } from './components/PlacementTest';
import { assignedUnitIds, lockedUnitIds } from './utils/pathLock';
import { levelAfterTest, placementMark, startTestFor, unitPlacement, withUnitResult } from './utils/placement';
import {
  ASSIGNMENT_REWARD,
  DAILY_REWARD,
  GROUPS_STORAGE_KEY,
  assignmentSolvedCount,
  dailyIndex,
  joinGroup,
  loadGroups,
  localDay,
  UNITS_BY_ID,
} from './utils/classroom';
import { AuthScreen } from './components/AuthScreen';
import { BadgeList } from './components/BadgeList';
import { GoalPanel } from './components/GoalPanel';
import { LeagueView } from './components/LeagueView';
import { WeeklyPlan } from './components/WeeklyPlan';
import { findQuestion } from './data/sourceTests';
import { moveGuestToAccount, openAccount, openOffline, useSavedState, type Account } from './utils/account';
import { ApiError, api } from './utils/api';
import { BADGES } from './utils/badges';
import { defaultState, loadState } from './utils/playerState';
import { GOAL_TOKENS, XP, addXp, buyFreeze, dueReviews, finishTest, recordAnswer, setDailyGoal } from './utils/progress';
import { isPending, readAccount, removeState, stateKey, writeAccount } from './utils/storage';

/** "Hesapsız devam et" seçildi: giriş ekranı kendiliğinden açılmaz */
const GUEST_OK_KEY = 'axostudy_misafir';
/** Bir tekrar oturumundaki en çok soru */
const REVIEW_SIZE = 12;
const TEACHER_HASH = '#ogretmen';
const INTRO_HASH = '#tanitim';
const INTRO_SEEN_KEY = 'axostudy_intro_seen';
const ROLE_KEY = 'axostudy_role';
const WIDE_QUERY = '(min-width: 861px)';

function todayStr() {
  // UTC değil yerel gün: TR saatiyle 00:00-03:00 arası dün sayılmasın
  return localDay(new Date());
}

interface AppContentProps {
  /** null: hesapsız kullanım, ilerleme yalnızca bu cihazda */
  account: Account | null;
  /** Sunucuya ulaşılıyor mu (GitHub Pages yayınında sunucu yok) */
  online: boolean;
  /** Giriş ekranı; gösterilmeyecekse null */
  authScreen: ReactNode;
  /** Giriş ekranını öğrenci kendisi açtı */
  authForced: boolean;
  onSignIn: () => void;
  onSignOut: (flush: () => Promise<void>) => void;
  onSessionEnd: () => void;
}

function AppContent({ account, online, authScreen, authForced, onSignIn, onSignOut, onSessionEnd }: AppContentProps) {
  const userId = account?.user.id ?? null;
  const [state, setState] = useState<PlayerState>(() => account?.initial ?? loadState(null));
  const flush = useSavedState(account, state, setState, onSessionEnd);
  const [navTab, setNavTab] = useState<'anasayfa' | 'patika' | 'lab' | 'lig' | 'hazine' | 'karne'>('anasayfa');
  /** Su Patikası'nın ilk sayfası: ders listesi ya da 36 haftalık plan */
  const [pathView, setPathView] = useState<'dersler' | 'plan'>('dersler');
  /** null: Su Patikası önce ders listesini gösterir (#14) */
  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId | null>(null);
  // Test bitince aksolotl hemen değil, pencere kapanıp patika görününce yüzsün
  const pendingSwimRef = useRef<{ subject: SubjectId; index: number } | null>(null);
  const [activeUnitModal, setActiveUnitModal] = useState<CurriculumUnit | null>(null);
  /** Açık seviye belirleme sınavının dersi */
  const [placementSubject, setPlacementSubject] = useState<SubjectId | null>(null);
  /** Patikada açık olan konu sayfası (notlar, testler, seviye tespit, PDF) */
  const [hubUnit, setHubUnit] = useState<CurriculumUnit | null>(null);
  /** Okuma ödevinden açılan ünite: konu sayfası notlarla başlar */
  const [readingUnitId, setReadingUnitId] = useState<string | null>(null);
  /** Konu sayfasından seçilen test; null ise özetle başlayan eski akış */
  const [lessonTestNo, setLessonTestNo] = useState<number | undefined | null>(null);
  /** Hazır soru listesiyle açılan ders (Yanlışlarım, hata tekrarı, karışık alıştırma): ünite bitmiş sayılmaz */
  const [customLesson, setCustomLesson] = useState<CustomLesson | null>(null);
  const [growthCelebration, setGrowthCelebration] = useState<GrowthStage | null>(null);
  /** Bu oturumda yeni düşen yumurta sayısı; ders penceresi kapanınca kutlanır */
  const [eggNotice, setEggNotice] = useState(0);
  /** Hazine Köşesi hangi sekmeyle açılsın (yumurta bildiriminden gelince envanter) */
  const [hazineTab, setHazineTab] = useState<'axolotls' | 'wardrobe' | 'home'>('wardrobe');
  const eggCountRef = useRef(state.eggs.length);
  useEffect(() => {
    const gained = state.eggs.length - eggCountRef.current;
    eggCountRef.current = state.eggs.length;
    if (gained > 0) setEggNotice((n) => n + gained);
  }, [state.eggs.length]);

  // Yeni rozet ve tamamlanan günlük hedef kısa bir bildirimle kutlanır
  const [toast, setToast] = useState<string | null>(null);
  const prizesRef = useRef({ badges: state.badges, goals: state.goalDays.length });
  useEffect(() => {
    const before = prizesRef.current;
    prizesRef.current = { badges: state.badges, goals: state.goalDays.length };
    const fresh = BADGES.filter((b) => state.badges[b.id] && !before.badges[b.id]).map((b) => b.name);
    const lines = [
      ...(state.goalDays.length > before.goals ? [`Günlük hedefini tamamladın: +${GOAL_TOKENS} token!`] : []),
      ...(fresh.length > 0 ? [`Yeni rozet: ${fresh.join(', ')}`] : []),
    ];
    if (lines.length > 0) setToast((prev) => [prev, ...lines].filter(Boolean).join(' '));
  }, [state.badges, state.goalDays]);
  useEffect(() => {
    // Ders penceresi açıkken bildirim bekler, süre kapanınca başlar
    if (!toast || activeUnitModal) return;
    const id = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(id);
  }, [toast, activeUnitModal]);

  const [groups, setGroups] = useState<StudentGroup[]>(loadGroups);
  const [teacherMode, setTeacherMode] = useState(() => window.location.hash === TEACHER_HASH);
  // Tanıtım sayfası: ilk ziyarette bir kez, sonra #tanitim adresinden her zaman
  const [introHash, setIntroHash] = useState(() => window.location.hash === INTRO_HASH);
  const [introSeen, setIntroSeen] = useState(() => localStorage.getItem(INTRO_SEEN_KEY) === '1');
  // Geniş ekranda yumurta ana sayfada çatlar, telefonda ayrı kart olarak
  const [isWide, setIsWide] = useState(() => window.matchMedia(WIDE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(WIDE_QUERY);
    const onChange = () => setIsWide(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const [roleChosen, setRoleChosen] = useState(() => localStorage.getItem(ROLE_KEY) === 'ogrenci');

  useEffect(() => {
    const onHashChange = () => {
      setTeacherMode(window.location.hash === TEACHER_HASH);
      setIntroHash(window.location.hash === INTRO_HASH);
      window.scrollTo(0, 0);
    };
    // Öğretmen ve öğrenci ekranı ayrı sekmelerde açıkken birbirinin verisini ezmesin
    const onStorage = (e: StorageEvent) => {
      if (e.newValue === null) return;
      if (e.key === stateKey(userId)) setState(loadState(userId));
      if (e.key === GROUPS_STORAGE_KEY) setGroups(loadGroups());
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('storage', onStorage);
    };
  }, [userId]);

  useEffect(() => {
    try {
      localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(groups));
    } catch {
      // ignore storage quota errors
    }
  }, [groups]);

  useEffect(() => {
    soundEngine.enabled = state.soundEnabled;
  }, [state.soundEnabled]);

  const totalUnits = useMemo(
    () => Object.values(CURRICULUM_UNITS).reduce((sum, list) => sum + list.length, 0),
    []
  );

  const activeSubject = SUBJECTS.find((s) => s.id === activeSubjectId) ?? null;

  /** Patikada sırası gelmemiş üniteler (bütün dersler) */
  const lockedIds = useMemo(() => {
    const assigned = assignedUnitIds(groups, state.studentId);
    return new Set(Object.values(CURRICULUM_UNITS).flatMap((units) => [...lockedUnitIds(units, state, assigned)]));
  }, [groups, state]);

  /** Bugün tekrar günü gelen hatalı sorular (kaynaktan kaldırılan soru listeye girmez) */
  const due = dueReviews(state.reviews, todayStr()).flatMap(({ id, plan }) => {
    const question = findQuestion(plan.unitId, id);
    const unit = UNITS_BY_ID.get(plan.unitId);
    return question && unit ? [{ question, unit }] : [];
  });

  /** Menüden Su Patikası'na her girişte ders listesi gelir. */
  const goToTab = (tab: typeof navTab) => {
    if (tab === 'patika') setActiveSubjectId(null);
    setHubUnit(null);
    setReadingUnitId(null);
    if (tab === 'hazine') setHazineTab(state.eggs.length > 0 ? 'axolotls' : 'wardrobe');
    setNavTab(tab);
  };

  /** Bir dersin patikasını su perdesi geçişiyle aç. */
  const openSubjectPath = (subId: SubjectId) => {
    soundEngine.playSwimRipple();
    runWaterTransition(state.species, () => {
      setActiveSubjectId(subId);
      setNavTab('patika');
    });
  };
  const openAssignedNotes = (unit: CurriculumUnit) => {
    setActiveSubjectId(unit.subject);
    setHubUnit(unit);
    setReadingUnitId(unit.id);
    setNavTab('patika');
    window.scrollTo(0, 0);
  };
  const stage = getGrowthStage(state.growthXp);

  // Yumurta ve evre kutlaması açıkken arka sayfa kaymasın
  useScrollLock((eggNotice > 0 && !activeUnitModal) || growthCelebration !== null);

  if (teacherMode) {
    return <TeacherPanel groups={groups} student={state} onChangeGroups={setGroups} />;
  }

  if (introHash || (!state.hatched && !introSeen && !account)) {
    return (
      <LandingPage
        returning={state.hatched}
        onStart={() =>
          runWaterTransition(state.hatched ? state.species : 'pembe', () => {
            localStorage.setItem(INTRO_SEEN_KEY, '1');
            setIntroSeen(true);
            if (window.location.hash === INTRO_HASH) {
              window.history.replaceState(null, '', window.location.pathname + window.location.search);
              setIntroHash(false);
            }
            window.scrollTo(0, 0);
          })
        }
      />
    );
  }

  // Tanıtımdan sonra: öğrenci mi öğretmen mi?
  if (!state.hatched && !roleChosen && !account) {
    return (
      <WelcomeScreen
        onStudent={() =>
          runWaterTransition('pembe', () => {
            localStorage.setItem(ROLE_KEY, 'ogrenci');
            setRoleChosen(true);
          })
        }
        onTeacher={() => {
          window.location.hash = TEACHER_HASH;
        }}
      />
    );
  }

  if (authScreen && (authForced || !state.hatched)) return authScreen;

  // First-time egg hatching experience
  if (!state.hatched) {
    const Hatch = isWide ? EggHome : EggHatchScreen;
    return (
      <Hatch
        initialName={state.studentName}
        onComplete={(species: SpeciesId, studentName: string) =>
          runWaterTransition(species, () => {
            setNavTab('anasayfa');
            setState((prev) => {
              const first = newAxolotl(species);
              return {
                ...prev,
                hatched: true,
                species,
                studentName,
                axolotls: [first, ...prev.axolotls],
                activeAxolotlId: first.id,
              };
            });
          })
        }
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
      setHubUnit(unit);
    }
  };

  /** Konu sayfasından bir test başlat (testNo yoksa ünitenin mini testi). */
  const startHubTest = (unit: CurriculumUnit, testNo?: number) => {
    setLessonTestNo(testNo);
    setCustomLesson(null);
    setActiveUnitModal(unit);
  };

  const startCustomLesson = (unit: CurriculumUnit, lesson: CustomLesson) => {
    setLessonTestNo(undefined);
    setCustomLesson(lesson);
    setActiveUnitModal(unit);
  };

  const startHubReview = (unit: CurriculumUnit, questions: QuizQuestion[]) =>
    startCustomLesson(unit, {
      kind: 'review',
      questions,
      label: 'Yanlışlarım',
      intro: `Daha önce ilk seferde bilemediğin ${questions.length} soru. İlk seferde bildiklerin listeden çıkar.`,
      backLabel: 'Konuya dön',
    });

  const startPractice = (unit: CurriculumUnit, questions: QuizQuestion[]) =>
    startCustomLesson(unit, {
      kind: 'practice',
      questions,
      label: 'Karışık Alıştırma',
      intro: `${questions.length} soru: doğru/yanlış, boşluk doldurma ve eşleştirme. Takılırsan ipucu çıkar.`,
      backLabel: 'Konuya dön',
    });

  /** Anasayfadaki "Hatalarımı Tekrar Çöz": bütün derslerden bugün tekrar günü gelen sorular. */
  const startDueReview = () => {
    const batch = due.slice(0, REVIEW_SIZE);
    if (batch.length === 0) return;
    startCustomLesson(batch[0].unit, {
      kind: 'review',
      questions: batch.map((d) => d.question),
      label: 'Aralıklı tekrar',
      title: 'Hatalarımı Tekrar Çöz',
      unitIds: Object.fromEntries(batch.map((d) => [d.question.id, d.unit.id])),
      topics: Object.fromEntries(
        batch.map((d) => [d.question.id, `${SUBJECTS.find((s) => s.id === d.unit.subject)?.name} · ${d.unit.shortTitle}`])
      ),
      intro: `Tekrar günü gelen ${batch.length} soru. Doğru bildiklerin önce 3 gün, sonra 1 hafta sonra yeniden sorulur.`,
      backLabel: 'Anasayfaya dön',
    });
  };

  const handleAnswer = (unit: CurriculumUnit, questionId: string, correct: boolean, skipped = false) => {
    const at = new Date().toISOString();
    // Hata tekrarında her soru kendi ünitesine yazılır
    const unitId = customLesson?.unitIds?.[questionId] ?? unit.id;
    setState((prev) =>
      recordAnswer(prev, { unitId, questionId, correct, at, ...(skipped ? { skipped: true } : {}) })
    );
  };

  const handleCompletePractice = (firstTryCorrect: number, total: number) =>
    setState((prev) => finishTest(prev, firstTryCorrect, total, todayStr()));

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

  const handleFinishPlacement = (subject: SubjectId, result: PlacementResult) => {
    setState((prev) => ({ ...prev, placement: { ...prev.placement, [subject]: result } }));
  };

  const handleCompleteUnit = (unit: CurriculumUnit, earnedTokens: number, firstTryCorrect = 0, total = 0) => {
    setState((prev) => {
      // Konu testinde 12'de 9+: seviye sınavındaki durum bir üst seviyeye çıkar
      const raised = levelAfterTest(prev.placement, unit, firstTryCorrect, total);
      const subjectPlacement = prev.placement[unit.subject];
      const placement =
        raised && subjectPlacement
          ? {
              ...prev.placement,
              [unit.subject]: {
                ...subjectPlacement,
                units: { ...subjectPlacement.units, [unit.id]: raised },
                // Seviye testle yükseldi: eski seviye sorusu puanı artık bu durumu anlatmaz
                scores: Object.fromEntries(
                  Object.entries(subjectPlacement.scores ?? {}).filter(([id]) => id !== unit.id)
                ),
              },
            }
          : prev.placement;
      const alreadyDone = prev.completedUnits.includes(unit.id);
      const nextCompleted = alreadyDone ? prev.completedUnits : [...prev.completedUnits, unit.id];
      const nextIngredients =
        unit.fenIngredient && !prev.collectedIngredients.includes(unit.fenIngredient.traitId)
          ? [...prev.collectedIngredients, unit.fenIngredient.traitId]
          : prev.collectedIngredients;

      const unitsOfSub = CURRICULUM_UNITS[unit.subject];
      const curIdx = unitsOfSub.findIndex((u) => u.id === unit.id);
      const nextNode = Math.min(unitsOfSub.length - 1, curIdx + 1);

      pendingSwimRef.current = { subject: unit.subject, index: nextNode };

      // Her dersten bir yumurta: o derste 2 ünite bitince düşer
      const next = awardEggs({
        ...prev,
        tokens: prev.tokens + earnedTokens,
        placement,
        completedUnits: nextCompleted,
        collectedIngredients: nextIngredients,
      });
      const today = todayStr();
      return addXp(finishTest(next, firstTryCorrect, total, today), alreadyDone ? 0 : XP.unitDone, today);
    });
  };

  /** Yumurtayı çatlat: yeni aksolotl envantere girer. Çıkan türü döndürür. */
  const handleHatchEgg = (eggId: string) => {
    if (!state.eggs.some((e) => e.id === eggId)) return null;
    const baby = newAxolotl(pickEggSpecies(state.axolotls));
    setState((prev) => ({
      ...prev,
      eggs: prev.eggs.filter((e) => e.id !== eggId),
      axolotls: [...prev.axolotls, baby],
    }));
    return baby;
  };

  /** Envanterden aksolotl seç: uygulamanın her yerinde o görünür. Yuva da bunu kullanır. */
  const handleSelectAxolotl = (axolotlId: string) => {
    setState((prev) => {
      const pick = prev.axolotls.find((a) => a.id === axolotlId);
      return pick ? { ...prev, activeAxolotlId: pick.id, species: pick.species } : prev;
    });
  };

  /** Ders penceresi kapanınca patikaya geç, kısa bir bekleyişten sonra aksolotl sıradaki adaya yüzsün. */
  const handleCloseLesson = () => {
    setActiveUnitModal(null);
    setLessonTestNo(null);
    setCustomLesson(null);
    const pending = pendingSwimRef.current;
    if (!pending) return;
    pendingSwimRef.current = null;
    // Ünite bitti: konu sayfasından patikaya dön, aksolotl sıradaki adaya yüzsün
    setHubUnit(null);
    setActiveSubjectId(pending.subject);
    setNavTab('patika');
    window.scrollTo(0, 0);
    window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        currentNodeBySubject: { ...prev.currentNodeBySubject, [pending.subject]: pending.index },
      }));
    }, 650);
  };

  const handleFeed = (inHabitat = false) => {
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

    // Yuvada beslerken evin içine girip çıkma evrim animasyonu oynar; modal üstünü kapatmasın
    if (nextStage > prevStage && !inHabitat) {
      setTimeout(() => {
        soundEngine.playHatchCelebration();
        setGrowthCelebration(nextStage);
      }, 320);
    }
  };

  /** Kelime/deyim deftere eklenir; token yalnızca bugünün kelimesi/deyimi ilk kez çözülünce verilir. */
  const solveDaily = (key: 'solvedDailyWordIds' | 'solvedDailyIdiomIds', list: { id: string }[], id: string) => {
    setState((prev) => {
      if (prev[key].includes(id)) return prev;
      const isToday = list[dailyIndex(list.length)].id === id;
      const next = { ...prev, tokens: prev.tokens + (isToday ? DAILY_REWARD : 0), [key]: [...prev[key], id] };
      return addXp(next, isToday ? XP.dailyCard : 0, todayStr());
    });
  };
  const handleSolveDailyWord = (id: string) => solveDaily('solvedDailyWordIds', DAILY_WORDS, id);
  const handleSolveDailyIdiom = (id: string) => solveDaily('solvedDailyIdiomIds', DAILY_IDIOMS, id);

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
    setState((prev) => {
      const nextAccessories: EquippedAccessories =
        item.category === 'accessory' && item.slot
          ? { ...prev.equippedAccessories, [item.slot]: item.id }
          : prev.equippedAccessories;
      return {
        ...prev,
        tokens: prev.tokens - item.tokenCost,
        unlockedWardrobe: prev.unlockedWardrobe.includes(item.id)
          ? prev.unlockedWardrobe
          : [...prev.unlockedWardrobe, item.id],
        equippedAccessory: item.category === 'accessory' ? item.id : prev.equippedAccessory,
        equippedAccessories: nextAccessories,
        equippedAquarium: item.category === 'aquarium' ? item.id : prev.equippedAquarium,
      };
    });
  };

  const handleEquipAccessory = (slot: AccessorySlot, id: string | null) => {
    setState((prev) => {
      const next: EquippedAccessories = { ...prev.equippedAccessories };
      if (id) {
        next[slot] = id;
      } else {
        delete next[slot];
      }
      const firstEquipped = Object.values(next).find(Boolean) ?? null;
      return {
        ...prev,
        equippedAccessories: next,
        equippedAccessory: firstEquipped,
      };
    });
  };

  const handleClearAllAccessories = () => {
    setState((prev) => ({
      ...prev,
      equippedAccessories: {},
      equippedAccessory: null,
    }));
  };

  const handleUnlockHome = (home: HomeCatalogItem) => {
    if (state.tokens < home.tokenCost) return;
    setState((prev) => ({
      ...prev,
      tokens: prev.tokens - home.tokenCost,
      unlockedHomes: prev.unlockedHomes.includes(home.id)
        ? prev.unlockedHomes
        : [...prev.unlockedHomes, home.id],
      equippedHome: home.id,
    }));
  };

  const handleEquipHome = (id: HomeId) => {
    setState((prev) => ({ ...prev, equippedHome: id }));
  };

  const handleUnlockYardItem = (
    item: YardCatalogItem,
    targetSide: 'left' | 'right',
    freeBySubject = false
  ) => {
    if (!freeBySubject && state.tokens < item.tokenCost) return;
    setState((prev) => ({
      ...prev,
      tokens: freeBySubject ? prev.tokens : prev.tokens - item.tokenCost,
      unlockedYardItems: prev.unlockedYardItems.includes(item.id)
        ? prev.unlockedYardItems
        : [...prev.unlockedYardItems, item.id],
      equippedYardLeft: targetSide === 'left' ? item.id : prev.equippedYardLeft,
      equippedYardRight: targetSide === 'right' ? item.id : prev.equippedYardRight,
    }));
  };

  const handleEquipYardSide = (side: 'left' | 'right', id: YardItemId | null) => {
    setState((prev) => ({
      ...prev,
      equippedYardLeft: side === 'left' ? id : prev.equippedYardLeft,
      equippedYardRight: side === 'right' ? id : prev.equippedYardRight,
    }));
  };

  const handleNewEgg = () => {
    if (window.confirm(
        'Yeni yumurta çatlatırsan şunlar SİLİNİR: tokenların, bitirdiğin üniteler, ilerlemen, kazandığın malzemeler, kıyafetler, özellikler, aksolotl koleksiyonun ve yumurtaların. Sadece adın, sesin, karne kayıtların, XP\'in, serin, rozetlerin ve grup görevlerin kalır. Bu işlem geri alınamaz. Devam etmek istiyor musun?'
      )) {
      setState({
        ...defaultState(),
        studentName: state.studentName,
        soundEnabled: state.soundEnabled,
        // Yeni yumurta maskotu sıfırlar; öğrenci kimliği ve grup görevleri aynı kalır
        studentId: state.studentId,
        answerLog: state.answerLog,
        claimedAssignmentIds: state.claimedAssignmentIds,
        placement: state.placement,
        noteReads: state.noteReads,
        xpByDay: state.xpByDay,
        dailyGoal: state.dailyGoal,
        goalDays: state.goalDays,
        streak: state.streak,
        lastStudyDate: state.lastStudyDate,
        freezes: state.freezes,
        frozenDays: state.frozenDays,
        reviews: state.reviews,
        fixedMistakes: state.fixedMistakes,
        learnedCount: state.learnedCount,
        perfectTests: state.perfectTests,
        testBonuses: state.testBonuses,
        badges: state.badges,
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
            onClick={() => {
              window.location.hash = INTRO_HASH;
            }}
            aria-label="axostudy tanıtım sayfasına dön"
            title="Tanıtım sayfası"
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
            <BrandMark species={state.species} stage={stage} />
            <div>
              <div className="brand-sub" style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 700 }}>
                {state.studentName ? `${state.studentName} · 5. Sınıf` : '5. Sınıf Eğitim Platformu'}
              </div>
            </div>
          </button>

          {/* Primary Navigation */}
          <nav aria-label="Ana menü" className="top-nav">
            {[
              { id: 'anasayfa', label: 'Anasayfa', short: 'Anasayfa', icon: Home },
              { id: 'patika', label: 'Su Patikası', short: 'Patika', icon: Waves },
              { id: 'lab', label: 'Fen Laboratuvarı', short: 'Lab', icon: FlaskConical },
              { id: 'lig', label: 'Lig', short: 'Lig', icon: Trophy },
              { id: 'hazine', label: 'Hazine Köşesi', short: 'Hazine', icon: Heart },
              { id: 'karne', label: 'Karnem', short: 'Karne', icon: ClipboardCheck },
            ].map((item) => {
              const Icon = item.icon;
              const active = navTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="top-nav-btn"
                  title={item.label}
                  aria-current={active ? 'page' : undefined}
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
                  {item.short}
                  {item.id === 'hazine' && state.eggs.length > 0 && (
                    <span className="nav-egg-badge" aria-label={`${state.eggs.length} yumurta bekliyor`}>
                      {state.eggs.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quiet Status Cluster */}
          <div className="status-cluster" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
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
              <span key={state.tokens} className="token-pop">
                {state.tokens}
              </span>
            </div>

            {/* Deneme için: yalnızca geliştirme sunucusunda görünür, yayına çıkmaz. */}
            {import.meta.env.DEV && (
              <button
                type="button"
                title="Deneme: 100 token ekle"
                onClick={() => setState((prev) => ({ ...prev, tokens: prev.tokens + 100 }))}
                style={{
                  padding: '5px 10px',
                  borderRadius: 999,
                  border: '1px dashed #C9A05A',
                  background: 'transparent',
                  color: '#996314',
                  fontSize: 12.5,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                +100
              </button>
            )}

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

            {(account || online) && (
              <button
                type="button"
                className="account-btn"
                onClick={account ? () => onSignOut(flush) : onSignIn}
                aria-label={account ? `Çıkış yap (${account.user.email})` : 'Giriş yap ya da kayıt ol'}
                title={account ? `${account.user.email} · çıkış yap` : 'Giriş yap ya da kayıt ol'}
              >
                {account ? <LogOut size={15} /> : <LogIn size={15} />}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main key={navTab} className="main-canvas">
        {navTab === 'anasayfa' && (
          <HomeView
            state={state}
            totalUnits={totalUnits}
            onOpenSubjectPath={openSubjectPath}
            onNavigateTab={goToTab}
            onOpenHomeCustomizer={() => {
              setHazineTab('home');
              setNavTab('hazine');
            }}
            onFeed={() => handleFeed(true)}
            onSolveWord={handleSolveDailyWord}
            onSolveIdiom={handleSolveDailyIdiom}
            groups={groups}
            onJoinGroup={handleJoinGroup}
            onLeaveGroup={handleLeaveGroup}
            onOpenUnit={startHubTest}
            onReadNotes={openAssignedNotes}
            onClaimAssignment={handleClaimAssignment}
            onStartPlacement={setPlacementSubject}
            goalPanel={
              <GoalPanel
                state={state}
                onSetGoal={(dailyGoal) => setState((prev) => setDailyGoal(prev, dailyGoal, todayStr()))}
                onBuyFreeze={() => setState(buyFreeze)}
                dueCount={due.length}
                onStartReview={startDueReview}
              />
            }
          />
        )}

        {navTab === 'lig' && (
          <div className="workspace-single">
            <LeagueView signedIn={account !== null} online={online} onSignIn={onSignIn} flush={flush} />
          </div>
        )}

        {navTab === 'patika' && !activeSubject && (
          <div className="workspace-single">
            <section className="surface-card depth-panel" aria-label="Dersler">
              <header className="depth-head">
                <h1 style={{ margin: 0, fontSize: 21 }}>{pathView === 'plan' ? '36 Haftalık Plan' : 'Dersler'}</h1>
                <div className="goal-options" role="group" aria-label="Görünüm">
                  <button type="button" aria-pressed={pathView === 'dersler'} onClick={() => setPathView('dersler')}>
                    Dersler
                  </button>
                  <button type="button" aria-pressed={pathView === 'plan'} onClick={() => setPathView('plan')}>
                    36 hafta
                  </button>
                </div>
              </header>
              {pathView === 'plan' ? (
                <WeeklyPlan
                  completedUnits={state.completedUnits}
                  lockedIds={lockedIds}
                  online={online}
                  onOpenUnit={(unit) => {
                    setActiveSubjectId(unit.subject);
                    setHubUnit(unit);
                    window.scrollTo(0, 0);
                  }}
                />
              ) : (
                <SubjectList completedUnits={state.completedUnits} onOpenSubject={openSubjectPath} />
              )}
            </section>
          </div>
        )}

        {navTab === 'patika' && activeSubject && (
          <div className="workspace-single">
            <section className="surface-card path-panel">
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="subject-tab"
                    onClick={() => setActiveSubjectId(null)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      border: '1.5px solid var(--border-hairline)',
                      background: '#FFFFFF',
                      color: 'var(--ink-secondary)',
                      borderRadius: 999,
                      padding: '6px 12px 6px 8px',
                      fontSize: 13,
                      fontWeight: 800,
                    }}
                  >
                    <ArrowLeft size={15} /> Dersler
                  </button>
                  <h1 style={{ margin: 0, fontSize: 21, color: 'var(--ink-primary)' }}>
                    {activeSubject.name} Patikası
                  </h1>
                  {/* Deneme için: yalnızca geliştirme sunucusunda görünür, yayına çıkmaz. */}
                  {import.meta.env.DEV && (
                    <button
                      type="button"
                      title="Deneme: sıradaki üniteyi bitmiş say"
                      onClick={() => {
                        const next = CURRICULUM_UNITS[activeSubject.id].find(
                          (u) => !state.completedUnits.includes(u.id)
                        );
                        if (!next) return;
                        handleCompleteUnit(next, 0);
                        // Durum güncellenince aksolotl sıradaki adaya yüzsün
                        window.setTimeout(handleCloseLesson, 0);
                      }}
                      style={{
                        padding: '5px 10px',
                        borderRadius: 999,
                        border: '1px dashed #C9A05A',
                        background: 'transparent',
                        color: '#996314',
                        fontSize: 12.5,
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      Ünite atla
                    </button>
                  )}
                </div>

                {/* Subject Switcher Pills */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {SUBJECTS.map((sub) => {
                    const isActive = sub.id === activeSubjectId;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        className="subject-tab"
                        aria-pressed={isActive}
                        onClick={() => {
                          if (sub.id === activeSubjectId) return;
                          soundEngine.playSwimRipple();
                          runWaterTransition(state.species, () => setActiveSubjectId(sub.id));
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

              {hubUnit && hubUnit.subject === activeSubject.id ? (
                <UnitHub
                  key={hubUnit.id}
                  subject={activeSubject}
                  unit={hubUnit}
                  completed={state.completedUnits.includes(hubUnit.id)}
                  answerLog={state.answerLog}
                  onBack={() => {
                    setHubUnit(null);
                    setReadingUnitId(null);
                  }}
                  initialTab={readingUnitId === hubUnit.id ? 'notlar' : undefined}
                  onMarkRead={
                    readingUnitId === hubUnit.id
                      ? () => {
                          setState((prev) => ({
                            ...prev,
                            noteReads: [...(prev.noteReads ?? []), { unitId: hubUnit.id, at: new Date().toISOString() }],
                          }));
                          goToTab('anasayfa');
                        }
                      : undefined
                  }
                  onStartTest={(no) => startHubTest(hubUnit, no)}
                  onStartReview={(qs) => startHubReview(hubUnit, qs)}
                  onStartPractice={(qs) => startPractice(hubUnit, qs)}
                  placement={unitPlacement(state.placement, hubUnit)}
                  onSavePlacement={(level, correct, total) =>
                    setState((prev) => ({ ...prev, placement: withUnitResult(prev.placement, hubUnit, level, correct, total) }))
                  }
                />
              ) : (
              /* Animated Waterway River Path */
              <WaterwayPath
                subject={activeSubject}
                units={CURRICULUM_UNITS[activeSubject.id]}
                completedUnits={state.completedUnits}
                currentNodeIndex={state.currentNodeBySubject[activeSubject.id] ?? 0}
                species={state.species}
                stage={stage}
                equippedTraits={state.equippedTraits}
                equippedAccessory={state.equippedAccessory}
                equippedAccessories={state.equippedAccessories}
                onArriveAndSelectUnit={handleArriveAndSelectUnit}
                placementMarks={Object.fromEntries(
                  CURRICULUM_UNITS[activeSubject.id].map((u) => [u.id, placementMark(state.placement, u)])
                )}
                lockedIds={lockedIds}
                onStartPlacement={() => setPlacementSubject(activeSubject.id)}
              />
              )}
            </section>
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
            onEquipAccessory={handleEquipAccessory}
            onClearAllAccessories={handleClearAllAccessories}
            onEquipAquarium={(id) => setState((p) => ({ ...p, equippedAquarium: id }))}
            onUnlockHome={handleUnlockHome}
            onEquipHome={handleEquipHome}
            onUnlockYardItem={handleUnlockYardItem}
            onEquipYardSide={handleEquipYardSide}
            eggCount={state.eggs.length}
            initialTab={hazineTab}
            axolotlTab={
              <AxolotlInventory
                state={state}
                onHatchEgg={handleHatchEgg}
                onSelectAxolotl={handleSelectAxolotl}
              />
            }
            onFeed={() => handleFeed(true)}
          />
        )}

        {navTab === 'karne' && (
          <>
          <ReportCard
            studentName={state.studentName}
            progress={state}
            subjects={SUBJECTS.map((s) => s.id)}
            onOpenUnit={(unitId) => {
              const unit = Object.values(CURRICULUM_UNITS)
                .flat()
                .find((u) => u.id === unitId);
              if (unit) setActiveUnitModal(unit);
            }}
            placement={state.placement}
            onStartPlacement={setPlacementSubject}
            lockedIds={lockedIds}
          />
          <BadgeList state={state} />
          </>
        )}
      </main>

      <div className="toast-area" aria-live="polite">
        {toast && !activeUnitModal && (
          <button type="button" className="toast animate-pop-in" onClick={() => setToast(null)}>
            <Sparkles size={16} aria-hidden="true" /> {toast}
          </button>
        )}
      </div>

      {/* Lesson Summary & Mini Quiz Modal */}
      {activeUnitModal && (
        <LessonModal
          unit={activeUnitModal}
          alreadyCompleted={state.completedUnits.includes(activeUnitModal.id)}
          answerLog={state.answerLog}
          startTestNo={startTestFor(state.placement, activeUnitModal)}
          studentName={state.studentName}
          species={state.species}
          stage={stage}
          equippedTraits={state.equippedTraits}
          equippedAccessory={state.equippedAccessory}
          equippedAccessories={state.equippedAccessories}
          onClose={handleCloseLesson}
          onAnswer={handleAnswer}
          onCompleteUnit={handleCompleteUnit}
          testNo={lessonTestNo ?? undefined}
          skipSummary={lessonTestNo !== null}
          custom={customLesson ?? undefined}
          onCompletePractice={handleCompletePractice}
        />
      )}

      {placementSubject && (
        <PlacementTest
          key={placementSubject}
          subject={placementSubject}
          placement={state.placement}
          onClose={() => setPlacementSubject(null)}
          onFinish={handleFinishPlacement}
        />
      )}

      {/* Yeni yumurta: ders penceresi kapanınca kutlanır */}
      {eggNotice > 0 && !activeUnitModal && !growthCelebration && (
        <div className="egg-notice-backdrop" onClick={() => setEggNotice(0)}>
          <div
            className="surface-card animate-pop-in"
            role="dialog"
            aria-modal="true"
            aria-labelledby="egg-notice-title"
            style={{ maxWidth: 400, width: '100%', padding: 28, textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
              <EggVisual taps={0} wobbleKey={0} size={130} />
            </div>
            <h2 id="egg-notice-title" style={{ margin: '0 0 6px', fontSize: 23 }}>
              {eggNotice > 1 ? `${eggNotice} yeni yumurta kazandın!` : 'Yeni yumurta kazandın!'}
            </h2>
            <p style={{ margin: '0 0 18px', fontSize: 14, color: 'var(--ink-secondary)' }}>
              Bu derste 2 ünite bitirdin ve dersin yumurtasını kazandın. Çatlat, bakalım içinden hangi aksolotl çıkacak!
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setEggNotice(0);
                  setHazineTab('axolotls');
                  setNavTab('hazine');
                  window.scrollTo(0, 0);
                }}
              >
                Hemen çatlat
              </button>
              <button type="button" className="btn-soft" onClick={() => setEggNotice(0)}>
                Sonra
              </button>
            </div>
          </div>
        </div>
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
                equippedAccessories={state.equippedAccessories}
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

interface Session {
  ready: boolean;
  online: boolean;
  account: Account | null;
  /** Giriş ekranını öğrenci açtı ya da oturum kapandı */
  authOpen: boolean;
  notice: string | null;
}

/** Oturumu açar, kaydı getirir; uygulamanın kendisi AppContent'tedir. */
export function App() {
  const [session, setSession] = useState<Session>({
    ready: false,
    online: false,
    account: null,
    authOpen: false,
    notice: null,
  });
  const [guestOk, setGuestOk] = useState(() => localStorage.getItem(GUEST_OK_KEY) === '1');

  useEffect(() => {
    let active = true;
    const start = async (): Promise<Partial<Session>> => {
      const known = readAccount();
      try {
        const { user } = await api.me();
        if (user) {
          writeAccount(user);
          return { online: true, account: await openAccount(user) };
        }
        writeAccount(null);
        // Oturumun süresi dolmuş: kayıt bu cihazda duruyor, yeniden girince birleşir
        return known
          ? { online: true, authOpen: true, notice: 'Oturumunun süresi doldu. Yeniden giriş yap, kaldığın yerden devam et.' }
          : { online: true };
      } catch {
        // Sunucu yok ya da ulaşılamıyor: bilinen hesap varsa bu cihazdaki kaydıyla açılır
        return { online: false, account: known ? openOffline(known) : null };
      }
    };
    void start().then((result) => {
      if (active) setSession((prev) => ({ ...prev, ...result, ready: true }));
    });
    return () => {
      active = false;
    };
  }, []);

  const enter = async (user: Account['user']) => {
    writeAccount(user);
    const account = await openAccount(user);
    window.scrollTo(0, 0);
    setSession({ ready: true, online: true, account, authOpen: false, notice: null });
  };

  const onSessionEnd = useCallback(() => {
    writeAccount(null);
    setSession((prev) => ({
      ...prev,
      account: null,
      authOpen: true,
      notice: 'Oturumun kapandı. Yeniden giriş yap, kaldığın yerden devam et.',
    }));
  }, []);

  const signOut = async (flush: () => Promise<void>) => {
    const id = session.account?.user.id;
    if (!id || !window.confirm('Hesabından çıkmak istiyor musun? İlerlemen hesabında kayıtlı kalır.')) return;
    await flush();
    try {
      await api.logout();
    } catch (e) {
      window.alert(e instanceof ApiError ? e.message : 'Çıkış yapılamadı.');
      return;
    }
    writeAccount(null);
    // Ortak bilgisayarda kayıt geride kalmasın; gönderilememiş değişiklik varsa kalır ve sonra birleşir
    if (!isPending(id)) removeState(id);
    setSession((prev) => ({ ...prev, account: null, authOpen: true, notice: null }));
  };

  if (!session.ready) return <div className="app-loading" role="status" aria-label="Yükleniyor" />;

  const { account, online, authOpen, notice } = session;
  const showAuth = !account && (authOpen || (online && !guestOk));
  return (
    <>
      <AppContent
        key={account?.user.id ?? 'misafir'}
        account={account}
        online={online}
        authForced={authOpen}
        authScreen={
          showAuth && (
            <AuthScreen
              notice={notice}
              hasGuestProgress={loadState(null).hatched}
              onLogin={async (email, password) => enter((await api.login(email, password)).user)}
              onRegister={async (name, email, password) => {
                const { user } = await api.register(name, email, password);
                moveGuestToAccount(user);
                await enter(user);
              }}
              onGuest={() => {
                localStorage.setItem(GUEST_OK_KEY, '1');
                setGuestOk(true);
                setSession((prev) => ({ ...prev, authOpen: false, notice: null }));
              }}
            />
          )
        }
        onSignIn={() => setSession((prev) => ({ ...prev, authOpen: true }))}
        onSignOut={(flush) => void signOut(flush)}
        onSessionEnd={onSessionEnd}
      />
      <WaterHost />
    </>
  );
}
