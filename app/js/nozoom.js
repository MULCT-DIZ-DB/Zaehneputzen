// @ts-check
/**
 * Blocks pinch-zoom on iPhone/iPad. Since iOS 10 Safari ignores `user-scalable=no` in the
 * viewport tag (Android respects it), but cancelling WebKit's gesture events stops the zoom.
 * Normal touches and pointer events (piano chords, painting) are not affected.
 * Double-tap zoom is already off through `touch-action: manipulation` in the CSS.
 * @module nozoom
 */

/** WebKit-only events fired for two-finger pinch/rotate gestures. */
export const GESTURE_EVENTS = Object.freeze(['gesturestart', 'gesturechange', 'gestureend']);

/**
 * Cancels pinch gestures on the given target.
 * @param {EventTarget} [target] Usually the document.
 * @returns {void}
 */
export function blockPinchZoom(target = document) {
  const cancel = (/** @type {Event} */ e) => e.preventDefault();
  GESTURE_EVENTS.forEach((type) => target.addEventListener(type, cancel, { passive: false }));
}
