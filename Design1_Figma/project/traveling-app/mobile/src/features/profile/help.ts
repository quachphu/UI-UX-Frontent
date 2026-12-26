import type { IconName } from '@/design/icon-paths';

export type Topic = { id: string; title: string; detail: string; icon: IconName; lead: string; parts: { title: string; text: string }[]; action: { label: string; icon: IconName; to: 'cards' | 'budget' | 'settings' | 'tickets' } };

/** 12.21 to 12.24 */
export const topics: Topic[] = [
  {
    id: 'payments',
    title: 'Why did my payment fail?',
    detail: 'Cards, limits and banks',
    icon: 'credit-card',
    lead: 'You are never charged for a payment that fails.',
    parts: [
      { title: 'The card ended', text: 'Check the end date and add the new card.' },
      { title: 'The bank asked you to confirm', text: 'Open your bank app, confirm, then pay again.' },
      { title: 'There is a daily limit', text: 'Try another card, or ask a friend to pay and split it.' },
    ],
    action: { label: 'See my cards', icon: 'credit-card', to: 'cards' },
  },
  {
    id: 'split',
    title: 'How do I split a cost by hand?',
    detail: 'Shares and amounts',
    icon: 'users',
    lead: 'Costs are split equally until you change one.',
    parts: [
      { title: 'Open the expense', text: 'Tap it in the budget, then tap the pencil.' },
      { title: 'Choose who shares it', text: 'Take out anyone who did not join.' },
      { title: 'Set the amounts', text: 'Pick By amount and type each share. The total has to match.' },
    ],
    action: { label: 'Open the budget', icon: 'wallet', to: 'budget' },
  },
  {
    id: 'offline',
    title: 'What works without internet?',
    detail: 'Plan, tickets and maps',
    icon: 'wifi-slash',
    lead: 'Save a trip on your phone before you leave.',
    parts: [
      { title: 'Works', text: 'Your plan, tickets, entry codes and maps.' },
      { title: 'Waits for you', text: 'Messages and votes send by themselves later.' },
      { title: 'Needs internet', text: 'Payments, new places and directions with live times.' },
    ],
    action: { label: 'Open trip settings', icon: 'gear', to: 'settings' },
  },
  {
    id: 'refunds',
    title: 'How do refunds work?',
    detail: 'Free cancel and dates',
    icon: 'arrow-counter-clockwise',
    lead: 'Each ticket shows the last day you can cancel for free.',
    parts: [
      { title: 'Before that day', text: 'You get the full price back on the same card.' },
      { title: 'After that day', text: 'The place decides. We show the amount before you cancel.' },
      { title: 'How long it takes', text: 'Banks usually need 3 to 5 days.' },
    ],
    action: { label: 'See my tickets', icon: 'ticket', to: 'tickets' },
  },
];

export const findTopics = (q: string) => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return topics.filter((t) => {
    const text = [t.title, t.detail, t.lead, ...t.parts.flatMap((p) => [p.title, p.text])].join(' ').toLowerCase();
    return words.every((w) => text.includes(w));
  });
};
