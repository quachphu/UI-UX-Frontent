import { expect, sample, test } from './app';

const KYOTO = '/trips/kyoto-spring';
const MUSEUM = '/stops/kd4-museum/tickets';

test('a new person signs up and gets an empty home', async ({ phone, page }) => {
  await phone.open('/welcome');
  await phone.press('Continue with email');
  await phone.fill('Email', 'not an email');
  await phone.press('Send me a code');
  await expect(page).toHaveURL(/sign-up\/email/);
  await phone.fill('Email', 'mai@example.com');
  await phone.press('Send me a code');
  await phone.screen('code-input').fill('000000');
  await phone.sees('That code did not match');
  await phone.screen('code-input').fill('418207');
  await expect(page).toHaveURL(/sign-up\/name/);
  await phone.fill('Name', 'Mai');
  await phone.press('Continue');
  await phone.press('Skip for now');
  await phone.press('Not now');
  await expect(phone.screen('home')).toBeVisible();
  expect((await phone.saved()).data.trips).toEqual([]);
});

test('start a trip and let the group vote', async ({ phone, page }) => {
  await sample(phone);
  await phone.open('/trips/new/where');
  await phone.fill('Trip name', 'Test trip');
  await phone.tap('Let the group vote');
  await phone.press('Continue');
  await expect(phone.button('Pick your days')).toBeDisabled();
  await phone.screen('later-month').click();
  const days = page.locator('[data-testid^="day-"]').filter({ visible: true });
  await days.nth(9).click();
  await days.nth(11).click();
  await phone.press('Continue with 3 days');
  await phone.sees('Step 3 of 4');
  await phone.press('Continue');
  await phone.press('Create the trip');
  await phone.sees('Your trip is ready');
  const made = (await phone.saved()).data;
  const trip = made.trips.find((t: { name: string }) => t.name === 'Test trip');
  expect(trip.status).toBe('choosing');
  expect(made.votes.find((v: { tripId: string }) => v.tripId === trip.id).options).toHaveLength(3);
  await phone.press('Open the vote');
  await expect(page).toHaveURL(new RegExp(`${trip.id}/vote`));
  await expect(phone.screen('vote')).toBeVisible();
});

test('every tab opens, and Back goes the way the person came', async ({ phone, page }) => {
  await sample(phone);
  for (const t of ['explore', 'plan', 'chat', 'profile', 'home']) await phone.tab(t);
  await expect(phone.screen('home')).toBeVisible();
  await phone.open(KYOTO);
  await phone.open(`${KYOTO}/day/2`);
  await expect(phone.screen('day')).toBeVisible();
  await phone.back();
  await expect(page).toHaveURL(new RegExp(`${KYOTO}$`));
});

test('swipe goes to the next day and back, and stops at the last day', async ({ phone, page }) => {
  await sample(phone);
  await phone.open(`${KYOTO}/day/2`);
  await expect(phone.screen('day')).toBeVisible();
  await phone.swipe('day', -220);
  await expect(page).toHaveURL(/day\/3/);
  await phone.swipe('day', 220);
  await expect(page).toHaveURL(/day\/2/);
  // Two quick swipes are two pages.
  await phone.swipe('day', -220);
  await page.waitForTimeout(220);
  await phone.swipe('day', 220);
  await page.waitForTimeout(600);
  await expect(page).toHaveURL(/day\/2/);
  await phone.swipe('day', 40);
  await expect(page).toHaveURL(/day\/2/);
  await phone.open(`${KYOTO}/day/5`);
  await phone.swipe('day', -300);
  await expect(page).toHaveURL(/day\/5/);
});

test('drag changes the order of a day', async ({ phone, page }) => {
  await sample(phone);
  await phone.open(`${KYOTO}/day/3/edit`);
  const handles = page.locator('[data-testid^="handle-"]').filter({ visible: true });
  await expect(handles.first()).toBeVisible();
  const before = await handles.evaluateAll((x) => x.map((h) => h.getAttribute('data-testid')));
  const a = (await handles.nth(0).boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(350);
  for (let i = 1; i <= 10; i++) await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2 + i * 9);
  await page.waitForTimeout(200);
  await page.mouse.up();
  await phone.press('Save the new order');
  await phone.sees('The new order is saved for everyone');
  const order = (await phone.saved()).data.stops.filter((s: { dayId: string }) => s.dayId === 'kd3').sort((x: { position: number }, y: { position: number }) => x.position - y.position);
  expect(`handle-${order[1].id}`).toBe(before[0]);
});

test('tickets for everyone: pay, see it in the budget, cancel one', async ({ phone, page }) => {
  await sample(phone);
  await phone.open(`${MUSEUM}?all=1`);
  await phone.press(/^Pay ¥/);
  await phone.sees('Test payment. No real money moves.');
  await phone.screen('pay-now').click();
  await expect(phone.screen('paying')).toBeVisible();
  await expect(phone.screen('ticket')).toBeVisible({ timeout: 15_000 });
  const state = await phone.saved();
  expect(state.checkout).toBeNull();
  expect(state.data.expenses.filter((e: { title: string }) => e.title === 'Museum tickets')).toHaveLength(1);
  await phone.press('Cancel my ticket');
  await phone.press(/^Cancel the ticket|^Yes|^Cancel my ticket/);
  await expect(page).toHaveURL(/refund/);
  await phone.sees('¥1,500 is on the way back');
});

test('an ended card fails with a reason, and another card pays', async ({ phone }) => {
  await sample(phone);
  await phone.open(`${MUSEUM}?cards=1`);
  await phone.tap(/ending in 8210|8210/);
  await phone.press('Use this card');
  await phone.press('Pay ¥1,500');
  await phone.screen('pay-now').click();
  await expect(phone.screen('payment-failed')).toBeVisible({ timeout: 15_000 });
  await phone.sees(/ending in 8210 ended in/);
  await phone.tap(/^Use Visa/);
  await expect(phone.screen('ticket')).toBeVisible({ timeout: 15_000 });
});

test('a payment can be canceled, and nothing changes', async ({ phone }) => {
  await sample(phone);
  await phone.open(MUSEUM);
  await phone.press('Pay ¥1,500');
  await phone.screen('pay-now').click();
  await phone.press('Cancel payment');
  await phone.sees('Payment canceled');
  expect((await phone.saved()).data.tickets.some((t: { stopId: string; personId: string; status: string }) => t.stopId === 'kd4-museum' && t.personId === 'me' && t.status === 'paid')).toBe(false);
  await phone.press('Go back');
  await expect(phone.screen('get-tickets')).toBeVisible();
});

test('closing the app while paying never pays twice', async ({ phone, page }) => {
  await sample(phone);
  await phone.open(MUSEUM);
  await phone.press('Pay ¥1,500');
  await phone.screen('pay-now').click();
  await expect(phone.screen('paying')).toBeVisible();
  await page.reload();
  await expect(phone.screen('ticket').or(phone.text('We are still checking'))).toBeVisible({ timeout: 15_000 });
});

test('pay back by bank', async ({ phone }) => {
  await sample(phone);
  await phone.open('/trips/nikko-autumn/settle');
  await phone.press(/^Pay ¥/);
  await phone.tap(/^Bank account/);
  await phone.press(/^Pay ¥/);
  await phone.screen('pay-now').click();
  await phone.sees(/is on the way$/);
  await phone.press('Done');
  await expect(phone.screen('home')).toBeVisible();
});

test('an expense that is split by person', async ({ phone }) => {
  await sample(phone);
  await phone.open('/expenses/new?trip=kyoto-spring');
  await phone.screen('amount').fill('3000');
  await phone.screen('what').fill('Umbrellas');
  await phone.tap(/^Split between/);
  await phone.tap('By person');
  await expect(phone.screen('sheet')).toBeVisible();
  await phone.press(/^Split between 5/);
  await phone.press('Add expense');
  await expect.poll(async () => (await phone.saved()).data.expenses.some((e: { title: string }) => e.title === 'Umbrellas')).toBe(true);
});

test('a vote in the chat changes the start of the day', async ({ phone }) => {
  await sample(phone);
  await phone.open('/chats/kyoto-spring/vote');
  await phone.press('Start the vote');
  await phone.sees('Write your question');
  await phone.fill('Question', 'When do we start?');
  await phone.fill('Answer 1', '09:00, slow morning');
  await phone.fill('Answer 2', '07:30, early');
  await phone.press('Start the vote');
  await phone.sees('Your vote is in the chat');
  await phone.tap('09:00, slow morning');
  await expect.poll(async () => (await phone.saved()).data.votes.find((v: { question: string }) => v.question === 'When do we start?')?.status, { timeout: 25_000 }).toBe('decided');
});

test('a message shows up in the chat', async ({ phone }) => {
  await sample(phone);
  await phone.open('/chats/kyoto-spring');
  await phone.screen('message').fill('See you at the station');
  await phone.screen('send').click();
  await phone.sees('See you at the station');
});

test('without internet a message waits and is sent later', async ({ phone }) => {
  await sample(phone);
  await phone.open('/help/offline');
  await phone.press('Try it without internet');
  await phone.tab('chat');
  await phone.tap('Kyoto in spring');
  await phone.screen('message').fill('From the tunnel');
  await phone.screen('send').click();
  await phone.sees('Waiting to send');
  await phone.open('/chats/kyoto-spring');
  await expect(phone.text('From the tunnel')).toBeVisible();
  // The app starts online again, so the message leaves.
  await expect(phone.page.getByText('Waiting to send')).toHaveCount(0);
});

test('join with a code: wrong, right, and too old', async ({ phone }) => {
  await sample(phone);
  await phone.open('/join/code');
  await phone.screen('code-input').fill('WRONG2');
  await phone.sees('No trip has this code');
  await phone.screen('code-input').fill('KY0403');
  await expect(phone.screen('invitation')).toBeVisible();
  await phone.press('Join the trip');
  await expect(phone.screen('home')).toBeVisible();
  await phone.open('/join/OLD111');
  await phone.sees('This invite has ended');
});

test('deleting the account needs the word, and empties the phone', async ({ phone }) => {
  await sample(phone);
  await phone.open('/profile/delete');
  await expect(phone.button('Delete my account')).toBeDisabled();
  await phone.screen('confirm-delete').fill('delete');
  await phone.press('Delete my account');
  await expect(phone.screen('welcome')).toBeVisible();
  const s = await phone.saved();
  expect([s.me, s.data.trips.length, s.profile.cards.length]).toEqual([null, 0, 0]);
});

test('a signed out person cannot open a trip by its address', async ({ phone }) => {
  await phone.open(KYOTO);
  await expect(phone.screen('welcome')).toBeVisible();
});

test('main screens @dark', async ({ phone }, info) => {
  await sample(phone);
  for (const [name, path, id] of [
    ['home', '/', 'home'],
    ['trip', KYOTO, 'trip'],
    ['day', `${KYOTO}/day/2`, 'day'],
    ['budget', `${KYOTO}/budget`, 'budget'],
    ['chat', '/chats/kyoto-spring', 'message'],
    ['profile', '/profile', 'profile'],
  ] as const) {
    await phone.open(path);
    await expect(phone.screen(id)).toBeVisible();
    await phone.page.waitForTimeout(500);
    await info.attach(name, { body: await phone.page.screenshot({ path: `test-results/${info.project.name}-${name}.png` }), contentType: 'image/png' });
  }
});
