// @ts-check
/**
 * Shared building blocks for the mini game screens (DRY): play-time guard (the budget
 * only runs down while a game is played) and the friendly „Spielzeit vorbei“ overlay.
 * @module screens/gamekit
 */
import { TEXT, GAMES } from '../config.js';
import { el } from '../dom.js';
import { isPlayOpen, playMsLeft, spendPlayTime, formatPlayTime } from '../playtime.js';
import { makeScreen, textButton } from './base.js';

/**
 * True while the mini games may be played.
 * @param {import('./base.js').AppContext} ctx App context.
 * @returns {boolean}
 */
export function playOpen(ctx) {
  return isPlayOpen(ctx.getState(), ctx.isDevMode());
}

/**
 * Label like „Spielzeit · noch 4:32“ (no time in developer mode).
 * @param {import('./base.js').AppContext} ctx App context.
 * @returns {string}
 */
export function playLabel(ctx) {
  const left = playMsLeft(ctx.getState(), ctx.isDevMode());
  return left === Infinity ? TEXT.playTime : `${TEXT.playTime} · ${TEXT.playLeft} ${formatPlayTime(left)}`;
}

/**
 * @typedef {Object} GameScreen
 * @property {HTMLElement} section Root section.
 * @property {HTMLElement} body Content area.
 * @property {() => void} startGuard Starts the once-per-second play-time check.
 * @property {() => void} stopGuard Stops the check (and the play clock).
 * @property {(on: boolean) => void} setPlaying Play clock: the budget runs down only while on (a game is played).
 * @property {() => boolean} roundOver Call after a round: shows the overlay if time is up; returns true then.
 * @property {() => void} showTimeUp Shows the overlay right away.
 */

/**
 * Creates a mini game screen with back button, play-time guard and time-up overlay.
 * @param {import('./base.js').AppContext} ctx App context.
 * @param {string} name Screen name (id becomes `screen-<name>`).
 * @param {string} title Title shown in the header.
 * @param {{back?: () => void, onExpire?: () => void}} [opts] Back action (default: games hub);
 *   `onExpire` runs when time runs out while no round is in progress.
 * @returns {GameScreen}
 */
export function makeGameScreen(ctx, name, title, { back = () => ctx.show('games'), onExpire } = {}) {
  const { section, body } = makeScreen(name, { title, back });
  const box = el('div', { cls: 'timeup-box' }, [
    el('p', { text: TEXT.timeUp }),
    textButton(TEXT.toStart, () => ctx.show('start'), 'btn-big btn-timeup'),
  ]);
  box.hidden = true;
  section.append(box);
  let timer = 0;
  /** Start of the not yet spent play time (performance.now), or null while not playing. */
  let playingSince = /** @type {number|null} */ (null);

  /** Spends the time played since the last call from the budget. @returns {void} */
  function spend() {
    if (playingSince === null) return;
    const now = performance.now();
    if (!document.hidden && !ctx.isDevMode()) ctx.setState(spendPlayTime(ctx.getState(), now - playingSince));
    playingSince = now;
    ctx.refreshPlayBadge();
  }

  /** @param {boolean} on Whether a game is being played. @returns {void} */
  function setPlaying(on) {
    spend();
    playingSince = on ? performance.now() : null;
  }

  const showTimeUp = () => {
    setPlaying(false);
    box.hidden = false;
  };
  return {
    section,
    body,
    showTimeUp,
    setPlaying,
    startGuard() {
      window.clearInterval(timer);
      box.hidden = playOpen(ctx);
      timer = window.setInterval(() => {
        spend();
        if (!playOpen(ctx) && onExpire) onExpire();
      }, GAMES.checkMs);
    },
    stopGuard() {
      setPlaying(false);
      window.clearInterval(timer);
      timer = 0;
    },
    roundOver() {
      if (playOpen(ctx)) return false;
      showTimeUp();
      return true;
    },
  };
}
