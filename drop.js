// Pigmelon, the basket: friends are dropped into a crate, two of the same kind that touch become one of the next kind. No drawing here.
// The crate is 100 wide and 118 high, y grows downwards, y = 0 is the rim. Eight sizes, the smallest is a blueberry, the biggest a melon.
'use strict';
const DROP = (() => {
const LINE = [6, 7, 2, 1, 3, 5, 4, 0], R = [5.4, 7.2, 9.4, 12.2, 15.4, 19, 23, 27.5], W = 100, H = 118, TOP = 7, G = 520, FAST = 260, OUT = 1.8, REST = .42; // LINE: which plant each size is; OUT: seconds above the rim before it is over
const POINTS = [1, 3, 6, 10, 15, 21, 28, 60], ODDS = [.36, .3, .2, .14]; // points for making size k + 1; two of the biggest pop
const pickSize = (s, rnd) => { if (s.line?.length) return s.line.shift(); const q = rnd(), most = s.n < 3 ? 1 : s.n < 9 ? 2 : 3; let a = 0; for (let i = 0; i < 4; i++) if ((a += ODDS[i]) > q) return Math.min(i, most); return 0; };
function fresh(rnd = Math.random) { const s = { b: [], n: 0, x: 50, cur: 0, next: 0, wait: 0, score: 0, top: 0, chain: 0, chainT: 0, over: 0, saved: 0, coins: 0, id: 1 }; s.cur = pickSize(s, rnd); s.next = pickSize(s, rnd); return s; }
const inside = (k, x) => Math.max(R[k], Math.min(W - R[k], x)), ball = (s, k, x, y, o = {}) => { const b = { id: s.id++, k, x, y, vx: 0, vy: 0, r: R[k], age: 0, up: 0, hit: 0, ...o }; s.b.push(b); return b; };
function drop(s, x, rnd = Math.random) { if (s.over || s.wait > 0) return null; s.x = x; const b = ball(s, s.cur, inside(s.cur, x), -R[s.cur] - 3, { vy: 60 }); s.n++; s.cur = s.next; s.next = pickSize(s, rnd); s.wait = REST; return b; }
// one slice of time in small steps; out collects what happened
function step(s, dt, out = []) {
  if (s.over) return out; s.wait = Math.max(0, s.wait - dt); if (s.chainT > 0 && (s.chainT -= dt) <= 0) s.chain = 0; s.rest = (s.rest || 0) + Math.min(dt, .05); while (s.rest >= 1 / 120) { s.rest -= 1 / 120; tick(s, 1 / 120, out); if (s.over) break; } return out;
}
function tick(s, h, out) {
  const B = s.b, n = B.length; for (const b of B) { b.age += h; if (b.lock) { b.px = b.x; b.py = b.y; b.vx = b.vy = 0; b.on = 1; continue; } b.vy += (s.G || G) * h; b.px = b.x; b.py = b.y; b.x += b.vx * h; b.y += b.vy * h; b.on = 0; if (b.r < R[b.k]) b.r = Math.min(R[b.k], b.r + h * 60); }
  const join = [], hurt = new Set(); for (let q = 0; q < 6; q++) {
    for (let i = 0; i < n; i++) { const a = B[i]; for (let j = i + 1; j < n; j++) { const b = B[j], dx = b.x - a.x, m = a.r + b.r; if (dx > m || dx < -m) continue; const dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= m * m) continue; if (a.lock && b.lock) continue; if (a.k === b.k && (a.lock || b.lock)) hurt.add(a.lock ? a : b); if (a.k === b.k && !a.lock && !b.lock && !a.gone && !b.gone && a.age > .04 && b.age > .04) { a.gone = b.gone = 1; join.push([a, b]); continue; } if (a.gone && b.gone && a.k === b.k) continue; const d = Math.sqrt(d2) || .001, ma = a.lock ? 0 : b.lock ? 1 : b.r * b.r, mb = b.lock ? 0 : a.lock ? 1 : a.r * a.r, k = (m - d) * .85 / d / (ma + mb), ux = dx * k, uy = dy * k; a.x -= ux * ma; a.y -= uy * ma; b.x += ux * mb; b.y += uy * mb; a.on = b.on = 1; } }
    for (const b of B) { if (b.lock) continue; if (b.x < b.r) b.x = b.r; else if (b.x > W - b.r) b.x = W - b.r; if (b.y > H - b.r) { b.y = H - b.r; b.on = 1; } }
  }
  for (const b of B) { if (b.lock) continue; let vx = (b.x - b.px) / h, vy = (b.y - b.py) / h; const v = Math.hypot(vx, vy); if (v > FAST) { vx *= FAST / v; vy *= FAST / v; } if (b.on) { if (!b.was) { b.hit = Math.min(1, Math.abs(b.vy) / 170); if (b.hit > .25 && b.age > .05) out.push({ e: 'land', b, v: b.hit }); } vx *= .985; vy *= .99; if (v < 5) { vx *= .8; vy *= .8; } } b.was = b.on; b.vx = vx; b.vy = vy; }
  for (const o of hurt) if (o.lock && o.age > (o.last || 0) + .5) { o.last = o.age; open(o, out); }
  for (const [a, b] of join) fuse(s, a, b, out);
  for (const b of s.b) { b.up = !b.lock && b.age > .8 && b.y - b.r < 0 ? b.up + h : 0; if (b.up > OUT) { s.over = 1; out.push({ e: 'over' }); return; } }
}
// two become one of the next size; a bubble close by loses a skin; so does one that is touched by the same kind
function fuse(s, a, b, out) { s.b = s.b.filter(o => o !== a && o !== b); s.chain = s.chainT > 0 ? s.chain + 1 : 1; s.chainT = 1.1; const k = a.k + 1, pts = POINTS[a.k] * Math.min(5, 1 + Math.floor(s.chain / 2)), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; s.score += pts; s.top = Math.max(s.top, Math.min(7, k)); const c = k < R.length ? ball(s, k, inside(k, x), y, { r: Math.max(a.r * 1.05, R[k] * .8), vx: (a.vx + b.vx) / 2, vy: Math.min(0, (a.vy + b.vy) / 2) - 26, age: .05, was: 1 }) : null; out.push({ e: 'join', k, x, y, a, b, c, pts, chain: s.chain }); const reach = R[Math.min(k, 7)] + 4; for (const o of s.b) if (o.lock && Math.hypot(o.x - x, o.y - y) < o.r + reach) open(o, out); return c; }
const open = (o, out, all) => { o.lock = all ? 0 : o.lock - 1; if (!o.lock) { o.age = .1; o.was = 1; } out.push({ e: o.lock ? 'crack' : 'pop', b: o, x: o.x, y: o.y }); };
const danger = s => s.b.reduce((m, b) => Math.max(m, b.up / OUT), 0), high = s => s.b.reduce((m, b) => b.age > .8 && !b.lock ? Math.min(m, b.y - b.r) : m, H);
// once in a run: the small ones and whatever sticks out of the crate go home, the rest stays
function rescue(s) { if (!s.over || s.saved) return []; const gone = s.b.filter(b => !b.lock && (b.k < 3 || b.y - b.r < 12)); s.b = s.b.filter(b => !gone.includes(b)); for (const b of s.b) b.up = 0; s.over = 0; s.saved = 1; s.wait = .6; return gone; }
const pack = s => ({ b: s.b.map(b => [b.k, Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10, b.lock || 0]), n: s.n, cur: s.cur, next: s.next, score: s.score, top: s.top, saved: s.saved, coins: s.coins });
function read(o) { // a saved run: anything odd and there is none
  if (!o || typeof o !== 'object' || !Array.isArray(o.b)) return null; const ok = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b, int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b; if (!int(o.cur, 0, 3) || !int(o.next, 0, 3) || !ok(o.score, 0, 1e7) || !int(o.n, 0, 1e6) || o.b.length > 160) return null;
  const s = fresh(); Object.assign(s, { cur: o.cur, next: o.next, score: Math.floor(o.score), n: o.n, top: int(o.top, 0, 7) ? o.top : 0, saved: o.saved ? 1 : 0, coins: ok(o.coins, 0, 1e18) ? o.coins : 0 }); for (const q of o.b) if (Array.isArray(q) && int(q[0], 0, 7) && ok(q[1], 0, W) && ok(q[2], -60, H)) ball(s, q[0], inside(q[0], q[1]), Math.min(H - R[q[0]], q[2]), { age: .1, lock: int(q[3], 0, 2) ? q[3] : 0 }); return s;
}
return { LINE, R, ball, fuse, open, W, H, TOP, OUT, POINTS, fresh, drop, step, inside, danger, high, rescue, pack, read };
})();
if (typeof module !== 'undefined') module.exports = DROP;
