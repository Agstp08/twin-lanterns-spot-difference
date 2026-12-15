// Twin Lanterns — every picture is painted in code on a canvas.
// One small painter per object kind; no images, no fonts, no network.
'use strict';

function paintScene(ctx, level, side, found, hintIndex, pulse) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, level.sky[0]);
  sky.addColorStop(1, level.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.fillStyle = level.ground;
  ctx.fillRect(0, level.groundY, PANEL_W, PANEL_H - level.groundY);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(0, level.groundY, PANEL_W, 5);

  const byIndex = new Map(level.diffs.map((d, n) => [d.i, n]));
  level.objects.forEach((tuple, i) => {
    let obj = plainObject(tuple);
    if (side === 'right' && byIndex.has(i)) obj = mutatedObject(level, level.diffs[byIndex.get(i)]);
    if (!obj.hidden) paintObject(ctx, obj);
  });

  // Found differences wear a bright ring on both pictures.
  level.diffs.forEach((diff, n) => {
    if (!found.has(n)) return;
    const base = plainObject(level.objects[diff.i]);
    const moved = mutatedObject(level, diff);
    const at = side === 'right' && !moved.hidden ? moved : base;
    ringMarker(ctx, at.x, at.y, 34 + Math.sin(pulse * 4 + n) * 2, '#37e08b');
  });
  if (hintIndex >= 0 && !found.has(hintIndex)) {
    const diff = level.diffs[hintIndex];
    const base = plainObject(level.objects[diff.i]);
    ringMarker(ctx, base.x, base.y, 46 + Math.sin(pulse * 6) * 6, '#ffd166');
  }
}

function ringMarker(ctx, x, y, r, colour) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 5;
  ctx.shadowColor = colour;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function paintObject(ctx, o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale((o.flip ? -1 : 1) * o.s, o.s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const c = o.colour;
  const dark = 'rgba(30,24,40,0.55)';
  const P = PAINTERS[o.kind] || PAINTERS.star;
  P(ctx, c, dark);
  ctx.restore();
}

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fill();
}
function line(ctx, x1, y1, x2, y2, colour, w) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = w || 4;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

const PAINTERS = {
  sun(ctx, c) {
    ctx.strokeStyle = c; ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, Math.cos(a) * 34, Math.sin(a) * 34, Math.cos(a) * 48, Math.sin(a) * 48, c, 5);
    }
    circle(ctx, 0, 0, 30, c);
    circle(ctx, -9, -4, 3.5, '#8a5a2b'); circle(ctx, 9, -4, 3.5, '#8a5a2b');
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 4, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  },
  moon(ctx, c) {
    circle(ctx, 0, 0, 30, c);
    circle(ctx, -11, 9, 6, 'rgba(160,130,60,0.45)');
    circle(ctx, 10, -13, 5, 'rgba(160,130,60,0.45)');
    circle(ctx, 13, 12, 4, 'rgba(160,130,60,0.4)');
    circle(ctx, -7, -9, 2.8, '#8a6a2b'); circle(ctx, 8, -9, 2.8, '#8a6a2b');
    ctx.strokeStyle = '#8a6a2b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 2, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  },
  cloud(ctx, c) {
    circle(ctx, -26, 6, 20, c); circle(ctx, 0, -6, 27, c);
    circle(ctx, 28, 7, 20, c); box(ctx, -42, 2, 84, 20, c);
  },
  star(ctx, c) {
    ctx.fillStyle = c; ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 9 : 21, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fill();
  },
  bird(ctx, c) {
    ctx.strokeStyle = c; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-14, 2, 15, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.beginPath(); ctx.arc(14, 2, 15, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  },
  mountain(ctx, c) {
    tri(ctx, -72, 26, 0, -86, 72, 26, c);
    tri(ctx, -22, -52, 0, -86, 22, -52, '#ffffff');
  },
  pyramid(ctx, c) {
    tri(ctx, -78, 30, 0, -78, 78, 30, c);
    tri(ctx, 0, -78, 78, 30, 0, 30, 'rgba(0,0,0,0.18)');
    box(ctx, -9, 2, 18, 28, 'rgba(0,0,0,0.35)');
  },
  lighthouse(ctx, c) {
    tri(ctx, -20, 26, -12, -72, 12, -72, '#f7f2e7');
    tri(ctx, 20, 26, 12, -72, -12, -72, '#e8dfcc');
    box(ctx, -16, -46, 32, 15, c); box(ctx, -18, -12, 36, 15, c);
    box(ctx, -14, -92, 28, 20, '#33415c');
    circle(ctx, 0, -82, 8, '#ffd166');
    tri(ctx, -18, -92, 0, -108, 18, -92, c);
  },
  house(ctx, c) {
    box(ctx, -38, -34, 76, 62, c);
    tri(ctx, -48, -34, 0, -72, 48, -34, '#a44a3f');
    box(ctx, 18, -66, 12, 24, '#8a6a4a');
    box(ctx, -11, -4, 22, 32, '#6b4f35');
    box(ctx, -30, -22, 15, 15, '#ffd166'); box(ctx, 16, -22, 15, 15, '#ffd166');
    circle(ctx, 6, 12, 2.6, '#ffd166');
  },
  tree(ctx, c) {
    box(ctx, -6, -6, 12, 40, '#6b4f35');
    circle(ctx, 0, -44, 36, c); circle(ctx, -28, -22, 25, c); circle(ctx, 28, -22, 25, c);
    circle(ctx, -14, -48, 5, 'rgba(255,255,255,0.35)');
  },
  pine(ctx, c) {
    box(ctx, -5, 8, 10, 26, '#6b4f35');
    tri(ctx, -36, 16, 0, -34, 36, 16, c);
    tri(ctx, -28, -14, 0, -62, 28, -14, c);
    tri(ctx, -19, -40, 0, -84, 19, -40, c);
    circle(ctx, 0, -88, 5, '#ffd166');
  },
  palm(ctx, c) {
    ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(0, 34); ctx.quadraticCurveTo(10, -20, 26, -58); ctx.stroke();
    ctx.strokeStyle = c; ctx.lineWidth = 7;
    for (const [dx, dy] of [[-46, -26], [-30, -44], [4, -52], [38, -40], [52, -16]]) {
      ctx.beginPath(); ctx.moveTo(26, -58);
      ctx.quadraticCurveTo(26 + dx * 0.6, -58 + dy, 26 + dx, -58 + dy + 26); ctx.stroke();
    }
    circle(ctx, 20, -50, 7, '#c98f45'); circle(ctx, 34, -48, 7, '#c98f45');
  },
  lamp(ctx, c) {
    box(ctx, -3, -52, 6, 82, '#33415c');
    circle(ctx, 0, -62, 15, c);
    ctx.strokeStyle = '#33415c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -62, 15, 0, Math.PI * 2); ctx.stroke();
    box(ctx, -14, 28, 28, 6, '#33415c');
  },
  lantern(ctx, c) {
    line(ctx, 0, -46, 0, -26, 'rgba(0,0,0,0.5)', 3);
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, 0, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 3;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.ellipse(dx * 0.4, 0, Math.max(4, 24 - Math.abs(dx)), 30, 0, 0, Math.PI * 2); ctx.stroke();
    }
    box(ctx, -11, -34, 22, 8, '#c9a24b'); box(ctx, -11, 26, 22, 8, '#c9a24b');
    line(ctx, 0, 34, 0, 50, '#c9a24b', 4);
    circle(ctx, 0, 0, 8, 'rgba(255,244,190,0.85)');
  },
  boat(ctx, c) {
    tri(ctx, -52, 8, 52, 8, 34, 34, c);
    tri(ctx, -52, 8, -34, 34, 34, 34, c);
    box(ctx, -3, -58, 6, 66, '#6b4f35');
    tri(ctx, 5, -56, 5, 2, 42, 2, '#fdf6e3');
    tri(ctx, -5, -46, -5, 2, -34, 2, '#f2e3c6');
    circle(ctx, -22, 18, 5, '#fdf6e3'); circle(ctx, 0, 20, 5, '#fdf6e3'); circle(ctx, 22, 18, 5, '#fdf6e3');
  },
  wave(ctx, c) {
    ctx.strokeStyle = c; ctx.lineWidth = 6;
    ctx.beginPath();
    for (let x = -52; x <= 52; x += 4) {
      const y = Math.sin((x + 52) / 16) * 7;
      x === -52 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  },
  barrel(ctx, c) {
    box(ctx, -20, -28, 40, 56, c);
    box(ctx, -22, -16, 44, 7, 'rgba(0,0,0,0.3)');
    box(ctx, -22, 12, 44, 7, 'rgba(0,0,0,0.3)');
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3;
    line(ctx, -8, -28, -8, 28, 'rgba(0,0,0,0.25)', 3);
    line(ctx, 8, -28, 8, 28, 'rgba(0,0,0,0.25)', 3);
  },
  cat(ctx, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, 12, 26, 17, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, 24, -6, 15, c);
    tri(ctx, 13, -16, 16, -30, 24, -18, c);
    tri(ctx, 27, -18, 35, -30, 37, -14, c);
    ctx.strokeStyle = c; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-24, 10); ctx.quadraticCurveTo(-44, -2, -38, -24); ctx.stroke();
    circle(ctx, 29, -8, 2.6, '#1d2447');
    line(ctx, 34, -2, 46, -4, 'rgba(0,0,0,0.4)', 2);
    box(ctx, -16, 24, 9, 12, c); box(ctx, 10, 24, 9, 12, c);
  },
  owl(ctx, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, 0, 24, 32, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, -10, -12, 9, '#fdf6e3'); circle(ctx, 10, -12, 9, '#fdf6e3');
    circle(ctx, -10, -12, 4, '#1d2447'); circle(ctx, 10, -12, 4, '#1d2447');
    tri(ctx, -5, -2, 5, -2, 0, 7, '#f4a261');
    ctx.fillStyle = 'rgba(253,246,227,0.75)';
    ctx.beginPath(); ctx.ellipse(0, 16, 13, 15, 0, 0, Math.PI * 2); ctx.fill();
    tri(ctx, -22, -24, -14, -38, -8, -26, c);
    tri(ctx, 22, -24, 14, -38, 8, -26, c);
  },
  flag(ctx, c) {
    box(ctx, -2, -44, 5, 66, '#6b4f35');
    tri(ctx, 3, -44, 40, -32, 3, -20, c);
  },
  kite(ctx, c) {
    tri(ctx, 0, -36, 26, 0, 0, 40, c);
    tri(ctx, 0, -36, -26, 0, 0, 40, 'rgba(255,255,255,0.45)');
    ctx.strokeStyle = 'rgba(30,24,40,0.6)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 40); ctx.quadraticCurveTo(-16, 62, 4, 84); ctx.stroke();
    tri(ctx, -8, 58, 4, 64, -4, 72, '#ffd166');
  },
  stall(ctx, c) {
    box(ctx, -52, -6, 104, 12, '#6b4f35');
    box(ctx, -46, 6, 10, 44, '#6b4f35'); box(ctx, 36, 6, 10, 44, '#6b4f35');
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#fdf6e3' : c;
      ctx.beginPath();
      ctx.moveTo(-58 + i * 23.2, -38); ctx.lineTo(-35 + i * 23.2, -38);
      ctx.lineTo(-40 + i * 23.2, -8); ctx.lineTo(-52 + i * 23.2, -8);
      ctx.closePath(); ctx.fill();
    }
    box(ctx, -58, -44, 116, 8, c);
    circle(ctx, -30, -18, 8, '#e63946'); circle(ctx, -8, -18, 8, '#ffd166');
    circle(ctx, 14, -18, 8, '#7fb069'); circle(ctx, 34, -18, 8, '#f4a261');
  },
  jar(ctx, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, 6, 19, 26, 0, 0, Math.PI * 2); ctx.fill();
    box(ctx, -11, -26, 22, 10, c);
    box(ctx, -13, -31, 26, 6, 'rgba(0,0,0,0.3)');
    circle(ctx, -6, -2, 5, 'rgba(255,255,255,0.4)');
  },
  balloon(ctx, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, -14, 25, 31, 0, 0, Math.PI * 2); ctx.fill();
    tri(ctx, -6, 16, 6, 16, 0, 26, c);
    ctx.strokeStyle = 'rgba(30,24,40,0.55)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.quadraticCurveTo(10, 44, -2, 62); ctx.stroke();
    circle(ctx, -9, -26, 6, 'rgba(255,255,255,0.45)');
  },
  sign(ctx, c) {
    box(ctx, -4, -6, 8, 44, '#6b4f35');
    box(ctx, -40, -34, 80, 32, c);
    ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 4;
    ctx.strokeRect(-40, -34, 80, 32);
    line(ctx, -28, -22, 28, -22, '#8a6a4a', 4);
    line(ctx, -20, -11, 20, -11, '#8a6a4a', 4);
  },
  flower(ctx, c) {
    line(ctx, 0, 30, 0, -2, '#2d6a4f', 5);
    tri(ctx, 0, 16, -18, 6, 0, 26, '#40916c');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, Math.cos(a) * 14, -14 + Math.sin(a) * 14, 10, c);
    }
    circle(ctx, 0, -14, 8, '#ffd166');
  },
  mushroom(ctx, c) {
    box(ctx, -9, -2, 18, 28, '#fdf0d5');
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(0, -2, 30, Math.PI, 0); ctx.closePath(); ctx.fill();
    circle(ctx, -14, -16, 5, '#ffffff'); circle(ctx, 8, -24, 6, '#ffffff');
    circle(ctx, 18, -10, 4, '#ffffff');
  },
  butterfly(ctx, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(-17, -10, 17, 12, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(17, -10, 17, 12, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-14, 12, 13, 10, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, 12, 13, 10, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33415c';
    ctx.beginPath(); ctx.ellipse(0, 0, 5, 19, 0, 0, Math.PI * 2); ctx.fill();
    line(ctx, 0, -16, -12, -30, '#33415c', 3);
    line(ctx, 0, -16, 12, -30, '#33415c', 3);
  },
  fence(ctx, c) {
    for (let i = -2; i <= 2; i++) {
      box(ctx, i * 22 - 5, -26, 10, 52, c);
      tri(ctx, i * 22 - 6, -26, i * 22, -38, i * 22 + 6, -26, c);
    }
    box(ctx, -56, -14, 112, 7, c);
    box(ctx, -56, 8, 112, 7, c);
  },
  apple(ctx, c) {
    circle(ctx, -9, 4, 15, c); circle(ctx, 9, 4, 15, c);
    line(ctx, 0, -8, 3, -22, '#6b4f35', 4);
    ctx.fillStyle = '#40916c';
    ctx.beginPath(); ctx.ellipse(13, -18, 11, 6, -0.5, 0, Math.PI * 2); ctx.fill();
    circle(ctx, -8, -2, 4, 'rgba(255,255,255,0.5)');
  },
  window(ctx, c) {
    box(ctx, -36, -48, 72, 96, '#6b4f35');
    box(ctx, -29, -41, 58, 82, c);
    line(ctx, 0, -41, 0, 41, '#6b4f35', 6);
    line(ctx, -29, 0, 29, 0, '#6b4f35', 6);
    circle(ctx, 14, -24, 8, '#fff7d6');
    tri(ctx, -29, 41, -6, 8, 12, 41, 'rgba(63,125,78,0.65)');
  },
  clock(ctx, c) {
    circle(ctx, 0, 0, 44, '#6b4f35');
    circle(ctx, 0, 0, 37, c);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(ctx, Math.cos(a) * 30, Math.sin(a) * 30, Math.cos(a) * 34, Math.sin(a) * 34, '#6b4f35', 3);
    }
    line(ctx, 0, 0, 0, -24, '#33415c', 5);
    line(ctx, 0, 0, 17, 10, '#33415c', 5);
    circle(ctx, 0, 0, 5, '#c1443c');
  },
  shelf(ctx, c) {
    box(ctx, -58, 16, 116, 9, c);
    tri(ctx, -48, 25, -48, 42, -34, 25, c);
    tri(ctx, 48, 25, 48, 42, 34, 25, c);
  },
  table(ctx, c) {
    box(ctx, -78, -22, 156, 12, c);
    box(ctx, -68, -10, 11, 46, '#6b4f35'); box(ctx, 57, -10, 11, 46, '#6b4f35');
    box(ctx, -68, 24, 136, 7, 'rgba(0,0,0,0.25)');
  },
  gear(ctx, c) {
    ctx.fillStyle = c;
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
      ctx.fillRect(-7, -38, 14, 16); ctx.restore();
    }
    circle(ctx, 0, 0, 27, c);
    circle(ctx, 0, 0, 11, 'rgba(40,30,20,0.75)');
  },
  book(ctx, c) {
    box(ctx, -22, -30, 44, 60, c);
    box(ctx, -22, -30, 9, 60, 'rgba(0,0,0,0.3)');
    box(ctx, -6, -18, 20, 5, '#f2e3c6');
    box(ctx, -6, -6, 20, 5, '#f2e3c6');
    circle(ctx, 4, 14, 7, '#ffd166');
  },
  key(ctx, c) {
    ctx.strokeStyle = c; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(-20, 0, 14, 0, Math.PI * 2); ctx.stroke();
    line(ctx, -7, 0, 34, 0, c, 7);
    line(ctx, 22, 0, 22, 15, c, 7);
    line(ctx, 34, 0, 34, 19, c, 7);
  },
  snowman(ctx, c) {
    circle(ctx, 0, 22, 27, c); circle(ctx, 0, -14, 19, c);
    box(ctx, -16, -40, 32, 7, '#33415c'); box(ctx, -11, -58, 22, 19, '#33415c');
    tri(ctx, 0, -14, 24, -10, 0, -7, '#f4a261');
    circle(ctx, -6, -19, 2.8, '#1d2447'); circle(ctx, 7, -19, 2.8, '#1d2447');
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, -2, 15, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    line(ctx, -22, 12, -46, -6, '#6b4f35', 5);
    line(ctx, 22, 12, 46, -10, '#6b4f35', 5);
    circle(ctx, 0, 16, 3.4, '#33415c'); circle(ctx, 0, 29, 3.4, '#33415c');
  },
  gift(ctx, c) {
    box(ctx, -24, -14, 48, 42, c);
    box(ctx, -27, -24, 54, 12, c);
    box(ctx, -4, -24, 8, 52, '#ffd166');
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(-11, -32, 11, 7, -0.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(11, -32, 11, 7, 0.5, 0, Math.PI * 2); ctx.stroke();
  },
  sled(ctx, c) {
    box(ctx, -38, -8, 76, 9, c);
    box(ctx, -30, -24, 9, 17, '#8a6a4a'); box(ctx, 16, -24, 9, 17, '#8a6a4a');
    box(ctx, -34, -28, 66, 8, '#8a6a4a');
    ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-44, 16); ctx.lineTo(38, 16);
    ctx.quadraticCurveTo(56, 16, 54, -2); ctx.stroke();
    line(ctx, -26, 1, -26, 16, '#8a6a4a', 6);
    line(ctx, 24, 1, 24, 16, '#8a6a4a', 6);
  },
  snowflake(ctx, c) {
    ctx.strokeStyle = c; ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.cos(a), y = Math.sin(a);
      line(ctx, 0, 0, x * 24, y * 24, c, 4);
      line(ctx, x * 15, y * 15, x * 15 - y * 8 + x * 6, y * 15 + x * 8 + y * 6, c, 3);
      line(ctx, x * 15, y * 15, x * 15 + y * 8 + x * 6, y * 15 - x * 8 + y * 6, c, 3);
    }
  },
  cactus(ctx, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, -8, 15, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-26, -16, 10, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(26, -26, 10, 24, 0, 0, Math.PI * 2); ctx.fill();
    box(ctx, -30, -2, 18, 10, c); box(ctx, 14, -12, 18, 10, c);
    circle(ctx, 0, -52, 7, '#ef476f');
    line(ctx, 0, -40, 0, 26, 'rgba(0,0,0,0.18)', 3);
  },
  tent(ctx, c) {
    tri(ctx, -52, 34, 0, -42, 52, 34, c);
    tri(ctx, -18, 34, 0, -8, 18, 34, 'rgba(0,0,0,0.45)');
    line(ctx, 0, -42, 0, -58, '#6b4f35', 4);
    tri(ctx, 0, -58, 24, -50, 0, -42, '#ffd166');
  },
  pond(ctx, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, 0, 86, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(-24, -4, 30, 8, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(34, 6, 24, 7, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  },
  camel(ctx, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(-4, -6, 42, 24, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, -16, -30, 17, c); circle(ctx, 14, -30, 17, c);
    ctx.strokeStyle = c; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(32, -18); ctx.quadraticCurveTo(52, -38, 54, -58); ctx.stroke();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(62, -62, 17, 11, 0.2, 0, Math.PI * 2); ctx.fill();
    circle(ctx, 58, -66, 2.8, '#1d2447');
    box(ctx, -34, 10, 10, 42, c); box(ctx, -12, 12, 10, 40, c);
    box(ctx, 14, 12, 10, 40, c); box(ctx, 30, 8, 10, 44, c);
    box(ctx, -24, -40, 34, 14, '#c1443c');
    line(ctx, -44, -14, -56, 22, c, 7);
  },
  rock(ctx, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-34, 18); ctx.lineTo(-22, -12); ctx.lineTo(2, -24);
    ctx.lineTo(28, -8); ctx.lineTo(36, 18); ctx.closePath(); ctx.fill();
    tri(ctx, -22, -12, 2, -24, 6, 18, 'rgba(255,255,255,0.22)');
  },
};
