// @ts-check
/**
 * Blocks zooming on iPhone/iPad while playing.
 * - Pinch: since iOS 10 Safari ignores `user-scalable=no` in the viewport tag (Android respects it),
 *   but cancelling WebKit's gesture events stops the zoom.
 * - Double tap: `touch-action: manipulation` on every element (CSS) is not always honoured by iOS,
 *   so a quick second tap is cancelled here as well. Cancelling also drops that tap's click, so a
 *   tapped button gets its click delivered directly – fast taps in the games still count.
 * Pointer events (piano chords, painting, sugar monsters) are not affected.
 * @module nozoom
 */
import { NOZOOM } from './config.js';

/** WebKit-only events fired for two-finger pinch/rotate gestures. */
export const GESTURE_EVENTS = Object.freeze(['gesturestart', 'gesturechange', 'gestureend']);

/** Elements that act on a click (they get it delivered when their tap is cancelled). */
const CLICKABLE = 'button, a, label';

/** Form fields handle touches themselves (sliders, selects, text) and are left alone. */
const FORM_FIELDS = 'input, select, textarea';

/**
 * Cancels pinch gestures on the given target.
 * @param {EventTarget} [target] Usually the document.
 * @returns {void}
 */
export function blockPinchZoom(target = document) {
  const cancel = (/** @type {Event} */ e) => e.preventDefault();
  GESTURE_EVENTS.forEach((type) => target.addEventListener(type, cancel, { passive: false }));
}

/**
 * True if a finished touch is the second tap of a double tap (which iOS would turn into a zoom).
 * @param {number} sinceLastTapMs Time since the previous tap ended.
 * @param {number} movedPx How far the finger moved during this touch.
 * @param {number} fingers Number of fingers of this touch.
 * @returns {boolean}
 */
export function isZoomTap(sinceLastTapMs, movedPx, fingers) {
  return fingers === 1 && movedPx <= NOZOOM.maxMovePx && sinceLastTapMs >= 0 && sinceLastTapMs < NOZOOM.doubleTapMs;
}

/**
 * Cancels the second tap of quick double taps (no zoom); a tapped button still gets its click.
 * @param {Document} [doc] Document to guard.
 * @returns {void}
 */
export function blockDoubleTapZoom(doc = document) {
  let lastTapEnd = -Infinity;
  let start = { x: 0, y: 0, fingers: 0 };
  doc.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    start = { x: t.clientX, y: t.clientY, fingers: Math.max(start.fingers, e.touches.length) };
    if (e.touches.length === 1) start.fingers = 1;
  }, { passive: true });
  doc.addEventListener('touchend', (e) => {
    if (e.touches.length > 0) return;
    const t = e.changedTouches[0];
    const moved = Math.hypot(t.clientX - start.x, t.clientY - start.y);
    const now = e.timeStamp;
    const zoomTap = isZoomTap(now - lastTapEnd, moved, start.fingers);
    lastTapEnd = moved <= NOZOOM.maxMovePx ? now : -Infinity;
    const target = /** @type {Element|null} */ (e.target instanceof Element ? e.target : null);
    if (!zoomTap || !target || target.closest(FORM_FIELDS)) return;
    e.preventDefault();
    const clickable = /** @type {HTMLElement|null} */ (target.closest(CLICKABLE));
    if (clickable) clickable.click();
  }, { passive: false });
}
