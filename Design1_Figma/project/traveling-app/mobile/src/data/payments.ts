import { Platform } from 'react-native';

import { months } from '@/domain/dates';
import type { Id, PayCard, Yen } from '@/domain/types';
import { isOnline } from './network';

export type PayRequest = {
  /** The same key is used for every try of one payment, so a second tap cannot charge twice. */
  key: Id;
  amount: Yen;
  card: PayCard;
  what: string;
};
export type PayResult = { status: 'paid' } | { status: 'failed'; reason: string } | { status: 'canceled' } | { status: 'unknown' };

/** What a payment partner has to do. The app does not know which partner it is. */
export interface PaymentGateway {
  pay(request: PayRequest): Promise<PayResult>;
  /** Asks for the result of an earlier try. */
  check(key: Id): Promise<PayResult>;
  /** Stops a payment. False when it was already sent. */
  cancel(key: Id): Promise<boolean>;
  /** True when no real money moves. */
  test: boolean;
}

export const appleCard: PayCard = { id: 'phone', brand: Platform.OS === 'android' ? 'Google Pay' : 'Apple Pay', last4: '', ends: '12 / 99' };
export const cardName = (card: PayCard) => (card.last4 ? `${card.brand} ending in ${card.last4}` : card.brand);
export const cardEnds = (card: PayCard) => {
  const [m, y] = card.ends.split('/').map((x) => x.trim());
  return `${months[Number(m) - 1]?.slice(0, 3) ?? ''} 20${y}`;
};

export const cardEnded = (card: PayCard, today: Date) => {
  const [m, y] = card.ends.split('/').map((x) => Number(x.trim()));
  return new Date(2000 + y!, m!, 1) <= today;
};

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Test payments. No money moves. A card that has ended fails, and without internet the result stays open. */
export class TestGateway implements PaymentGateway {
  readonly test = true;
  private running = new Map<Id, Promise<PayResult>>();
  private results = new Map<Id, PayResult>();
  private stopped = new Set<Id>();

  constructor(private readonly delay = 1600) {}

  pay(request: PayRequest): Promise<PayResult> {
    const same = this.running.get(request.key);
    if (same) return same;
    const run = this.charge(request);
    this.running.set(request.key, run);
    return run;
  }

  private async charge({ key, card }: PayRequest): Promise<PayResult> {
    await wait(this.delay);
    if (this.stopped.has(key)) return { status: 'canceled' };
    const online = isOnline();
    const result: PayResult = cardEnded(card, new Date()) ? { status: 'failed', reason: `${cardName(card)} ended in ${cardEnds(card)}.` } : { status: 'paid' };
    this.results.set(key, result);
    return online ? result : { status: 'unknown' };
  }

  async check(key: Id): Promise<PayResult> {
    await wait(this.delay / 2);
    if (!isOnline()) return { status: 'unknown' };
    return this.results.get(key) ?? { status: 'failed', reason: 'The payment never arrived.' };
  }

  async cancel(key: Id): Promise<boolean> {
    if (this.results.has(key)) return false;
    this.stopped.add(key);
    return true;
  }
}

export const gateway: PaymentGateway = new TestGateway();
