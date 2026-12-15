import { CURRICULUM_UNITS } from '../data/curriculum';
import { SPECIES_LIST } from '../data/gameData';
import type { OwnedAxolotl, PendingEgg, PlayerState, SpeciesId, SubjectId } from '../types';
import { createId } from './classroom';

/** Bir derste kaç ünite bitince o dersin yumurtası düşer. */
export const UNITS_PER_EGG = 2;
/** Her dersten en fazla kaç yumurta kazanılır. */
export const EGGS_PER_SUBJECT = 1;

/**
 * Her derste bitirilen ünite sayısına göre hak edilen ama henüz verilmemiş yumurtaları ekler.
 * Ünite bitirince ve kayıt yüklenince çağrılır; eski kayıtlar da hak ettikleri yumurtaları alır.
 */
export function awardEggs(state: PlayerState): PlayerState {
  const newEggs: PendingEgg[] = [];
  const given = { ...state.eggsGivenBySubject };
  for (const subject of Object.keys(CURRICULUM_UNITS) as SubjectId[]) {
    const done = CURRICULUM_UNITS[subject].filter((u) => state.completedUnits.includes(u.id)).length;
    const earned = Math.min(EGGS_PER_SUBJECT, Math.floor(done / UNITS_PER_EGG));
    const already = given[subject] ?? 0;
    for (let i = already; i < earned; i++) {
      newEggs.push({ id: createId(), subject, earnedAt: new Date().toISOString() });
    }
    given[subject] = Math.max(already, earned);
  }
  if (newEggs.length === 0) return state;
  return { ...state, eggs: [...state.eggs, ...newEggs], eggsGivenBySubject: given };
}

/** Yumurtadan çıkacak tür: önce henüz sahip olunmayan türlerden, hepsi varsa herhangi biri. */
export function pickEggSpecies(owned: OwnedAxolotl[]): SpeciesId {
  const have = new Set(owned.map((a) => a.species));
  const fresh = SPECIES_LIST.filter((s) => !have.has(s.id));
  const pool = fresh.length > 0 ? fresh : SPECIES_LIST;
  return pool[Math.floor(Math.random() * pool.length)].id;
}

export function newAxolotl(species: SpeciesId): OwnedAxolotl {
  return { id: createId(), species, hatchedAt: new Date().toISOString() };
}

/** Envanteri olmayan eski kayıtta, çatlamış aksolotl envantere ilk aksolotl olarak girer. */
export function ensureCollection(state: PlayerState): PlayerState {
  if (!state.hatched) return state;
  const active = state.axolotls.find((a) => a.id === state.activeAxolotlId);
  if (active) return state.species === active.species ? state : { ...state, species: active.species };
  const first = state.axolotls.find((a) => a.species === state.species) ?? newAxolotl(state.species);
  const axolotls = state.axolotls.includes(first) ? state.axolotls : [first, ...state.axolotls];
  return { ...state, axolotls, activeAxolotlId: first.id };
}
