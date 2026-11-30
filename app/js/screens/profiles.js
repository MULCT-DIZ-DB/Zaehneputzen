// @ts-check
/**
 * „Wer putzt?“ – one big picture tile per child (dancer, profile picture, name).
 * Shown at app start when more than one child uses the device, and via the switch button.
 * @module screens/profiles
 */
import { TEXT } from '../config.js';
import { el, clear } from '../dom.js';
import { drawDancer } from '../dancer.js';
import { makeScreen } from './base.js';
import { sequinStatesOf } from './start.js';

/**
 * Creates the child picker screen.
 * @param {import('./base.js').AppContext} ctx App context.
 * @returns {import('./base.js').Screen}
 */
export function createProfilesScreen(ctx) {
  const { section, body } = makeScreen('profiles', { title: TEXT.whoBrushes });
  const tiles = el('div', { cls: 'profile-tiles' });
  body.append(tiles);

  /**
   * One child's tile.
   * @param {{id: string, state: import('../storage.js').State}} child Child.
   * @returns {HTMLElement}
   */
  function tile({ id, state }) {
    return el('button', {
      cls: 'btn profile-tile', id: `btn-profile-${id}`, attrs: { type: 'button', 'aria-label': state.name || state.avatar },
      on: { click: () => { ctx.family.switchTo(id); ctx.music.configure(ctx.getState().settings); ctx.show('start'); } },
    }, [
      drawDancer({ wearing: state.wearing, sequinStates: sequinStatesOf(state), character: state.character, cls: 'profile-dancer' }),
      el('span', { cls: 'profile-avatar', text: state.avatar, attrs: { 'aria-hidden': 'true' } }),
      el('span', { cls: 'profile-name', text: state.name }),
    ]);
  }

  return {
    name: 'profiles',
    el: section,
    enter() {
      clear(tiles);
      tiles.append(...ctx.family.children().map(tile));
    },
  };
}
