// @ts-check
/**
 * Song constants for the piano game: well-known public-domain children's melodies
 * in C major, written within the 8 piano keys C4–C5. Notes are [MIDI, beats].
 * @module songs
 */

const C = 60;
const D = 62;
const E = 64;
const F = 65;
const G = 67;
const A = 69;
const H = 71;
const C2 = 72;

/**
 * @typedef {Object} Song
 * @property {string} id
 * @property {string} emoji Pictogram, so the child recognises the song without reading.
 * @property {string} name German title.
 * @property {number} bpm Slow practice tempo for small fingers (level 'langsam').
 * @property {number} originalBpm Usual tempo of the song (level 'normal'); a typical value - folk songs have no fixed tempo.
 * @property {[number, number][]} notes Melody as [MIDI note, length in beats].
 */

/** @type {ReadonlyArray<Song>} */
export const SONGS = Object.freeze([
  {
    id: 'entchen',
    emoji: '🦆',
    name: 'Alle meine Entchen',
    bpm: 70,
    originalBpm: 110,
    notes: [
      [C, 1], [D, 1], [E, 1], [F, 1], [G, 2], [G, 2],
      [A, 1], [A, 1], [A, 1], [A, 1], [G, 4],
      [A, 1], [A, 1], [A, 1], [A, 1], [G, 4],
      [F, 1], [F, 1], [F, 1], [F, 1], [E, 2], [E, 2],
      [D, 1], [D, 1], [D, 1], [D, 1], [C, 4],
    ],
  },
  {
    id: 'freude',
    emoji: '🎉',
    name: 'Ode an die Freude',
    bpm: 66,
    originalBpm: 110,
    notes: [
      [E, 1], [E, 1], [F, 1], [G, 1], [G, 1], [F, 1], [E, 1], [D, 1],
      [C, 1], [C, 1], [D, 1], [E, 1], [E, 1.5], [D, 0.5], [D, 2],
      [E, 1], [E, 1], [F, 1], [G, 1], [G, 1], [F, 1], [E, 1], [D, 1],
      [C, 1], [C, 1], [D, 1], [E, 1], [D, 1.5], [C, 0.5], [C, 2],
    ],
  },
  {
    id: 'weihnachtsmann',
    emoji: '🎅',
    name: 'Morgen kommt der Weihnachtsmann',
    bpm: 72,
    originalBpm: 100,
    notes: [
      [C, 1], [C, 1], [G, 1], [G, 1], [A, 1], [A, 1], [G, 2],
      [F, 1], [F, 1], [E, 1], [E, 1], [D, 1], [D, 1], [C, 2],
      [G, 1], [G, 1], [F, 1], [F, 1], [E, 1], [E, 1], [D, 2],
      [G, 1], [G, 1], [F, 1], [F, 1], [E, 1], [E, 1], [D, 2],
      [C, 1], [C, 1], [G, 1], [G, 1], [A, 1], [A, 1], [G, 2],
      [F, 1], [F, 1], [E, 1], [E, 1], [D, 1], [D, 1], [C, 2],
    ],
  },
  // Christmas songs below: traditional/public-domain melodies, transposed to C major so they fit the
  // 8 white keys (reference transcriptions: de.wikibooks.org „Liederbuch“). Rests are added to the note before.
  {
    id: 'allejahre',
    emoji: '👼',
    name: 'Alle Jahre wieder',
    bpm: 70,
    originalBpm: 120,
    notes: [
      [G, 1.5], [A, 0.5], [G, 1], [F, 1], [E, 2], [D, 2],
      [C, 1], [D, 0.5], [E, 0.5], [F, 1], [E, 1], [D, 4],
      [E, 1], [G, 1], [A, 1], [G, 1], [C2, 2], [H, 1], [A, 1],
      [G, 1], [F, 0.5], [E, 0.5], [F, 1], [G, 1], [E, 3],
    ],
  },
  {
    id: 'frohundmunter',
    emoji: '🍬',
    name: 'Lasst uns froh und munter sein',
    bpm: 80,
    originalBpm: 140,
    notes: [
      [G, 1], [G, 1], [G, 0.5], [A, 0.5], [G, 0.5], [F, 0.5], [E, 1], [E, 1], [E, 2],
      [F, 1], [F, 1], [F, 0.5], [G, 0.5], [F, 0.5], [E, 0.5], [D, 1], [D, 1], [D, 2],
      [C, 1], [D, 1], [E, 1], [F, 1], [G, 0.5], [A, 0.5], [G, 0.5], [A, 0.5], [G, 2],
      [C2, 1], [G, 1], [G, 0.5], [A, 0.5], [G, 0.5], [F, 0.5], [E, 1], [D, 1], [G, 2],
      [C2, 1], [G, 1], [G, 0.5], [A, 0.5], [G, 0.5], [F, 0.5], [E, 1], [D, 1], [C, 2],
    ],
  },
  {
    id: 'schneefloeckchen',
    emoji: '❄️',
    name: 'Schneeflöckchen, Weißröckchen',
    bpm: 80,
    originalBpm: 140,
    notes: [
      [E, 0.5], [F, 0.5], [G, 1], [G, 1], [A, 1], [D, 1], [D, 1], [D, 0.5], [E, 0.5],
      [F, 1], [F, 1], [G, 1], [E, 2],
      [E, 0.5], [F, 0.5], [G, 1], [G, 1], [C2, 1], [H, 1], [A, 1], [G, 0.5], [F, 0.5],
      [E, 1], [F, 1], [D, 1], [C, 2],
    ],
  },
  {
    id: 'weihnachtsbaum',
    emoji: '🎄',
    name: 'Am Weihnachtsbaum die Lichter brennen',
    bpm: 66,
    originalBpm: 100,
    notes: [
      [C, 0.5], [C, 0.5], [E, 0.5],
      [G, 1], [E, 0.5], [G, 0.5], [C2, 0.5], [A, 0.5], [G, 1], [E, 0.5], [G, 0.5], [A, 0.5], [G, 0.5],
      [F, 1], [D, 1], [G, 0.5], [G, 0.5], [E, 1.5], [E, 0.5], [E, 0.5], [G, 0.5],
      [F, 1], [D, 0.5], [F, 0.5], [F, 0.5], [A, 0.5], [G, 1], [E, 0.5], [E, 0.5], [E, 0.5], [G, 0.5],
      [F, 1], [D, 1], [G, 0.5], [G, 0.5], [E, 2],
    ],
  },
  {
    id: 'haenschen',
    emoji: '🎒',
    name: 'Hänschen klein',
    bpm: 76,
    originalBpm: 120,
    notes: [
      [G, 1], [E, 1], [E, 2], [F, 1], [D, 1], [D, 2], [C, 1], [D, 1], [E, 1], [F, 1], [G, 1], [G, 1], [G, 2],
      [G, 1], [E, 1], [E, 2], [F, 1], [D, 1], [D, 2], [C, 1], [E, 1], [G, 1], [G, 1], [C, 4],
      [D, 1], [D, 1], [D, 1], [D, 1], [D, 1], [E, 1], [F, 2],
      [E, 1], [E, 1], [E, 1], [E, 1], [E, 1], [F, 1], [G, 2],
      [G, 1], [E, 1], [E, 2], [F, 1], [D, 1], [D, 2], [C, 1], [E, 1], [G, 1], [G, 1], [C, 4],
    ],
  },
  {
    id: 'bruderjakob',
    emoji: '🔔',
    name: 'Bruder Jakob',
    bpm: 70,
    originalBpm: 100,
    // "Ding dang dong" goes down to G3 in the original – below the keys, so the upper G is used here.
    notes: [
      [C, 1], [D, 1], [E, 1], [C, 1], [C, 1], [D, 1], [E, 1], [C, 1],
      [E, 1], [F, 1], [G, 2], [E, 1], [F, 1], [G, 2],
      [G, 0.5], [A, 0.5], [G, 0.5], [F, 0.5], [E, 1], [C, 1], [G, 0.5], [A, 0.5], [G, 0.5], [F, 0.5], [E, 1], [C, 1],
      [C, 1], [G, 1], [C, 2], [C, 1], [G, 1], [C, 2],
    ],
  },
  {
    id: 'wiegenlied',
    emoji: '🌙',
    name: 'Wiegenlied (Brahms)',
    // Beats here count eighth notes: 132 eighths/min = a calm lullaby at 66 quarters/min.
    bpm: 80,
    originalBpm: 132,
    notes: [
      [E, 1], [E, 1], [G, 3], [E, 1], [E, 1], [G, 3],
      [E, 1], [G, 1], [C2, 2], [H, 2], [A, 2], [A, 2], [G, 2],
      [D, 1], [E, 1], [F, 2], [D, 2], [D, 1], [E, 1], [F, 3],
      [D, 1], [F, 1], [H, 1], [A, 1], [G, 2], [H, 2], [C2, 4],
    ],
  },
]);
