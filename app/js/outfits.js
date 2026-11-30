// @ts-check
/**
 * Which outfit pieces belong to which character (ballerina, boy dancer, or both).
 * @module outfits
 */
import { OUTFITS } from './config.js';

/**
 * True if the outfit piece can be worn by the character.
 * @param {{who: string}} item Outfit piece.
 * @param {string} character Character id.
 * @returns {boolean}
 */
export function fitsCharacter(item, character) {
  return item.who === 'alle' || item.who === character;
}

/**
 * The character's outfit catalogue in unlock order.
 * @param {string} character Character id.
 * @returns {typeof OUTFITS[number][]}
 */
export function outfitsFor(character) {
  return OUTFITS.filter((o) => fitsCharacter(o, character));
}
