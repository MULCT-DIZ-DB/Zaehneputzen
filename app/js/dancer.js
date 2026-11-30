// @ts-check
/**
 * The dancer characters (original drawings for this app): the ballerina and the boy dancer,
 * with outfit layers and flip-sequin areas. ViewBox 0 0 200 340.
 * @module dancer
 */
import { PALETTE as C, OUTFITS, SEQUINS } from './config.js';
import { svg, svgRoot, inked } from './dom.js';
import { sketchPath, sketchEllipse, sketchStar } from './sketch.js';
import { layoutInPolygon, quadraticPoints, isUncovered } from './sequins.js';
import { sparkle } from './art.js';

/** @typedef {{x: number, y: number}} Point */

/** Outlines of sequin areas, in dancer coordinates. */
export const SEQUIN_AREAS = Object.freeze({
  'pailletten-rock': [{ x: 82, y: 160 }, { x: 118, y: 160 }, { x: 142, y: 208 }, { x: 58, y: 208 }],
  'pailletten-top': [{ x: 80, y: 104 }, { x: 120, y: 104 }, { x: 116, y: 160 }, { x: 84, y: 160 }],
  'pailletten-jacke': [{ x: 80, y: 104 }, { x: 120, y: 104 }, { x: 116, y: 160 }, { x: 84, y: 160 }],
});

/** Width of the dark limb outline stroke (arms and legs). */
const LIMB_OUTLINE_WIDTH = 14;

/** Arm curves (quadratic Bézier) in the normal pose – used for drawing and for the sequin cover check. */
const ARMS = Object.freeze({
  left: { from: { x: 82, y: 110 }, ctrl: { x: 62, y: 136 }, to: { x: 56, y: 168 } },
  right: { from: { x: 118, y: 110 }, ctrl: { x: 138, y: 136 }, to: { x: 144, y: 168 } },
});

/** Outline of the top (default shirt); it is drawn over the skirt. */
const TOP_OUTLINE = Object.freeze([{ x: 80, y: 104 }, { x: 120, y: 104 }, { x: 116, y: 162 }, { x: 84, y: 162 }]);

/**
 * SVG path of an arm curve.
 * @param {{from: Point, ctrl: Point, to: Point}} a Arm curve.
 * @returns {string}
 */
const armPath = (a) => `M${a.from.x} ${a.from.y} Q${a.ctrl.x} ${a.ctrl.y} ${a.to.x} ${a.to.y}`;

/**
 * Arm as a covering shape (centre line + half the outline width).
 * @param {string} name Name for messages.
 * @param {{from: Point, ctrl: Point, to: Point}} a Arm curve.
 * @returns {import('./sequins.js').Occluder}
 */
const armOccluder = (name, a) => ({ kind: 'line', name, points: quadraticPoints(a.from, a.ctrl, a.to), halfWidth: LIMB_OUTLINE_WIDTH / 2 });

/** Shapes drawn on top of each sequin area: sequins must not hide underneath them. */
export const SEQUIN_OCCLUDERS = Object.freeze({
  'pailletten-top': [armOccluder('arm-l', ARMS.left), armOccluder('arm-r', ARMS.right)],
  'pailletten-jacke': [armOccluder('arm-l', ARMS.left), armOccluder('arm-r', ARMS.right)],
  'pailletten-rock': [{ kind: 'area', name: 'oberteil', points: [...TOP_OUTLINE] },
    armOccluder('arm-l', ARMS.left), armOccluder('arm-r', ARMS.right)],
});

/** Sequin positions per outfit, computed once: inside the area, away from its edge, not covered. */
export const SEQUIN_POINTS = Object.freeze(Object.fromEntries(
  Object.entries(SEQUIN_AREAS).map(([id, poly]) => [id, layoutInPolygon(poly, SEQUINS.spacing, SEQUINS.edgeMargin)
    .filter((p) => isUncovered(p, SEQUINS.radius, SEQUIN_OCCLUDERS[id], SEQUINS.coverGap))]),
));

/**
 * A limb drawn as a dark outline stroke with a skin-coloured stroke on top.
 * @param {string} d Path data.
 * @param {string} [color] Fill colour of the limb.
 * @returns {SVGElement[]}
 */
function limb(d, color = C.haut) {
  return [
    svg('path', { d, fill: 'none', stroke: C.tinte, 'stroke-width': LIMB_OUTLINE_WIDTH, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    svg('path', { d, fill: 'none', stroke: color, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  ];
}

/**
 * Twinkling sparkles for glitter items.
 * @param {Point[]} spots Sparkle positions.
 * @returns {SVGElement}
 */
export function twinkles(spots) {
  return svg('g', { class: 'twinkles' }, spots.map((p, i) => sparkle(p.x, p.y, 6, `sparkle twinkle t${i % 3}`)));
}

/**
 * Group of sequins for an outfit; every sequin knows its index.
 * @param {string} id Outfit id.
 * @param {boolean[]} states Current sequin states (true = back side).
 * @returns {SVGElement}
 */
function sequinPatch(id, states) {
  const item = OUTFITS.find((o) => o.id === id);
  const pts = SEQUIN_POINTS[id];
  const g = svg('g', { class: 'sequin-patch', 'data-outfit': id });
  pts.forEach((p, i) => {
    g.append(svg('circle', {
      cx: Math.round(p.x * 10) / 10, cy: Math.round(p.y * 10) / 10, r: SEQUINS.radius, class: 'sq', 'data-i': i,
      fill: states[i] ? item.sequinBack : item.sequinFront,
    }));
  });
  return g;
}

/**
 * Trouser outline (boy dancer): waist band and two legs down to the ankles.
 * @returns {Point[]}
 */
function trousers() {
  return [{ x: 82, y: 158 }, { x: 118, y: 158 }, { x: 122, y: 292 }, { x: 105, y: 292 }, { x: 100, y: 196 },
    { x: 95, y: 292 }, { x: 78, y: 292 }];
}

/** Drawings of the outfit pieces. Each returns the layer content. */
const OUTFIT_ART = {
  tutu: () => [
    inked(sketchPath(zigzag(58, 142, 165, 200, 9), { seed: 61, wobble: 0.6 }), C.rosa),
    inked(sketchPath(zigzag(66, 134, 160, 188, 7), { seed: 62, wobble: 0.6 }), C.pfirsich),
  ],
  'pailletten-rock': (s) => [inked(sketchPath(SEQUIN_AREAS['pailletten-rock'], { seed: 63, wobble: 0.6 }), C.lavendel),
    sequinPatch('pailletten-rock', s)],
  sternenrock: () => [inked(sketchPath([{ x: 84, y: 160 }, { x: 116, y: 160 }, { x: 138, y: 210 }, { x: 62, y: 210 }],
    { seed: 64, wobble: 0.6 }), C.petrol),
  ...[[86, 190], [104, 178], [120, 196], [98, 200]].map(([x, y], i) => inked(sketchStar(x, y, 6, 2.6, 5, 65 + i), C.butter, { 'stroke-width': 1.5 }))],
  'pailletten-top': (s) => [inked(sketchPath(SEQUIN_AREAS['pailletten-top'], { seed: 66, wobble: 0.6 }), C.rosa),
    sequinPatch('pailletten-top', s)],
  haarschleife: () => [
    inked('M100 22 L80 10 L82 34 Z', C.lavendel), inked('M100 22 L120 10 L118 34 Z', C.lavendel),
    inked(sketchEllipse(100, 22, 6, 6, 67), C.rosa)],
  'glitzer-krone': () => [inked('M74 36 L78 14 L89 28 L100 8 L111 28 L122 14 L126 36 Z', C.gold),
    twinkles([{ x: 80, y: 18 }, { x: 100, y: 12 }, { x: 121, y: 20 }])],
  blumenkranz: () => [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const a = Math.PI + (i * Math.PI) / 6;
    return inked(sketchEllipse(100 + Math.cos(a) * 36, 58 + Math.sin(a) * 34, 7, 7, 68 + i), i % 2 ? C.rosa : C.butter, { 'stroke-width': 2 });
  }),
  kappe: () => [inked('M68 48 C66 16 134 16 132 48 Z', C.petrol),
    inked('M104 46 L150 44 Q154 52 144 55 L104 54 Z', C.petrol), inked(sketchEllipse(100, 20, 5, 4, 101), C.butter)],
  turnschuhe: () => [
    inked(sketchEllipse(86, 304, 14, 8, 102), C.salbei), inked(sketchEllipse(114, 304, 14, 8, 103), C.salbei),
    svg('path', { d: 'M76 306 L96 306 M104 306 L124 306', class: 'ink-line thin', fill: 'none', stroke: C.weiss }),
  ],
  'pailletten-jacke': (s) => [inked(sketchPath(SEQUIN_AREAS['pailletten-jacke'], { seed: 104, wobble: 0.6 }), C.petrol),
    sequinPatch('pailletten-jacke', s)],
  stirnband: () => [inked('M67 46 Q100 30 133 46 L133 54 Q100 38 67 54 Z', C.butter)],
  kapuzenpulli: () => [inked(sketchEllipse(100, 104, 24, 9, 105), C.lavendel),
    inked(sketchPath([...TOP_OUTLINE], { seed: 106, wobble: 0.6 }), C.lavendel),
    svg('path', { d: 'M88 140 L112 140 L110 154 L90 154 Z', class: 'ink-line thin', fill: 'none' }),
    svg('path', { d: 'M96 106 L95 124 M104 106 L105 124', class: 'ink-line thin', fill: 'none' })],
  sternenhose: () => [inked(sketchPath(trousers(), { seed: 107, wobble: 0.5 }), C.petrol),
    ...[[88, 210], [112, 236], [87, 262], [113, 280]].map(([x, y], i) => inked(sketchStar(x, y, 5, 2.2, 5, 108 + i), C.butter, { 'stroke-width': 1.5 }))],
  tanzhose: () => [inked(sketchPath(trousers(), { seed: 112, wobble: 0.5 }), C.lavendel),
    svg('path', { d: 'M82 166 L118 166', class: 'ink-line thin', fill: 'none' })],
  ballettschuhe: () => [
    inked(sketchEllipse(86, 306, 13, 7, 75), C.rosa), inked(sketchEllipse(114, 306, 13, 7, 76), C.rosa),
    svg('path', { d: 'M82 296 L92 284 M92 296 L82 284 M110 296 L120 284 M120 296 L110 284', class: 'ink-line thin', fill: 'none' }),
  ],
};

/**
 * Zigzag skirt outline (tutu).
 * @param {number} x0 Left.
 * @param {number} x1 Right.
 * @param {number} top Waist height.
 * @param {number} bottom Hem height.
 * @param {number} teeth Number of zigzags.
 * @returns {Point[]}
 */
function zigzag(x0, x1, top, bottom, teeth) {
  const pts = [{ x: 100 - 18, y: top }, { x: 100 + 18, y: top }];
  for (let i = teeth; i >= 0; i -= 1) {
    const x = x0 + ((x1 - x0) * i) / teeth;
    pts.push({ x, y: i % 2 ? bottom - 9 : bottom });
  }
  return pts;
}

/** Default clothes when a slot is empty (ballerina). */
const DEFAULT_ART = {
  oberteil: () => [inked(sketchPath([...TOP_OUTLINE],
    { seed: 80, wobble: 0.6 }), C.salbei)],
  rock: () => [inked(sketchPath([{ x: 84, y: 158 }, { x: 116, y: 158 }, { x: 128, y: 196 }, { x: 72, y: 196 }],
    { seed: 81, wobble: 0.6 }), C.salbei)],
  schuhe: () => [inked(sketchEllipse(86, 306, 11, 6, 82), C.haut), inked(sketchEllipse(114, 306, 11, 6, 83), C.haut)],
  kopf: () => [],
  haar: () => [],
};

/** Default clothes of the boy dancer: T-shirt, trousers and plain shoes. */
const BOY_DEFAULT_ART = {
  ...DEFAULT_ART,
  oberteil: () => [inked(sketchPath([...TOP_OUTLINE], { seed: 84, wobble: 0.6 }), C.butter)],
  rock: () => [inked(sketchPath(trousers(), { seed: 85, wobble: 0.5 }), C.salbei)],
  schuhe: () => [inked(sketchEllipse(86, 304, 12, 7, 86), C.tinte), inked(sketchEllipse(114, 304, 12, 7, 87), C.tinte)],
};

/**
 * Draws one clothing slot (worn item or default).
 * @param {string} slot Slot name.
 * @param {string[]} wearing Worn outfit ids.
 * @param {Object<string, boolean[]>} sequinStates States per sequin outfit.
 * @param {string} character Character id (chooses the default clothes).
 * @returns {SVGElement}
 */
function slotLayer(slot, wearing, sequinStates, character) {
  const item = OUTFITS.find((o) => o.slot === slot && wearing.includes(o.id));
  const defaults = character === 'taenzer' ? BOY_DEFAULT_ART : DEFAULT_ART;
  const content = item ? OUTFIT_ART[item.id](sequinStates[item.id] || []) : defaults[slot]();
  return svg('g', { class: `slot slot-${slot}`, 'data-item': item ? item.id : '' }, content);
}

/**
 * Head with face and hair (bun for the ballerina, short tousled hair for the boy).
 * @param {string} character Character id.
 * @returns {SVGElement[]}
 */
function head(character) {
  const hair = character === 'taenzer'
    ? [inked(sketchEllipse(100, 62, 32, 34, 91), C.haut),
      inked('M67 60 C62 26 138 26 133 60 C128 46 120 42 112 46 C106 36 94 36 88 46 C80 42 72 46 67 60 Z', C.haar)]
    : [inked(sketchEllipse(100, 24, 15, 13, 90), C.haar), inked(sketchEllipse(100, 62, 32, 34, 91), C.haut),
      inked('M68 58 C68 30 132 30 132 58 C122 42 78 42 68 58 Z', C.haar)];
  return [
    ...hair,
    svg('ellipse', { cx: 88, cy: 66, rx: 3.5, ry: 4.5, fill: C.tinte, class: 'eye' }),
    svg('ellipse', { cx: 112, cy: 66, rx: 3.5, ry: 4.5, fill: C.tinte, class: 'eye' }),
    svg('circle', { cx: 80, cy: 78, r: 6, fill: C.rosa, opacity: 0.7 }),
    svg('circle', { cx: 120, cy: 78, r: 6, fill: C.rosa, opacity: 0.7 }),
    svg('path', { d: 'M90 82 Q100 92 110 82', class: 'ink-line', fill: 'none' }),
  ];
}

/**
 * Small toothbrush held in the right hand while brushing.
 * @returns {SVGElement}
 */
function handBrush() {
  return svg('g', { class: 'hand-brush' }, [
    inked('M136 104 L156 140 L150 143 L130 107 Z', C.lavendel, { 'stroke-width': 2 }),
    inked(sketchEllipse(131, 101, 7, 5, 95), C.weiss, { 'stroke-width': 2 }),
  ]);
}

/**
 * Draws the dancer (ballerina or boy dancer) with the outfit.
 * @param {{wearing: string[], sequinStates?: Object<string, boolean[]>, brushing?: boolean, cls?: string, character?: string}} opts Options.
 * @returns {SVGElement}
 */
export function drawDancer({ wearing, sequinStates = {}, brushing = false, cls = '', character = 'taenzerin' }) {
  const layer = (slot) => slotLayer(slot, wearing, sequinStates, character);
  const legs = svg('g', { class: 'legs' }, [...limb('M90 196 L86 300'), ...limb('M110 196 L114 300')]);
  const armL = svg('g', { class: 'arm arm-l' }, limb(armPath(ARMS.left)));
  const armR = svg('g', { class: 'arm arm-r' }, brushing
    ? [...limb('M118 110 Q150 130 140 112'), handBrush()]
    : limb(armPath(ARMS.right)));
  const body = svg('g', { class: 'body' }, [
    legs,
    layer('schuhe'),
    ...limb('M100 92 L100 106'),
    layer('rock'),
    layer('oberteil'),
    armL,
    armR,
    svg('g', { class: 'head' }, [...head(character), layer('haar'), layer('kopf')]),
  ]);
  const root = svgRoot('0 0 200 340', `dancer dancer-${character} ${cls}`.trim(), [body]);
  root.setAttribute('data-character', character);
  return root;
}

/**
 * Small preview of a single outfit piece (for the dress-up wardrobe).
 * @param {string} id Outfit id.
 * @param {boolean[]} [states] Sequin states.
 * @returns {SVGElement}
 */
export function drawOutfitPreview(id, states = []) {
  const boxes = { rock: '50 150 100 70', oberteil: '66 96 68 72', kopf: '62 2 76 70', haar: '72 2 56 40', schuhe: '66 270 68 50' };
  const byId = { kappe: '62 2 96 70', stirnband: '60 22 80 40' };
  const item = OUTFITS.find((o) => o.id === id);
  const trousers = item.slot === 'rock' && item.who === 'taenzer' ? '40 150 120 150' : '';
  const box = byId[id] || trousers || boxes[item.slot];
  return svgRoot(box, 'outfit-preview', OUTFIT_ART[id](states));
}
