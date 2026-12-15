import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, CheckCircle2, FlaskConical, Lightbulb, X, ArrowRight } from 'lucide-react';
import type { CurriculumUnit, GrowthStage, SpeciesId } from '../types';
import { AxolotlAvatar } from './AxolotlAvatar';
import { soundEngine } from '../utils/sound';

interface LessonModalProps {
  unit: CurriculumUnit;
  alreadyCompleted: boolean;
  species: SpeciesId;
  stage: GrowthStage;
  equippedTraits: string[];
  equippedAccessory: string | null;
  onClose: () => void;
  onAnswer: (unit: CurriculumUnit, questionId: string, correct: boolean) => void;
  /** İlk denemede doğru cevap sayısını alır, verilen tokeni döndürür. */
  onCompleteUnit: (unit: CurriculumUnit, firstTryCorrect: number) => number;
}

export const LessonModal: React.FC<LessonModalProps> = ({
  unit,
  alreadyCompleted,
  species,
  stage,
  equippedTraits,
  equippedAccessory,
  onClose,
  onAnswer,
  onCompleteUnit,
}) => {
  const [step, setStep] = useState<'summary' | 'quiz' | 'done'>('summary');
  const [qIndex, setQIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [earnedReward, setEarnedReward] = useState(0);

  const currentQ = unit.questions[qIndex];
  // Şıkları her soruda karıştır; seçimler orijinal indeksle tutulur, correctIndex bozulmaz
  const optionOrder = useMemo(() => {
    const order = currentQ ? currentQ.options.map((_, i) => i) : [];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }, [currentQ]);

  const handleSelectOption = (idx: number) => {
    if (selectedIdx === currentQ.correctIndex) return;
    // Aynı yanlış şıkka tekrar basmak yeni bir cevap sayılmaz
    if (idx !== selectedIdx) onAnswer(unit, currentQ.id, idx === currentQ.correctIndex);
    setSelectedIdx(idx);
    if (idx === currentQ.correctIndex) {
      soundEngine.playCorrect();
      setShowHint(false);
      // Token yalnızca ilk denemede bulunan doğru cevaptan gelir
      if (selectedIdx === null) setFirstTryCorrect((c) => c + 1);
    } else {
      soundEngine.playGentleHint();
      setShowHint(true);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex < unit.questions.length - 1) {
      setQIndex((i) => i + 1);
      setSelectedIdx(null);
      setShowHint(false);
    } else {
      soundEngine.playHatchCelebration();
      setEarnedReward(onCompleteUnit(unit, firstTryCorrect));
      setStep('done');
    }
  };

  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previouslyFocused?.focus();
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(30, 42, 48, 0.42)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lesson-modal-title"
        tabIndex={-1}
        className="surface-card animate-pop-in"
        style={{
          maxWidth: 600,
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '24px 26px',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Kapat"
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 34,
            height: 34,
            borderRadius: 999,
            border: '1px solid var(--border-hairline)',
            background: 'var(--bg-ground)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--ink-secondary)',
          }}
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div style={{ paddingRight: 36, marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--brand-teal)', marginBottom: 4 }}>
            Ünite {unit.order} · {step === 'summary' ? 'Kısa Konu Özeti' : step === 'quiz' ? `Mini Test (${qIndex + 1}/${unit.questions.length})` : 'Ünite Tamamlandı!'}
          </div>
          <h2 id="lesson-modal-title" style={{ margin: 0, fontSize: 22, color: 'var(--ink-primary)' }}>{unit.title}</h2>
        </div>

        {/* STEP 1: Summary */}
        {step === 'summary' && (
          <div>
            <ul
              style={{
                margin: '0 0 16px',
                paddingLeft: 18,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                color: 'var(--ink-primary)',
                fontSize: 14.5,
              }}
            >
              {unit.summary.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>

            <div
              style={{
                background: 'var(--brand-teal-soft)',
                border: '1px solid #CBE4E6',
                borderRadius: 14,
                padding: '12px 14px',
                fontSize: 13.5,
                color: '#1E5B63',
                fontWeight: 600,
                marginBottom: 18,
              }}
            >
              {unit.exampleBox}
            </div>

            {unit.fenIngredient && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  background: '#F4F9F6',
                  border: '1px solid #D3EAE0',
                  borderRadius: 12,
                  padding: '10px 14px',
                  fontSize: 13,
                  color: '#266B4F',
                  marginBottom: 18,
                }}
              >
                <FlaskConical size={16} />
                <span>
                  Bu testi bitirince Fen Laboratuvarı için{' '}
                  <strong>{unit.fenIngredient.name}</strong> kazanacaksın!
                </span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-soft" onClick={onClose}>
                Şimdilik Kapat
              </button>
              <button type="button" className="btn-primary" onClick={() => setStep('quiz')}>
                Mini Teste Geç ({unit.questions.length} Soru)
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Mini Quiz */}
        {step === 'quiz' && currentQ && (
          <div>
            {/* Progress pills */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
              {unit.questions.map((q, idx) => (
                <div
                  key={q.id}
                  style={{
                    flex: 1,
                    height: 6,
                    borderRadius: 999,
                    background:
                      idx < qIndex
                        ? 'var(--accent-sage)'
                        : idx === qIndex
                        ? 'var(--brand-teal)'
                        : 'var(--border-hairline)',
                  }}
                />
              ))}
            </div>

            <div
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: 'var(--ink-primary)',
                marginBottom: 14,
              }}
            >
              {currentQ.prompt}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 16 }}>
              {optionOrder.map((idx) => {
                const opt = currentQ.options[idx];
                const isCorrectSelected = selectedIdx === idx && idx === currentQ.correctIndex;
                const isWrongSelected = selectedIdx === idx && idx !== currentQ.correctIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    style={{
                      textAlign: 'left',
                      padding: '12px 15px',
                      borderRadius: 14,
                      border: `1.5px solid ${
                        isCorrectSelected
                          ? 'var(--accent-sage)'
                          : isWrongSelected
                          ? '#DF9B62'
                          : 'var(--border-hairline)'
                      }`,
                      background: isCorrectSelected
                        ? 'var(--accent-sage-soft)'
                        : isWrongSelected
                        ? '#FFF5EB'
                        : '#FFFFFF',
                      color: 'var(--ink-primary)',
                      fontWeight: 700,
                      fontSize: 14,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      transition: 'all 0.14s ease',
                    }}
                  >
                    <span>{opt}</span>
                    {isCorrectSelected && <CheckCircle2 size={18} color="#388E64" />}
                  </button>
                );
              })}
            </div>

            {showHint && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  background: '#FFF8EC',
                  border: '1px solid #F0DCBA',
                  borderRadius: 12,
                  padding: '10px 13px',
                  fontSize: 13,
                  color: '#8C5B1D',
                  marginBottom: 14,
                }}
              >
                <Lightbulb size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>İpucu: {currentQ.hint}</span>
              </div>
            )}

            {selectedIdx === currentQ.correctIndex && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--accent-sage)' }}>
                  Harika, doğru! Tokenlerini test bitince kazanacaksın.
                </span>
                <button type="button" className="btn-primary" onClick={handleNextQuestion}>
                  {qIndex < unit.questions.length - 1 ? 'Sonraki Soru' : 'Testi Bitir'}
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: Completion Celebration */}
        {step === 'done' && (
          <div style={{ textAlign: 'center', padding: '6px 0 4px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
              <AxolotlAvatar
                species={species}
                stage={stage}
                equippedTraits={equippedTraits}
                equippedAccessory={equippedAccessory}
                size={132}
                idleAnimate
              />
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'var(--accent-sage-soft)',
                color: 'var(--accent-sage)',
                padding: '5px 14px',
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 800,
                marginBottom: 8,
              }}
            >
              <Award size={15} />
              Ünite Rozeti Kazanıldı!
            </div>

            <h3 style={{ margin: '0 0 6px', fontSize: 21 }}>Tebrikler, çok iyi iş çıkardın!</h3>
            <p style={{ margin: '0 auto 16px', maxWidth: 400, fontSize: 14, color: 'var(--ink-secondary)' }}>
              {earnedReward > 0 ? (
                <>
                  <strong>+{earnedReward} Token</strong> hesabına eklendi.
                </>
              ) : alreadyCompleted ? (
                <>Bu üniteyi daha önce bitirdiğin için bu sefer token verilmedi, ama tekrar etmek harika!</>
              ) : null}
              {unit.fenIngredient && (
                <>
                  {' '}
                  Ayrıca Fen Laboratuvarı için <strong>{unit.fenIngredient.name}</strong> topladın!
                </>
              )}
            </p>

            <button type="button" className="btn-primary" onClick={onClose}>
              Su Patikasında İlerle
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
