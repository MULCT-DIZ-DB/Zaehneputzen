// @ts-check
/**
 * Hidden parent menu: children, name, brushing time, zone order, music, reset.
 * @module screens/parents
 */
import { TEXT, TIMER, BRUSH_PLANS, MAX_NAME_LENGTH, GAMES, AUDIO_MODES } from '../config.js';
import { el } from '../dom.js';
import { defaultState } from '../storage.js';
import { makeScreen, textButton } from './base.js';
import { createDevPanel } from './devpanel.js';
import { createBackupPanel } from './backuppanel.js';
import { createChildPanel } from './childpanel.js';
import { loadVersion, formatVersion } from '../version.js';

/**
 * Labelled form row.
 * @param {string} label Label text.
 * @param {HTMLElement} control Input element.
 * @param {HTMLElement} [extra] Optional value display.
 * @returns {HTMLElement}
 */
function row(label, control, extra) {
  return el('label', { cls: 'form-row' }, [el('span', { cls: 'form-label', text: label }), control, extra || null]);
}

/**
 * Creates the parent menu.
 * @param {import('./base.js').AppContext} ctx App context.
 * @returns {import('./base.js').Screen}
 */
export function createParentsScreen(ctx) {
  const { section, body } = makeScreen('parents', { title: TEXT.parents, back: () => ctx.show('start') });
  const name = /** @type {HTMLInputElement} */ (el('input', { id: 'input-name', attrs: { type: 'text', maxlength: MAX_NAME_LENGTH, autocomplete: 'off' } }));
  const total = /** @type {HTMLInputElement} */ (el('input', { id: 'input-total', attrs: {
    type: 'range', min: TIMER.minTotalSec, max: TIMER.maxTotalSec, step: TIMER.stepSec } }));
  const totalValue = el('span', { cls: 'form-value' });
  const order = /** @type {HTMLSelectElement} */ (el('select', { id: 'select-order' },
    BRUSH_PLANS.map((p) => el('option', { text: p.label, attrs: { value: p.id } }))));
  const audio = /** @type {HTMLSelectElement} */ (el('select', { id: 'select-audio' },
    AUDIO_MODES.map((a) => el('option', { text: a.name, attrs: { value: a.id } }))));
  const music = /** @type {HTMLInputElement} */ (el('input', { id: 'input-music', attrs: { type: 'checkbox' } }));
  const volume = /** @type {HTMLInputElement} */ (el('input', { id: 'input-volume', attrs: { type: 'range', min: 0, max: 1, step: 0.05 } }));
  const play = /** @type {HTMLInputElement} */ (el('input', { id: 'input-play', attrs: {
    type: 'range', min: GAMES.minMinutes, max: GAMES.maxMinutes, step: 1 } }));
  const playValue = el('span', { cls: 'form-value' });
  const playText = (m) => (m > 0 ? `${m} ${TEXT.minutes}` : TEXT.playOff);

  /** Reads the form into the state. @returns {void} */
  function save() {
    const state = ctx.getState();
    const settings = { ...state.settings, totalSec: Number(total.value), brushPlan: order.value,
      music: music.checked, volume: Number(volume.value), playMinutes: Number(play.value), audioMode: audio.value };
    totalValue.textContent = `${settings.totalSec} ${TEXT.seconds}`;
    playValue.textContent = playText(settings.playMinutes);
    ctx.setState({ ...state, name: name.value.trim().slice(0, MAX_NAME_LENGTH), settings });
    ctx.music.configure(settings);
    children.refresh();
  }

  [name, total, order, music, volume, play, audio].forEach((c) => {
    c.addEventListener('input', save);
    c.addEventListener('change', save);
  });
  const reset = textButton(TEXT.reset, () => {
    if (!window.confirm(TEXT.resetConfirm)) return;
    ctx.setDevMode(false);
    dev.refresh();
    const fresh = defaultState();
    ctx.setState({ ...fresh, name: ctx.getState().name, settings: ctx.getState().settings });
  }, 'btn-small btn-danger', 'btn-reset');
  const dev = createDevPanel(ctx);
  const children = createChildPanel(ctx, () => { fillForm(); dev.refresh(); });
  const backup = createBackupPanel(ctx, () => { fillForm(); dev.refresh(); children.refresh(); });
  const close = textButton(TEXT.close, () => ctx.show('start'), 'btn-big', 'btn-parents-close');
  body.append(children.el, el('form', { cls: 'parents-form', attrs: { autocomplete: 'off' }, on: { submit: (e) => e.preventDefault() } }, [
    row(TEXT.nameLabel, name),
    row(TEXT.totalLabel, total, totalValue),
    row(TEXT.orderLabel, order),
    row(TEXT.musicLabel, music),
    row(TEXT.volumeLabel, volume),
    row(TEXT.audioLabel, audio),
    row(TEXT.playLabel, play, playValue),
  ]), el('div', { cls: 'parents-actions' }, [reset, close]), backup.el, dev.el);
  const version = el('p', { cls: 'app-version', id: 'app-version' });
  body.append(version);
  loadVersion().then((info) => { version.textContent = formatVersion(info); });

  /** Fills the form from the state. @returns {void} */
  function fillForm() {
    const { name: n, settings: s } = ctx.getState();
    name.value = n;
    total.value = String(s.totalSec);
    totalValue.textContent = `${s.totalSec} ${TEXT.seconds}`;
    order.value = s.brushPlan;
    music.checked = s.music;
    volume.value = String(s.volume);
    audio.value = s.audioMode;
    play.value = String(s.playMinutes);
    playValue.textContent = playText(s.playMinutes);
  }

  return {
    name: 'parents',
    el: section,
    enter() {
      fillForm();
      children.refresh();
      dev.refresh();
      backup.refresh();
    },
  };
}
