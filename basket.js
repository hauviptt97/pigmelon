// Pigmelon, the crate on the screen: hands, drawing, prizes. The rules live in drop.js; the garden outside keeps growing and every match helps it along.
'use strict';
const BASKET = (() => {
let run = DROP.read(save.run), aim = 50, held = false, ids = DROP.LINE.map(p => SIM.make(p, p)), back = null, joined = 0, overT = 0, warm = 0, lastTop = 0; const C = { s: 1, x: 0, y: 0, left: 0, right: 0, top: 0 }, FIT = [1.02, 1.04, 1, .97, .98, 1.02, .98, .98], keys = { l: false, r: false };
// of each plant the player's own best friend jumps into the crate
const cast = () => { ids = DROP.LINE.map(p => { let b = SIM.make(p, p), n = 0; for (let a = 0; a < SIM.N; a++) { const id = SIM.make(p, a), v = g.seen[id] ? SIM.stars(g, id) * 10 + (g.gold[id] ? 60 : 0) + (a === p ? 1 : 0) : 0; if (v > n) { n = v; b = id; } } return b; }); for (const id of ids) ART.load('c' + id); };
const start = () => { run = DROP.fresh(); aim = 50; joined = 0; overT = 0; persist(); }, pack = () => run && !run.over ? DROP.pack(run) : null;
function open() { document.activeElement?.blur?.(); cast(); if (!run) start(); hud(); layout(); ART.load('thung').then(() => { back = null; }); }
function layout() { // the crate is as big as it can be: under the score on tall screens, on the right half of wide ones
  const p = V.p, em = parseFloat(getComputedStyle(document.body).fontSize) * p; back = null; let x0, x1, y0, y1;
  if (V.wide) { x0 = V.W * .5; x1 = V.W - em * 2.6; y0 = em * .5; y1 = V.H - em * .6; } else { const r = $('#score').getBoundingClientRect(), q = $('#patch').getBoundingClientRect(); x0 = 0; x1 = V.W; y0 = r.bottom * p + em * .2; y1 = q.top * p - em * .55; }
  C.s = max(.5, min((x1 - x0) / 137, (y1 - y0) / (DROP.H + 13 + 31))); const mid = (x0 + x1) / 2; C.x = mid - 50 * C.s; C.y = y1 - (DROP.H + 13) * C.s; if (!V.wide) C.y -= max(0, (C.y - 31 * C.s - y0) * .4); C.left = x0; C.right = x1; C.top = C.y - 31 * C.s;
}
function paint() { // the place, out of focus, behind the crate; painted once
  const c = document.createElement('canvas'); c.width = V.W; c.height = V.H; const q = c.getContext('2d'), k = PLACEN(), i = ART.sheets['v-' + k], L = ART.PLACE[k]; q.fillStyle = L.low; q.fillRect(0, 0, V.W, V.H); q.imageSmoothingQuality = 'high'; if (i) { let a = document.createElement('canvas'); a.width = 200; a.height = 125; a.getContext('2d').drawImage(i, 0, 0, 200, 125); const b = document.createElement('canvas'); b.width = 64; b.height = 40; const d = b.getContext('2d'); d.imageSmoothingQuality = 'high'; d.drawImage(a, 0, 0, 64, 40); const z = max(V.W / 1600, V.H / 1000); q.drawImage(b, (V.W - 1600 * z) / 2, V.H - 1000 * z, 1600 * z, 1000 * z); }
  q.fillStyle = 'rgba(60,30,60,.16)'; q.fillRect(0, 0, V.W, V.H); const u = 50 * C.s, x = C.x + u, y = C.y + DROP.H * C.s; q.fillStyle = 'rgba(40,20,50,.25)'; q.beginPath(); q.ellipse(x, y + u * .27, u * 1.42, u * .13, 0, 0, TAU); q.fill(); if (!ART.put(q, 'thung', 'thung', x, y, u)) { q.fillStyle = '#8a5638'; q.fillRect(C.x, C.y, 100 * C.s, DROP.H * C.s); q.fillStyle = '#d98e4e'; q.fillRect(C.x - 11 * C.s, C.y - 6 * C.s, 11 * C.s, (DROP.H + 6) * C.s); q.fillRect(C.x + 100 * C.s, C.y - 6 * C.s, 11 * C.s, (DROP.H + 6) * C.s); q.fillRect(C.x - 14 * C.s, y, 128 * C.s, 13 * C.s); } back = c;
}
const X = x => C.x + x * C.s, Y = y => C.y + y * C.s, toX = px => (px * V.p - C.x) / C.s;
function face(id, m, x, y, r, o = {}) { // a friend whose round body fills the circle; the small picture stands in until the good one is here
  const f = FIT[SIM.plant(id)]; if (!ART.put(cx, 'c' + id, m, x, y + r * 1.0, r * f, { look: g.gold[id] ? 'g' : '', ...o })) ART.put(cx, 'nho', String(id), x, y + r, r * .021, o);
}
function draw(dt, at) {
  const open = $('#card').hidden, t = fx.t; if (open && run && !run.over) { if (keys.l || keys.r) aim = DROP.inside(run.cur, aim + (keys.r ? 1 : -1) * dt * 90); act(DROP.step(run, dt)); }
  if (!back) paint(); cx.drawImage(back, 0, 0); if (!run) return; const s = run, hot = DROP.danger(s), u = 50 * C.s;
  if (hot > .12 || DROP.high(s) < 14) { cx.globalAlpha = hot > .12 ? .55 + sin(t * 12) * .35 : .5; cx.strokeStyle = hot > .12 ? '#ff4a4a' : '#fff2b0'; cx.lineWidth = .9 * C.s; cx.setLineDash([3 * C.s, 2.4 * C.s]); cx.beginPath(); cx.moveTo(X(1), Y(0)); cx.lineTo(X(99), Y(0)); cx.stroke(); cx.setLineDash([]); cx.globalAlpha = 1; }
  if (!s.over) { // the next friend hangs on a stem and shows where it will land
    const x = DROP.inside(s.cur, aim), r = DROP.R[s.cur], sway = sin(t * 2.2) * .05, y = -r - 5, ready = s.wait <= 0; let low = DROP.H - r; for (const b of s.b) { const d = abs(b.x - x), m = b.r + r; if (d < m) low = min(low, b.y - Math.sqrt(m * m - d * d)); } if (ready) { cx.globalAlpha = .5; cx.fillStyle = '#fff'; for (let v = 2; v < low - r * .4; v += 5.2) { cx.beginPath(); cx.arc(X(x), Y(v + (t * 9) % 5.2), .75 * C.s, 0, TAU); cx.fill(); } cx.globalAlpha = 1; }
    const z = ready ? 1 : max(.12, ease(clamp(1 - s.wait / .42, 0, 1))); stalk(X(x) - 2 * C.s, C.top - 12 * C.s, X(x), Y(y - r * 1.05), 34 * C.s); face(ids[s.cur], held ? 'h' : 'n', X(x), Y(y), r * C.s * z, { rot: sway });
  }
  for (const b of [...s.b].sort((a, c) => a.y - c.y)) { const k = b.r * C.s, v = Math.hypot(b.vx, b.vy); b.sq = max(0, (b.sq || 0) - dt * 4); if (b.hit > .3 && !b.sq) b.sq = b.hit; b.hit = 0; b.joy = max(0, (b.joy || 0) - dt); b.tilt = lerp(b.tilt || 0, clamp(b.vx * .012, -.5, .5), min(1, dt * 8)); const q = sin(b.sq * Math.PI) * .1, blink = (t * .27 + b.id * .37) % 1 < .03, m = b.joy > 0 || b.age < .5 && b.was ? 'h' : b.up > .3 ? 'n' : blink || s.over ? 's' : 'n'; face(ids[b.k], m, X(b.x), Y(b.y) + k * q, k, { rot: b.tilt, sx: 1 + q, sy: 1 - q + (v < 4 ? sin(t * 2 + b.id) * .008 : 0) }); if (b.up > .3 && !s.over) glow(X(b.x), Y(b.y), k * 1.2, '#ff5a5aff', .35 + sin(t * 12) * .2); }
  effects(dt); if (s.over && open && (overT += dt) > .9 && !cards.length) { overT = -1e9; ended(); }
}
const COL = ['#8f9cff', '#ff7f9a', '#fff08a', '#ffb35a', '#9be36a', '#ffd23f', '#ff9a3c', '#ff6f86'];
function act(E) {
  for (const o of E) {
    if (o.e === 'land') { if (every('l', 90)) tone(150 + o.b.k * -8, .07, .08 * o.v, { type: 'triangle', to: 90 }); }
    else if (o.e === 'join') {
      const x = X(o.x), y = Y(o.y), k = o.k, id = ids[min(k, 7)], r = SIM.cheer(g, k, Date.now()); joined++; run.coins += r.n; if (o.c) o.c.joy = 1; tone(note(min(9, k + min(4, o.chain - 1)), 330), .2, .13, { type: 'triangle' }); tone(note(min(9, k + 2), 330), .22, .09, { type: 'triangle', at: .07 }); if (k > 2) sfx.squeak(id);
      burst(x, y, [COL[o.a.k], '#fff', COL[min(k, 7)]], 8 + k * 2, 90 + k * 14, 2.2 + k * .25); glow(x, y, DROP.R[min(k, 7)] * C.s * 1.5, '#fff6c8ff', .8); word('+' + o.pts, x, y - DROP.R[min(k, 7)] * C.s * .5, 14 + k * 1.6, o.chain > 2 ? '#ffd23f' : '#fff'); if (o.chain > 2) word('×' + o.chain, x + 16 * C.s, y - 12 * C.s, 20, '#ff9ac0'); if (k > 1) shower(x, y, min(6, k - 1)); help(x, y, k);
      if (k >= 7) { sfx.gold(); burst(x, y, ['#ff6f86', '#8ed64e', '#fff', '#ffe27a'], 46, 260, 4.4); tip(T('bigOne'), 3.4); persist(); } else if (k > lastTop && k > 3) sfx.star(); lastTop = max(lastTop, k); if (every('hud', 60)) hud();
    } else if (o.e === 'over') { overT = 0; sfx.purr(); run.b.forEach(b => { b.joy = 0; }); g.count.run++; persist(); }
  }
}
function help(x, y, k) { const L = $$('#patch button'), at = Date.now(); let n = 0; g.plots.forEach((p, i) => { if (!p || SIM.ripe(p, at) || n > 3 || !L[i]) return; n++; const r = L[i].getBoundingClientRect(); fx.coins.push({ x, y, tx: (r.left + r.width / 2) * V.p, ty: (r.top + r.height / 2) * V.p, t: -n * .05, dx: (random() - .5) * 70 * V.p, dy: -(10 + random() * 40) * V.p, bed: L[i] }); }); } // green sparks run to the plants that are still growing
function ended() {
  const s = run, best = s.score > g.best; if (best) g.best = s.score; persist(); if (best) sfx.fresh(); else sfx.star(); const id = ids[s.top];
  show(`<h2>${T(best ? 'record' : 'full')}</h2><div class="ray ${best ? 'gold' : ''}">${ART.sheets['c' + id] ? big(id, 'h') : mini(id, 'big')}</div><div class="sum">${icon('star')}${s.score}</div><p>${T('bestScore', { n: g.best })}</p><div class="sum small">${icon('coin')}+${fmt(s.coins)}</div><div class="stack">${!s.saved && hasAd() ? `<button class="film" data-do="room">${icon('film')}${T('room')}</button>` : ''}<button class="go" data-do="again">${T('again')}</button><button class="plain" data-do="leave">${T('toGarden')}</button></div>`);
}
function answer(k) { if (k === 'room') video(p => { if (!p) return; for (const b of DROP.rescue(run)) burst(X(b.x), Y(b.y), [COL[b.k], '#fff'], 5, 90, 2.4); overT = 0; $('#card').hidden = true; sfx.dig(); persist(); }); else { start(); $('#card').hidden = true; if (k === 'leave') openTab(null); else rest(() => global()); } }
const global = () => { hud(); };
function hud() {
  if (tab !== 'play' || !run) return; html('#score', `<div><small>${T('score')}</small><b>${run.score}</b><small>${T('bestScore', { n: max(g.best, run.score) })}</small></div><div class="nx"><small>${T('next')}</small>${mini(ids[run.next])}</div>`); const at = Date.now();
  const E = $('#patch'), n = g.plots.length; if (E.children.length !== n) { setTimeout(() => { if (tab === 'play') layout(); }); E.innerHTML = ''; E.style.setProperty('--n', n); E.style.setProperty('--half', Math.ceil(n / 2)); E.classList.toggle('many', n > 5); for (let i = 0; i < n; i++) E.append(Object.assign(document.createElement('button'), { className: 'mini' })); }
  g.plots.forEach((p, i) => { const b = E.children[i], ripe = p && SIM.ripe(p, at), hid = p && secret(p.id); b.dataset.bed = i; b.classList.toggle('ripe', !!ripe); b.setAttribute('aria-label', T(p ? ripe ? 'pick' : 'garden' : 'chooseSeed')); html(b, p ? `${mini(p.id, hid ? 'no' : '')}<span class="bar"><i></i></span>${SIM.thirsty(p, at) ? icon('drop', 'wet') : ''}${ripe ? icon('tick', 'add') : `<small>${short(p, at)}</small>`}` : `${icon('plus', 'first')}<span class="bar"><i></i></span><small>&nbsp;</small>`); const j = b.querySelector('.bar i'); if (j) j.style.width = p ? (1 - SIM.left(p, at) / p.dur) * 100 + '%' : 0; });
}
const short = (p, at) => { const s = SIM.left(p, at); return s < 3600 ? clock(s) : Math.floor((1 - s / p.dur) * 100) + '%'; }; // hours do not fit in the small boxes
function bedTap(i) { // plants can be watered and picked without leaving the crate
  const p = g.plots[i], at = Date.now(), r = $(`#patch [data-bed="${i}"]`).getBoundingClientRect(), x = (r.left + r.width / 2) * V.p, y = (r.top + r.height / 2) * V.p; if (!p) return openTab(null); if (SIM.ripe(p, at)) return harvest(i, at, [x, y]); const c = SIM.water(g, i, at); if (c) { sfx.water(); word('-' + clock(c), x, y - 24 * V.p, 16, '#9be8ff'); burst(x, y, ['#7fd6ff', '#d8f6ff'], 10, 80, 2.2); persist(); hud(); } else sfx.tap();
}
function guide(t) { // three lessons, one after the other
  const n = g.count.join; if (g.count.run || n > 6 || !run || run.over) return pointer(null); if (run.n < 2) { tip(T('tDrop'), .6, true); return pointer([X(50 + sin(t * 1.6) * 30) / V.p, Y(8) / V.p], t); } if (n < 2) tip(T('tJoin'), .6, true); else tip(T('tGrow'), .6, true); pointer(null);
}
// ---------- hands ----------
const live = () => tab === 'play' && mode === 'play' && $('#card').hidden && run && !run.over, go = () => { if (DROP.drop(run, aim)) { tone(420, .1, .1, { type: 'triangle', to: 260 }); hud(); if (run.n % 8 === 0) persist(); } };
const down = e => { if (!live()) return; held = true; aim = clamp(toX(e.clientX), 0, 100); }, move = e => { if (live() && (held || e.pointerType === 'mouse')) aim = clamp(toX(e.clientX), 0, 100); }, up = e => { if (!held) return; held = false; if (e.type === 'pointerup' && live()) { aim = clamp(toX(e.clientX), 0, 100); go(); } };
cv.addEventListener('pointermove', move); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, up);
const key = (e, on) => { const k = e.key; if (k === 'ArrowLeft' || k === 'a') keys.l = on; else if (k === 'ArrowRight' || k === 'd') keys.r = on; else if (on && !e.repeat && (k === ' ' || k === 'ArrowDown' || k === 'Enter') && !(k !== 'ArrowDown' && e.target.closest?.('button'))) { if (live()) go(); } else if (on && !e.repeat && /^[1-9]$/.test(k) && +k <= g.plots.length) bedTap(+k - 1); else return false; return true; };
$('#patch').addEventListener('click', e => { wake(); const b = e.target.closest('button'); b?.blur(); if (b && mode === 'play' && $('#card').hidden) bedTap(+b.dataset.bed); });
return { open, layout, draw, hud, guide, ended, down, key, answer, start, pack, stop() { held = keys.l = keys.r = false; }, fresh() { back = null; }, get run() { return run; }, set run(v) { run = v; }, get ids() { return ids; }, get aim() { return aim; }, set aim(v) { aim = v; }, C, X, Y, go, DROP };
})();
