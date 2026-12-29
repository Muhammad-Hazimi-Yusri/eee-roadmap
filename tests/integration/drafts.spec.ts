// What someone types must survive a closed tab, a second tab, a second device and a full storage.
// Two browser contexts stand for two devices; both talk to one fake Supabase row, through the real client.
import { readFileSync } from 'node:fs';
import { test, expect, type Browser, type BrowserContext, type Page, type Route } from '@playwright/test';

const API = 'https://fakeproject.supabase.co';
const KEY = 'fundamentals/algebra-trig/Complex numbers';

type Row = { user_id?: string; custom_content?: any; progress?: any; updated_at?: string } | null;

class Cloud {
  row: Row = null;
  offline = false;
  /** Runs once, just before the next write arrives */
  beforeWrite: (() => void) | null = null;
  private clock = 0;

  write(values: Record<string, unknown>) {
    this.row = { ...(this.row ?? {}), ...structuredClone(values), updated_at: `2026-01-01T00:00:00.${String(++this.clock).padStart(6, '0')}+00:00` };
  }
  setNote(key: string, text: string) {
    const content = this.row?.custom_content ?? { tracks: {}, concepts: {} };
    this.write({ custom_content: { ...content, conceptNotes: { ...content.conceptNotes, [key]: text } } });
  }
  setTrack(slug: string, track: unknown) {
    const content = this.row?.custom_content ?? { concepts: {}, conceptNotes: {} };
    this.write({ custom_content: { ...content, tracks: { ...content.tracks, [slug]: track } } });
  }
  get notes() { return this.row?.custom_content?.conceptNotes ?? {}; }
  get tracks() { return this.row?.custom_content?.tracks ?? {}; }

  // The part of PostgREST the site uses
  answer = async (route: Route) => {
    const request = route.request();
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    const reply = (status: number, body: unknown) =>
      route.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(body) });
    if (this.offline) return route.abort('internetdisconnected');
    if (request.method() === 'OPTIONS') return reply(200, {});
    if (request.method() === 'GET') {
      return this.row ? reply(200, this.row) : reply(406, { code: 'PGRST116', message: 'no rows', details: '', hint: null });
    }
    const interrupt = this.beforeWrite;
    this.beforeWrite = null;
    interrupt?.();
    const values = request.postDataJSON();
    if (request.method() === 'PATCH') {
      const wanted = new URL(request.url()).searchParams.get('updated_at');
      if (wanted !== `eq.${this.row?.updated_at}`) return reply(200, []);
      this.write(values);
      return reply(200, [{ user_id: 'u1' }]);
    }
    const isUpsert = (await request.headerValue('prefer'))?.includes('merge-duplicates');
    if (this.row && !isUpsert) return reply(409, { code: '23505', message: 'exists', details: '', hint: null });
    this.write(values);
    return reply(201, null);
  };
}

/** A browser of its own, signed in to the fake account */
async function device(browser: Browser, cloud: Cloud | null): Promise<BrowserContext> {
  const context = await browser.newContext();
  if (!cloud) return context;
  await context.route('**/src/lib/supabase.ts*', async route => {
    const response = await route.fetch();
    const body = (await response.text())
      .replaceAll('import.meta.env.PUBLIC_SUPABASE_URL', JSON.stringify(API))
      .replaceAll('import.meta.env.PUBLIC_SUPABASE_ANON_KEY', '"anon"');
    await route.fulfill({ response, body });
  });
  await context.route(`${API}/**`, route => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await context.route(`${API}/rest/v1/user_progress*`, cloud.answer);
  await context.addInitScript(() => {
    if (!location.origin.startsWith('http')) return;
    localStorage.setItem('sb-fakeproject-auth-token', JSON.stringify({
      access_token: 'a.b.c', refresh_token: 'r', token_type: 'bearer', expires_in: 360000,
      expires_at: Math.floor(Date.now() / 1000) + 360000, user: { id: 'u1', email: 'user@example.com' },
    }));
  });
  return context;
}

async function openConcept(context: BrowserContext, name = 'Complex numbers'): Promise<Page> {
  const page = await context.newPage();
  await page.goto('/roadmaps/fundamentals/');
  await page.waitForFunction(() => !!(window as any).conceptModal && !!(window as any).conceptData);
  await page.evaluate(n => (window as any).conceptModal.open('algebra-trig', n), name);
  await expect(page.locator('.concept-window')).toBeVisible();
  return page;
}
async function editNote(context: BrowserContext): Promise<Page> {
  const page = await openConcept(context);
  await page.locator('.concept-window-edit').click();
  await expect(page.locator('.concept-notes-textarea')).toBeVisible();
  return page;
}
const box = (page: Page) => page.locator('.concept-notes-textarea');
const save = (page: Page) => page.locator('.concept-notes-save').click();
const saved = (page: Page) => expect(page.locator('.concept-notes-textarea')).toHaveCount(0);
const draftCount = (page: Page) => page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('eee-draft:')).length);

const track = (title: string, extra: Record<string, unknown> = {}) => ({
  meta: { title, description: 'About it', icon: 'book', featured: false, category: 'custom', order: 999 },
  sections: [
    { id: 'one', title: 'One', items: [{ id: 'ohm', title: 'Ohm', description: '', concepts: [{ type: 'custom', name: 'Law' }] }] },
    { id: 'two', title: 'Two', items: [] },
  ],
  ...extra,
});

test.describe('notes', () => {
  test('closing the tab mid-word keeps the text, and saving clears the draft', async ({ browser }) => {
    const cloud = new Cloud();
    const context = await device(browser, cloud);
    let page = await editNote(context);
    await box(page).pressSequentially('Impedance is a compl');
    await page.close();

    page = await openConcept(context);
    await expect(page.locator('.draft-bar')).toContainText('Unsaved draft from');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(box(page)).toHaveValue('Impedance is a compl');
    await box(page).press('End');
    await box(page).pressSequentially('ex number');
    await save(page);
    await saved(page);
    expect(cloud.notes[KEY]).toBe('Impedance is a complex number');
    expect(await draftCount(page)).toBe(0);
    await expect(page.locator('.draft-bar')).toHaveCount(0);
    await context.close();
  });

  test('Cancel, the window\'s X and a reload keep the text too', async ({ browser }) => {
    const context = await device(browser, new Cloud());
    const page = await editNote(context);
    await box(page).fill('one');
    await page.locator('.concept-notes-cancel').click();
    await expect(page.locator('.draft-bar')).toBeInViewport();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(box(page)).toHaveValue('one');
    await box(page).fill('one two');
    await page.locator('.concept-window-close').click();
    await page.evaluate(() => (window as any).conceptModal.open('algebra-trig', 'Complex numbers'));
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(box(page)).toHaveValue('one two');
    await box(page).fill('one two three');
    await page.reload();
    await page.locator('.draft-bar').getByRole('button', { name: 'Continue' }).click();
    await expect(box(page)).toHaveValue('one two three');
    await context.close();
  });

  test('a draft whose window was closed is pointed out on the next visit', async ({ browser }) => {
    const context = await device(browser, new Cloud());
    let page = await editNote(context);
    await box(page).fill('half a thought');
    await page.locator('.concept-window-close').click();
    await page.close();
    page = await context.newPage();
    await page.goto('/roadmaps/fundamentals/');
    await expect(page.locator('#app-toast')).toContainText('Unsaved note: Complex numbers');
    await context.close();
  });

  test('signed out: the text is kept, and says so', async ({ browser }) => {
    const context = await device(browser, null);
    let page = await editNote(context);
    await box(page).fill('typed signed out');
    await save(page);
    await expect(page.locator('#app-toast')).toContainText('kept on this device');
    await page.close();
    page = await openConcept(context);
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(box(page)).toHaveValue('typed signed out');
    await context.close();
  });

  test('two tabs: neither overwrites the other, and the second save asks', async ({ browser }) => {
    const cloud = new Cloud();
    const context = await device(browser, cloud);
    const one = await editNote(context);
    const two = await editNote(context);
    await box(one).fill('from tab one');
    await box(two).fill('from tab two');
    expect(await draftCount(one)).toBe(2);

    await save(one);
    await saved(one);
    await save(two);
    await expect(two.getByRole('alertdialog')).toContainText('newer saved version');
    expect(cloud.notes[KEY]).toBe('from tab one');
    await two.getByRole('button', { name: 'Keep both' }).click();
    await saved(two);
    expect(cloud.notes[KEY]).toBe('from tab two\n\n---\n\nfrom tab one');
    expect(await draftCount(two)).toBe(0);
    await context.close();
  });

  test('two devices: an old draft is offered, not put over the newer note', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setNote(KEY, 'version 1');
    const laptop = await device(browser, cloud);
    const phone = await device(browser, cloud);
    let page = await editNote(laptop);
    await expect(box(page)).toHaveValue('version 1');
    await box(page).fill('version 1, laptop');
    await page.close();

    const other = await editNote(phone);
    await box(other).fill('version 2, phone');
    await save(other);
    await saved(other);

    page = await editNote(laptop);
    await expect(box(page)).toHaveValue('version 2, phone');
    await expect(page.locator('.draft-bar')).toContainText('started from an older version');
    await page.locator('.draft-bar').getByRole('button', { name: 'Open' }).click();
    await expect(box(page)).toHaveValue('version 1, laptop');
    await save(page);
    await page.getByRole('button', { name: 'Go back' }).click();
    expect(cloud.notes[KEY]).toBe('version 2, phone');
    await save(page);
    await page.getByRole('button', { name: 'Use mine' }).click();
    await saved(page);
    expect(cloud.notes[KEY]).toBe('version 1, laptop');

    // The replaced version can still be found
    await page.locator('.concept-window-edit').click();
    await expect(page.locator('.draft-bar')).toContainText('Version you replaced');
    await page.locator('.draft-bar').getByRole('button', { name: 'Open' }).click();
    await expect(box(page)).toHaveValue('version 2, phone');
    await laptop.close();
    await phone.close();
  });

  test('two devices saving different notes in the same moment keep both', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setNote('x/y/Old', 'old');
    const context = await device(browser, cloud);
    const page = await editNote(context);
    await box(page).fill('mine');
    cloud.beforeWrite = () => cloud.setNote('x/y/Other', 'saved a moment earlier');
    await save(page);
    await saved(page);
    expect(cloud.notes).toEqual({ 'x/y/Old': 'old', 'x/y/Other': 'saved a moment earlier', [KEY]: 'mine' });
    await context.close();
  });

  test('a save that fails keeps the editor and the draft', async ({ browser }) => {
    const cloud = new Cloud();
    const context = await device(browser, cloud);
    const page = await editNote(context);
    await box(page).fill('typed on a train');
    cloud.offline = true;
    await save(page);
    await expect(page.locator('#app-toast')).toContainText('Could not reach your account');
    await expect(box(page)).toHaveValue('typed on a train');
    await expect(box(page)).toBeEditable();
    expect(await draftCount(page)).toBe(1);
    cloud.offline = false;
    await save(page);
    await saved(page);
    expect(cloud.notes[KEY]).toBe('typed on a train');
    await context.close();
  });

  test('a full storage warns, asks before closing, and recovers', async ({ browser }) => {
    const context = await device(browser, new Cloud());
    const page = await editNote(context);
    await box(page).pressSequentially('kept');
    await expect(page.locator('.draft-status')).toContainText('Draft kept on this device');
    await page.evaluate(() => {
      let size = 1024 * 1024;
      for (let i = 0; size >= 1; i++) {
        try { localStorage.setItem(`filler-${i}`, 'x'.repeat(size)); } catch { size = Math.floor(size / 2); }
      }
    });
    await box(page).pressSequentially(' and this is too much');
    await expect(page.locator('.draft-status')).toContainText('Not kept');

    let asked = 0;
    page.on('dialog', dialog => { asked++; void dialog.dismiss(); });
    await page.close({ runBeforeUnload: true });
    await expect.poll(() => asked).toBe(1);

    await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('filler')).forEach(k => localStorage.removeItem(k)));
    await box(page).pressSequentially('!');
    await expect(page.locator('.draft-status')).toContainText('Draft kept on this device');
    await page.close();
    const again = await openConcept(context);
    await again.getByRole('button', { name: 'Continue' }).click();
    await expect(box(again)).toHaveValue('kept and this is too much!');
    await context.close();
  });

  test('a note with HTML in it comes back unchanged', async ({ browser }) => {
    const text = 'a < b &amp; c </textarea> "quoted"';
    const cloud = new Cloud();
    cloud.setNote(KEY, text);
    const context = await device(browser, cloud);
    const page = await editNote(context);
    await expect(box(page)).toHaveValue(text);
    await context.close();
  });

  test('the window still opens at the size of its text', async ({ browser }) => {
    for (const cloud of [null, new Cloud()]) {
      const context = await device(browser, cloud);
      const page = await openConcept(context);
      const size = await page.locator('.concept-window').boundingBox();
      expect(size!.height).toBeGreaterThan(300);
      await context.close();
    }
  });

  test('discarding takes two clicks and brings back the saved note', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setNote(KEY, 'saved');
    const context = await device(browser, cloud);
    let page = await editNote(context);
    await box(page).fill('not wanted');
    await page.close();
    page = await editNote(context);
    await expect(box(page)).toHaveValue('not wanted');
    await page.getByRole('button', { name: 'Discard draft' }).click();
    expect(await draftCount(page)).toBe(1);
    await page.getByRole('button', { name: 'Click again to discard' }).click();
    await expect(box(page)).toHaveValue('saved');
    expect(await draftCount(page)).toBe(0);
    await context.close();
  });
});

test('a tick from another device appears on an open page, so a click there does not switch it off', async ({ browser }) => {
  const cloud = new Cloud();
  const page = await (await device(browser, cloud)).newPage();
  await page.goto('/roadmaps/fundamentals/');
  await page.waitForSelector('body[data-js-ready="true"]');
  await page.waitForLoadState('networkidle');
  const pill = (name: string) => page.locator(`[data-node-id="algebra-trig"] .concept-pill[data-concept="${name}"]`);
  await page.locator('[data-node-id="algebra-trig"] .node-button').press('Enter');
  cloud.write({ progress: { complete: ['algebra-trig:Complex numbers'], important: [] } });
  await pill('Trig identities').dblclick();
  await expect(pill('Complex numbers')).toHaveClass(/concept-pill--completed/);
  await expect.poll(() => [...cloud.row!.progress.complete].sort()).toEqual(['algebra-trig:Complex numbers', 'algebra-trig:Trig identities']);
});

test.describe('custom tracks', () => {
  // The version of 0.28.1 kept the notes from its track editor inside the track
  test('notes that an earlier version saved inside a track are shown, exported and kept', async ({ browser }) => {
    const cloud = new Cloud();
    const old = track('Mine');
    Object.assign(old.sections[0]!.items[0]!.concepts[0]!, { notes: 'twenty minutes of work' });
    cloud.setTrack('mine', old);
    const page = await (await device(browser, cloud)).newPage();
    await page.goto('/roadmaps/custom/?track=mine');
    await page.waitForSelector('body[data-js-ready="true"]');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => (window as any).conceptModal.open('ohm', 'Law'));
    await expect(page.locator('.concept-window-body')).toContainText('twenty minutes of work');

    const download = page.waitForEvent('download');
    await page.locator('#export-track-btn').press('Enter');
    const file = readFileSync(await (await download).path(), 'utf8');
    expect(file).toContain('twenty minutes of work');
    expect(JSON.stringify(cloud.row)).toContain('twenty minutes of work');
  });

  const open = async (context: BrowserContext, query: string) => {
    const page = await context.newPage();
    await page.goto(`/roadmaps/custom/${query}`);
    return page;
  };
  const title = (page: Page) => page.locator('#track-title');
  const sectionTitle = (page: Page, i: number) => page.locator('.editor-section-title').nth(i);

  test('a new track survives a closed tab and is offered on the roadmaps page', async ({ browser }) => {
    const cloud = new Cloud();
    const context = await device(browser, cloud);
    let page = await open(context, '?new=true');
    await title(page).pressSequentially('Power "Elec"');
    await page.locator('#track-description').fill('About switching');
    await page.locator('#add-section-btn').click();
    await sectionTitle(page, 0).pressSequentially('Conver');
    await page.close();

    page = await context.newPage();
    await page.goto('/roadmaps/');
    const card = page.locator('.custom-track-card', { hasText: 'DRAFT' });
    await expect(card).toContainText('Power "Elec"');
    await card.click();
    await expect(title(page)).toHaveValue('Power "Elec"');
    await expect(sectionTitle(page, 0)).toHaveValue('Conver');
    await page.locator('#save-track-btn').click();
    await page.waitForURL(/track=power-elec$/);
    expect(cloud.tracks['power-elec'].sections[0].title).toBe('Conver');
    expect(await draftCount(page)).toBe(0);
    await context.close();
  });

  test('a reload brings back everything, also what was half-typed', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setTrack('mine', track('Mine'));
    const context = await device(browser, cloud);
    const page = await open(context, '?track=mine&edit=true');
    await page.locator('.editor-concept-pill').first().click();
    await page.locator('.concept-notes-textarea').pressSequentially('V equals I');
    await page.locator('.editor-concept-input').first().pressSequentially('Kirchh');
    await page.locator('.editor-resource-label').first().pressSequentially('Book');
    await page.locator('#track-order').fill('7');
    await page.locator('.add-topic-btn').first().click(); // draws the whole form again
    await expect(page.locator('.editor-concept-input').first()).toHaveValue('Kirchh');
    await page.reload();
    await expect(page.locator('.editor-concept-input').first()).toHaveValue('Kirchh');
    await expect(page.locator('.editor-resource-label').first()).toHaveValue('Book');
    await expect(page.locator('#track-order')).toHaveValue('7');
    await expect(page.locator('.editor-topic')).toHaveCount(2);
    await page.locator('.editor-concept-pill').first().click();
    await expect(page.locator('.concept-notes-textarea')).toHaveValue('V equals I');
    expect(cloud.tracks.mine.meta.order).toBe(999);
    await context.close();
  });

  test('Cancel keeps the changes and the track page offers them', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setTrack('mine', track('Mine'));
    const context = await device(browser, cloud);
    const page = await open(context, '?track=mine&edit=true');
    await sectionTitle(page, 0).fill('Changed');
    await page.locator('#cancel-edit-btn').click();
    await page.waitForURL(/track=mine$/);
    await page.getByRole('button', { name: 'Continue editing' }).click();
    await expect(sectionTitle(page, 0)).toHaveValue('Changed');
    await context.close();
  });

  test('two devices: the older edit does not overwrite the newer track', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setTrack('mine', track('Mine'));
    cloud.setNote('mine/ohm/Law', 'a note');
    const context = await device(browser, cloud);
    const page = await open(context, '?track=mine&edit=true');
    await sectionTitle(page, 0).fill('From the laptop');
    cloud.setTrack('mine', track('Mine', { sections: [{ id: 'one', title: 'From the phone', items: [] }] }));
    await page.locator('#save-track-btn').click();
    await expect(page.getByRole('alertdialog')).toContainText('newer saved version');
    expect(cloud.tracks.mine.sections[0].title).toBe('From the phone');
    await page.getByRole('button', { name: 'Keep both' }).click();
    await page.waitForURL(/track=mine-my-copy$/);
    expect(cloud.tracks.mine.sections[0].title).toBe('From the phone');
    expect(cloud.tracks['mine-my-copy'].sections[0].title).toBe('From the laptop');
    expect(cloud.notes).toMatchObject({ 'mine/ohm/Law': 'a note', 'mine-my-copy/ohm/Law': 'a note' });
    await context.close();
  });

  test('offline, an unsaved edit can still be opened', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setTrack('mine', track('Mine'));
    const context = await device(browser, cloud);
    let page = await open(context, '?track=mine&edit=true');
    await sectionTitle(page, 0).fill('Before the tunnel');
    await page.close();
    cloud.offline = true;
    page = await open(context, '?track=mine&edit=true');
    await expect(sectionTitle(page, 0)).toHaveValue('Before the tunnel');
    await page.locator('#save-track-btn').click();
    await expect(page.locator('#app-toast')).toContainText('Could not reach your account');
    cloud.offline = false;
    await page.locator('#save-track-btn').click();
    await page.waitForURL(/track=mine$/);
    expect(cloud.tracks.mine.sections[0].title).toBe('Before the tunnel');
    await context.close();
  });

  test('new titles keep the notes: the address and the topic ids stay', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setTrack('mine', track('Mine'));
    cloud.setNote('mine/ohm/Law', 'a note');
    const context = await device(browser, cloud);
    const page = await open(context, '?track=mine&edit=true');
    await title(page).fill('A better name');
    await page.locator('.editor-topic-title').first().fill('Resistance');
    await page.locator('#save-track-btn').click();
    await page.waitForURL(/track=mine$/);
    expect(cloud.tracks.mine.meta.title).toBe('A better name');
    expect(cloud.tracks.mine.sections[0].items[0]).toMatchObject({ id: 'ohm', title: 'Resistance' });
    await expect(page.locator('#track-header')).toContainText('A better name');
    await context.close();
  });

  test('after dragging a section, typing changes the section you type in', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setTrack('mine', track('Mine'));
    const context = await device(browser, cloud);
    const page = await open(context, '?track=mine&edit=true');
    await page.setViewportSize({ width: 1280, height: 1800 });
    const handle = await page.locator('.editor-section-header .drag-handle').first().boundingBox();
    const last = await page.locator('.editor-section').nth(1).boundingBox();
    await page.mouse.move(handle!.x + 5, handle!.y + 5);
    await page.mouse.down();
    await page.mouse.move(handle!.x + 5, handle!.y + 40, { steps: 5 });
    await page.mouse.move(handle!.x + 5, last!.y + last!.height - 5, { steps: 15 });
    await page.mouse.up();
    await expect(sectionTitle(page, 0)).toHaveValue('Two');
    await sectionTitle(page, 0).fill('Two, edited');
    await page.reload();
    await expect(sectionTitle(page, 0)).toHaveValue('Two, edited');
    await expect(sectionTitle(page, 1)).toHaveValue('One');
    await context.close();
  });

  test('an imported file survives a reload before it is saved', async ({ browser }) => {
    const cloud = new Cloud();
    const context = await device(browser, cloud);
    const page = await context.newPage();
    await page.goto('/roadmaps/');
    await page.evaluate(data => sessionStorage.setItem('eee-import-track', JSON.stringify(data)),
      { ...track('From a file'), conceptNotes: { 'elsewhere/ohm/Law': 'came along' } });
    await page.goto('/roadmaps/custom/?import=true');
    await expect(title(page)).toHaveValue('From a file');
    await page.reload();
    await expect(title(page)).toHaveValue('From a file');
    await page.locator('#save-track-btn').click();
    await page.waitForURL(/track=from-a-file$/);
    expect(cloud.notes).toEqual({ 'from-a-file/ohm/Law': 'came along' });
    await context.close();
  });

  const saveTrack = async (page: Page, slug: string) => {
    await page.locator('#save-track-btn').click();
    await page.waitForURL(new RegExp(`track=${slug}$`));
  };
  const openWindow = async (page: Page, topic: string, concept: string) => {
    await page.waitForFunction(() => !!(window as any).conceptModal && !!(window as any).trackSlug);
    await page.evaluate(([t, c]) => (window as any).conceptModal.open(t, c), [topic, concept]);
    await expect(page.locator('.concept-window')).toBeVisible();
  };

  test('a track called like an official one gets its own address, and deleting either way spares the official notes', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setNote(KEY, 'a month of notes');
    const context = await device(browser, cloud);
    const page = await open(context, '?new=true');
    await title(page).fill('Fundamentals');
    await page.locator('#track-description').fill('Mine');
    await saveTrack(page, 'fundamentals-2');
    await page.locator('#delete-track-btn').press('Enter');
    await page.locator('.delete-confirm').press('Enter');
    await page.waitForURL(/roadmaps\/$/);
    expect(cloud.tracks).toEqual({});
    expect(cloud.notes).toEqual({ [KEY]: 'a month of notes' });

    // One that an earlier version saved under the official address
    cloud.setTrack('fundamentals', track('Fundamentals'));
    cloud.setNote('fundamentals/ohm/Law', 'on a topic that both could have');
    await page.goto('/roadmaps/custom/?track=fundamentals');
    await page.locator('#delete-track-btn').press('Enter');
    await page.locator('.delete-confirm').press('Enter');
    await page.waitForURL(/roadmaps\/$/);
    expect(cloud.tracks).toEqual({});
    expect(cloud.notes).toEqual({ [KEY]: 'a month of notes', 'fundamentals/ohm/Law': 'on a topic that both could have' });
    await context.close();
  });

  test('two topics with the same title have a note each', async ({ browser }) => {
    const cloud = new Cloud();
    const context = await device(browser, cloud);
    const page = await open(context, '?new=true');
    await title(page).fill('Circuits');
    await page.locator('#track-description').fill('About');
    for (const [i, name] of ['DC', 'AC'].entries()) {
      await page.locator('#add-section-btn').click();
      await sectionTitle(page, i).fill(name);
      await page.locator('.add-topic-btn').nth(i).click();
      await page.locator('.editor-topic-title').nth(i).fill('Exercises');
      await page.locator('.editor-concept-input').nth(i).fill('Results');
      await page.locator('.editor-concept-input').nth(i).press('Enter');
      await page.locator('.editor-concept-pill').nth(i).click();
      await box(page).fill(`${name} results`);
      await page.locator('.concept-notes-save').click();
    }
    await saveTrack(page, 'circuits');
    const topics = cloud.tracks.circuits.sections.map((s: any) => s.items[0]);
    expect(topics.map((t: any) => [t.id, t.concepts])).toEqual([
      ['exercises', [{ name: 'Results' }]], ['exercises-2', [{ name: 'Results' }]],
    ]);
    expect(cloud.notes).toEqual({ 'circuits/exercises/Results': 'DC results', 'circuits/exercises-2/Results': 'AC results' });
    await context.close();
  });

  test('a note from the track editor is in the window\'s edit box, and the other way round', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setTrack('mine', track('Mine'));
    const context = await device(browser, cloud);
    const page = await open(context, '?track=mine&edit=true');
    await page.locator('.editor-concept-pill').first().click();
    await box(page).fill('written in the editor');
    await page.locator('.concept-notes-save').press('Enter');
    await saveTrack(page, 'mine');

    await openWindow(page, 'ohm', 'Law');
    await page.locator('.concept-window-edit').press('Enter');
    await expect(page.locator('.concept-window .concept-notes-textarea')).toHaveValue('written in the editor');
    await page.locator('.concept-window .concept-notes-textarea').fill('written in the editor, and more in the window');
    await page.locator('.concept-window .concept-notes-save').press('Enter');
    await expect(page.locator('.concept-window .concept-notes-textarea')).toHaveCount(0);

    await page.goto('/roadmaps/custom/?track=mine&edit=true');
    await page.locator('.editor-concept-pill').first().click();
    await expect(page.locator('#editor-form .concept-notes-textarea')).toHaveValue('written in the editor, and more in the window');
    await context.close();
  });

  test('notes from the Preview of a new track stay with that track, also one still being typed', async ({ browser }) => {
    const cloud = new Cloud();
    const context = await device(browser, cloud);
    const start = async (name: string, topic: string) => {
      const page = await open(context, '?new=true');
      await title(page).fill(name);
      await page.locator('#track-description').fill('About');
      await page.locator('#add-section-btn').click();
      await page.locator('.add-topic-btn').click();
      await page.locator('.editor-topic-title').fill(topic);
      await page.locator('.editor-concept-input').fill('Series');
      await page.locator('.editor-concept-input').press('Enter');
      return page;
    };
    const signals = await start('Signals', 'Fourier');
    await signals.locator('#preview-toggle-btn').click();
    await openWindow(signals, 'fourier', 'Series');
    await signals.locator('.concept-window-edit').click();
    await box(signals).fill('about Fourier');
    await save(signals);
    await saved(signals);

    const other = await start('Shopping', 'Fourier');
    await saveTrack(other, 'shopping');
    expect(Object.keys(cloud.notes).filter(key => key.startsWith('shopping/'))).toEqual([]);

    await signals.locator('.concept-window-edit').click();
    await box(signals).fill('about Fourier, half a sent');
    await signals.locator('#edit-toggle-btn').click();
    await signals.locator('.editor-topic-title').fill('Fourier analysis');
    await saveTrack(signals, 'signals');
    expect(cloud.notes).toEqual({ 'signals/fourier/Series': 'about Fourier' });
    await openWindow(signals, 'fourier', 'Series');
    await expect(signals.locator('.draft-bar')).toContainText('Unsaved draft from');
    await context.close();
  });

  test('what a cross took out can be put back, also after a reload', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setTrack('mine', track('Mine'));
    const context = await device(browser, cloud);
    const page = await open(context, '?track=mine&edit=true');
    await page.locator('.remove-section-btn').first().press('Enter');
    await expect(sectionTitle(page, 0)).toHaveValue('Two');
    await page.locator('#app-toast').getByRole('button', { name: 'Undo' }).press('Enter');
    await expect(sectionTitle(page, 0)).toHaveValue('One');

    await page.locator('.remove-concept-btn').first().press('Enter');
    await page.locator('.remove-topic-btn').first().press('Enter');
    await page.locator('.remove-section-btn').first().press('Enter');
    await page.reload();
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Put back' }).press('Enter');
    await expect(page.getByRole('button', { name: 'Put back' })).toHaveCount(0);
    await saveTrack(page, 'mine');
    expect(cloud.tracks.mine).toEqual(track('Mine'));
    await context.close();
  });

  test('Cancel in the note box asks before it drops a change', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setTrack('mine', track('Mine'));
    const context = await device(browser, cloud);
    const page = await open(context, '?track=mine&edit=true');
    await page.locator('.editor-concept-pill').first().click();
    await box(page).fill('long text');
    await page.locator('.concept-notes-cancel').press('Enter');
    await expect(box(page)).toHaveValue('long text');
    await page.locator('.concept-notes-cancel').press('Enter');
    await expect(box(page)).toHaveCount(0);
    await context.close();
  });

  test('Save takes what was typed but not added, and stops at half a link', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setTrack('mine', track('Mine'));
    const context = await device(browser, cloud);
    const page = await open(context, '?track=mine&edit=true');
    await page.locator('.editor-concept-input').first().fill('Kirchhoff');
    await page.locator('.editor-resource-label').first().fill('Lecture 3');
    await page.locator('#save-track-btn').click();
    await expect(page.locator('#app-toast')).toContainText('needs both');
    await page.locator('.editor-resource-url').first().fill('https://example.org/3');
    await saveTrack(page, 'mine');
    const topic = cloud.tracks.mine.sections[0].items[0];
    expect(topic.concepts.map((c: { name: string }) => c.name)).toEqual(['Law', 'Kirchhoff']);
    expect(topic.resources).toEqual([{ label: 'Lecture 3', url: 'https://example.org/3' }]);
    await context.close();
  });

  test('each track has its own ticks, starting from the ones it showed before', async ({ browser }) => {
    const cloud = new Cloud();
    cloud.setTrack('one', track('One'));
    cloud.setTrack('two', track('Two'));
    const context = await device(browser, cloud);
    await context.addInitScript(() => {
      if (location.origin.startsWith('http') && !localStorage.getItem('eee-progress-v2')) {
        localStorage.setItem('eee-progress-v2', JSON.stringify({ complete: ['ohm:Law'], important: [] }));
      }
    });
    const pill = (page: Page) => page.locator('.concept-pill[data-concept="Law"]');
    const one = await open(context, '?track=one');
    await expect(pill(one)).toHaveClass(/concept-pill--completed/);
    const two = await open(context, '?track=two');
    await expect(pill(two)).toHaveClass(/concept-pill--completed/);
    await two.locator('.node-button').first().click();
    await pill(two).dblclick();
    await expect(pill(two)).not.toHaveClass(/concept-pill--completed/);
    await one.reload();
    await expect(pill(one)).toHaveClass(/concept-pill--completed/);
    await context.close();
  });
});
