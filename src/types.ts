export type SpeciesId =
  | 'pembe'
  | 'vahsi'
  | 'altin'
  | 'albino'
  | 'siyah'
  | 'bakir'
  | 'mozaik'
  | 'benekli'
  | 'lavanta'
  | 'parlayan';

export type GrowthStage = 1 | 2 | 3;

export type SubjectId = 'matematik' | 'fen' | 'turkce' | 'sosyal' | 'ingilizce';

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
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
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

export interface WardrobeItem {
  id: string;
  name: string;
  category: 'accessory' | 'aquarium';
  description: string;
  tokenCost: number;
  previewColor: string;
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
  equippedAquarium: string;
}
