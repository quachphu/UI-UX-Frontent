import type { Id, PayCard, Yen } from '@/domain/types';
import { isOnline } from './network';

export type PayRequest = {
  /** The same key is used for every try of one payment, so a second tap cannot charge twice. */
  key: Id;
  amount: Yen;
  card: PayCard;
  what: string;
};
export type PayResult = { status: 'paid' } | { status: 'failed'; reason: string } | { status: 'unknown' };

/** What a payment partner has to do. The app does not know which partner it is. */
export interface PaymentGateway {
  pay(request: PayRequest): Promise<PayResult>;
  /** Asks for the result of an earlier try. */
  check(key: Id): Promise<PayResult>;
}

export const cardEnded = (card: PayCard, today: Date) => {
  const [m, y] = card.ends.split('/').map((x) => Number(x.trim()));
  return new Date(2000 + y!, m!, 1) <= today;
};

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Test payments. No money moves. A card that has ended fails, and without internet the result stays open. */
class TestGateway implements PaymentGateway {
  private results = new Map<Id, PayResult>();

  async pay({ key, card }: PayRequest): Promise<PayResult> {
    const before = this.results.get(key);
    if (before?.status === 'paid') return before;
    await wait(1600);
    const result: PayResult = !isOnline() ? { status: 'unknown' } : cardEnded(card, new Date()) ? { status: 'failed', reason: `${card.brand} ending in ${card.last4} ended on ${card.ends}.` } : { status: 'paid' };
    this.results.set(key, result.status === 'unknown' ? { status: 'paid' } : result);
    return result;
  }

  async check(key: Id): Promise<PayResult> {
    await wait(700);
    return isOnline() ? (this.results.get(key) ?? { status: 'unknown' }) : { status: 'unknown' };
  }
}

export const gateway: PaymentGateway = new TestGateway();
