import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { isAccepted } from '../utils/quiz';

interface FillBlankProps {
  prompt: string;
  accepted: string[];
  solved: boolean;
  /** Her yeni cevapta çağrılır; aynı yanlış iki kez sayılmaz */
  onResult: (correct: boolean) => void;
}

/** Boşluk doldurma: cevap yazılır, harf büyüklüğü ve ı/i farkı sorun olmaz. */
export const FillBlank: React.FC<FillBlankProps> = ({ prompt, accepted, solved, onResult }) => {
  const [text, setText] = useState('');
  const [lastWrong, setLastWrong] = useState<string | null>(null);
  const wrong = !solved && lastWrong !== null && lastWrong === text.trim();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const given = text.trim();
    if (solved || given === '' || given === lastWrong) return;
    const ok = isAccepted(given, accepted, prompt);
    if (!ok) setLastWrong(given);
    onResult(ok);
  };

  return (
    <form className="fill-blank" onSubmit={submit}>
      <input
        key={lastWrong ?? ''}
        autoFocus
        type="text"
        className={`field-input${solved ? ' is-right' : wrong ? ' is-wrong fx-shake' : ''}`}
        value={text}
        readOnly={solved}
        onChange={(e) => setText(e.target.value)}
        aria-label="Boşluğa gelecek cevap"
        placeholder="Cevabını yaz"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={60}
      />
      {!solved && (
        <button type="submit" className="btn-primary" disabled={text.trim() === '' || wrong}>
          Kontrol et
        </button>
      )}
    </form>
  );
};

interface MatchPairsProps {
  pairs: [string, string][];
  /** İlk yanlış eşte ve bütün çiftler bulununca çağrılır */
  onResult: (correct: boolean) => void;
}

const PAIR_COLORS = ['#0f747e', '#8a5a0b', '#7a3fb0', '#b23a5c', '#2f6b2f', '#3b55a8'];

function shuffledIndexes(n: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** Eşleştirme: soldan ve sağdan birer kutuya dokunulur. Doğru çift renklenir, yanlışta seçim sıfırlanır. */
export const MatchPairs: React.FC<MatchPairsProps> = ({ pairs, onResult }) => {
  const [order] = useState(() => shuffledIndexes(pairs.length));
  const [left, setLeft] = useState<number | null>(null);
  const [right, setRight] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [missed, setMissed] = useState(false);
  /** Son yanlış denenen çift: kısa süre sallanır */
  const [wrongPair, setWrongPair] = useState<[number, number] | null>(null);

  const attempt = (l: number, r: number) => {
    setLeft(null);
    setRight(null);
    // Aynı metin iki satırda geçiyorsa ikisi de doğrudur
    if (pairs[l][1] === pairs[r][1]) {
      const next = [...matched, l];
      setMatched(next);
      setWrongPair(null);
      if (next.length === pairs.length) onResult(true);
    } else {
      setWrongPair([l, r]);
      if (!missed) onResult(false);
      setMissed(true);
    }
  };

  const box = (side: 'l' | 'r', i: number) => {
    const done = matched.includes(i);
    const selected = (side === 'l' ? left : right) === i;
    const shaking = wrongPair !== null && wrongPair[side === 'l' ? 0 : 1] === i;
    const text = pairs[i][side === 'l' ? 0 : 1];
    return (
      <button
        key={`${side}${i}${shaking ? 'x' : ''}`}
        type="button"
        className={`match-box${done ? ' is-done' : ''}${selected ? ' is-selected' : ''}${shaking ? ' is-wrong fx-shake' : ''}`}
        style={done ? { ['--pair' as string]: PAIR_COLORS[i % PAIR_COLORS.length] } : undefined}
        aria-pressed={selected}
        disabled={done}
        onClick={() => {
          setWrongPair(null);
          if (side === 'l') {
            if (right !== null) attempt(i, right);
            else setLeft(selected ? null : i);
          } else if (left !== null) attempt(left, i);
          else setRight(selected ? null : i);
        }}
      >
        <span>{text}</span>
        {done && (
          <span className="match-no">
            <Check size={12} strokeWidth={3} aria-hidden="true" /> {matched.indexOf(i) + 1}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="match">
      <p className="match-help">Soldan bir kutuya, sonra sağdan eşine dokun.</p>
      <div className="match-grid">
        <div role="group" aria-label="Sol sütun">{pairs.map((_, i) => box('l', i))}</div>
        <div role="group" aria-label="Sağ sütun">{order.map((i) => box('r', i))}</div>
      </div>
    </div>
  );
};
