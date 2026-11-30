// @ts-check
/**
 * Play-time badge in the corner: after brushing it always shows the remaining play time
 * (on the start, reward, games hub and game screens).
 * @module screens/playbadge
 */
import { GAMES, TEXT } from '../config.js';
import { el } from '../dom.js';
import { playMsLeft, formatPlayTime } from '../playtime.js';

/**
 * @typedef {Object} PlayBadge
 * @property {HTMLElement} el Badge element (fixed in the corner).
 * @property {(screenName?: string) => void} update Refreshes text and visibility (optionally for a new screen).
 */

/**
 * Creates the play-time badge.
 * @param {() => import('../storage.js').State} getState Current state.
 * @param {() => boolean} isDevMode Developer mode (unlimited time, shown as „∞“).
 * @returns {PlayBadge}
 */
export function createPlayBadge(getState, isDevMode) {
  const text = el('span', { cls: 'play-badge-time' });
  const badge = el('div', { cls: 'play-badge', id: 'play-badge', attrs: { 'aria-label': TEXT.playTime, role: 'status' } }, [
    el('span', { cls: 'play-badge-icon', text: GAMES.badgeEmoji, attrs: { 'aria-hidden': 'true' } }),
    text,
  ]);
  badge.hidden = true;
  let screen = '';
  return {
    el: badge,
    update(screenName) {
      if (screenName !== undefined) screen = screenName;
      const left = playMsLeft(getState(), isDevMode());
      badge.hidden = !(left > 0 && GAMES.badgeScreens.includes(screen));
      if (!badge.hidden) text.textContent = formatPlayTime(left);
    },
  };
}
