import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ApiError } from '../utils/api';
import { BrandMark } from './BrandMark';

interface AuthScreenProps {
  /** Üstte gösterilecek bilgi (ör. oturum süresi doldu) */
  notice: string | null;
  /** Bu cihazda hesapsız yapılmış çalışma var mı */
  hasGuestProgress: boolean;
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (name: string, email: string, password: string) => Promise<void>;
  onGuest: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ notice, hasGuestProgress, onLogin, onRegister, onGuest }) => {
  const [mode, setMode] = useState<'giris' | 'kayit'>('giris');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      if (mode === 'giris') await onLogin(email, password);
      else await onRegister(name, email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Bir sorun oldu. Yeniden dene.');
      setBusy(false);
    }
  };

  return (
    <div className="welcome auth">
      <div className="welcome-logo">
        <BrandMark species={null} />
      </div>
      <section className="welcome-panel auth-panel">
        <h1 className="font-display">{mode === 'giris' ? 'Hesabına gir' : 'Yeni hesap aç'}</h1>
        <p className="welcome-sub">
          {mode === 'giris'
            ? 'İlerlemen hangi cihazda girersen gir seninle gelir.'
            : hasGuestProgress
              ? 'Bu cihazdaki çalışman yeni hesabına taşınır.'
              : 'Bir dakikada hazır. Aksolotlun seni bekliyor.'}
        </p>
        {notice && <p className="auth-notice">{notice}</p>}

        <div className="auth-tabs" role="group" aria-label="Giriş ya da kayıt">
          {(['giris', 'kayit'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m);
                setError(null);
              }}
            >
              {m === 'giris' ? 'Giriş yap' : 'Kayıt ol'}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="auth-form">
          {mode === 'kayit' && (
            <label>
              Adın
              <input
                className="field-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                minLength={2}
                maxLength={40}
                required
              />
            </label>
          )}
          <label>
            E-posta
            <input
              className="field-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              maxLength={200}
              required
            />
          </label>
          <label>
            Şifre
            <input
              className="field-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'giris' ? 'current-password' : 'new-password'}
              minLength={mode === 'kayit' ? 8 : undefined}
              maxLength={200}
              required
            />
            {mode === 'kayit' && <small>En az 8 karakter. Başka yerde kullandığın şifreyi yazma.</small>}
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? 'Bekle…' : mode === 'giris' ? 'Giriş yap' : 'Hesabı aç'}
            <ArrowRight size={16} />
          </button>
        </form>

        <button type="button" className="auth-guest" onClick={onGuest}>
          Hesapsız devam et
        </button>
        <p className="welcome-note">Hesapsız çalışırsan ilerlemen yalnızca bu cihazda saklanır.</p>
      </section>
    </div>
  );
};
