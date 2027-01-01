import { useCallback, useEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import type { PlayerState } from '../types';
import { ApiError, api, type AccountUser, type RemoteProgress } from './api';
import { defaultState, loadState, normalizeState } from './playerState';
import { mergeStates } from './progress';
import { isPending, readState, removeState, setPending, writeState } from './storage';

/** Oturum açık hesabın uygulamaya verilen hali. */
export interface Account {
  user: AccountUser;
  /** Sunucudaki kaydın bilinen son sürümü; sunucuya ulaşılamadıysa null */
  version: number | null;
  initial: PlayerState;
}

const firstName = (name: string) => name.trim().split(/\s+/)[0];

const withServerBadges = (state: PlayerState, badges: Record<string, string>): PlayerState =>
  Object.keys(badges).every((id) => state.badges[id]) ? state : { ...state, badges: { ...badges, ...state.badges } };

/** Sunucudaki kaydı getirir; bu cihazda gönderilmemiş değişiklik varsa ikisini birleştirir. */
export async function openAccount(user: AccountUser): Promise<Account> {
  let remote: RemoteProgress;
  try {
    remote = await api.getProgress();
  } catch (e) {
    if (e instanceof ApiError && e.status === 0) return openOffline(user);
    throw e;
  }
  const local = readState(user.id) && isPending(user.id) ? loadState(user.id) : null;
  const server = remote.state ? normalizeState(remote.state) : null;
  const state = local && server ? mergeStates(local, server) : (local ?? server);
  const initial = withServerBadges(state ?? { ...defaultState(), studentName: firstName(user.name) }, remote.badges);
  return { user, version: remote.version, initial };
}

export function openOffline(user: AccountUser): Account {
  const state = readState(user.id) ? loadState(user.id) : { ...defaultState(), studentName: firstName(user.name) };
  return { user, version: null, initial: state };
}

/** Hesap yeni açıldı: bu cihazda hesapsız yapılan çalışma hesaba taşınır. */
export function moveGuestToAccount(user: AccountUser) {
  const guest = loadState(null);
  if (!guest.hatched) return;
  writeState(user.id, JSON.stringify(guest));
  setPending(user.id, true);
  removeState(null);
}

const DELAY = 1500;
const RETRY = 20000;

/**
 * Durumu bu cihaza yazar; hesap açıksa kısa bir bekleyişten sonra sunucuya da gönderir.
 * Başka cihaz arada kaydettiyse iki kayıt birleştirilir. Dönen işlev bekleyeni hemen gönderir.
 */
export function useSavedState(
  account: Account | null,
  state: PlayerState,
  setState: Dispatch<SetStateAction<PlayerState>>,
  onSessionEnd: () => void
): () => Promise<void> {
  const userId = account?.user.id ?? null;
  const latest = useRef('');
  /** Sunucunun bildiği son metin */
  const synced = useRef<string | null>(null);
  const version = useRef(account?.version ?? null);
  const timer = useRef<number | undefined>(undefined);
  const running = useRef<Promise<void> | null>(null);
  const stopped = useRef(false);

  const push = useCallback(
    (keepalive = false): Promise<void> => {
      if (!userId || stopped.current) return Promise.resolve();
      if (running.current) return running.current;
      const again = (ms: number) => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => void push(), ms);
      };
      const send = async () => {
        try {
          if (version.current === null) {
            // Uygulama çevrimdışı açılmıştı: önce sunucudaki kayıtla birleş
            const remote = await api.getProgress();
            version.current = remote.version;
            if (remote.state) {
              const server = normalizeState(remote.state);
              setState((mine) => mergeStates(mine, withServerBadges(server, remote.badges)));
              again(DELAY);
              return;
            }
          }
          const json = latest.current;
          if (json === synced.current) return;
          const saved = await api.putProgress(version.current, json, keepalive && json.length < 60000);
          version.current = saved.version;
          synced.current = json;
          setState((mine) => withServerBadges(mine, saved.badges));
          if (latest.current === json) setPending(userId, false);
          else again(DELAY);
        } catch (e) {
          if (!(e instanceof ApiError)) throw e;
          if (e.status === 409) {
            const remote = e.body as RemoteProgress;
            version.current = remote.version;
            if (remote.state) {
              const server = withServerBadges(normalizeState(remote.state), remote.badges);
              setState((mine) => mergeStates(mine, server));
            }
            again(200);
          } else if (e.status === 401) {
            stopped.current = true;
            onSessionEnd();
          } else {
            again(RETRY);
          }
        }
      };
      running.current = send().finally(() => {
        running.current = null;
      });
      return running.current;
    },
    [userId, setState, onSessionEnd]
  );

  useEffect(() => {
    const json = JSON.stringify(state);
    const first = latest.current === '';
    latest.current = json;
    writeState(userId, json);
    if (!userId) return;
    // Açılışta sunucudan gelen kayıt geri gönderilmez
    if (first && version.current !== null && version.current > 0 && !isPending(userId)) synced.current = json;
    if (json === synced.current) return;
    setPending(userId, true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void push(), DELAY);
  }, [state, userId, push]);

  useEffect(() => {
    if (!userId) return;
    const onHide = () => {
      if (document.visibilityState === 'hidden') void push(true);
    };
    const onOnline = () => void push();
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('online', onOnline);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('online', onOnline);
      window.clearTimeout(timer.current);
    };
  }, [userId, push]);

  return useCallback(async () => {
    if (running.current) await running.current;
    await push();
  }, [push]);
}
