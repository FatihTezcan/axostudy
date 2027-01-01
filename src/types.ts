export type SpeciesId =
  | 'pembe'
  | 'galaksi'
  | 'altin'
  | 'albino'
  | 'siyah'
  | 'gokmavisi'
  | 'mozaik'
  | 'benekli'
  | 'lavanta'
  | 'parlayan';

export type GrowthStage = 1 | 2 | 3;

export type SubjectId = 'matematik' | 'fen' | 'turkce' | 'sosyal' | 'ingilizce' | 'din' | 'bilisim';

export interface SpeciesInfo {
  id: SpeciesId;
  name: string;
  tagline: string;
  rarity: 'Klasik' | 'Nadir' | 'Özel';
  accent: string;
  softBg: string;
  description: string;
}

export interface QuizQuestion {
  id: string;
  /** Soru tipi; yazılmamışsa çoktan seçmeli */
  kind?: 'dogru-yanlis' | 'bosluk' | 'eslestirme';
  /** Boşluk doldurma: kabul edilen cevaplar, ilki asıl cevap */
  accepted?: string[];
  /** Eşleştirme: doğru çiftler (sol, sağ) */
  pairs?: [string, string][];
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  /** Cevabı anlatır: öğrenciye yalnızca doğru şıkkı bulduktan sonra gösterilir */
  explanation?: string;
}

export interface CurriculumUnit {
  id: string;
  subject: SubjectId;
  order: number;
  title: string;
  shortTitle: string;
  summary: string[];
  exampleBox: string;
  questions: QuizQuestion[];
  fenIngredient?: {
    id: string;
    name: string;
    color: string;
    traitId: string;
  };
}

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  weeklyHours: number;
  waterTint: string;
  waterDeep: string;
  bankTint: string;
  accent: string;
  note?: string;
}

export interface DailyWord {
  id: string;
  word: string;
  meaning: string;
  theme: string;
  example: string;
  exampleTr: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface DailyIdiom {
  id: string;
  idiom: string;
  meaning: string;
  example: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface FenTrait {
  id: string;
  unitId: string;
  unitName: string;
  name: string;
  description: string;
  ingredientName: string;
  liquidColor: string;
  liquidGlow: string;
  tokenCost: number;
}

export type AccessorySlot = 'head' | 'eyes' | 'neck';

export type EquippedAccessories = Partial<Record<AccessorySlot, string>>;

export interface WardrobeItem {
  id: string;
  name: string;
  category: 'accessory' | 'aquarium';
  slot?: AccessorySlot;
  description: string;
  tokenCost: number;
  previewColor: string;
}

/** Envanterdeki bir aksolotl. Büyüme, aksesuar ve özellikler oyuncunun; seçilen aksolotl onları giyer. */
export interface OwnedAxolotl {
  id: string;
  species: SpeciesId;
  hatchedAt: string;
}

/** Bir derste 2 ünite bitince düşen, çatlatılmayı bekleyen yumurta. */
export interface PendingEgg {
  id: string;
  subject: SubjectId;
  earnedAt: string;
}

/** Seviye belirleme sınavında bir ünitenin durumu. */
export type PlacementLevel = 'eksik' | 'tekrar' | 'tamam';

/** Bir dersin seviye belirleme sonucu. */
export interface PlacementResult {
  at: string; // ISO
  /** Ünite → durum; konu testinde 12'de 9+ yapınca bir üst seviyeye çıkar */
  units: Record<string, PlacementLevel>;
  /** Ünite → seviye sorularındaki doğru sayısı (ders sınavı ya da konu sayfasındaki tespit) */
  scores?: Record<string, { correct: number; total: number }>;
}

export type HomeId = 'shell' | 'lotus' | 'mushroom' | 'dome' | 'teapot';

export type YardItemId =
  | 'lantern'
  | 'mailbox'
  | 'bench'
  | 'flowers'
  | 'fountain'
  | 'chest'
  | 'telescope'
  | 'signpost'
  | 'math'
  | 'science'
  | 'turkish'
  | 'social'
  | 'english';

export interface HomeCatalogItem {
  id: HomeId;
  name: string;
  description: string;
  tokenCost: number;
}

export interface YardCatalogItem {
  id: YardItemId;
  name: string;
  description: string;
  tokenCost: number;
  subjectId?: SubjectId;
  subjectLabel?: string;
  subjectAccent?: string;
}

export interface PlayerState {
  hatched: boolean;
  studentName: string;
  species: SpeciesId;
  tokens: number;
  growthXp: number;
  feedCount: number;
  streak: number;
  lastVisitDate: string;
  soundEnabled: boolean;
  completedUnits: string[];
  currentNodeBySubject: Record<SubjectId, number>;
  solvedDailyWordIds: string[];
  solvedDailyIdiomIds: string[];
  collectedIngredients: string[];
  unlockedTraits: string[];
  equippedTraits: string[];
  unlockedWardrobe: string[];
  equippedAccessory: string | null;
  equippedAccessories: EquippedAccessories;
  equippedAquarium: string;
  unlockedHomes: HomeId[];
  equippedHome: HomeId;
  unlockedYardItems: YardItemId[];
  equippedYardLeft: YardItemId | null;
  equippedYardRight: YardItemId | null;
  studentId: string;
  answerLog: AnswerRecord[];
  claimedAssignmentIds: string[];
  /** Okuma ödevinde "Okudum" denen konu anlatımları */
  noteReads?: { unitId: string; at: string }[];
  /** Aksolotl envanteri; ilk çatlayan da burada */
  axolotls: OwnedAxolotl[];
  /** Şu an seçili aksolotl (species alanı onunla aynı tutulur) */
  activeAxolotlId: string | null;
  /** Çatlatılmayı bekleyen yumurtalar */
  eggs: PendingEgg[];
  /** Her derste şimdiye kadar verilen yumurta sayısı */
  eggsGivenBySubject: Partial<Record<SubjectId, number>>;
  /** Seviye belirleme sonuçları (ders başına) */
  placement: Partial<Record<SubjectId, PlacementResult>>;
  /** Gün → o gün kazanılan XP. Toplam XP ve haftalık lig puanı buradan hesaplanır. */
  xpByDay: Record<string, number>;
  /** Günlük XP hedefi */
  dailyGoal: number;
  /** Hedefe ulaşılan günler */
  goalDays: string[];
  /** Serinin sayıldığı son çalışma günü; hiç çalışılmadıysa null */
  lastStudyDate: string | null;
  /** Eldeki seri dondurma hakkı */
  freezes: number;
  /** Dondurmayla korunan günler */
  frozenDays: string[];
  /** Hatalı sorular ve aralıklı tekrar günleri (soru kimliği → plan) */
  reviews: Record<string, ReviewPlan>;
  /** Tekrar gününde ilk seferde doğru çözülen hata sayısı */
  fixedMistakes: number;
  /** Üç tekrarı da geçip öğrenilmiş sayılan soru sayısı */
  learnedCount: number;
  /** Bütün soruları ilk denemede bilinen test sayısı */
  perfectTests: number;
  /** Bugün bitirme puanı alınan testler; aynı test gün içinde bir kez puan verir */
  testBonuses: { day: string; tests: string[] };
  /** Rozet → kazanıldığı gün */
  badges: Record<string, string>;
}

/** Aralıklı tekrar: adım 0 ertesi gün, 1 üç gün sonra, 2 bir hafta sonra. */
export interface ReviewPlan {
  unitId: string;
  step: 0 | 1 | 2;
  /** YYYY-MM-DD */
  due: string;
}

/* ---- Öğretmen paneli / gruplar ---- */

/** Öğrencinin bir soruya verdiği tek bir cevap (yanlış denemeler dahil). */
export interface AnswerRecord {
  unitId: string;
  questionId: string;
  correct: boolean;
  at: string; // ISO
  /** "Boş bırak" ile geçildi (correct: false). Öğretmen istatistiğinde yanlış sayılmaz. */
  skipped?: boolean;
}

/** Öğretmenin görebildiği tek veri: ders ilerlemesi. */
export type StudentProgress = Pick<
  PlayerState,
  'completedUnits' | 'currentNodeBySubject' | 'lastVisitDate' | 'answerLog' | 'noteReads'
>;

export interface GroupMember {
  id: string;
  name: string;
  /** Kodla katılıp veli iznini onayladığı an; null = öğretmen ekledi, henüz katılmadı. */
  joinedAt: string | null;
  /** Yalnızca örnek gruptaki öğrencilerde dolu; gerçek öğrencinin verisi PlayerState'ten okunur. */
  sampleProgress?: StudentProgress;
}

export interface GroupAssignment {
  id: string;
  unitId: string;
  /** 'not': konu anlatımını okuma ödevi; yoksa soru ödevi */
  kind?: 'not';
  /** Öğretmen belirli bir test verdiyse; yoksa ünitenin her sorusu sayılır */
  testNo?: number;
  questionCount: number;
  dueDate: string; // YYYY-MM-DD
  createdAt: string; // ISO
}

export interface GroupMessage {
  id: string;
  kind: 'duyuru' | 'tebrik';
  text: string;
  createdAt: string; // ISO
}

export interface StudentGroup {
  id: string;
  name: string;
  className: string;
  subjects: SubjectId[];
  code: string;
  archived: boolean;
  isSample: boolean;
  members: GroupMember[];
  assignments: GroupAssignment[];
  messages: GroupMessage[];
}
