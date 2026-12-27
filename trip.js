// Pigmelon, the trip: 48 stops in four lands. The wind has knocked down three things in every land; friends from the garden come along and put them up again.
// A stop is one crate with something to do and a number of drops. Three friends help: the animal says how, the plant, the stars and the gold say how often.
'use strict';
const TRIP = (() => {
const S = typeof SIM === 'undefined' ? require('./sim.js') : SIM, D = typeof DROP === 'undefined' ? require('./drop.js') : DROP, LANDS = ['clover', 'beach', 'snow', 'moon'], EACH = 12, ALL = 48;
const BUILD = [['well', 'mill', 'spout'], ['boat', 'castle', 'light'], ['igloo', 'glow', 'clock'], ['dome', 'wheel', 'rocket']];
const POWER = ['shake', 'home', 'twins', 'more', 'grow', 'pull', 'nibble', 'lift'], BASE = [8, 9, 8, 12, 9, 10, 9, 15], HELD = 3; // by animal; BASE: matches until a beginner's friend can help
// want: [size, how many to make]; free: friends in bubbles; mess: what already lies in the crate; need: an animal, or one friend with body and animal
// drops, and how many must be left for two and three stars, were measured with test/trip.js
const LIST = [
  { want: [[2, 2]] }, { want: [[3, 2]] }, { free: 2 }, { want: [[3, 2]], free: 2, need: { a: 1 } }, { want: [[3, 4]] }, { free: 4 }, { want: [[4, 2]] }, { want: [[4, 1]], free: 3, need: { a: 2 } }, { want: [[5, 1]] }, { free: 6 }, { want: [[4, 3]] }, { want: [[5, 1]], free: 4, need: { id: 10 } },
  { free: 5, mess: [3, 2, 1] }, { want: [[3, 4], [4, 2]] }, { want: [[5, 2]] }, { want: [[4, 3]], free: 4, need: { a: 3 } }, { free: 7 }, { want: [[4, 4]] }, { want: [[5, 1]], free: 5, mess: [3, 2] }, { want: [[5, 2]], free: 4, need: { a: 4 } }, { free: 6, mess: [3, 1] }, { want: [[6, 1]] }, { want: [[4, 3], [5, 1]] }, { want: [[6, 1]], free: 4, need: { id: 19 } },
  { want: [[3, 4]], free: 4, ice: 4 }, { want: [[5, 2]], free: 3, ice: 2 }, { want: [[4, 2]], free: 6, ice: 3 }, { want: [[4, 4]], free: 4, ice: 3, need: { a: 5 } }, { want: [[4, 4], [5, 1]] }, { want: [[4, 3]], free: 6, ice: 4 }, { want: [[6, 1]], free: 4, ice: 2 }, { want: [[5, 2]], free: 5, ice: 3, need: { id: 33 } }, { want: [[5, 1], [4, 1]], free: 5, ice: 5 }, { want: [[6, 1], [5, 1]] }, { want: [[5, 3]], free: 3, ice: 3 }, { want: [[6, 1], [4, 2]], free: 4, ice: 3, need: { a: 6 } },
  { want: [[5, 3]] }, { want: [[5, 1], [3, 3]], free: 6, ice: 5 }, { want: [[6, 1], [4, 3]] }, { want: [[5, 2]], free: 6, ice: 3, need: { id: 45 } }, { want: [[5, 4]] }, { want: [[6, 1]], free: 6, ice: 4 }, { want: [[6, 2]] }, { want: [[6, 1], [5, 1]], free: 4, ice: 3, need: { a: 7 } }, { want: [[6, 2], [4, 2]] }, { want: [[5, 2], [4, 2]], free: 6, ice: 6 }, { want: [[7, 1]] }, { want: [[7, 1]], free: 2, need: { id: 56 } },
];
const DROPS = [[13,7,9], [15,6,8], [17,12,14], [14,6,8], [25,8,10], [14,6,8], [20,6,8], [16,6,8], [25,6,9], [18,10,12], [27,6,8], [24,7,10], [18,7,10], [38,9,12], [24,4,8], [24,11,14], [15,5,7], [43,13,18], [20,11,13], [22,5,7], [13,6,8], [28,6,8], [33,11,15], [26,7,10], [15,5,7], [26,5,8], [16,5,7], [26,6,8], [33,5,8], [22,5,7], [25,5,7], [31,6,8], [16,5,7], [30,5,9], [34,5,8], [25,5,8], [29,5,7], [12,5,7], [28,5,7], [24,5,7], [38,5,8], [19,5,7], [35,5,8], [21,5,7], [35,5,9], [23,5,7], [34,5,7], [37,5,7]];
const land = L => Math.floor(L / EACH), build = L => L % 4 === 3 ? BUILD[land(L)][(L % EACH - 3) / 4] : null;
// the same bubbles at every try: rows of a brick pattern, a little out of line, then pushed apart
const SPOT = (n, L) => { const rows = n < 4 ? [n] : n < 6 ? [2, n - 2] : n < 8 ? [3, n - 3] : n < 10 ? [3, 3, n - 6] : [3, 4, 3]; return rows.flatMap((m, r) => Array.from({ length: m }, (_, i) => [100 * (i + .5) / m, 100 - (rows.length - 1 - r) * 25 - (rows.length < 2 && L < 24 ? 22 : 0)])); }, known = [];
function stop(L) {
  if (known[L]) return known[L]; const q = LIST[L], [drops, two, three] = DROPS[L] || [99, 6, 12]; let z = (L + 3) * 7919; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647, n = q.free || 0;
  const bubbles = SPOT(n, L).map(([x, y], i) => [Math.floor(rnd() * 3) + (n < 5 && i % 2 ? 1 : 0), x + (rnd() - .5) * 14, y + (rnd() - .5) * 12, i < (q.ice || 0) ? 2 : 1]);
  for (let t = 0; t < 60; t++) for (const a of bubbles) { for (const b of bubbles) if (a !== b) { const dx = b[1] - a[1], dy = b[2] - a[2], d = Math.hypot(dx, dy) || 1, m = D.R[a[0]] + D.R[b[0]] + 3; if (d < m) { const k = (m - d) / d / 2; a[1] -= dx * k; a[2] -= dy * k; b[1] += dx * k; b[2] += dy * k; } } const r = D.R[a[0]] + 1; a[1] = Math.max(r, Math.min(100 - r, a[1])); a[2] = Math.max(38, Math.min(D.H - r, a[2])); }
  return known[L] = { L, land: land(L), want: q.want || [], free: n, need: q.need || null, build: build(L), drops, two, three, G: land(L) === 3 ? 300 : 0, bubbles, mess: (q.mess || []).map((k, i, all) => [k, 100 * (i + .5) / all.length, 30 - k * 3]) }; // mess: one of each, so nothing joins by itself
}

// ---------- the album of the trip ----------
const star = (g, L) => g.trip[L] || 0, stars = g => g.trip.reduce((a, b) => a + b, 0), done = g => g.trip.filter(Boolean).length, next = g => { for (let L = 0; L < ALL; L++) if (!star(g, L)) return L; return -1; }, built = g => BUILD.flat().filter((_, i) => star(g, i * 4 + 3));
const open = (g, L) => { let n = 0; for (let i = 0; i < L; i++) if (!star(g, i) && ++n > 1) return false; return true; }; // one stop may be left for later
const might = (g, id) => S.plant(id) + 1.5 * Math.max(0, S.stars(g, id) - 1) + (g.gold[id] ? 3 : 0), wait = (g, id) => Math.max(2, Math.round(BASE[S.animal(id)] * (1 - Math.min(16, might(g, id)) / 16 * .6)));
const own = g => Object.keys(g.seen).map(Number), best = (g, a, need) => { if (need?.id !== undefined && S.animal(need.id) === a && g.seen[need.id]) return need.id; let b = -1, m = -1; for (const id of own(g)) if (S.animal(id) === a && might(g, id) > m) { m = might(g, id); b = id; } return b; };
const must = need => !need ? -1 : need.id !== undefined ? S.animal(need.id) : need.a, ready = (g, need) => !need || (need.id !== undefined ? !!g.seen[need.id] : best(g, need.a) >= 0);
// whoever is needed goes first, then the ones the player took on the try before (same stop only), then the best for this stop. The team of another stop is no guide: with the wrong three some stops cannot be won
function team(g, L, last = []) { const q = stop(L), out = [], add = a => { if (out.length < HELD && a >= 0 && !out.includes(a) && best(g, a, q.need) >= 0) out.push(a); }; if (ready(g, q.need)) add(must(q.need)); last.forEach(add); if (q.free) add(6); for (const a of [7, 5, 4, 3, 2, 0, 1, 6]) add(a); return out; }

// who loses the same stop again and again gets a few more drops: three for every try after the second, twelve at most. They do not count for the stars
const extra = (g, L) => g.fail && g.fail[0] === L ? Math.min(12, Math.max(0, g.fail[1] - 1) * 3) : 0, lose = (g, t) => { if (t.lost) return; t.lost = 1; g.fail = [t.L, g.fail && g.fail[0] === t.L ? Math.min(99, g.fail[1] + 1) : 1]; };

// ---------- one try ----------
function begin(g, L, animals, rnd = Math.random) {
  const q = stop(L), s = D.fresh(rnd); if (q.G) s.G = q.G; for (const [k, x, y, lock] of q.bubbles) D.ball(s, k, x, y, { lock }); for (const [k, x, y] of q.mess) D.ball(s, k, x, y, { age: .1 }); const ids = animals.map(a => best(g, a, q.need)).filter(id => id >= 0);
  const plus = extra(g, L); return { L, q, s, left: q.drops + plus, plus, made: q.want.map(() => 0), free: 0, ids, need: ids.map(id => wait(g, id)), load: ids.map(id => Math.floor(wait(g, id) * .4)), more: 0, end: '', still: 0 };
}
const reached = t => t.free >= t.q.free && t.q.want.every(([, n], i) => t.made[i] >= n), rank = t => { const n = t.left - (t.plus || 0); return n >= t.q.three ? 3 : n >= t.q.two ? 2 : 1; };
function drop(t, x, rnd) { if (t.end || t.left <= 0) return null; const b = D.drop(t.s, x, rnd); if (b) { t.left--; t.still = 0; } return b; }
function made(t, k) { t.q.want.forEach(([w], i) => { if (w === k) t.made[i]++; }); }
function watch(t, out) { // what the crate says, counted
  for (const o of out) if (o.e === 'join') { made(t, o.k); t.still = 0; t.load = t.load.map((n, i) => Math.min(t.need[i], n + 1)); } else if (o.e === 'pop') { t.free++; t.still = 0; } else if (o.e === 'over') t.end = 'full';
  if (!t.end && reached(t)) t.end = 'won';
}
function step(t, dt, out = [], rnd = Math.random) {
  if (t.end) return out; const from = out.length; if (t.s.jolt > 0) { const was = t.s.jolt, k = Math.sqrt((t.q.G || 520) / 520); t.s.jolt -= dt; for (const b of t.s.b) b.up = 0; if (Math.floor(was / .3) !== Math.floor(t.s.jolt / .3)) for (const b of t.s.b) if (!b.lock) { b.vx += (rnd() - .5) * 210 * k; b.vy -= (40 + rnd() * 80) * k * Math.min(1, .3 + Math.max(0, b.y) / 60); b.x += (rnd() - .5) * .4; } }
  D.step(t.s, dt, out); watch(t, out.slice(from)); if (!t.end && t.left <= 0) { const calm = t.s.b.every(b => b.lock || b.y > 0 && Math.hypot(b.vx, b.vy) < 9) && !(t.s.jolt > 0); t.still += calm ? dt : dt * .2; if (t.still > 1.3) t.end = 'out'; } return out;
}
// ---------- the friends help ----------
const loose = t => t.s.b.filter(b => !b.lock), twins = t => { const B = loose(t); let q = null; for (const a of B) for (const b of B) if (a.id < b.id && a.k === b.k && a.k < 7 && (!q || a.k > q[0].k || a.k === q[0].k && Math.hypot(a.x - b.x, a.y - b.y) < Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y))) q = [a, b]; return q; };
const CAN = { shake: t => loose(t).length > 1, home: t => loose(t).some(b => b.k < 3), twins: t => t.left > 0, more: () => true, grow: t => t.left > 0 && t.s.cur < 4, pull: t => !!twins(t), nibble: t => t.s.b.some(b => b.lock), lift: t => loose(t).some(b => b.k < 6) };
const able = (t, i) => !t.end && t.load[i] >= t.need[i] && CAN[POWER[S.animal(t.ids[i])]](t);
function use(t, i, out = []) {
  if (!able(t, i)) return null; const s = t.s, p = POWER[S.animal(t.ids[i])], from = out.length; t.load[i] = 0; t.still = 0;
  if (p === 'shake') s.jolt = .9;
  else if (p === 'home') { const k = Math.min(...loose(t).map(b => b.k)), gone = loose(t).filter(b => b.k === k).slice(0, 8); s.b = s.b.filter(b => !gone.includes(b)); for (const b of gone) out.push({ e: 'gone', b, x: b.x, y: b.y }); }
  else if (p === 'twins') { s.next = s.cur; s.line = [s.cur, ...(s.line || [])]; }
  else if (p === 'more') t.left += 3;
  else if (p === 'grow') s.cur = Math.min(4, s.cur + 2);
  else if (p === 'pull') { const [a, b] = twins(t), low = a.y > b.y ? a : b, up = low === a ? b : a; out.push({ e: 'pull', x: up.x, y: up.y, to: [low.x, low.y], b: up }); up.x = low.x; up.y = low.y; D.fuse(s, up, low, out); }
  else if (p === 'nibble') for (const b of s.b.filter(o => o.lock).sort((a, b) => b.lock - a.lock || a.y - b.y).slice(0, 1)) D.open(b, out, true);
  else if (p === 'lift') { const b = loose(t).filter(o => o.k < 6).sort((a, c) => c.k - a.k)[0]; b.k++; b.age = Math.min(b.age, .3); b.joy = 1; made(t, b.k); out.push({ e: 'lift', b, x: b.x, y: b.y }); }
  watch(t, out.slice(from)); return p;
}
const more = t => { if (t.more || t.end !== 'out') return false; t.more = 1; t.left += 5; t.end = ''; t.still = 0; return true; }, room = t => { if (t.more || t.end !== 'full') return []; t.more = 1; t.end = ''; t.left = Math.max(t.left, 5); return D.rescue(t.s); };
function finish(g, t) { // stars, coins and what has been put up again
  const L = t.L, was = star(g, L), n = rank(t), inc = S.income(g), first = !was; g.trip[L] = Math.max(was, n); const pay = Math.round(first ? Math.max(40 + 20 * L, inc * 8) : Math.max(5, inc * 2 * Math.max(0, n - was))); g.coins += pay; g.team = t.ids.map(S.animal); S.note(g, 'stop'); if (g.fail && g.fail[0] === L) g.fail = null; if (first && t.q.build) g.magic = Math.min(9, g.magic + 1); return { n, was, first, pay, build: first ? t.q.build : null, all: first && done(g) === ALL };
}
const pack = t => ({ L: t.L, s: D.pack(t.s), left: t.left, made: t.made, free: t.free, ids: t.ids, load: t.load, more: t.more, plus: t.plus || 0 });
function read(o, g) { // a try that was left half way
  const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b; if (!o || typeof o !== 'object' || !int(o.L, 0, ALL - 1) || !open(g, o.L) || !int(o.left, 0, 200) || !Array.isArray(o.ids) || !Array.isArray(o.load) || !Array.isArray(o.made)) return null; const s = D.read(o.s), q = stop(o.L); if (!s) return null; if (q.G) s.G = q.G; const ids = o.ids.filter(id => int(id, 0, 63) && g.seen[id]).slice(0, HELD), need = ids.map(id => wait(g, id));
  return { L: o.L, q, s, left: o.left, made: q.want.map((_, i) => int(o.made[i], 0, 99) ? o.made[i] : 0), free: Math.max(0, q.free - s.b.filter(b => b.lock).length), ids, need, load: ids.map((_, i) => int(o.load[i], 0, 99) ? Math.min(need[i], o.load[i]) : 0), more: o.more ? 1 : 0, plus: int(o.plus, 0, 12) ? o.plus : 0, end: '', still: 0 };
}
return { LANDS, EACH, ALL, BUILD, POWER, BASE, HELD, LIST, DROPS, land, build, stop, star, stars, done, next, built, open, might, wait, best, must, ready, team, extra, lose, begin, drop, step, able, use, more, room, reached, rank, finish, pack, read };
})();
if (typeof module !== 'undefined') module.exports = TRIP;
