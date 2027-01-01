import React, { useState } from 'react';
import { ArrowRight, Check, ChevronDown, Play, RotateCcw, Star } from 'lucide-react';
import type { PlayerState, StudentProgress, SubjectId } from '../types';
import { UNITS_BY_ID, buildReport, formatDay } from '../utils/classroom';
import type { SubjectReport, UnitReport } from '../utils/classroom';
import { PLACEMENT_LABEL, placementMark } from '../utils/placement';
import type { PlacementMark } from '../utils/placement';
import { PlacementPicker } from './PlacementTest';

interface ReportCardProps {
  studentName: string;
  progress: StudentProgress;
  /** Öğretmen yalnızca grubunun derslerini, öğrenci tüm derslerini görür. */
  subjects: SubjectId[];
  /** Öğretmen ekranı: yazılar öğretmene, tüm ayrıntılar açık. */
  forTeacher?: boolean;
  /** Öğrenci ekranı: karneden konuyu doğrudan açar. */
  onOpenUnit?: (unitId: string) => void;
  /** Öğrenci ekranı: seviye belirleme sonuçları ve sınavı açma */
  placement?: PlayerState['placement'];
  onStartPlacement?: (subject: SubjectId) => void;
  /** Öğrenci ekranı: patikada kilitli üniteler buradan da açılmaz */
  lockedIds?: Set<string>;
}

/** Doğru oranı → 0–3 yıldız. Çocuk yüzde yerine yıldız görür. */
function starsFor(pct: number | null): number {
  if (pct === null) return 0;
  if (pct >= 75) return 3;
  if (pct >= 50) return 2;
  return 1;
}

const Stars: React.FC<{ count: number; size?: number }> = ({ count, size = 16 }) => (
  <span className="report-stars" role="img" aria-label={`3 yıldızdan ${count}`}>
    {[0, 1, 2].map((i) => (
      <Star key={i} size={size} className={i < count ? 'is-on' : ''} aria-hidden="true" />
    ))}
  </span>
);

type MarkOf = (unitId: string) => PlacementMark | null;

/**
 * Öğrenciye tek öneri: önce tekrar, sonra seviye sınavında eksik ve tekrar çıkan (okulda işlenmiş)
 * konular, sonra yarım kalan, sonra yeni konu.
 */
function nextStep(
  report: SubjectReport[],
  markOf: MarkOf
): { unit: UnitReport; subjectName: string; text: string } | null {
  const find = (test: (u: UnitReport) => boolean) => {
    for (const r of report) {
      const unit = r.units.find(test);
      if (unit) return { unit, subjectName: r.subject.name };
    }
    return null;
  };
  const review = find((u) => u.needsReview);
  if (review) return { ...review, text: 'Biraz zorlanmışsın, bir kez daha bakalım.' };
  const missing = find((u) => u.status !== 'bitti' && markOf(u.id) === 'eksik');
  if (missing) return { ...missing, text: 'Seviye sınavında eksik çıktı, önce buna bakalım.' };
  const repeat = find((u) => u.status !== 'bitti' && markOf(u.id) === 'tekrar');
  if (repeat) return { ...repeat, text: 'Seviye sınavına göre bir tekrar iyi gelir.' };
  const half = find((u) => u.status === 'yarim');
  if (half) return { ...half, text: 'Bitirmene az kaldı!' };
  const fresh = find((u) => u.status === 'baslamadi');
  if (fresh) return { ...fresh, text: 'Yeni bir konuya başla.' };
  return null;
}

/** Bir konunun tek durumu: tekrar, bitti, yarım ya da başlamadı. Öğretmene üçüncü şahısla yazılır. */
function unitLook(
  u: UnitReport,
  forTeacher: boolean,
  mark: PlacementMark | null,
  locked: boolean
): { cls: string; label: string; action: string | null } {
  if (u.needsReview) return { cls: 'is-review', label: forTeacher ? 'Tekrar etmeli' : 'Tekrar et', action: 'Tekrar et' };
  if (u.status === 'bitti') return { cls: 'is-done', label: 'Bitti', action: null };
  if (mark === 'eksik' || mark === 'tekrar')
    return { cls: 'is-review', label: PLACEMENT_LABEL[mark], action: mark === 'eksik' ? 'Başla' : 'Tekrar et' };
  if (locked)
    return { cls: 'is-new', label: mark === 'yakinda' ? PLACEMENT_LABEL.yakinda : 'Sırası gelince açılır', action: null };
  if (mark === 'yakinda' && u.status === 'baslamadi') return { cls: 'is-new', label: PLACEMENT_LABEL.yakinda, action: 'Başla' };
  if (u.status === 'yarim') return { cls: 'is-half', label: 'Yarım kaldı', action: 'Devam et' };
  return { cls: 'is-new', label: forTeacher ? 'Başlamadı' : 'Başlamadın', action: 'Başla' };
}

const UnitIcon: React.FC<{ cls: string }> = ({ cls }) => (
  <span className={`report-unit-icon ${cls}`} aria-hidden="true">
    {cls === 'is-done' && <Check size={14} strokeWidth={3} />}
    {cls === 'is-review' && <RotateCcw size={13} strokeWidth={3} />}
    {cls === 'is-half' && <span className="report-half-dot" />}
  </span>
);

const SubjectCard: React.FC<{
  r: SubjectReport;
  open: boolean;
  onToggle: () => void;
  forTeacher: boolean;
  onOpenUnit?: (unitId: string) => void;
  markOf: MarkOf;
  lockedIds?: Set<string>;
}> = ({ r, open, onToggle, forTeacher, onOpenUnit, markOf, lockedIds }) => {
  const done = r.units.filter((u) => u.status === 'bitti').length;
  const review = r.units.filter((u) => u.needsReview).length;
  const pct = Math.round((done / r.units.length) * 100);
  const HeadTag = forTeacher ? 'div' : 'button';
  const note =
    review > 0
      ? `${review} konu tekrar bekliyor`
      : done === r.units.length
        ? 'Hepsi bitti, harika!'
        : done === 0 && r.pct === null
          ? forTeacher
            ? 'Henüz başlamadı'
            : 'Henüz başlamadın'
          : 'Güzel gidiyor';

  return (
    <section className={`report-subject${open ? ' is-open' : ''}`} style={{ ['--sub' as string]: r.subject.accent }}>
      {/* Öğretmende her ders hep açık: başlık tıklanmaz, ok gösterilmez */}
      <HeadTag
        {...(forTeacher
          ? { className: 'report-subject-head is-static' }
          : { type: 'button' as const, className: 'report-subject-head', 'aria-expanded': open, onClick: onToggle })}
      >
        <span className="report-subject-name">{r.subject.name}</span>
        <Stars count={starsFor(r.pct)} />
        <span className="report-bar" aria-hidden="true">
          <i style={{ width: `${pct}%` }} />
        </span>
        <span className="report-subject-meta tabular-nums">
          <strong>
            {done}/{r.units.length} konu
          </strong>
          <span className={review > 0 ? 'is-review' : ''}>{note}</span>
        </span>
        {!forTeacher && <ChevronDown size={18} className="report-chevron" aria-hidden="true" />}
      </HeadTag>

      {open && (
        <ul className="report-units">
          {r.units.map((u) => {
            const look = unitLook(u, forTeacher, markOf(u.id), lockedIds?.has(u.id) ?? false);
            return (
              <li key={u.id} className="report-unit">
                <UnitIcon cls={look.cls} />
                <span className="report-unit-title">
                  {u.title}
                  <small>
                    {look.label}
                    {forTeacher && u.pct !== null && ` · ${u.correct} doğru, ${u.wrong} yanlış (%${u.pct})`}
                    {forTeacher && u.lastStudied && ` · ${formatDay(u.lastStudied)}`}
                  </small>
                  {forTeacher && u.hardQuestions.length > 0 && (
                    <span className="report-hard">Zorlandığı sorular: {u.hardQuestions.join(' · ')}</span>
                  )}
                </span>
                {!forTeacher && look.action && onOpenUnit && (
                  <button type="button" className="btn-soft report-unit-go" onClick={() => onOpenUnit(u.id)}>
                    {look.action}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export const ReportCard: React.FC<ReportCardProps> = ({
  studentName,
  progress,
  subjects,
  forTeacher = false,
  onOpenUnit,
  placement,
  onStartPlacement,
  lockedIds,
}) => {
  const report = buildReport(progress, subjects);
  const markOf: MarkOf = (unitId) => {
    const unit = UNITS_BY_ID.get(unitId);
    return placement && unit ? placementMark(placement, unit) : null;
  };
  const allUnits = report.flatMap((r) => r.units);
  const doneCount = allUnits.filter((u) => u.status === 'bitti').length;
  const overall = allUnits.length ? Math.round((doneCount / allUnits.length) * 100) : 0;
  const suggestion = forTeacher ? null : nextStep(report, markOf);
  // Öğrenci bir dersi açar, öğretmen hepsini açık görür
  const [openId, setOpenId] = useState<SubjectId | null>(null);

  const headline = forTeacher
    ? `${allUnits.length} konudan ${doneCount} tanesini bitirdi.`
    : doneCount === 0
      ? 'Haydi, ilk konunu bitir!'
      : `${allUnits.length} konudan ${doneCount} tanesini bitirdin!`;

  return (
    <div className="report-page">
      <section className="surface-card report-hero">
        <div className="report-hero-top">
          <h1>{studentName ? `${studentName} · Karne` : 'Karnem'}</h1>
          <span className="report-hero-pct tabular-nums">%{overall}</span>
        </div>
        <p className="report-headline">{headline}</p>
        <span className="report-bar report-bar-big" aria-hidden="true">
          <i style={{ width: `${overall}%` }} />
        </span>

        {suggestion && (
          <div className="report-next">
            <div>
              <span className="report-next-label">Sıradaki adımın</span>
              <strong>{suggestion.unit.title}</strong>
              <span className="report-next-text">
                {suggestion.subjectName} · {suggestion.text}
              </span>
            </div>
            {onOpenUnit && (
              <button type="button" className="btn-primary" onClick={() => onOpenUnit(suggestion.unit.id)}>
                <Play size={15} /> Hemen çalış
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        )}

        {placement && onStartPlacement && (
          <div className="report-placement">
            <h2>Seviye belirleme</h2>
            <p>Kısa bir sınavla eksik konularını bulalım; patikada önce onlar işaretlenir.</p>
            <PlacementPicker placement={placement} onStart={onStartPlacement} />
          </div>
        )}
      </section>

      <section className="surface-card report-subjects" aria-label="Derslerim">
        <h2 className="report-section-title">{forTeacher ? 'Dersler' : 'Derslerim'}</h2>
        {!forTeacher && <p className="report-hint">Bir derse dokun, konularını gör.</p>}
        {report.map((r) => (
          <SubjectCard
            key={r.subject.id}
            r={r}
            open={forTeacher || openId === r.subject.id}
            onToggle={() => setOpenId((cur) => (cur === r.subject.id ? null : r.subject.id))}
            forTeacher={forTeacher}
            onOpenUnit={onOpenUnit}
            markOf={markOf}
            lockedIds={lockedIds}
          />
        ))}
        {!forTeacher && (
          <p className="report-legend">
            <Stars count={3} size={13} /> Yıldızlar soruları ne kadar doğru çözdüğünü gösterir.
          </p>
        )}
      </section>
    </div>
  );
};
