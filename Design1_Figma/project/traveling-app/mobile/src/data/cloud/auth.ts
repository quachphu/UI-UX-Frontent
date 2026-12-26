export const cloudReady = false;
type R = { ok: boolean; message?: string };
export async function signInWith(_p: 'apple' | 'google'): Promise<R> { return { ok: false }; }
export async function sendCode(_e: string): Promise<R> { return { ok: true }; }
export async function checkCode(_e: string, _c: string): Promise<R & { id?: string; known?: boolean }> { return { ok: true }; }
export async function signOutCloud(): Promise<void> {}
export async function signOutOthers(): Promise<R> { return { ok: true }; }
export async function deleteCloudAccount(): Promise<R> { return { ok: true }; }
