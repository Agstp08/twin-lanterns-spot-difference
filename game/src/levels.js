// Twin Lanterns — level data.
// Every scene is a list of painted objects in panel space (560 x 460).
// Object tuple: [kind, x, y, scale, colour, flip?]
// A difference names one object index and how the right-hand picture
// changes it: hide it, recolour it, move it, resize it or flip it.
// The click target is that object's position (or its moved position).
'use strict';

const PANEL_W = 560;
const PANEL_H = 460;

const LEVELS = [
  {
    name: 'Harbour Dawn', time: 150,
    sky: ['#ffd9a0', '#ff9e7d'], ground: '#2e6f8e', groundY: 330,
    objects: [
      ['sun', 88, 82, 1.15, '#ffdf6b'], ['cloud', 250, 64, 1, '#fff3e0'],
      ['cloud', 452, 96, 0.8, '#ffe8d6'], ['bird', 340, 120, 1, '#5b4a68'],
      ['bird', 392, 92, 0.8, '#5b4a68'], ['mountain', 470, 300, 1.2, '#8a6d8f'],
      ['lighthouse', 492, 300, 1, '#e4572e'], ['house', 70, 318, 0.95, '#f2e3c6'],
      ['house', 168, 326, 0.8, '#f7c8a0'], ['tree', 262, 322, 1, '#3f7d4e'],
      ['lamp', 316, 330, 1, '#ffd166'], ['boat', 128, 392, 1.1, '#c1443c'],
      ['boat', 330, 408, 0.9, '#2a7f9e'], ['boat', 452, 382, 0.7, '#e9b44c'],
      ['wave', 60, 430, 1, '#bfe8f2'], ['wave', 230, 442, 1, '#bfe8f2'],
      ['wave', 420, 434, 1, '#bfe8f2'], ['barrel', 222, 348, 0.8, '#9a6a3f'],
      ['cat', 286, 356, 0.9, '#4a4a55'], ['flag', 128, 352, 1, '#e4572e'],
      ['star', 180, 150, 0.7, '#fff7d6'], ['kite', 420, 170, 0.9, '#7fb069'],
    ],
    diffs: [
      { i: 0, colour: '#ffb347', note: 'the sun deepens' },
      { i: 3, hide: true, note: 'a gull is gone' },
      { i: 6, colour: '#2a7f9e', note: 'the lighthouse is repainted' },
      { i: 11, colour: '#2a7f9e', note: 'the red boat turns teal' },
      { i: 18, flip: true, note: 'the cat faces the other way' },
    ],
  },
  {
    name: 'Night Market', time: 160,
    sky: ['#1d2447', '#3a2a5e'], ground: '#4a3566', groundY: 350,
    objects: [
      ['moon', 492, 74, 1, '#f7e8b0'], ['star', 70, 60, 0.9, '#fff7d6'],
      ['star', 180, 96, 0.7, '#fff7d6'], ['star', 320, 52, 0.8, '#fff7d6'],
      ['star', 420, 130, 0.6, '#fff7d6'], ['lantern', 90, 150, 1, '#ff6b6b'],
      ['lantern', 190, 128, 0.9, '#ffd166'], ['lantern', 290, 150, 1, '#7fb069'],
      ['lantern', 390, 128, 0.9, '#4cc9f0'], ['stall', 104, 356, 1.05, '#e4572e'],
      ['stall', 280, 356, 1.05, '#2a9d8f'], ['stall', 456, 356, 1.05, '#9b5de5'],
      ['jar', 66, 386, 0.9, '#f4a261'], ['jar', 150, 390, 0.8, '#2a9d8f'],
      ['jar', 330, 388, 0.9, '#e76f51'], ['barrel', 500, 392, 0.9, '#9a6a3f'],
      ['cat', 216, 402, 0.9, '#e8e3d9'], ['owl', 356, 300, 0.9, '#b08968'],
      ['balloon', 150, 220, 0.9, '#ef476f'], ['balloon', 448, 214, 0.8, '#ffd166'],
      ['sign', 280, 262, 1, '#f2e3c6'], ['lamp', 36, 356, 1, '#ffd166'],
      ['lamp', 524, 356, 1, '#ffd166'], ['flower', 250, 424, 0.8, '#ef476f'],
    ],
    diffs: [
      { i: 0, colour: '#ffd166', note: 'the moon turns gold' },
      { i: 5, colour: '#4cc9f0', note: 'a lantern changes colour' },
      { i: 10, colour: '#e4572e', note: 'the middle stall awning' },
      { i: 16, hide: true, note: 'the white cat slips away' },
      { i: 18, dy: -34, note: 'a balloon drifts higher' },
      { i: 22, hide: true, note: 'a street lamp is missing' },
    ],
  },
  {
    name: 'Orchard Garden', time: 170,
    sky: ['#bfe8f2', '#e8f7d6'], ground: '#7fb069', groundY: 320,
    objects: [
      ['sun', 500, 70, 0.95, '#ffdf6b'], ['cloud', 120, 66, 1, '#ffffff'],
      ['cloud', 330, 92, 0.8, '#ffffff'], ['tree', 84, 320, 1.35, '#3f7d4e'],
      ['tree', 470, 320, 1.25, '#4c956c'], ['tree', 280, 330, 1, '#2d6a4f'],
      ['house', 178, 322, 0.85, '#fdf0d5'], ['fence', 60, 368, 1, '#c9a24b'],
      ['fence', 500, 368, 1, '#c9a24b'], ['flower', 70, 424, 1, '#ef476f'],
      ['flower', 150, 436, 0.9, '#ffd166'], ['flower', 240, 420, 1, '#9b5de5'],
      ['flower', 350, 434, 0.9, '#ef476f'], ['flower', 452, 422, 1, '#f4a261'],
      ['mushroom', 196, 402, 0.9, '#e4572e'], ['mushroom', 402, 404, 0.75, '#e4572e'],
      ['butterfly', 150, 190, 1, '#9b5de5'], ['butterfly', 390, 160, 0.85, '#f4a261'],
      ['bird', 252, 130, 0.9, '#38618c'], ['kite', 452, 196, 0.85, '#ef476f'],
      ['cat', 316, 388, 0.95, '#f4a261'], ['barrel', 116, 380, 0.8, '#9a6a3f'],
      ['apple', 62, 238, 0.8, '#e63946'], ['apple', 104, 262, 0.8, '#e63946'],
      ['apple', 488, 252, 0.8, '#e63946'], ['sign', 280, 368, 0.9, '#f2e3c6'],
    ],
    diffs: [
      { i: 3, colour: '#e9b44c', note: 'a tree turns autumn gold' },
      { i: 9, colour: '#4cc9f0', note: 'a flower changes colour' },
      { i: 14, hide: true, note: 'a mushroom is picked' },
      { i: 16, colour: '#ef476f', note: 'a butterfly changes colour' },
      { i: 20, flip: true, note: 'the ginger cat turns around' },
      { i: 22, hide: true, note: 'an apple is missing' },
      { i: 19, dy: 30, note: 'the kite dips lower' },
    ],
  },
  {
    name: 'Clockmaker Workshop', time: 180,
    sky: ['#5e4632', '#8a6a4a'], ground: '#6b4f35', groundY: 360,
    objects: [
      ['window', 96, 120, 1.1, '#bfe8f2'], ['window', 464, 120, 1.1, '#bfe8f2'],
      ['clock', 280, 118, 1.25, '#f2e3c6'], ['lamp', 170, 190, 1, '#ffd166'],
      ['lamp', 390, 190, 1, '#ffd166'], ['shelf', 110, 258, 1, '#9a6a3f'],
      ['shelf', 450, 258, 1, '#9a6a3f'], ['jar', 74, 232, 0.8, '#2a9d8f'],
      ['jar', 112, 232, 0.8, '#e76f51'], ['jar', 420, 232, 0.8, '#f4a261'],
      ['jar', 458, 232, 0.8, '#9b5de5'], ['table', 280, 392, 1.2, '#8a6a4a'],
      ['gear', 196, 340, 0.9, '#c9a24b'], ['gear', 280, 330, 1.1, '#b08968'],
      ['gear', 364, 340, 0.9, '#c9a24b'], ['cat', 452, 402, 0.95, '#4a4a55'],
      ['owl', 96, 402, 0.95, '#b08968'], ['barrel', 36, 404, 0.9, '#9a6a3f'],
      ['barrel', 524, 404, 0.9, '#9a6a3f'], ['star', 280, 220, 0.8, '#ffd166'],
      ['book', 226, 386, 0.9, '#c1443c'], ['book', 330, 386, 0.9, '#38618c'],
      ['lantern', 280, 262, 0.85, '#ff6b6b'], ['key', 170, 300, 0.9, '#c9a24b'],
      ['key', 390, 300, 0.9, '#c9a24b'],
    ],
    diffs: [
      { i: 2, colour: '#ffd166', note: 'the clock face turns gold' },
      { i: 7, hide: true, note: 'a jar is gone from the shelf' },
      { i: 13, colour: '#e4572e', note: 'the great gear is painted red' },
      { i: 15, flip: true, note: 'the workshop cat turns' },
      { i: 19, hide: true, note: 'the brass star is missing' },
      { i: 20, colour: '#2a9d8f', note: 'a book changes colour' },
      { i: 4, colour: '#ff6b6b', note: 'a lamp glows red' },
    ],
  },
  {
    name: 'Winter Village', time: 190,
    sky: ['#2b3a67', '#6a8eae'], ground: '#eef4f8', groundY: 330,
    objects: [
      ['moon', 84, 72, 0.95, '#f7e8b0'], ['star', 220, 58, 0.8, '#ffffff'],
      ['star', 380, 84, 0.7, '#ffffff'], ['star', 500, 52, 0.9, '#ffffff'],
      ['pine', 52, 330, 1.25, '#2d6a4f'], ['pine', 508, 330, 1.25, '#2d6a4f'],
      ['pine', 150, 338, 0.95, '#40916c'], ['house', 250, 330, 1.05, '#f2e3c6'],
      ['house', 392, 336, 0.9, '#f7c8a0'], ['snowman', 120, 402, 1.05, '#ffffff'],
      ['snowman', 462, 410, 0.85, '#ffffff'], ['lamp', 196, 356, 1, '#ffd166'],
      ['lamp', 340, 356, 1, '#ffd166'], ['gift', 280, 420, 0.95, '#e63946'],
      ['gift', 330, 428, 0.8, '#2a9d8f'], ['gift', 228, 428, 0.8, '#9b5de5'],
      ['sled', 392, 424, 0.95, '#c1443c'], ['owl', 52, 238, 0.9, '#b08968'],
      ['cat', 170, 428, 0.9, '#4a4a55'], ['snowflake', 300, 150, 0.9, '#ffffff'],
      ['snowflake', 440, 180, 0.75, '#ffffff'], ['snowflake', 140, 170, 0.75, '#ffffff'],
      ['lantern', 250, 238, 0.85, '#ff6b6b'], ['fence', 70, 372, 0.9, '#b08968'],
      ['fence', 490, 372, 0.9, '#b08968'],
    ],
    diffs: [
      { i: 0, hide: true, note: 'the moon is hidden' },
      { i: 4, colour: '#74c69d', note: 'a pine is paler' },
      { i: 9, colour: '#ffd166', note: 'a snowman turns gold' },
      { i: 13, colour: '#4cc9f0', note: 'a gift is rewrapped' },
      { i: 16, flip: true, note: 'the sled faces the other way' },
      { i: 17, hide: true, note: 'the owl has flown' },
      { i: 19, dy: 36, note: 'a snowflake falls lower' },
      { i: 22, colour: '#ffd166', note: 'the lantern turns gold' },
    ],
  },
  {
    name: 'Desert Oasis', time: 200,
    sky: ['#ffe3a3', '#ffb26b'], ground: '#e9c46a', groundY: 340,
    objects: [
      ['sun', 280, 84, 1.3, '#ffdf6b'], ['cloud', 96, 70, 0.9, '#fff3e0'],
      ['cloud', 468, 96, 0.8, '#fff3e0'], ['pyramid', 92, 340, 1.15, '#d9a05b'],
      ['pyramid', 486, 340, 0.95, '#c98f45'], ['palm', 196, 348, 1.15, '#2d6a4f'],
      ['palm', 386, 348, 1.05, '#40916c'], ['pond', 290, 414, 1.15, '#4cc9f0'],
      ['tent', 96, 398, 1, '#c1443c'], ['tent', 478, 404, 0.9, '#38618c'],
      ['cactus', 160, 410, 0.95, '#2a9d8f'], ['cactus', 430, 418, 0.8, '#2a9d8f'],
      ['camel', 290, 356, 1, '#c98f45'], ['jar', 226, 420, 0.85, '#e76f51'],
      ['jar', 356, 424, 0.85, '#9b5de5'], ['bird', 170, 150, 0.9, '#5b4a68'],
      ['bird', 400, 132, 0.8, '#5b4a68'], ['rock', 52, 438, 0.9, '#b08968'],
      ['rock', 516, 440, 0.9, '#b08968'], ['flower', 250, 444, 0.8, '#ef476f'],
      ['flower', 332, 448, 0.8, '#ffd166'], ['lantern', 196, 262, 0.85, '#ff6b6b'],
      ['lantern', 386, 268, 0.85, '#ffd166'], ['star', 280, 180, 0.7, '#fff7d6'],
      ['cat', 140, 444, 0.85, '#f4a261'],
    ],
    diffs: [
      { i: 0, scale: 0.75, note: 'the sun shrinks' },
      { i: 3, colour: '#b08968', note: 'a pyramid darkens' },
      { i: 5, flip: true, note: 'a palm leans the other way' },
      { i: 8, colour: '#2a9d8f', note: 'a tent changes colour' },
      { i: 12, flip: true, note: 'the camel turns around' },
      { i: 15, hide: true, note: 'a bird is gone' },
      { i: 19, colour: '#4cc9f0', note: 'a flower changes colour' },
      { i: 21, colour: '#4cc9f0', note: 'a lantern changes colour' },
      { i: 24, hide: true, note: 'the desert cat is missing' },
    ],
  },
];

// The object as the right-hand picture draws it, after its difference.
function mutatedObject(level, diff) {
  const base = level.objects[diff.i];
  const obj = { kind: base[0], x: base[1], y: base[2], s: base[3], colour: base[4], flip: !!base[5] };
  if (diff.colour) obj.colour = diff.colour;
  if (diff.dy) obj.y += diff.dy;
  if (diff.dx) obj.x += diff.dx;
  if (diff.scale) obj.s *= diff.scale;
  if (diff.flip) obj.flip = !obj.flip;
  obj.hidden = !!diff.hide;
  return obj;
}

function plainObject(tuple) {
  return { kind: tuple[0], x: tuple[1], y: tuple[2], s: tuple[3], colour: tuple[4], flip: !!tuple[5], hidden: false };
}
