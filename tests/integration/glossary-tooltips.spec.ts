import { test, expect, type Page } from '@playwright/test';

// One short form can mean different things: the note it stands in decides.
const CASES: [track: string, topic: string, note: string, word: string, meaning: string][] = [
  ['power-system-fundamentals', 'uk-grid-codes', 'Key Technical Requirements', 'FSM', 'Frequency Sensitive Mode'],
  ['core', 'sequential-circuits', 'State machines', 'FSM', 'Finite State Machine'],
  ['fundamentals', 'ac-circuits', 'Power factor', 'Q', 'Reactive Power'],
  ['fundamentals', 'ac-circuits', 'Resonance', 'Q', 'Quality Factor'],
  ['power-system-fundamentals', 'load-flow-fundamentals', 'Bus Types', 'PV', 'PV Bus'],
  ['advanced-power-system-analysis', 'n1-security-criteria', 'DC vs AC Contingency Analysis', 'PI', 'Performance Index'],
];

async function openNote(page: Page, track: string, topic: string, note: string) {
  await page.goto(`/roadmaps/${track}/`);
  await page.waitForFunction(() => 'conceptModal' in window && 'conceptData' in window);
  // Signed out, a note is drawn twice: at once, and again when the user's own notes turn out to be empty.
  await page.evaluate(
    ([t, n]) => {
      (window as unknown as { conceptModal: { open(t: string, n: string): void } }).conceptModal.open(t, n);
      document.querySelector('.concept-window-notes')?.setAttribute('data-first-drawing', '');
    },
    [topic, note],
  );
  await page.locator('.concept-window-notes:not([data-first-drawing])').waitFor();
}

async function expectMeaning(page: Page, word: string, meaning: string) {
  const mark = page.locator('.concept-window .glossary-link', { hasText: new RegExp(`^${word}$`) });
  // A picture that loads late moves the word away from the mouse: point at it again
  await expect(async () => {
    await page.mouse.move(0, 0);
    await mark.hover();
    await expect(page.locator('.glossary-tip-header strong')).toHaveText(meaning, { timeout: 2000 });
  }).toPass({ timeout: 20000 });
}

for (const [track, topic, note, word, meaning] of CASES) {
  test(`${word} in "${note}" is ${meaning}`, async ({ page }) => {
    await openNote(page, track, topic, note);
    await expectMeaning(page, word, meaning);
  });
}

test('tooltips still open after an edit is cancelled', async ({ page }) => {
  await openNote(page, 'advanced', 'pid-control', 'P, I, D terms');
  await page.locator('.concept-window-edit').click();
  await page.locator('.concept-notes-cancel').click();
  await expectMeaning(page, 'PID', 'Proportional-Integral-Derivative Controller');
});

test('no page has glossary marks that open nothing', async ({ page }) => {
  for (const path of ['/field-guide/frequency-response/', '/roadmaps/print/core/', '/']) {
    await page.goto(path);
    await expect(page.locator('.glossary-link')).toHaveCount(0);
  }
});
