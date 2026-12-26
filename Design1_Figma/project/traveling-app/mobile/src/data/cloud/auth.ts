import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { report } from '@/lib/report';
import { cloud, cloudReady } from './client';

export { cloudReady };

type Result = { ok: boolean; message?: string };
export type Provider = 'apple' | 'google';

/** Buttons that work in this build. Each provider first has to be turned on in Supabase. */
export const providers = (process.env.EXPO_PUBLIC_SIGN_IN ?? '')
  .split(',')
  .map((x: string) => x.trim())
  .filter((x: string): x is Provider => x === 'apple' || x === 'google');

const noNet = 'We could not reach the server. Check your internet and try again';

const words = (error: { message: string; status?: number; code?: string }): string => {
  if (error.status === 429 || error.code === 'over_email_send_rate_limit') return 'Too many tries. Wait a few minutes and try again';
  if (!error.status || error.status >= 500) return noNet;
  return 'That did not work. Try again';
};

export async function sendCode(email: string): Promise<Result> {
  if (!cloudReady) return { ok: true };
  const { error } = await cloud().auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  if (error) report(error);
  return error ? { ok: false, message: words(error) } : { ok: true };
}

export async function checkCode(email: string, token: string): Promise<Result & { id?: string; wrong?: boolean }> {
  if (!cloudReady) return { ok: true };
  const { data, error } = await cloud().auth.verifyOtp({ email, token, type: 'email' });
  if (error || !data.user) return { ok: false, wrong: !error || (!!error.status && error.status < 500 && error.status !== 429), message: error ? words(error) : undefined };
  return { ok: true, id: data.user.id };
}

/** Opens the page of Apple or Google. The answer comes back with a code that only this phone can use. */
export async function signInWith(provider: Provider): Promise<Result & { id?: string; email?: string }> {
  if (!cloudReady) return { ok: false };
  try {
    const redirectTo = Linking.createURL('/sign-in');
    const { data, error } = await cloud().auth.signInWithOAuth({ provider, options: { redirectTo, skipBrowserRedirect: true } });
    if (error || !data.url) return { ok: false, message: error ? words(error) : noNet };
    const back = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (back.type !== 'success') return { ok: false };
    const code = new URL(back.url).searchParams.get('code');
    if (!code) return { ok: false, message: 'The sign in was not finished' };
    const done = await cloud().auth.exchangeCodeForSession(code);
    if (done.error || !done.data.user) return { ok: false, message: done.error ? words(done.error) : noNet };
    return { ok: true, id: done.data.user.id, email: done.data.user.email ?? '' };
  } catch (e) {
    report(e);
    return { ok: false, message: noNet };
  }
}

export async function signOutCloud(): Promise<void> {
  if (!cloudReady) return;
  const { error } = await cloud().auth.signOut({ scope: 'local' });
  if (error) report(error);
}

export async function signOutOthers(): Promise<Result> {
  if (!cloudReady) return { ok: true };
  const { error } = await cloud().auth.signOut({ scope: 'others' });
  return { ok: !error };
}

export async function deleteCloudAccount(): Promise<Result> {
  if (!cloudReady) return { ok: true };
  const { error } = await cloud().rpc('delete_account');
  if (error) {
    report(error);
    return { ok: false };
  }
  await signOutCloud();
  return { ok: true };
}
