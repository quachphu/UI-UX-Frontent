import { cardBrand, formatEnds, groupDigits, validCard, validEnds } from '../cards';
import { validEmail } from '../email';

test('one wrong digit is found', () => {
  expect(validCard('4242 4242 4242 4242')).toBe(true);
  expect(validCard('4242 4242 4242 4243')).toBe(false);
  expect(validCard('4242')).toBe(false);
});

test('the brand comes from the first digits', () => {
  expect(['4242', '5555', '2223', '3782', '3530', '6011'].map(cardBrand)).toEqual(['Visa', 'Mastercard', 'Mastercard', 'Amex', 'JCB', 'Card']);
});

test('typing puts the spaces in', () => {
  expect(groupDigits('42424242x4')).toBe('4242 4242 4');
  expect([formatEnds('0'), formatEnds('08'), formatEnds('082'), formatEnds('08 / 29')]).toEqual(['0', '08', '08 / 2', '08 / 29']);
});

test('a card ends after the last day of its month', () => {
  expect(validEnds('12 / 26', new Date(2026, 11, 31))).toBe(true);
  expect(validEnds('12 / 26', new Date(2027, 0, 2))).toBe(false);
  expect(validEnds('13 / 30', new Date(2026, 0, 1))).toBe(false);
  expect(validEnds('1230', new Date(2026, 0, 1))).toBe(false);
});

test('email addresses', () => {
  expect([' mai@example.com ', 'mai@example', 'mai example.com', '@x.co'].map(validEmail)).toEqual([true, false, false, false]);
});
