import { setTryOffline } from '../network';
import { cardEnded, TestGateway } from '../payments';

const good = { id: 'a', brand: 'Visa', last4: '4242', ends: '08 / 99' };
const old = { id: 'b', brand: 'Mastercard', last4: '8210', ends: '11 / 20' };
const ask = (key: string, card = good) => ({ key, amount: 1500, card, what: 'Museum' });

afterEach(() => setTryOffline(false));

test('a good card pays, an ended card says why', async () => {
  const g = new TestGateway(1);
  expect(await g.pay(ask('1'))).toEqual({ status: 'paid' });
  expect(await g.pay(ask('2', old))).toEqual({ status: 'failed', reason: 'Mastercard ending in 8210 ended in Nov 2020.' });
});

test('a second tap is the same payment', async () => {
  const g = new TestGateway(1);
  expect(g.pay(ask('1'))).toBe(g.pay(ask('1')));
});

test('a payment can be stopped only before it is sent', async () => {
  const g = new TestGateway(20);
  const p = g.pay(ask('1'));
  expect(await g.cancel('1')).toBe(true);
  expect(await p).toEqual({ status: 'canceled' });
  await g.pay(ask('2'));
  expect(await g.cancel('2')).toBe(false);
});

test('when the internet drops, the result stays open until we can ask', async () => {
  const g = new TestGateway(1);
  setTryOffline(true);
  expect(await g.pay(ask('1'))).toEqual({ status: 'unknown' });
  expect(await g.check('1')).toEqual({ status: 'unknown' });
  setTryOffline(false);
  expect(await g.check('1')).toEqual({ status: 'paid' });
  expect((await g.check('never')).status).toBe('failed');
});

test('a card works until the end of its month', () => {
  expect(cardEnded({ ...good, ends: '12 / 26' }, new Date(2026, 11, 31))).toBe(false);
  expect(cardEnded({ ...good, ends: '12 / 26' }, new Date(2027, 0, 1))).toBe(true);
});
