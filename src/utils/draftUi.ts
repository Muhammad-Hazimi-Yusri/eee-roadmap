/** What the user sees of their drafts: when the text was last kept, older drafts, and clashing versions. */
import type { DraftSession } from './drafts';

/** "10:32" today, "24 Dec, 10:32" on other days */
export function draftTime(at: number): string {
  const date = new Date(at);
  const time = date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  if (date.toDateString() === new Date().toDateString()) return time;
  return `${date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}, ${time}`;
}

const watched = new Set<() => boolean>();

/** Ask before the page closes, but only while there is text that this device refused to keep. */
export function askBeforeLosing(isAtRisk: () => boolean): void {
  if (watched.size === 0) {
    window.addEventListener('beforeunload', (e) => {
      if ([...watched].some(check => check())) e.preventDefault();
    });
  }
  watched.add(isAtRisk);
}

export function showDraftStatus(el: Element | null, session: DraftSession<unknown>): void {
  if (!el) return;
  el.classList.toggle('draft-status--failed', session.failed);
  if (session.failed) {
    el.textContent = 'Not kept: this browser\'s storage is full or blocked. Save now, or copy your text before closing.';
  } else {
    el.textContent = session.saved ? `Draft kept on this device, ${draftTime(session.saved)}` : '';
  }
}

export interface DraftBarAction {
  label: string;
  run: () => void;
  /** Needs a second click */
  confirm?: string;
}

/** A line of text with buttons. Text is never read as HTML. */
export function draftBar(rows: { text: string; actions: DraftBarAction[] }[]): HTMLElement {
  const bar = document.createElement('div');
  bar.className = 'draft-bar';
  bar.setAttribute('role', 'status');
  for (const row of rows) {
    const line = document.createElement('div');
    line.className = 'draft-bar-row';
    const text = document.createElement('span');
    text.textContent = row.text;
    line.appendChild(text);
    for (const action of row.actions) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn btn--sm btn--outline';
      button.textContent = action.label;
      let asked = !action.confirm;
      button.addEventListener('click', () => {
        if (asked) return action.run();
        asked = true;
        button.textContent = action.confirm!;
      });
      line.appendChild(button);
    }
    bar.appendChild(line);
  }
  return bar;
}

export const NO_ROOM_TO_REPLACE = 'This browser has no room to keep the other version, so nothing was replaced. Use "Keep both", or make room first.';

/** The saved version changed since this text was started. Nothing is written until the user has chosen. */
export function askWhichVersion(what: string, keepBoth: string): Promise<'both' | 'mine' | 'cancel'> {
  return new Promise((resolve) => {
    const modal = document.createElement('div');
    modal.className = 'add-concept-modal';
    modal.setAttribute('role', 'alertdialog');
    modal.setAttribute('aria-label', 'Two versions');
    modal.innerHTML = `
      <div class="add-concept-modal-backdrop"></div>
      <div class="add-concept-modal-content">
        <h3 class="add-concept-modal-title">There is a newer saved version</h3>
        <p class="draft-choice-text"></p>
        <div class="add-concept-modal-actions">
          <button type="button" class="btn btn--sm" data-choice="cancel">Go back</button>
          <button type="button" class="btn btn--sm btn--outline" data-choice="mine">Use mine</button>
          <button type="button" class="btn btn--sm btn--primary" data-choice="both">Keep both</button>
        </div>
      </div>
    `;
    modal.querySelector('.draft-choice-text')!.textContent =
      `${what} was changed in another tab or on another device after you started. `
      + `"Keep both" ${keepBoth}. "Use mine" replaces the saved version; the replaced one is kept as a draft on this device.`;

    const close = (choice: 'both' | 'mine' | 'cancel') => {
      document.removeEventListener('keydown', onKey);
      modal.remove();
      resolve(choice);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close('cancel'); };
    document.addEventListener('keydown', onKey);
    modal.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach(button =>
      button.addEventListener('click', () => close(button.dataset.choice as 'both' | 'mine' | 'cancel')));
    document.body.appendChild(modal);
    modal.querySelector<HTMLButtonElement>('[data-choice="both"]')?.focus();
  });
}
