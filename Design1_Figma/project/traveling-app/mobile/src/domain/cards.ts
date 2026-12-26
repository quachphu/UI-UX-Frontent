/** Checks the last digit of a card number. It finds typing mistakes. */
export function validCard(number: string): boolean {
  const d = number.replace(/\D/g, '');
  if (d.length < 12 || d.length > 19) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
    sum += n;
  }
  return sum % 10 === 0;
}

export const cardBrand = (number: string) => {
  const d = number.replace(/\D/g, '');
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  if (/^3[47]/.test(d)) return 'Amex';
  if (/^35/.test(d)) return 'JCB';
  return 'Card';
};

export const groupDigits = (text: string) =>
  text
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(.{4})(?=.)/g, '$1 ');

export const formatEnds = (text: string) => {
  const d = text.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
};

export function validEnds(text: string, today: Date): boolean {
  const m = /^(\d\d) \/ (\d\d)$/.exec(text);
  if (!m) return false;
  const month = Number(m[1]);
  return month >= 1 && month <= 12 && new Date(2000 + Number(m[2]), month, 1) > today;
}
