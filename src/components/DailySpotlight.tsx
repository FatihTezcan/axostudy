import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronRight, Sparkles } from 'lucide-react';
import { DAILY_IDIOMS, DAILY_WORDS } from '../data/gameData';
import { soundEngine } from '../utils/sound';
import { DAILY_REWARD, dailyIndex } from '../utils/classroom';

interface DailySpotlightProps {
  solvedWordIds: string[];
  solvedIdiomIds: string[];
  onSolveWord: (id: string) => void;
  onSolveIdiom: (id: string) => void;
}

export const DailySpotlight: React.FC<DailySpotlightProps> = ({
  solvedWordIds,
  solvedIdiomIds,
  onSolveWord,
  onSolveIdiom,
}) => {
  const [wordIdx, setWordIdx] = useState(() => dailyIndex(DAILY_WORDS.length));
  const [idiomIdx, setIdiomIdx] = useState(() => dailyIndex(DAILY_IDIOMS.length));

  const [wordQuizOpen, setWordQuizOpen] = useState(false);
  const [wordFeedback, setWordFeedback] = useState<'none' | 'correct' | 'retry'>('none');

  const [idiomQuizOpen, setIdiomQuizOpen] = useState(false);
  const [idiomFeedback, setIdiomFeedback] = useState<'none' | 'correct' | 'retry'>('none');

  const currentWord = DAILY_WORDS[wordIdx % DAILY_WORDS.length];
  const currentIdiom = DAILY_IDIOMS[idiomIdx % DAILY_IDIOMS.length];

  // Token yalnızca bugünün kelimesi ve deyimi için; ötekiler yalnızca deftere eklenir
  const wordReward = wordIdx === dailyIndex(DAILY_WORDS.length) ? ` (+${DAILY_REWARD} Token)` : '';
  const idiomReward = idiomIdx === dailyIndex(DAILY_IDIOMS.length) ? ` (+${DAILY_REWARD} Token)` : '';

  const wordSolved = solvedWordIds.includes(currentWord.id);
  const idiomSolved = solvedIdiomIds.includes(currentIdiom.id);

  const handleWordAnswer = (choiceIdx: number) => {
    if (choiceIdx === currentWord.correctIndex) {
      soundEngine.playCorrect();
      setWordFeedback('correct');
      if (!wordSolved) onSolveWord(currentWord.id);
    } else {
      soundEngine.playGentleHint();
      setWordFeedback('retry');
    }
  };

  const handleIdiomAnswer = (choiceIdx: number) => {
    if (choiceIdx === currentIdiom.correctIndex) {
      soundEngine.playCorrect();
      setIdiomFeedback('correct');
      if (!idiomSolved) onSolveIdiom(currentIdiom.id);
    } else {
      soundEngine.playGentleHint();
      setIdiomFeedback('retry');
    }
  };

  const nextWord = () => {
    setWordIdx((i) => (i + 1) % DAILY_WORDS.length);
    setWordQuizOpen(false);
    setWordFeedback('none');
  };

  const nextIdiom = () => {
    setIdiomIdx((i) => (i + 1) % DAILY_IDIOMS.length);
    setIdiomQuizOpen(false);
    setIdiomFeedback('none');
  };

  return (
    <section aria-label="Günün Kelimesi ve Günün Deyimi" className="daily-cards-grid">
      {/* Günün Kelimesi (İngilizce) */}
      <div
        className="surface-card"
        style={{
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 10,
          background: 'linear-gradient(180deg, #FFFFFF 0%, #F7FBFD 100%)',
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginBottom: 8,
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                fontWeight: 800,
                color: '#3464A3',
                background: '#EAF2FC',
                padding: '3px 10px',
                borderRadius: 999,
              }}
            >
              <BookOpen size={13} />
              Günün Kelimesi · İngilizce
            </span>
            <span style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 600 }}>
              {currentWord.theme}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <span className="font-display" style={{ fontSize: 22, fontWeight: 700, color: 'var(--ink-primary)' }}>
              {currentWord.word}
            </span>
            {wordSolved ? (
              <span key="meaning" className="animate-pop-in" style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--brand-teal)' }}>
                — {currentWord.meaning}
              </span>
            ) : (
              <span style={{ fontSize: 13.5, fontWeight: 600, fontStyle: 'italic', color: 'var(--ink-muted)' }}>
                — anlamını bul
              </span>
            )}
          </div>

          <p style={{ margin: '5px 0 0', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
            “{currentWord.example}”
            {wordSolved && (
              <span className="animate-pop-in" style={{ color: 'var(--ink-muted)', display: 'inline-block', marginLeft: 6 }}>
                ({currentWord.exampleTr})
              </span>
            )}
          </p>
        </div>

        {/* Inline Mini Quiz */}
        {wordQuizOpen && !wordSolved ? (
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid var(--border-hairline)',
              borderRadius: 12,
              padding: 10,
            }}
          >
            <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>{currentWord.question}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {currentWord.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  className="btn-soft"
                  onClick={() => handleWordAnswer(idx)}
                  style={{ padding: '5px 12px', fontSize: 12.5 }}
                >
                  {opt}
                </button>
              ))}
            </div>
            {wordFeedback === 'retry' && (
              <div style={{ fontSize: 12, color: '#B46A28', marginTop: 6 }}>
                Bir daha dene, örnek cümle sana yardım edebilir!
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            {wordSolved ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: 'var(--accent-sage)',
                }}
              >
                <CheckCircle2 size={15} />
                Deftere eklendi{wordReward}
              </span>
            ) : (
              <button
                type="button"
                className="btn-soft"
                onClick={() => setWordQuizOpen(true)}
                style={{ padding: '6px 13px', fontSize: 12.5, background: '#EAF2FC', borderColor: '#CFE0F7', color: '#29558F' }}
              >
                <Sparkles size={13} />
                Mini Soru{wordReward}
              </button>
            )}

            <button
              type="button"
              onClick={nextWord}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--ink-secondary)',
                fontSize: 12.5,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              Sonraki kelime
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Günün Deyimi (Türkçe) */}
      <div
        className="surface-card"
        style={{
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 10,
          background: 'linear-gradient(180deg, #FFFFFF 0%, #FDF9F6 100%)',
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginBottom: 8,
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                fontWeight: 800,
                color: '#B54E63',
                background: 'var(--accent-coral-soft)',
                padding: '3px 10px',
                borderRadius: 999,
              }}
            >
              <Sparkles size={13} />
              Günün Deyimi · Türkçe
            </span>
            <span style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 600 }}>
              5. Sınıf Deyim Defteri
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <span className="font-display" style={{ fontSize: 21, fontWeight: 700, color: 'var(--ink-primary)' }}>
              {currentIdiom.idiom}
            </span>
          </div>

          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
            {idiomSolved ? (
              <strong className="animate-pop-in" style={{ color: 'var(--ink-primary)', display: 'inline-block' }}>
                {currentIdiom.meaning}.
              </strong>
            ) : (
              <em style={{ color: 'var(--ink-muted)' }}>Anlamı ne? Mini soruyu çöz, burada görünsün.</em>
            )}
            {idiomSolved && (
              <span className="animate-pop-in" style={{ color: 'var(--ink-muted)', display: 'inline-block', marginLeft: 6 }}>
                Örn: “{currentIdiom.example}”
              </span>
            )}
          </p>
        </div>

        {/* Inline Mini Quiz */}
        {idiomQuizOpen && !idiomSolved ? (
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid var(--border-hairline)',
              borderRadius: 12,
              padding: 10,
            }}
          >
            <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>{currentIdiom.question}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {currentIdiom.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  className="btn-soft"
                  onClick={() => handleIdiomAnswer(idx)}
                  style={{ padding: '5px 12px', fontSize: 12.5 }}
                >
                  {opt}
                </button>
              ))}
            </div>
            {idiomFeedback === 'retry' && (
              <div style={{ fontSize: 12, color: '#B46A28', marginTop: 6 }}>
                Çok yaklaştın! Deyimin kelimelerine bir daha bak ve tekrar seç.
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            {idiomSolved ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: 'var(--accent-sage)',
                }}
              >
                <CheckCircle2 size={15} />
                Deftere eklendi{idiomReward}
              </span>
            ) : (
              <button
                type="button"
                className="btn-soft"
                onClick={() => setIdiomQuizOpen(true)}
                style={{
                  padding: '6px 13px',
                  fontSize: 12.5,
                  background: 'var(--accent-coral-soft)',
                  borderColor: '#F6D1DA',
                  color: '#A64156',
                }}
              >
                <Sparkles size={13} />
                Mini Soru{idiomReward}
              </button>
            )}

            <button
              type="button"
              onClick={nextIdiom}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--ink-secondary)',
                fontSize: 12.5,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              Sonraki deyim
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
