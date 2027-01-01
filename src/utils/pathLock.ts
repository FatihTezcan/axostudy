import type { CurriculumUnit, PlayerState, StudentGroup } from '../types';
import { placementMark } from './placement';

/** Öğrencinin üye olduğu gruplarda ödev verilen üniteler. */
export function assignedUnitIds(groups: StudentGroup[], studentId: string): Set<string> {
  return new Set(
    groups
      .filter((g) => !g.archived && g.members.some((m) => m.id === studentId))
      .flatMap((g) => g.assignments.map((a) => a.unitId))
  );
}

/**
 * Patikada sırası gelmemiş (kilitli) üniteler. `units` bir dersin üniteleri, müfredat sırasıyla.
 *
 * Ünite açıktır: ilk üniteyse, önceki ünite bitmiş ya da seviye sınavında "tamam" çıkmışsa.
 * Sırası gelmese de açık kalanlar: biten, soru çözülmüş, ödev verilmiş ve seviye sınavında
 * biliniyor, eksik ya da tekrar çıkan (okulda işlenmiş) üniteler.
 */
export function lockedUnitIds(
  units: CurriculumUnit[],
  state: Pick<PlayerState, 'completedUnits' | 'answerLog' | 'placement'>,
  assigned: Set<string>
): Set<string> {
  const done = new Set(state.completedUnits);
  const tried = new Set(state.answerLog.map((a) => a.unitId));
  const passed = (u: CurriculumUnit) => done.has(u.id) || placementMark(state.placement, u) === 'tamam';
  return new Set(
    units
      .filter((u, i) => {
        if (i === 0 || passed(units[i - 1]) || passed(u) || tried.has(u.id) || assigned.has(u.id)) return false;
        const mark = placementMark(state.placement, u);
        return mark !== 'eksik' && mark !== 'tekrar';
      })
      .map((u) => u.id)
  );
}
