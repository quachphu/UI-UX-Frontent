import { router, type Href } from 'expo-router';

export type TabName = 'home' | 'explore' | 'plan' | 'chat' | 'profile';
const tabHref: Record<TabName, Href> = { home: '/', explore: '/explore', plan: '/plan', chat: '/chat', profile: '/profile' };

/** A tab starts a new history: everything above the tabs is closed first. */
export function openTab(name: TabName) {
  if (router.canDismiss()) router.dismissAll();
  router.navigate(tabHref[name]);
}

/** Back goes to the screen the person came from. Without a history it uses the fallback. */
export function goBack(fallback: string = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback as Href);
}

/** Closes finished forms: goes back to a screen that is already open, or opens it. */
export const backTo = (href: string) => router.dismissTo(href as Href);
export const go = (href: string) => router.push(href as Href);
export const swap = (href: string) => router.replace(href as Href);
