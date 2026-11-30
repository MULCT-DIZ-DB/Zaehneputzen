// @ts-check
/**
 * Play time: each completed brushing grants a budget of minutes for the mini games.
 * The budget only runs down while a game is actually played (not while choosing one).
 * Pure functions.
 * @module playtime
 */

const MINUTE_MS = 60000;
const SECOND_MS = 1000;

/** @typedef {import('./storage.js').State} State */

/**
 * Grants the full budget after a completed brushing (0 minutes keeps games closed).
 * @param {State} state Current state (not modified).
 * @returns {State}
 */
export function grantPlayTime(state) {
  return { ...state, playLeftMs: Math.max(0, state.settings.playMinutes) * MINUTE_MS };
}

/**
 * Spends played time from the budget.
 * @param {State} state Current state (not modified).
 * @param {number} ms Milliseconds played.
 * @returns {State}
 */
export function spendPlayTime(state, ms) {
  return { ...state, playLeftMs: Math.max(0, state.playLeftMs - Math.max(0, ms)) };
}

/**
 * Remaining play time, capped at the configured length (parents may lower it afterwards).
 * @param {State} state State.
 * @param {boolean} devMode Developer mode keeps games open.
 * @returns {number} Milliseconds left (Infinity in developer mode).
 */
export function playMsLeft(state, devMode) {
  if (devMode) return Infinity;
  return Math.max(0, Math.min(state.playLeftMs, state.settings.playMinutes * MINUTE_MS));
}

/**
 * True while the mini games may be played.
 * @param {State} state State.
 * @param {boolean} devMode Developer mode.
 * @returns {boolean}
 */
export function isPlayOpen(state, devMode) {
  return playMsLeft(state, devMode) > 0;
}

/**
 * Clock text „m:ss“, rounded up to whole seconds („∞“ for unlimited).
 * @param {number} ms Milliseconds.
 * @returns {string}
 */
export function formatPlayTime(ms) {
  if (ms === Infinity) return '∞';
  const total = Math.ceil(Math.max(0, ms) / SECOND_MS);
  const sec = total % 60;
  return `${Math.floor(total / 60)}:${sec < 10 ? '0' : ''}${sec}`;
}
