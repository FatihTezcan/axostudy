import type { PlayerState, SubjectId } from '../types';

/**
 * Sunucu (server/) ile konuşan tek yer. Sunucu yoksa (ör. GitHub Pages yayını) uygulama
 * hesapsız çalışır ve ilerleme yalnızca bu cihazda durur.
 */
const BASE = 'api';

export interface AccountUser {
  id: string;
  email: string;
  name: string;
}

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

const OFFLINE = 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip yeniden dene.';

async function request<T>(method: string, path: string, body?: unknown, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
      ...init,
    });
  } catch {
    throw new ApiError(0, OFFLINE);
  }
  // Statik yayında /api yoktur ve HTML sayfası döner
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data: unknown = isJson ? await res.json().catch(() => null) : null;
  if (!res.ok || data === null) {
    const message = (data as { error?: string } | null)?.error;
    throw new ApiError(data === null ? 0 : res.status, message ?? OFFLINE, data);
  }
  return data as T;
}

export interface RemoteProgress {
  version: number;
  state: PlayerState | null;
  badges: Record<string, string>;
}

export interface LeagueData {
  league: number;
  leagues: string[];
  promote: number;
  demoteMinSize: number;
  endsOn: string;
  size: number;
  rows: { rank: number; name: string; xp: number; me: boolean; sample: boolean }[];
  me: { rank: number; xp: number } | null;
  lastWeek: { league: number; xp: number; rank: number } | null;
}

export interface PlanWeek {
  week: number;
  topics: { topicId: string; unitId: string; subject: SubjectId; title: string }[];
}

export const api = {
  me: () => request<{ user: AccountUser | null }>('GET', 'auth/me', undefined, { signal: AbortSignal.timeout(4000) }),
  login: (email: string, password: string) => request<{ user: AccountUser }>('POST', 'auth/login', { email, password }),
  register: (name: string, email: string, password: string) =>
    request<{ user: AccountUser }>('POST', 'auth/register', { name, email, password }),
  logout: () => request<{ ok: true }>('POST', 'auth/logout', {}),
  getProgress: () => request<RemoteProgress>('GET', 'progress'),
  /** `stateJson` önceden metne çevrilmiş durumdur: aynı metin yerel kayıtla karşılaştırılır. */
  putProgress: (version: number, stateJson: string, keepalive = false) =>
    request<{ version: number; badges: Record<string, string> }>('PUT', 'progress', `{"version":${version},"state":${stateJson}}`, { keepalive }),
  league: () => request<LeagueData>('GET', 'league'),
  curriculum: () => request<PlanWeek[]>('GET', 'curriculum'),
};
