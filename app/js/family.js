// @ts-check
/**
 * Several children on one device. A small index (ids, active child, next id) lives under
 * `PROFILES.familyKey`; each child's state is a normal `State` under its own key. The first
 * child uses the old single-child key, so existing progress simply becomes the first child.
 * Music, volume and sound mode are shared: saving them for one child copies them to all.
 * @module family
 */
import { STORAGE_KEY, PROFILES, AVATARS } from './config.js';
import { browserStorage, defaultState, loadState, saveState, resetState, validateState } from './storage.js';

/** @typedef {import('./storage.js').State} State */
/** @typedef {import('./storage.js').KeyValueStore} KeyValueStore */
/** @typedef {{active: string, ids: string[], nextId: number}} FamilyIndex */

const ID_PATTERN = /^k(\d+)$/;

/**
 * Storage key of a child's state.
 * @param {string} id Child id.
 * @returns {string}
 */
export function childKey(id) {
  return id === PROFILES.firstId ? STORAGE_KEY : `${STORAGE_KEY}-${id}`;
}

/**
 * Storage id of a child's painting (the first child keeps the old ids, so old paintings stay).
 * @param {string} childId Child id.
 * @param {string} pictureId Picture id.
 * @returns {string}
 */
export function paintKey(childId, pictureId) {
  return childId === PROFILES.firstId ? pictureId : `${childId}:${pictureId}`;
}

/**
 * Number inside a child id (k3 → 3), or 0.
 * @param {string} id Child id.
 * @returns {number}
 */
function idNumber(id) {
  const match = ID_PATTERN.exec(id);
  return match ? Number(match[1]) : 0;
}

/**
 * Reads and repairs the family index (missing or broken → just the first child).
 * @param {KeyValueStore} store Storage.
 * @returns {FamilyIndex}
 */
function loadIndex(store) {
  let raw = {};
  try {
    raw = JSON.parse(store.getItem(PROFILES.familyKey) || '{}') || {};
  } catch {
    raw = {};
  }
  const list = Array.isArray(raw.ids) ? raw.ids : [];
  const ids = [...new Set(list.filter((id) => typeof id === 'string' && idNumber(id) > 0))].slice(0, PROFILES.maxChildren);
  if (ids.length === 0) ids.push(PROFILES.firstId);
  const active = ids.includes(raw.active) ? raw.active : ids[0];
  const highest = Math.max(...ids.map(idNumber));
  const nextId = Number.isInteger(raw.nextId) && raw.nextId > highest ? raw.nextId : highest + 1;
  return { active, ids, nextId };
}

/**
 * @typedef {Object} Family
 * @property {() => string[]} ids Child ids in creation order.
 * @property {() => string} activeId The child who is using the app now.
 * @property {() => State} state State of the active child.
 * @property {(next: State) => void} save Saves the active child (shared settings go to every child).
 * @property {() => {id: string, state: State}[]} children All children with their states.
 * @property {(id: string) => State} switchTo Makes another child active.
 * @property {() => (string|null)} add Adds a fresh child (becomes active); null when full.
 * @property {(id: string) => boolean} remove Deletes a child and its progress; false for the last child.
 * @property {(states: unknown[], activeIndex: number) => void} replaceAll Replaces all children (backup import).
 * @property {() => number} totalSessions Rewarded sessions of all children together.
 */

/**
 * Opens the family stored on this device.
 * @param {KeyValueStore} [store] Storage (default: browser storage).
 * @returns {Family}
 */
export function createFamily(store = browserStorage()) {
  let index = loadIndex(store);
  let current = loadState(store, childKey(index.active));

  /** Writes the index. @returns {void} */
  const saveIndex = () => {
    try {
      store.setItem(PROFILES.familyKey, JSON.stringify(index));
    } catch {
      /* storage unavailable – the app keeps working in memory */
    }
  };

  /** @returns {{id: string, state: State}[]} */
  const children = () => index.ids.map((id) => ({ id, state: id === index.active ? current : loadState(store, childKey(id)) }));

  /**
   * Copies the shared settings of `from` to every other child.
   * @param {State} from Source state.
   * @returns {void}
   */
  function shareSettings(from) {
    index.ids.filter((id) => id !== index.active).forEach((id) => {
      const other = loadState(store, childKey(id));
      const changed = PROFILES.shared.some((k) => other.settings[k] !== from.settings[k]);
      if (!changed) return;
      const settings = { ...other.settings };
      PROFILES.shared.forEach((k) => { settings[k] = from.settings[k]; });
      saveState({ ...other, settings }, store, childKey(id));
    });
  }

  /**
   * Makes a child active.
   * @param {string} id Child id.
   * @returns {State}
   */
  function switchTo(id) {
    if (!index.ids.includes(id)) return current;
    index = { ...index, active: id };
    current = loadState(store, childKey(id));
    saveIndex();
    return current;
  }

  return {
    ids: () => [...index.ids],
    activeId: () => index.active,
    state: () => current,
    save(next) {
      current = next;
      saveState(next, store, childKey(index.active));
      shareSettings(next);
    },
    children,
    switchTo,
    add() {
      if (index.ids.length >= PROFILES.maxChildren) return null;
      const id = `k${index.nextId}`;
      const used = new Set(children().map((c) => c.state.avatar));
      const fresh = defaultState();
      const settings = { ...fresh.settings };
      PROFILES.shared.forEach((k) => { settings[k] = current.settings[k]; });
      const avatar = AVATARS.find((a) => !used.has(a)) || AVATARS[0];
      saveState({ ...fresh, avatar, settings }, store, childKey(id));
      index = { ...index, ids: [...index.ids, id], nextId: index.nextId + 1 };
      return switchTo(id) && id;
    },
    remove(id) {
      if (index.ids.length <= 1 || !index.ids.includes(id)) return false;
      resetState(store, childKey(id));
      const ids = index.ids.filter((x) => x !== id);
      index = { ...index, ids, active: index.active === id ? ids[0] : index.active };
      current = loadState(store, childKey(index.active));
      saveIndex();
      return true;
    },
    replaceAll(states, activeIndex) {
      index.ids.forEach((id) => resetState(store, childKey(id)));
      const list = states.length > 0 ? states.slice(0, PROFILES.maxChildren) : [{}];
      const ids = list.map((_, i) => `k${i + 1}`);
      list.forEach((s, i) => saveState(validateState(s), store, childKey(ids[i])));
      const nextId = Math.max(index.nextId, ids.length + 1);
      index = { active: ids[Math.min(Math.max(0, activeIndex), ids.length - 1)] || PROFILES.firstId, ids, nextId };
      saveIndex();
      current = loadState(store, childKey(index.active));
    },
    totalSessions: () => children().reduce((sum, c) => sum + c.state.sessions, 0),
  };
}
