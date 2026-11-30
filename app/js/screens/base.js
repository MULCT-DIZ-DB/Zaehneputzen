// @ts-check
/**
 * Shared screen building blocks (DRY): section with optional header and back button.
 * @module screens/base
 */
import { TEXT, EMOJI } from '../config.js';
import { el } from '../dom.js';
import { icon } from '../art.js';

/** @typedef {import('../storage.js').State} State */

/**
 * @typedef {Object} AppContext
 * @property {() => State} getState Current state.
 * @property {(s: State) => void} setState Replaces and saves the state (in developer mode only editable fields).
 * @property {() => State} getSavedState Real saved state of the active child (ignores the developer-mode view).
 * @property {import('../family.js').Family} family All children on this device (switch, add, remove).
 * @property {() => boolean} isDevMode True while developer mode is on (entered once, then on for 1 hour, also across app restarts).
 * @property {(on: boolean) => void} setDevMode Switches developer mode.
 * @property {(name: string, data?: any) => void} show Switches the screen.
 * @property {() => void} refreshPlayBadge Updates the play-time badge in the corner.
 * @property {boolean} fast Debug fast mode (`?schnell=1`).
 * @property {import('../music.js').Music} music Sound.
 * @property {import('../wakelock.js').ScreenKeeper} keeper Screen-on helper.
 */

/**
 * @typedef {Object} Screen
 * @property {string} name Screen name.
 * @property {HTMLElement} el Root section.
 * @property {(data?: any) => void} [enter] Called when shown.
 * @property {() => void} [leave] Called when hidden.
 */

/**
 * Creates a screen section, optionally with a header (back button + title).
 * @param {string} name Screen name (id becomes `screen-<name>`).
 * @param {{title?: string, back?: () => void}} [opts] Header options.
 * @returns {{section: HTMLElement, body: HTMLElement, header: HTMLElement|null}}
 */
export function makeScreen(name, { title, back } = {}) {
  const body = el('div', { cls: 'screen-body' });
  let header = null;
  if (title !== undefined) {
    header = el('header', { cls: 'screen-header' }, [
      back ? iconButton('zurueck', TEXT.back, back, 'btn-back') : null,
      el('h1', { text: title }),
    ]);
  }
  const section = el('section', { cls: `screen screen-${name}`, id: `screen-${name}` }, [header, body]);
  return { section, body, header };
}

/**
 * Button with an icon and optional visible label.
 * @param {Parameters<typeof icon>[0]} iconName Icon from the sprite.
 * @param {string} label Accessible (and visible) label.
 * @param {() => void} onTap Tap handler.
 * @param {string} [cls] Extra classes.
 * @param {{id?: string, showLabel?: boolean}} [opts] Options.
 * @returns {HTMLElement}
 */
export function iconButton(iconName, label, onTap, cls = '', { id, showLabel = false } = {}) {
  return el('button', {
    cls: `btn btn-icon ${cls}`.trim(), id, attrs: { type: 'button', 'aria-label': label },
    on: { click: () => onTap() },
  }, [icon(iconName), showLabel ? el('span', { cls: 'btn-label', text: label }) : null]);
}

/**
 * Big text button, with a pictogram in front when one is given or the label is a child
 * text from `EMOJI` (the child cannot read yet).
 * @param {string} label Text.
 * @param {() => void} onTap Tap handler.
 * @param {string} [cls] Extra classes.
 * @param {string} [id] Element id.
 * @param {string} [emoji] Pictogram (default: looked up by label in `EMOJI`).
 * @returns {HTMLElement}
 */
export function textButton(label, onTap, cls = '', id = undefined, emoji = emojiFor(label)) {
  return el('button', { cls: `btn ${cls}`.trim(), id, attrs: { type: 'button', 'aria-label': label }, on: { click: () => onTap() } },
    [emoji ? el('span', { cls: 'btn-emoji', text: emoji, attrs: { 'aria-hidden': 'true' } }) : null, el('span', { text: label })]);
}

/**
 * Pictogram for a child button text (empty for parent texts).
 * @param {string} label Button text.
 * @returns {string}
 */
function emojiFor(label) {
  const key = Object.keys(EMOJI).find((k) => TEXT[/** @type {keyof typeof TEXT} */ (k)] === label);
  return key ? EMOJI[/** @type {keyof typeof EMOJI} */ (key)] : '';
}

/**
 * German month and weekday names from the config texts.
 * @returns {{months: string[], weekdays: string[]}}
 */
export function calendarNames() {
  return { months: TEXT.months.split(' '), weekdays: TEXT.weekdays.split(' ') };
}
