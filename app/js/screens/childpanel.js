// @ts-check
/**
 * Children panel inside the parent menu: choose which child is edited (and active),
 * add or remove a child, pick the character (ballerina / boy dancer) and the profile picture.
 * @module screens/childpanel
 */
import { TEXT, PROFILES, CHARACTERS, AVATARS } from '../config.js';
import { el, clear } from '../dom.js';
import { cleanWearing } from '../storage.js';
import { textButton } from './base.js';

/**
 * Creates the children panel.
 * @param {import('./base.js').AppContext} ctx App context.
 * @param {() => void} onSwitch Called after another child was selected, added or removed (refill the form).
 * @returns {{el: HTMLElement, refresh: () => void}}
 */
export function createChildPanel(ctx, onSwitch) {
  const chips = el('div', { cls: 'child-chips' });
  const character = /** @type {HTMLSelectElement} */ (el('select', { id: 'select-character' },
    CHARACTERS.map((c) => el('option', { text: `${c.emoji} ${c.name}`, attrs: { value: c.id } }))));
  const avatars = el('div', { cls: 'avatar-row' }, AVATARS.map((a) => el('button', {
    cls: 'btn btn-small avatar-btn', text: a, attrs: { type: 'button', 'data-avatar': a, 'aria-label': a },
    on: { click: () => update({ avatar: a }) },
  })));
  const add = textButton(TEXT.childAdd, () => {
    if (ctx.family.add()) changed();
  }, 'btn-small', 'btn-child-add');
  const remove = textButton(TEXT.childRemove, () => {
    if (!window.confirm(TEXT.childRemoveConfirm)) return;
    if (ctx.family.remove(ctx.family.activeId())) changed();
  }, 'btn-small btn-danger', 'btn-child-remove');

  /**
   * Saves a change of the active child's character or picture.
   * @param {{character?: string, avatar?: string}} patch Changed fields.
   * @returns {void}
   */
  function update(patch) {
    const state = ctx.getSavedState();
    const next = { ...state, ...patch };
    ctx.setState({ ...next, wearing: cleanWearing(next.wearing, next.outfits, next.character) });
    refresh();
  }

  /** Another child is active now: redraw the panel and refill the form. @returns {void} */
  function changed() {
    ctx.music.configure(ctx.getState().settings);
    refresh();
    onSwitch();
  }

  /** Redraws chips and the active child's choices. @returns {void} */
  function refresh() {
    const active = ctx.family.activeId();
    clear(chips);
    chips.append(...ctx.family.children().map(({ id, state }) => el('button', {
      cls: `btn btn-small child-chip${id === active ? ' active' : ''}`, attrs: { type: 'button', 'data-child': id },
      on: { click: () => { ctx.family.switchTo(id); changed(); } },
    }, [el('span', { cls: 'btn-emoji', text: state.avatar, attrs: { 'aria-hidden': 'true' } }), el('span', { text: state.name || '…' })])));
    const state = ctx.getSavedState();
    character.value = state.character;
    avatars.querySelectorAll('.avatar-btn').forEach((b) => {
      b.classList.toggle('selected', /** @type {HTMLElement} */ (b).dataset.avatar === state.avatar);
    });
    add.hidden = ctx.family.ids().length >= PROFILES.maxChildren;
    remove.hidden = ctx.family.ids().length < 2;
  }

  character.addEventListener('change', () => update({ character: character.value }));
  const root = el('div', { cls: 'child-panel' }, [
    el('h2', { cls: 'panel-title', text: TEXT.childrenTitle }),
    el('div', { cls: 'child-chips-row' }, [chips, add]),
    el('label', { cls: 'form-row' }, [el('span', { cls: 'form-label', text: TEXT.characterLabel }), character]),
    el('div', { cls: 'form-row' }, [el('span', { cls: 'form-label', text: TEXT.avatarLabel }), avatars]),
    remove,
  ]);
  return { el: root, refresh };
}
