// Volatile one-time handoff between client pages. No URL, cookie, sessionStorage,
// localStorage or server log ever receives the access grant from navigation.
let pending: { ref: string; access: string; expires: number } | null = null;

export function handoffReceiptAccess(ref: string, access: string) {
  const entry = { ref, access, expires: Date.now() + 60_000 };
  pending = entry;
  setTimeout(() => { if (pending === entry) pending = null; }, 60_000);
}

export function takeReceiptAccess(ref: string): string | null {
  const entry = pending;
  pending = null;
  return entry && entry.ref === ref && entry.expires > Date.now() ? entry.access : null;
}
