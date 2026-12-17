import React, { useState } from 'react';
import { Check, Pencil } from 'lucide-react';

interface NameConfirmProps {
  name: string;
  setName: (name: string) => void;
  /** Koyu akvaryum (geniş ekran) ya da açık kart (telefon) */
  tone: 'dark' | 'light';
  onConfirm?: () => void;
}

/** Yumurtadan önce isim: yaz, onayla; onaylanınca selam ve "Değiştir" görünür. */
export const NameConfirm: React.FC<NameConfirmProps> = ({ name, setName, tone, onConfirm }) => {
  const [confirmed, setConfirmed] = useState(() => name.trim().length > 0);
  const trimmed = name.trim();

  if (confirmed && trimmed) {
    return (
      <div className={`name-confirm is-${tone} is-done`}>
        <span className="name-confirm-hello">
          <Check size={16} aria-hidden="true" />
          <span>
            Merhaba, <strong>{trimmed}</strong>!
          </span>
        </span>
        <button type="button" className="name-confirm-edit" onClick={() => setConfirmed(false)}>
          <Pencil size={13} aria-hidden="true" /> Değiştir
        </button>
      </div>
    );
  }

  return (
    <form
      className={`name-confirm is-${tone}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!trimmed) return;
        setName(trimmed);
        setConfirmed(true);
        onConfirm?.();
      }}
    >
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value.slice(0, 24))}
        placeholder="Adın ne?"
        aria-label="Öğrenci adı"
        autoComplete="off"
      />
      <button type="submit" className="btn-primary" disabled={!trimmed}>
        Onayla
      </button>
    </form>
  );
};
