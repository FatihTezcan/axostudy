import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Compass, X } from 'lucide-react';
import type { PlacementResult, PlayerState, SubjectId } from '../types';
import { CURRICULUM_UNITS, SUBJECTS } from '../data/curriculum';
import { PLACEMENT_LABEL, PLACEMENT_SUBJECTS, placementMark, placementQuestions, scorePlacement } from '../utils/placement';
import { shuffleQuestion } from '../utils/quiz';
import { Inline, RichText } from './RichText';
import { useScrollLock } from './useScrollLock';

interface PlacementTestProps {
  subject: SubjectId;
  placement: PlayerState['placement'];
  onClose: () => void;
  onFinish: (subject: SubjectId, result: PlacementResult) => void;
}

/**
 * Seviye belirleme sınavı: cevaplar sınav bitene kadar gösterilmez, süre yoktur.
 * "Bilmiyorum" boş bırakmaktır; yanlışla aynı sayılır.
 */
export const PlacementTest: React.FC<PlacementTestProps> = ({ subject, placement, onClose, onFinish }) => {
  const subjectMeta = SUBJECTS.find((s) => s.id === subject)!;
  const [questions] = useState(() => placementQuestions(subject).map((q) => ({ ...q, quiz: shuffleQuestion(q.quiz) })));
  const [step, setStep] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [qIndex, setQIndex] = useState(0);
  const [correctIds, setCorrectIds] = useState<Set<string>>(() => new Set());
  const [result, setResult] = useState<PlacementResult | null>(null);

  const requestClose = useCallback(() => {
    if (step === 'quiz' && !window.confirm('Sınavdan çıkarsan cevapların kaybolur. Çıkmak istiyor musun?')) return;
    onClose();
  }, [onClose, step]);

  useScrollLock();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const current = questions[qIndex];

  /** idx null: "Bilmiyorum" */
  const answer = (idx: number | null) => {
    const next = new Set(correctIds);
    if (idx !== null && idx === current.quiz.correctIndex) next.add(current.quiz.id);
    setCorrectIds(next);
    if (qIndex < questions.length - 1) {
      setQIndex((i) => i + 1);
      return;
    }
    const scored = scorePlacement(subject, next);
    setResult(scored);
    setStep('result');
    onFinish(subject, scored);
  };

  const units = CURRICULUM_UNITS[subject].filter((u) => result?.units[u.id]);
  const resultPlacement = result ? { ...placement, [subject]: result } : placement;

  return (
    <div className="placement-backdrop" onClick={() => step !== 'quiz' && onClose()}>
      <div
        className="surface-card animate-pop-in placement-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="placement-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="placement-close" onClick={requestClose} aria-label="Kapat">
          <X size={16} />
        </button>

        <div className="placement-head">
          <span style={{ color: subjectMeta.accent }}>
            {subjectMeta.name} · Seviye Belirleme
            {step === 'quiz' && ` (${qIndex + 1}/${questions.length})`}
          </span>
          <h2 id="placement-title">
            {step === 'result' ? 'Sonuçların hazır!' : 'Nereden başlayalım?'}
          </h2>
        </div>

        {step === 'intro' && (
          <div>
            <p className="placement-text">
              {questions.length} soru var, süre yok. Doğru mu yanlış mı, sınav bitince konu konu görürsün.
              Bilmediğin soruda <strong>Bilmiyorum</strong> de, tahmin etme. Böylece eksik konularını doğru buluruz.
            </p>
            <div className="placement-actions">
              <button type="button" className="btn-soft" onClick={onClose}>
                Sonra
              </button>
              <button type="button" className="btn-primary" autoFocus onClick={() => setStep('quiz')}>
                Başlayalım <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}

        {step === 'quiz' && current && (
          <div>
            <div className="placement-progress" aria-hidden="true">
              <i style={{ width: `${(qIndex / questions.length) * 100}%`, background: subjectMeta.accent }} />
            </div>
            <div className="placement-question">
              <RichText text={current.quiz.prompt} />
            </div>
            <div className="placement-options">
              {current.quiz.options.map((opt, idx) => (
                <button key={`${current.quiz.id}-${idx}`} type="button" onClick={() => answer(idx)}>
                  <Inline text={opt} />
                </button>
              ))}
            </div>
            <div className="placement-actions">
              <button type="button" className="btn-soft" onClick={() => answer(null)}>
                Bilmiyorum
              </button>
            </div>
          </div>
        )}

        {step === 'result' && result && (
          <div>
            <p className="placement-text">
              {questions.length} sorunun {correctIds.size} tanesini doğru yaptın. Patikada önce bakman gereken konuları
              işaretledik.
            </p>
            <ul className="placement-results">
              {units.map((u) => {
                const mark = placementMark(resultPlacement, u);
                return (
                  <li key={u.id}>
                    <span>{u.shortTitle}</span>
                    {mark && <span className={`placement-tag is-${mark}`}>{PLACEMENT_LABEL[mark]}</span>}
                  </li>
                );
              })}
            </ul>
            <div className="placement-actions">
              <button type="button" className="btn-primary" autoFocus onClick={onClose}>
                Tamam <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/** Karnede ve anasayfada: seviye sınavı olan derslerin listesi. */
export const PlacementPicker: React.FC<{
  placement: PlayerState['placement'];
  onStart: (subject: SubjectId) => void;
}> = ({ placement, onStart }) => (
  <ul className="placement-picker">
    {PLACEMENT_SUBJECTS.map((id) => {
      const meta = SUBJECTS.find((s) => s.id === id)!;
      const done = placement[id];
      return (
        <li key={id}>
          <Compass size={16} color={meta.accent} aria-hidden="true" />
          <span className="placement-picker-name">
            {meta.name}
            <small>{done ? 'Seviyen belirlendi' : `${placementQuestions(id).length} soru`}</small>
          </span>
          <button type="button" className={done ? 'btn-soft' : 'btn-primary'} onClick={() => onStart(id)}>
            {done ? 'Yeniden çöz' : 'Başla'}
          </button>
        </li>
      );
    })}
  </ul>
);
