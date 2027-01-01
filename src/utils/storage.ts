/** İlerlemenin bu cihazdaki kaydı. Hesabı olan öğrencinin kaydı kendi anahtarında durur. */
const GUEST_KEY = 'axostudy_state_v1';
/** Sunucuya henüz gitmemiş değişiklik var işareti */
const PENDING = ':bekleyen';
/** Son giriş yapan hesap: internet yokken de kendi kaydıyla açılsın */
const ACCOUNT_KEY = 'axostudy_hesap';

export const stateKey = (userId: string | null) => (userId ? `${GUEST_KEY}:${userId}` : GUEST_KEY);

export function readState(userId: string | null): string | null {
  try {
    return localStorage.getItem(stateKey(userId));
  } catch {
    return null;
  }
}

export function writeState(userId: string | null, json: string) {
  try {
    localStorage.setItem(stateKey(userId), json);
  } catch {
    // depolama dolu ya da kapalı: oturum boyunca bellekteki kayıtla sürer
  }
}

export function removeState(userId: string | null) {
  localStorage.removeItem(stateKey(userId));
}

export const isPending = (userId: string) => localStorage.getItem(stateKey(userId) + PENDING) === '1';

export function setPending(userId: string, pending: boolean) {
  try {
    if (pending) localStorage.setItem(stateKey(userId) + PENDING, '1');
    else localStorage.removeItem(stateKey(userId) + PENDING);
  } catch {
    // ignore storage quota errors
  }
}

export function readAccount(): { id: string; email: string; name: string } | null {
  try {
    const user = JSON.parse(localStorage.getItem(ACCOUNT_KEY) ?? 'null') as { id?: unknown } | null;
    return typeof user?.id === 'string' ? (user as { id: string; email: string; name: string }) : null;
  } catch {
    return null;
  }
}

export function writeAccount(user: { id: string; email: string; name: string } | null) {
  if (user) localStorage.setItem(ACCOUNT_KEY, JSON.stringify(user));
  else localStorage.removeItem(ACCOUNT_KEY);
}
