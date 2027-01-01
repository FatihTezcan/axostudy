import { CURRICULUM_UNITS } from '../data/curriculum';
import type { PlayerState } from '../types';

export interface BadgeInfo {
  id: string;
  name: string;
  text: string;
  icon: 'footprints' | 'flame' | 'search' | 'sparkles' | 'target' | 'brain' | 'compass' | 'check' | 'trophy' | 'arrow-up';
  goal: number;
  /** Şu anki ilerleme; sunucunun verdiği rozetlerde yok */
  value?: (s: PlayerState) => number;
}

const units = Object.values(CURRICULUM_UNITS);

export const BADGES: BadgeInfo[] = [
  { id: 'ilk-adim', name: 'İlk Adım', text: 'İlk ünitesini bitiren', icon: 'footprints', goal: 1, value: (s) => s.completedUnits.length },
  { id: 'seri-3', name: '3 Günlük Seri', text: '3 gün aralıksız çalışan', icon: 'flame', goal: 3, value: (s) => s.streak },
  { id: 'seri-7', name: '7 Günlük Seri', text: '7 gün aralıksız çalışan', icon: 'flame', goal: 7, value: (s) => s.streak },
  { id: 'seri-30', name: '30 Günlük Seri', text: '30 gün aralıksız çalışan', icon: 'flame', goal: 30, value: (s) => s.streak },
  { id: 'hata-avcisi', name: 'Hata Avcısı', text: 'Tekrar gününde 20 hatasını düzelten', icon: 'search', goal: 20, value: (s) => s.fixedMistakes },
  { id: 'kalici-hafiza', name: 'Kalıcı Hafıza', text: '10 soruyu üç tekrarda da bilen', icon: 'brain', goal: 10, value: (s) => s.learnedCount },
  { id: 'kusursuz', name: 'Kusursuz', text: 'Bir testin hepsini ilk denemede bilen', icon: 'sparkles', goal: 1, value: (s) => s.perfectTests },
  { id: 'hedefci', name: 'Hedefçi', text: 'Günlük hedefine 5 kez ulaşan', icon: 'target', goal: 5, value: (s) => s.goalDays.length },
  {
    id: 'yuz-dogru', name: 'Yüz Doğru', text: '100 farklı soruyu doğru çözen', icon: 'check', goal: 100,
    value: (s) => new Set(s.answerLog.filter((a) => a.correct).map((a) => a.questionId)).size,
  },
  {
    id: 'kasif', name: 'Kâşif', text: 'Her dersten en az bir ünite bitiren', icon: 'compass', goal: units.length,
    value: (s) => units.filter((list) => list.some((u) => s.completedUnits.includes(u.id))).length,
  },
  { id: 'haftanin-sampiyonu', name: 'Haftanın Şampiyonu', text: 'Haftayı liginde birinci bitiren', icon: 'trophy', goal: 1 },
  { id: 'lig-atladi', name: 'Lig Atladı', text: 'Bir üst lige çıkan', icon: 'arrow-up', goal: 1 },
];

/** Koşulu sağlanan ve henüz alınmamış rozetleri ekler. */
export function awardBadges(state: PlayerState, today: string): PlayerState {
  const fresh = BADGES.filter((b) => !state.badges[b.id] && b.value && b.value(state) >= b.goal);
  if (fresh.length === 0) return state;
  return { ...state, badges: { ...state.badges, ...Object.fromEntries(fresh.map((b) => [b.id, today])) } };
}
