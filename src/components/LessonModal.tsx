import React, { useCallback, useEffect, useState } from 'react';
import { Award, BookOpenCheck, CheckCircle2, FlaskConical, Lightbulb, X, ArrowRight, SkipForward } from 'lucide-react';
import type { AnswerRecord, CurriculumUnit, EquippedAccessories, GrowthStage, QuizQuestion, SpeciesId } from '../types';
import { pickSourceTest } from '../data/sourceTests';
import { Inline, RichText } from './RichText';
import { AxolotlAvatar } from './AxolotlAvatar';
import { FillBlank, MatchPairs } from './QuestionInputs';
import { soundEngine } from '../utils/sound';
import { shuffleQuestion } from '../utils/quiz';
import { useScrollLock } from './useScrollLock';

const STAR_BURST = [
  { x: 8, dx: -26, dy: -34 },
  { x: 26, dx: -12, dy: -44 },
  { x: 46, dx: 4, dy: -40 },
  { x: 66, dx: 14, dy: -46 },
  { x: 84, dx: 24, dy: -36 },
  { x: 94, dx: 34, dy: -28 },
];

const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  l: (i * 37 + 5) % 100,
  delay: (i % 7) * 90,
  dur: 1700 + ((i * 53) % 900),
  r: (i * 47) % 360,
  c: ['#f2b441', '#ff7a93', '#3de6c4', '#7fb6ff', '#b58cf0'][i % 5],
}));

interface LessonModalProps {
  unit: CurriculumUnit;
  alreadyCompleted: boolean;
  answerLog: AnswerRecord[];
  /** Seviye sınavının önerdiği ilk test (ünitede hiç test çözülmediyse) */
  startTestNo?: number;
  studentName: string;
  species: SpeciesId;
  stage: GrowthStage;
  equippedTraits: string[];
  equippedAccessory: string | null;
  equippedAccessories?: EquippedAccessories;
  onClose: () => void;
  onAnswer: (unit: CurriculumUnit, questionId: string, correct: boolean, skipped?: boolean) => void;
  onCompleteUnit: (unit: CurriculumUnit, earnedTokens: number, firstTryCorrect: number, total: number) => void;
  /** Konu sayfasından seçilen test numarası */
  testNo?: number;
  /** Konu sayfasından gelince özet atlanır, doğrudan teste hazırlık açılır */
  skipSummary?: boolean;
  /** Hazır soru listesi: Yanlışlarım, hata tekrarı ya da karışık alıştırma. Ünite bitmiş sayılmaz, token verilmez. */
  custom?: CustomLesson;
  /** Karışık alıştırma bitince (çoğu boş bırakılmadıysa) */
  onCompletePractice: (firstTryCorrect: number, total: number) => void;
}

export interface CustomLesson {
  kind: 'review' | 'practice';
  questions: QuizQuestion[];
  /** Başlığın üstündeki kısa etiket */
  label: string;
  /** Birden çok dersten soru varsa ünite adı yerine gösterilir */
  title?: string;
  /** Soru kimliği → hangi konudan olduğu */
  topics?: Record<string, string>;
  /** Soru kimliği → ünitesi; birden çok dersten soru varsa cevaplar kendi ünitesine yazılır */
  unitIds?: Record<string, string>;
  intro: string;
  backLabel: string;
}

export const LessonModal: React.FC<LessonModalProps> = ({
  unit,
  alreadyCompleted: completedNow,
  answerLog,
  startTestNo,
  studentName,
  species,
  stage,
  equippedTraits,
  equippedAccessory,
  equippedAccessories,
  onClose,
  onAnswer,
  onCompleteUnit,
  testNo,
  skipSummary = false,
  custom,
  onCompletePractice,
}) => {
  const isReview = custom?.kind === 'review';
  // Pencere açıldığı andaki durum: test bitince ünite bitmiş sayılır, bitiş ekranı yine ilk bitiriş gibi konuşmalı
  const [alreadyCompleted] = useState(completedNow);
  const [step, setStep] = useState<'summary' | 'ready' | 'quiz' | 'done'>(skipSummary || custom ? 'ready' : 'summary');
  const [qIndex, setQIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [missedCurrent, setMissedCurrent] = useState(false);
  const [earnedReward, setEarnedReward] = useState(0);
  /** "Boş bırak" ile geçilen soruların sırası */
  const [skipped, setSkipped] = useState<Set<number>>(() => new Set());
  /** Yarıdan fazlası boş bırakılan test üniteyi bitirmez, token vermez */
  const [tooManySkipped, setTooManySkipped] = useState(false);
  // Kaynaktaki (kaynaklar/) test; ünitenin kaynağı yoksa eski mini test
  const [questions] = useState(() =>
    (custom?.questions ?? pickSourceTest(unit, answerLog, testNo, startTestNo) ?? unit.questions).map(shuffleQuestion)
  );

  // Test sürerken yanlışlıkla kapanıp ilerleme kaybolmasın: önce sor
  const requestClose = useCallback(() => {
    if (
      step === 'quiz' &&
      !window.confirm('Testten çıkarsan bu testteki cevapların kaybolur. Çıkmak istiyor musun?')
    ) {
      return;
    }
    onClose();
  }, [onClose, step]);

  useScrollLock();

  // Esc ile kapat
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const currentQ = questions[qIndex];

  const handleSelectOption = (idx: number) => {
    // Aynı yanlış şıkka tekrar basmak yeni bir cevap sayılmaz
    if (solved || idx === selectedIdx) return;
    setSelectedIdx(idx);
    handleResult(idx === currentQ.correctIndex);
  };

  /** Bütün soru tipleri için ortak: cevap kaydedilir, ipucu ya da açıklama açılır. */
  const handleResult = (correct: boolean) => {
    if (solved) return;
    onAnswer(unit, currentQ.id, correct);
    if (correct) {
      setSolved(true);
      soundEngine.playCorrect();
      setShowHint(false);
      if (!missedCurrent) setFirstTryCount((c) => c + 1);
    } else {
      soundEngine.playGentleHint();
      setShowHint(true);
      setMissedCurrent(true);
    }
  };

  /** Bilmediği soruyu boş bırakıp geçer; soru Yanlışlarım'a düşer. */
  const handleSkip = () => {
    // Yanlış şıktan sonra geçilse de kayıt düşer: bu denemenin bittiğini gösterir
    onAnswer(unit, currentQ.id, false, true);
    // Yanlış şıktan sonra geçilen soru yanlış sayılır, boş değil
    const nextSkipped = !missedCurrent ? new Set(skipped).add(qIndex) : skipped;
    setSkipped(nextSkipped);
    handleNextQuestion(nextSkipped.size);
  };

  const handleNextQuestion = (skippedCount = skipped.size) => {
    if (qIndex < questions.length - 1) {
      setQIndex((i) => i + 1);
      setSelectedIdx(null);
      setSolved(false);
      setShowHint(false);
      setMissedCurrent(false);
    } else if (isReview) {
      soundEngine.playHatchCelebration();
      setStep('done');
    } else if (skippedCount * 2 > questions.length) {
      // Hepsini geçip ünite bitirmek ve token toplamak olmasın
      setTooManySkipped(true);
      setStep('done');
    } else if (custom) {
      soundEngine.playHatchCelebration();
      setStep('done');
      onCompletePractice(firstTryCount, questions.length);
    } else {
      // Ödül ilk denemede doğru bilinen sorulara göre: 3 soruluk testte en çok 45, 12 soruluk testte 51.
      // Biten ünitenin tekrarı token vermez; yoksa şıklara sırayla basarak sınırsız token toplanır.
      const perQuestion = Math.round(30 / questions.length);
      const reward = alreadyCompleted ? 0 : firstTryCount * perQuestion + 15;
      soundEngine.playHatchCelebration();
      setEarnedReward(reward);
      setStep('done');
      onCompleteUnit(unit, reward, firstTryCount, questions.length);
    }
  };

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
      // Test sürerken dışarı dokunmak pencereyi kapatmaz
      onClick={() => {
        if (step !== 'quiz') onClose();
      }}
    >
      <div
        className="surface-card animate-pop-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lesson-modal-title"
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
          onClick={requestClose}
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
            {!custom?.title && `Ünite ${unit.order}`}{custom ? `${custom.title ? '' : ' · '}${custom.label}` : testNo ? ` · Test ${testNo}` : ''} · {step === 'summary' ? 'Kısa Konu Özeti' : step === 'ready' ? 'Teste Hazırlık' : step === 'quiz' ? `${custom ? 'Soru' : 'Test'} (${qIndex + 1}/${questions.length})` : isReview ? 'Tekrar Bitti' : custom ? 'Alıştırma Bitti' : tooManySkipped ? 'Test Bitti' : 'Ünite Tamamlandı!'}
          </div>
          <h2 id="lesson-modal-title" style={{ margin: 0, fontSize: 22, color: 'var(--ink-primary)' }}>{custom?.title ?? unit.shortTitle}</h2>
          {/* Patika ve karne kısa adı kullanır; MEB tema adı altta */}
          {!custom?.title && unit.title !== unit.shortTitle && (
            <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>{unit.title}</div>
          )}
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
              <button type="button" className="btn-primary" onClick={() => setStep('ready')}>
                Hadi Teste! ({questions.length} Soru)
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 1.5: Aksolotl heyecanla teste çağırır */}
        {step === 'ready' && (
          <div style={{ textAlign: 'center', padding: '4px 0 2px' }}>
            <div className="test-ready-stage">
              <div className="test-ready-bubble animate-pop-in">
                Hazırım, hazırım! Sen de hazırsan başlıyoruz!
              </div>
              <div className="test-ready-axo">
                <AxolotlAvatar
                  species={species}
                  stage={stage}
                  equippedTraits={equippedTraits}
                  equippedAccessory={equippedAccessory}
                  equippedAccessories={equippedAccessories}
                  size={150}
                  idleAnimate
                />
              </div>
              <div className="test-ready-shadow" aria-hidden="true" />
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: 26 }}>
              {isReview ? 'Yanlışlarını Düzeltelim' : 'Hadi Teste'}{studentName ? `, ${studentName}` : ''}!
            </h3>
            <p style={{ margin: '0 auto 18px', maxWidth: 380, fontSize: 14, color: 'var(--ink-secondary)' }}>
              {custom
                ? custom.intro
                : `${questions.length} soru seni bekliyor. Takılırsan ipucu çıkar, bilmediğini boş bırakabilirsin!`}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn-soft" onClick={() => (skipSummary || custom ? onClose() : setStep('summary'))}>
                {custom?.backLabel ?? (skipSummary ? 'Konuya dön' : 'Özete dön')}
              </button>
              <button type="button" className="btn-primary" autoFocus onClick={() => setStep('quiz')}>
                Başlayalım!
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
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  style={{
                    flex: 1,
                    height: 6,
                    borderRadius: 999,
                    background:
                      skipped.has(idx)
                        ? '#E8C27A'
                        : idx < qIndex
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
              {custom?.topics?.[currentQ.id] && (
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-secondary)', marginBottom: 4 }}>
                  {custom.topics[currentQ.id]}
                </div>
              )}
              <RichText text={currentQ.prompt} />
            </div>

            {currentQ.kind === 'bosluk' && currentQ.accepted && (
              <FillBlank key={currentQ.id} prompt={currentQ.prompt} accepted={currentQ.accepted} solved={solved} onResult={handleResult} />
            )}
            {currentQ.kind === 'eslestirme' && currentQ.pairs && (
              <MatchPairs key={currentQ.id} pairs={currentQ.pairs} onResult={handleResult} />
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 16 }}>
              {currentQ.options.map((opt, idx) => {
                const isCorrectSelected = selectedIdx === idx && idx === currentQ.correctIndex;
                const isWrongSelected = selectedIdx === idx && idx !== currentQ.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={isCorrectSelected ? 'fx-pop' : isWrongSelected ? 'fx-shake' : undefined}
                    onClick={() => handleSelectOption(idx)}
                    style={{
                      position: 'relative',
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
                    <span>
                      <Inline text={opt} />
                    </span>
                    {isCorrectSelected && <CheckCircle2 size={18} color="#388E64" />}
                    {isCorrectSelected && (
                      <span className="fx-stars" aria-hidden="true">
                        {STAR_BURST.map((st, i) => (
                          <i key={i} style={{ ['--x' as string]: st.x, ['--dx' as string]: `${st.dx}px`, ['--dy' as string]: `${st.dy}px`, ['--i' as string]: i }} />
                        ))}
                      </span>
                    )}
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
                <span>
                  İpucu: <Inline text={currentQ.hint} />
                </span>
              </div>
            )}

            {/* Açıklama cevabı söyler: yalnızca doğru şık bulununca */}
            <div aria-live="polite">
              {solved && currentQ.explanation && (
                <div
                  className="animate-pop-in"
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    background: 'var(--accent-sage-soft)',
                    border: '1px solid #BFE3CF',
                    borderRadius: 12,
                    padding: '10px 13px',
                    fontSize: 14,
                    lineHeight: 1.5,
                    color: '#1F5B40',
                    marginBottom: 14,
                  }}
                >
                  <BookOpenCheck size={17} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                  <span>
                    <strong>Açıklama:</strong> <Inline text={currentQ.explanation} />
                  </span>
                </div>
              )}
            </div>

            {!solved && (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="btn-soft" onClick={handleSkip}>
                  <SkipForward size={15} />
                  {qIndex < questions.length - 1 ? 'Boş bırak, sonraki soru' : 'Boş bırak ve bitir'}
                </button>
              </div>
            )}

            {solved && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--accent-sage)' }}>
                  {missedCurrent ? 'Doğru cevap! Bir sonrakinde ilk denemede bulursun.' : 'Harika! İlk denemede bildin.'}
                </span>
                <button type="button" className="btn-primary" onClick={() => handleNextQuestion()}>
                  {qIndex < questions.length - 1 ? 'Sonraki Soru' : 'Testi Bitir'}
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: Completion Celebration */}
        {step === 'done' && (
          <div className="fx-done" style={{ textAlign: 'center', padding: '6px 0 4px' }}>
            <div className="fx-confetti" aria-hidden="true">
              {CONFETTI.map((c, i) => (
                <i key={i} style={{ ['--l' as string]: c.l, ['--delay' as string]: `${c.delay}ms`, ['--dur' as string]: `${c.dur}ms`, ['--r' as string]: `${c.r}deg`, ['--c' as string]: c.c }} />
              ))}
            </div>
            <div className="fx-cheer" style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
              <AxolotlAvatar
                species={species}
                stage={stage}
                equippedTraits={equippedTraits}
                equippedAccessory={equippedAccessory}
                equippedAccessories={equippedAccessories}
                size={132}
                idleAnimate
              />
            </div>

            {tooManySkipped && !isReview ? (
              <>
                <h3 style={{ margin: '0 0 6px', fontSize: 21 }}>Test bitti, ama çoğu boş kaldı</h3>
                <p style={{ margin: '0 auto 16px', maxWidth: 400, fontSize: 14, color: 'var(--ink-secondary)' }}>
                  {questions.length} sorunun {skipped.size} tanesini boş bıraktın.{' '}
                  {custom ? 'Puan kazanmak' : 'Üniteyi bitirmek'} için soruların en az yarısını cevaplaman gerek. Önce konu
                  notlarına göz at; boş bıraktıkların yarın tekrar listene gelecek.
                </p>
              </>
            ) : isReview ? (
              <>
                <h3 style={{ margin: '0 0 6px', fontSize: 21 }}>
                  {firstTryCount === questions.length ? 'Hepsini düzelttin!' : 'Aferin, tekrar ettin!'}
                </h3>
                <p style={{ margin: '0 auto 16px', maxWidth: 400, fontSize: 14, color: 'var(--ink-secondary)' }}>
                  {questions.length} sorunun {firstTryCount} tanesini bu sefer ilk denemede bildin.
                  {firstTryCount < questions.length && ' Kalanlar yarın yeniden karşına çıkacak.'}
                  {skipped.size > 0 && ` (${skipped.size} tanesini boş bıraktın.)`}
                </p>
              </>
            ) : custom ? (
              <>
                <h3 style={{ margin: '0 0 6px', fontSize: 21 }}>Alıştırma bitti, eline sağlık!</h3>
                <p style={{ margin: '0 auto 16px', maxWidth: 400, fontSize: 14, color: 'var(--ink-secondary)' }}>
                  {questions.length} sorunun {firstTryCount} tanesini ilk denemede bildin.
                  {firstTryCount < questions.length && ' Kaçırdıkların yarın tekrar listene gelecek.'}
                </p>
              </>
            ) : (
              <>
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
                  {alreadyCompleted ? 'Tekrar Tamamlandı!' : 'Ünite Rozeti Kazanıldı!'}
                </div>

                <h3 style={{ margin: '0 0 6px', fontSize: 21 }}>
                  {alreadyCompleted ? 'Aferin, konuyu pekiştirdin!' : 'Tebrikler, çok iyi iş çıkardın!'}
                </h3>
                <p style={{ margin: '0 auto 16px', maxWidth: 400, fontSize: 14, color: 'var(--ink-secondary)' }}>
                  {alreadyCompleted ? (
                    <>Bu üniteyi daha önce bitirmiştin; token yalnızca ilk bitirişte verilir. </>
                  ) : (
                    <>
                      <strong>+{earnedReward} Token</strong> hesabına eklendi.{' '}
                    </>
                  )}
                  {questions.length} sorunun {firstTryCount} tanesini ilk denemede bildin.
                  {skipped.size > 0 && ` ${skipped.size} tanesini boş bıraktın; yarın tekrar listene gelecek.`}
                  {!alreadyCompleted && unit.fenIngredient && (
                    <>
                      {' '}
                      Ayrıca Fen Laboratuvarı için <strong>{unit.fenIngredient.name}</strong> topladın!
                    </>
                  )}
                </p>

              </>
            )}

            <button type="button" className="btn-primary" onClick={onClose}>
              {custom?.backLabel ?? (tooManySkipped ? 'Konuya dön' : 'Su Patikasında İlerle')}
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
