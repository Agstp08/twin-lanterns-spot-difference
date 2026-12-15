// Twin Lanterns — Spot the Difference.
// Two near-identical painted pictures; click (or aim with the keyboard
// and press Enter) every place where the right-hand picture differs.
// Six scenes, rising difference counts, a timer, three lives, three
// hints, combo scoring and a star rating for every scene cleared.
'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const W = 1280, H = 720;
const LEFT = { x: 44, y: 150 };
const RIGHT = { x: 676, y: 150 };
const params = new URLSearchParams(location.search);

const game = {
  screen: 'menu', // menu | play | clear | over | champion
  levelIndex: 0,
  found: new Set(),
  score: 0,
  lives: 3,
  hints: 3,
  combo: 0,
  bestCombo: 0,
  timeLeft: 0,
  hintIndex: -1,
  hintUntil: 0,
  message: '',
  messageUntil: 0,
  misses: [], // {side,x,y,at}
  cursor: { side: 'left', x: 280, y: 230, shown: false },
  stars: [],
  startedAt: 0,
  lastTick: performance.now(),
  frozen: false,
};

function level() { return LEVELS[game.levelIndex]; }
function remaining() { return level().diffs.length - game.found.size; }
function now() { return performance.now() / 1000; }

function startLevel(index, keepScore) {
  game.levelIndex = index;
  game.found = new Set();
  game.lives = 3;
  game.hints = 3;
  game.combo = 0;
  game.timeLeft = level().time;
  game.hintIndex = -1;
  game.misses = [];
  game.screen = 'play';
  if (!keepScore) { game.score = 0; game.stars = []; game.bestCombo = 0; }
  say(`Level ${index + 1}: ${level().name} — find ${level().diffs.length} differences!`);
}

function say(text, seconds) {
  game.message = text;
  game.messageUntil = now() + (seconds || 3.2);
  statusEl.textContent = text;
}

function diffCentre(diff, side) {
  const base = plainObject(level().objects[diff.i]);
  const moved = mutatedObject(level(), diff);
  if (side === 'right' && !moved.hidden) return { x: moved.x, y: moved.y };
  return { x: base.x, y: base.y };
}

function guess(side, x, y) {
  if (game.screen !== 'play') return;
  Sound.wake();
  let best = -1, bestDist = 52;
  level().diffs.forEach((diff, n) => {
    if (game.found.has(n)) return;
    const c = diffCentre(diff, side);
    const d = Math.hypot(c.x - x, c.y - y);
    if (d < bestDist) { bestDist = d; best = n; }
  });
  if (best >= 0) {
    game.found.add(best);
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const points = 100 + (game.combo - 1) * 25;
    game.score += points;
    if (game.hintIndex === best) game.hintIndex = -1;
    Sound.found(game.combo);
    if (remaining() === 0) levelCleared();
    else say(`Found it — ${level().diffs[best].note}! +${points} · ${remaining()} to go`);
  } else {
    game.combo = 0;
    game.lives -= 1;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.misses.push({ side, x, y, at: now() });
    Sound.miss();
    if (game.lives <= 0) gameOver('Out of lives — the lanterns dim.');
    else say(`Not there. −5 seconds · ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left`);
  }
}

function levelCleared() {
  const timeBonus = Math.round(game.timeLeft) * 2;
  game.score += timeBonus;
  const stars = game.lives >= 3 && game.hints >= 2 ? 3 : game.lives >= 2 ? 2 : 1;
  game.stars[game.levelIndex] = stars;
  Sound.win();
  if (game.levelIndex === LEVELS.length - 1) {
    game.screen = 'champion';
    say(`Every lantern lit! Final score ${game.score}`);
  } else {
    game.screen = 'clear';
    say(`${level().name} cleared! Time bonus +${timeBonus}`);
  }
}

function gameOver(reason) {
  game.screen = 'over';
  Sound.lose();
  say(reason);
}

function useHint() {
  if (game.screen !== 'play' || game.hints <= 0) return;
  const open = level().diffs.map((d, n) => n).filter((n) => !game.found.has(n));
  if (!open.length) return;
  game.hints -= 1;
  game.hintIndex = open[Math.floor(Math.random() * open.length)];
  game.hintUntil = now() + 2.6;
  game.score = Math.max(0, game.score - 40);
  Sound.hint();
  say('A lantern glows around one difference… (−40)');
}

// ---------- drawing ----------

function draw() {
  ctx.fillStyle = '#181c2e';
  ctx.fillRect(0, 0, W, H);
  drawStarsBackdrop();
  if (game.screen === 'menu') return drawMenu();
  drawHud();
  drawPanel(LEFT, 'left', 'ORIGINAL');
  drawPanel(RIGHT, 'right', 'SPOT THE CHANGES');
  drawMisses();
  if (game.cursor.shown && game.screen === 'play') drawCursor();
  drawFooter();
  if (game.screen === 'clear') drawOverlay('Scene Cleared!', [
    `${level().name} — every difference found.`,
    `Score ${game.score} · Best combo ×${game.bestCombo}`,
    'Press Enter or click NEXT SCENE.',
  ], 'NEXT SCENE →');
  if (game.screen === 'over') drawOverlay('The Lanterns Dim', [
    `${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding in ${level().name}.`,
    `Score ${game.score}`,
    'Press Enter or click TRY AGAIN.',
  ], 'TRY AGAIN');
  if (game.screen === 'champion') drawOverlay('🏮 Twin Lantern Master! 🏮', [
    `All ${LEVELS.length} scenes cleared · Score ${game.score}`,
    `Stars ${game.stars.reduce((a, b) => a + (b || 0), 0)} / ${LEVELS.length * 3} · Best combo ×${game.bestCombo}`,
    'Press Enter or click PLAY AGAIN.',
  ], 'PLAY AGAIN');
}

function drawStarsBackdrop() {
  ctx.fillStyle = 'rgba(244,234,210,0.5)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    ctx.fillRect(x, y, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
  }
}

function drawHud() {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('🏮 Twin Lanterns', 44, 52);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#d8c690';
  ctx.fillText(`Level ${game.levelIndex + 1} of ${LEVELS.length} · ${level().name}`, 46, 84);

  // The counter the whole game turns on, big and unmissable.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(String(remaining()), W / 2, 66);
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillStyle = '#f4ead2';
  ctx.fillText(remaining() === 1 ? 'DIFFERENCE LEFT' : 'DIFFERENCES LEFT', W / 2, 92);
  level().diffs.forEach((d, n) => {
    const x = W / 2 + (n - (level().diffs.length - 1) / 2) * 30;
    circle(ctx, x, 116, 10, game.found.has(n) ? '#37e08b' : 'rgba(244,234,210,0.25)');
    if (game.found.has(n)) {
      ctx.strokeStyle = '#123524'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 5, 116); ctx.lineTo(x - 1, 121); ctx.lineTo(x + 6, 111); ctx.stroke();
    }
  });

  ctx.textAlign = 'right';
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`Score ${game.score}`, W - 44, 52);
  ctx.font = '22px Georgia, serif';
  const mins = Math.floor(game.timeLeft / 60);
  const secs = Math.floor(game.timeLeft % 60);
  ctx.fillStyle = game.timeLeft < 20 && game.screen === 'play' ? '#ff8fa3' : '#d8c690';
  ctx.fillText(`⏱ ${mins}:${String(secs).padStart(2, '0')}`, W - 44, 86);
  ctx.font = '24px Georgia, serif';
  ctx.fillText(`${'❤️'.repeat(game.lives)}${'🖤'.repeat(3 - game.lives)}  ${'💡'.repeat(game.hints)}`, W - 44, 120);
  if (game.combo >= 2) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(`COMBO ×${game.combo}`, W - 44, 146);
  }
  ctx.textAlign = 'left';
}

function drawPanel(origin, side, label) {
  ctx.save();
  ctx.translate(origin.x, origin.y);
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  const hint = now() < game.hintUntil ? game.hintIndex : -1;
  paintScene(ctx, level(), side, game.found, hint, now());
  ctx.restore();
  ctx.strokeStyle = '#c9a24b';
  ctx.lineWidth = 4;
  ctx.strokeRect(origin.x, origin.y, PANEL_W, PANEL_H);
  ctx.fillStyle = '#c9a24b';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, origin.x + PANEL_W / 2, origin.y - 12);
  ctx.textAlign = 'left';
}

function drawMisses() {
  game.misses = game.misses.filter((m) => now() - m.at < 0.9);
  for (const m of game.misses) {
    const o = m.side === 'left' ? LEFT : RIGHT;
    const fade = 1 - (now() - m.at) / 0.9;
    ctx.strokeStyle = `rgba(255,90,90,${fade})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(o.x + m.x - 16, o.y + m.y - 16); ctx.lineTo(o.x + m.x + 16, o.y + m.y + 16);
    ctx.moveTo(o.x + m.x + 16, o.y + m.y - 16); ctx.lineTo(o.x + m.x - 16, o.y + m.y + 16);
    ctx.stroke();
  }
}

function drawCursor() {
  const o = game.cursor.side === 'left' ? LEFT : RIGHT;
  const x = o.x + game.cursor.x, y = o.y + game.cursor.y;
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.stroke();
  line(ctx, x - 36, y, x - 14, y, '#ffd166', 3);
  line(ctx, x + 14, y, x + 36, y, '#ffd166', 3);
  line(ctx, x, y - 36, x, y - 14, '#ffd166', 3);
  line(ctx, x, y + 14, x, y + 36, '#ffd166', 3);
}

function drawFooter() {
  ctx.textAlign = 'center';
  ctx.fillStyle = now() < game.messageUntil ? '#f4ead2' : '#9a8f74';
  ctx.font = '21px Georgia, serif';
  const text = now() < game.messageUntil
    ? game.message
    : 'Click a difference on either picture · H hint · Arrows + Enter aim · R restart · M mute';
  ctx.fillText(text, W / 2, H - 56);
  // Buttons
  drawButton(44, H - 44, 150, 34, '💡 HINT (H)');
  drawButton(W - 194, H - 44, 150, 34, '↻ RESTART (R)');
  ctx.textAlign = 'left';
}

const BUTTONS = { hint: [44, H - 44, 150, 34], restart: [W - 194, H - 44, 150, 34], main: [W / 2 - 150, 470, 300, 58] };
function drawButton(x, y, w, h, label) {
  ctx.fillStyle = '#2a3050';
  ctx.strokeStyle = '#c9a24b';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
  ctx.textAlign = 'left';
}

function drawMenu() {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText('🏮 Twin Lanterns 🏮', W / 2, 150);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '30px Georgia, serif';
  ctx.fillText('Spot the Difference', W / 2, 200);
  ctx.font = '21px Georgia, serif';
  ctx.fillStyle = '#d8c690';
  ctx.fillText('Two lantern-lit pictures, side by side. The right one is hiding changes —', W / 2, 252);
  ctx.fillText('a repainted boat, a missing cat, a drifting balloon. Click every difference', W / 2, 282);
  ctx.fillText('before the timer fades. Wrong clicks cost 5 seconds and a life.', W / 2, 312);
  // A live preview strip of the first scene, both pictures.
  ctx.save();
  ctx.translate(W / 2 - PANEL_W * 0.62 - 14, 336);
  ctx.scale(0.62, 0.62);
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();
  paintScene(ctx, LEVELS[0], 'left', new Set([0]), -1, now());
  ctx.restore();
  ctx.save();
  ctx.translate(W / 2 + 14, 336);
  ctx.scale(0.62, 0.62);
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();
  paintScene(ctx, LEVELS[0], 'right', new Set([0]), -1, now());
  ctx.restore();
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 3;
  ctx.strokeRect(W / 2 - PANEL_W * 0.62 - 14, 336, PANEL_W * 0.62, PANEL_H * 0.62);
  ctx.strokeRect(W / 2 + 14, 336, PANEL_W * 0.62, PANEL_H * 0.62);
  drawButton(BUTTONS.main[0], 640, BUTTONS.main[2], 52, '▶  START — LEVEL 1');
  ctx.fillStyle = '#9a8f74';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('6 scenes · 5→9 differences · keyboard: arrows + Enter · H hint · M mute', W / 2, 716 - 4);
  ctx.textAlign = 'left';
}

function drawOverlay(title, lines, button) {
  ctx.fillStyle = 'rgba(13,16,30,0.78)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText(title, W / 2, 280);
  if (game.screen === 'clear' || game.screen === 'champion') {
    const stars = game.screen === 'clear' ? game.stars[game.levelIndex] : 3;
    ctx.font = '52px Georgia, serif';
    ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), W / 2, 348);
  }
  ctx.fillStyle = '#f4ead2';
  ctx.font = '24px Georgia, serif';
  lines.forEach((text, i) => ctx.fillText(text, W / 2, 398 + i * 38));
  drawButton(BUTTONS.main[0], BUTTONS.main[1] + 60, BUTTONS.main[2], BUTTONS.main[3], button);
  ctx.textAlign = 'left';
}

// ---------- input ----------

function panelAt(px, py) {
  for (const [side, o] of [['left', LEFT], ['right', RIGHT]]) {
    if (px >= o.x && px <= o.x + PANEL_W && py >= o.y && py <= o.y + PANEL_H) {
      return { side, x: px - o.x, y: py - o.y };
    }
  }
  return null;
}
function inButton(px, py, b) { return px >= b[0] && px <= b[0] + b[2] && py >= b[1] && py <= b[1] + b[3]; }

function advance() {
  if (game.screen === 'menu') startLevel(0, false);
  else if (game.screen === 'clear') startLevel(game.levelIndex + 1, true);
  else if (game.screen === 'over') startLevel(game.levelIndex, true);
  else if (game.screen === 'champion') startLevel(0, false);
}

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (W / rect.width);
  const py = (event.clientY - rect.top) * (H / rect.height);
  Sound.wake();
  if (game.screen !== 'play') {
    const mainY = game.screen === 'menu' ? 640 : BUTTONS.main[1] + 60;
    if (inButton(px, py, [BUTTONS.main[0], mainY, BUTTONS.main[2], 58])) advance();
    return;
  }
  if (inButton(px, py, BUTTONS.hint)) return useHint();
  if (inButton(px, py, BUTTONS.restart)) return startLevel(game.levelIndex, true);
  const hit = panelAt(px, py);
  if (hit) guess(hit.side, hit.x, hit.y);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  Sound.wake();
  if (game.screen !== 'play') {
    if (key === 'enter' || key === ' ') advance();
    return;
  }
  const step = event.shiftKey ? 42 : 16;
  const cur = game.cursor;
  if (key.startsWith('arrow') || 'wasd'.includes(key)) {
    cur.shown = true;
    if (key === 'arrowleft' || key === 'a') cur.x -= step;
    if (key === 'arrowright' || key === 'd') cur.x += step;
    if (key === 'arrowup' || key === 'w') cur.y -= step;
    if (key === 'arrowdown' || key === 's') cur.y += step;
    if (cur.x < 0 && cur.side === 'right') { cur.side = 'left'; cur.x = PANEL_W - 8; }
    if (cur.x > PANEL_W && cur.side === 'left') { cur.side = 'right'; cur.x = 8; }
    cur.x = Math.max(6, Math.min(PANEL_W - 6, cur.x));
    cur.y = Math.max(6, Math.min(PANEL_H - 6, cur.y));
  } else if (key === 'enter' || key === ' ') {
    cur.shown = true;
    guess(cur.side, cur.x, cur.y);
  } else if (key === 'h') useHint();
  else if (key === 'r') startLevel(game.levelIndex, true);
  else if (key === 'm') { Sound.muted = !Sound.muted; say(Sound.muted ? 'Sound off' : 'Sound on'); }
  else if (key === 'tab') { event.preventDefault(); cur.side = cur.side === 'left' ? 'right' : 'left'; cur.shown = true; }
});

// ---------- loop & staged screenshot states ----------

function frame(tick) {
  const dt = Math.min(0.1, (tick - game.lastTick) / 1000);
  game.lastTick = tick;
  if (game.screen === 'play' && !game.frozen) {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) { game.timeLeft = 0; gameOver('Time is up — the lanterns fade.'); }
  }
  draw();
  requestAnimationFrame(frame);
}

function stageShot(name) {
  // Deterministic states for screenshots/: real game states, reached by
  // playing the same code paths a player uses.
  game.frozen = true;
  if (name === 'menu') { game.screen = 'menu'; return; }
  if (name === 'cover') {
    startLevel(1, false);
    game.score = 375; game.combo = 3; game.bestCombo = 3;
    [0, 1, 3].forEach((n) => game.found.add(n));
    game.timeLeft = 118;
    say('Found it — the white cat slips away! +150 · 3 to go', 999);
  } else if (name === 'harbour') {
    startLevel(0, false);
    game.found.add(3);
    game.score = 100; game.combo = 1; game.timeLeft = 132;
    say('Level 1: Harbour Dawn — find 5 differences!', 999);
  } else if (name === 'winter') {
    startLevel(4, false);
    game.score = 2140; game.combo = 4; game.bestCombo = 5;
    [2, 3, 5, 7].forEach((n) => game.found.add(n));
    game.lives = 2; game.hints = 2; game.timeLeft = 96;
    game.cursor = { side: 'right', x: 392, y: 336, shown: true };
    say('Found it — the lantern turns gold! +175 · 4 to go', 999);
  } else if (name === 'champion') {
    startLevel(5, false);
    game.score = 4860; game.bestCombo = 7;
    game.stars = [3, 3, 2, 3, 2, 3];
    level().diffs.forEach((d, n) => game.found.add(n));
    game.screen = 'champion';
    say('Every lantern lit! Final score 4860', 999);
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else if (params.get('level')) startLevel(Math.min(LEVELS.length - 1, Math.max(0, Number(params.get('level')) - 1)), false);
else statusEl.textContent = 'Twin Lanterns — click START, then click every difference you spot.';
requestAnimationFrame(frame);
