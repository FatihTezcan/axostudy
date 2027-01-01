import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, RefreshCw, Trophy } from 'lucide-react';
import { ApiError, api, type LeagueData } from '../utils/api';
import { localDay } from '../utils/classroom';

interface LeagueViewProps {
  /** Oturum açık mı */
  signedIn: boolean;
  /** Sunucu var mı; yoksa giriş de önerilmez */
  online: boolean;
  onSignIn: () => void;
  /** Bekleyen puanı sunucuya gönderir */
  flush: () => Promise<void>;
}

/** Haftalık lig: puan pazartesi sıfırlanır, ilk 3 bir üst lige çıkar. */
export const LeagueView: React.FC<LeagueViewProps> = ({ signedIn, online, onSignIn, flush }) => {
  const [data, setData] = useState<LeagueData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(signedIn);

  const load = useCallback(async () => {
    try {
      await flush();
      setData(await api.league());
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Sıralama açılamadı. Biraz sonra yeniden dene.');
    }
    setLoading(false);
  }, [flush]);

  useEffect(() => {
    // Sıralama sunucudan gelir; durum yanıt gelince güncellenir
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (signedIn) void load();
  }, [signedIn, load]);

  const refresh = () => {
    setLoading(true);
    void load();
  };

  if (!signedIn) {
    return (
      <section className="surface-card league-empty">
        <Trophy size={40} aria-hidden="true" />
        <h1>Haftalık Lig</h1>
        {online ? (
          <>
            <p>Diğer öğrencilerle aynı ligde yarışmak için hesabınla giriş yap. Şimdiye kadarki çalışman yeni hesabına taşınır.</p>
            <button type="button" className="btn-primary" onClick={onSignIn}>
              Giriş yap ya da kayıt ol
            </button>
          </>
        ) : (
          <p>Lig için sunucu bağlantısı gerekiyor. Şu an bağlantı yok; çalışmaya devam edebilirsin, ilerlemen bu cihazda duruyor.</p>
        )}
      </section>
    );
  }

  const daysLeft = data ? Math.round((Date.parse(data.endsOn) - Date.parse(localDay(new Date()))) / 86400000) : 0;
  const top = data ? data.league === data.leagues.length - 1 : false;
  const demotes = data !== null && data.league > 0 && data.size >= data.demoteMinSize;

  return (
    <section className="surface-card league" aria-label="Haftalık lig" aria-busy={loading}>
      <header className="league-head">
        <Trophy size={34} className={`league-cup league-${data?.league ?? 0}`} aria-hidden="true" />
        <div>
          <h1>{data ? data.leagues[data.league] : 'Haftalık Lig'}</h1>
          {data && (
            <p>
              {daysLeft === 0 ? 'Hafta bu gece bitiyor.' : `Haftanın bitmesine ${daysLeft} gün var.`}{' '}
              {top ? 'En üst ligdesin!' : `İlk ${data.promote}, ${data.leagues[data.league + 1]}'e çıkar.`}
            </p>
          )}
        </div>
        <button type="button" className="btn-soft" onClick={refresh} disabled={loading}>
          <RefreshCw size={15} /> Yenile
        </button>
      </header>

      {data && (
        <ol className="league-steps" aria-label="Ligler">
          {data.leagues.map((name, i) => (
            <li key={name} className={i === data.league ? 'is-current' : ''} aria-current={i === data.league || undefined}>
              {name}
            </li>
          ))}
        </ol>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {!data && loading && <p>Sıralama geliyor…</p>}

      {data?.lastWeek && (
        <p className="league-last">
          Geçen hafta {data.leagues[data.lastWeek.league]}'de {data.lastWeek.xp} XP ile {data.lastWeek.rank}. oldun.
        </p>
      )}
      {data && !data.me && <p className="league-last">Bu hafta henüz puanın yok. Bir soru çöz, sıralamaya gir!</p>}

      {data && data.rows.length > 0 && (
        <ol className="league-list">
          {data.rows.map((r) => {
            const up = !top && r.rank <= data.promote;
            const down = demotes && r.rank > data.size - data.promote;
            return (
              <li key={r.rank} className={`${r.me ? 'is-me' : ''}${up ? ' is-up' : ''}`}>
                <span className="league-rank tabular-nums">{r.rank}</span>
                <span className="league-name">
                  {r.me ? `${r.name} (sen)` : r.name}
                  {r.sample && <small>örnek öğrenci</small>}
                </span>
                {up && <ArrowUp size={16} className="league-up" aria-label="Üst lige çıkıyor" />}
                {down && <ArrowDown size={16} className="league-down" aria-label="Alt lige iniyor" />}
                <strong className="tabular-nums">{r.xp} XP</strong>
              </li>
            );
          })}
        </ol>
      )}
      {data?.me && data.me.rank > data.rows.length && (
        <p className="league-last">
          Sen {data.me.rank}. sıradasın · {data.me.xp} XP
        </p>
      )}
    </section>
  );
};
