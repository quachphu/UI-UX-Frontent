import { expect, test as base, type Page } from '@playwright/test';

/** One phone. Screens under the open one stay in the page, so every step looks at the top one. */
export class Phone {
  constructor(readonly page: Page) {}
  screen = (id: string) => this.page.getByTestId(id).filter({ visible: true }).last();
  text = (t: string | RegExp) =>
    this.page
      .getByText(t, { exact: typeof t === 'string' })
      .filter({ visible: true })
      .last();
  button = (name: string | RegExp) =>
    this.page
      .getByRole('button', { name, exact: typeof name === 'string' })
      .filter({ visible: true })
      .last();
  tap = (t: string | RegExp) => this.text(t).click();
  press = (name: string | RegExp) => this.button(name).click();
  sees = (t: string | RegExp) => expect(this.text(t)).toBeVisible();
  /** Several screens have the same bar. Only the top one can be touched. */
  async tab(name: string) {
    await expect
      .poll(() =>
        this.page.evaluate((id) => {
          for (const el of document.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`)) {
            const r = el.getBoundingClientRect();
            if (r.width && el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) return (el.click(), true);
          }
          return false;
        }, `tab-${name}`),
      )
      .toBe(true);
  }
  back = () => this.page.getByTestId('back').filter({ visible: true }).last().click();
  fill = (label: string, value: string) => this.page.getByLabel(label, { exact: true }).filter({ visible: true }).last().fill(value);
  open = (path: string) => this.page.goto(path);
  /** What the app keeps on the phone. */
  saved = () => this.page.evaluate(() => JSON.parse(Object.entries(localStorage).find(([k]) => k.includes('tomotabi'))?.[1] ?? '{}').state);
  async swipe(id: string, dx: number) {
    const box = (await this.screen(id).boundingBox())!;
    const [x, y] = [box.x + box.width / 2 - dx / 2, box.y + Math.min(box.height, 700) / 2];
    await this.page.mouse.move(x, y);
    await this.page.mouse.down();
    for (let i = 1; i <= 8; i++) await this.page.mouse.move(x + (dx * i) / 8, y);
    await this.page.mouse.up();
  }
}

export const test = base.extend<{ phone: Phone; errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
      await use(errors);
      expect(errors, 'errors in the page').toEqual([]);
    },
    { auto: true },
  ],
  phone: async ({ page }, use) => use(new Phone(page)),
});

/** Signs in with the sample trips. */
export async function sample(phone: Phone) {
  await phone.open('/welcome');
  await phone.press('Continue with Google');
  await expect(phone.screen('home')).toBeVisible();
}
export { expect };
