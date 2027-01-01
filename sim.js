// Pigmelon, the rules without any drawing. Every creature is a plant and an animal: id = plant * 8 + animal.
// A seed from the shop grows plant k with its own animal k (id 9k). Mixing two creatures swaps them: the body of one, the animal of the other.
'use strict';
const SIM = (() => {
const PLANTS = ['melon', 'carrot', 'lemon', 'broccoli', 'pumpkin', 'pineapple', 'blueberry', 'strawberry'], ANIMALS = ['pig', 'bunny', 'chick', 'lamb', 'cat', 'hog', 'mouse', 'bear'], N = 8, ALL = 64;
const plant = id => id >> 3, animal = id => id & 7, make = (p, a) => p * 8 + a, pure = id => plant(id) === animal(id);
const PAY = [12, 24, 50, 105, 250, 600, 1500, 3800], PRICE = [20, 60, 600, 14000, 200000, 2.2e6, 2e7, 1.6e8], GROW = [10, 25, 150, 1500, 5400, 10800, 21600, 36000]; // coins a minute, coins, seconds
const OPEN = [0, 1, 3, 7, 13, 21, 31, 43]; // creatures in the album before seed k is sold
const PLOTS = [0, 0, 0, 500, 9000, 120000, 1.2e6, 1e7, 8e7], STARS = [1, 3, 7, 15, 30], BONUS = [1, 1.6, 2.4, 3.6, 5.5]; // how many of a kind for each star and what a star is worth
const LANDS = [{ k: 'clover', at: 0 }, { k: 'beach', at: 14 }, { k: 'snow', at: 30 }, { k: 'moon', at: 48 }], EVERY = 20, AWAY = 8 * 3600; // every 20th plant is golden: a count, never a chance, because coins can be bought
const pay0 = id => { const p = PAY[plant(id)], a = PAY[animal(id)]; return pure(id) ? p : (p + a) * .8; }, grow = id => Math.round(Math.sqrt(GROW[plant(id)] * GROW[animal(id)]) * (pure(id) ? 1 : 1.25)), fee = (x, y) => Math.round(Math.sqrt(PRICE[Math.max(plant(x), animal(x))] * PRICE[Math.max(plant(y), animal(y))]) * 2.5);
function fresh() { return { v: 1, coins: 60, seen: {}, gold: {}, plots: [null, null, null], picks: 0, dry: 0, mixes: 0, last: 0, boost: 0, land: 0, orders: [], orderN: 0, seed: 7, day: '', streak: 0, gift: 0, tasks: [], count: { pick: 0, mix: 0, water: 0, order: 0, gold: 0, join: 0, run: 0, stop: 0, help: 0 }, best: 0, magic: 0, made: 0, rare: 0, trip: [], team: [], fail: null, story: 0, star: 0 }; } // trip: stars of every stop, team: the animals that went last time
const rnd = g => { g.seed = (g.seed * 16807 + 11) % 2147483647; return g.seed / 2147483647; };
const found = g => Object.keys(g.seen).length, golds = g => Object.keys(g.gold).length, star = n => { let s = 0; while (s < STARS.length && n >= STARS[s]) s++; return s; }, stars = (g, id) => star(g.seen[id] || 0), next = n => STARS[star(n)] || 0;
const landsOpen = g => LANDS.filter(l => found(g) >= l.at).length, lift = g => (1 + .25 * (landsOpen(g) - 1) + found(g) * .01 + g.trip.reduce((a, b) => a + b, 0) * .01) * (g.star ? 1.25 : 1); // a hundredth for every friend and for every star of the trip
const worth = (g, id) => g.seen[id] ? pay0(id) * BONUS[stars(g, id) - 1] * (g.gold[id] ? 3 : 1) : 0, income = g => { let s = 0; for (const id in g.seen) s += worth(g, +id); return s * lift(g); }; // coins a minute
const onSale = (g, k) => found(g) >= OPEN[k], left = (p, now) => p ? Math.max(0, p.t + p.dur * 1000 - now) / 1000 : 0, ripe = (p, now) => !!p && left(p, now) <= 0, free = g => g.plots.indexOf(null);
function sow(g, i, id, now) { // the seed decides at once whether it will be golden, so closing the game changes nothing
  g.dry++; const gold = !g.gold[id] && g.dry >= EVERY; if (gold) g.dry = 0; const first = g.picks < 2 && pure(id); g.plots[i] = { id, gold: gold ? 1 : 0, t: now, dur: first ? 6 + g.picks * 4 : grow(id), wet: 0 }; return g.plots[i];
}
function buy(g, k, now, i = free(g)) { if (i < 0 || g.plots[i] || !onSale(g, k) || g.coins < PRICE[k]) return null; g.coins -= PRICE[k]; return sow(g, i, make(k, k), now); }
const toGold = g => Math.max(1, EVERY - g.dry), child = (x, y) => make(plant(x), animal(y)); // plants until the next golden one; what x on the left and y on the right will give
const kids = (x, y) => { const a = make(plant(x), animal(y)), b = make(plant(y), animal(x)); return a === b ? [a] : [a, b]; }, canMix = (g, x, y) => x !== y && g.seen[x] && g.seen[y] && plant(x) !== plant(y) && animal(x) !== animal(y);
function mix(g, x, y, now, i = free(g), gift = false) { // always child(x, y), the one the page has already shown
  if (i < 0 || g.plots[i] || !canMix(g, x, y) || !gift && g.coins < fee(x, y)) return null; if (!gift) g.coins -= fee(x, y); g.mixes++; g.count.mix++; note(g, 'mix'); return sow(g, i, child(x, y), now);
}
const growing = (g, id) => g.plots.some(p => p && p.id === id);
const thirsty = (p, now) => !!p && !ripe(p, now) && p.wet < 2 && (!p.wet || left(p, now) <= p.dur * .5);
function water(g, i, now) { const p = g.plots[i]; if (!thirsty(p, now)) return 0; const l = left(p, now); p.wet++; const cut = Math.max(2, l * .15); p.t -= cut * 1000; g.count.water++; note(g, 'water'); return cut; } // twice for each plant: any time, then once more in its second half
function pick(g, i, now) { const p = g.plots[i]; if (!ripe(p, now)) return null; g.plots[i] = null; const isNew = !g.seen[p.id], was = stars(g, p.id); g.seen[p.id] = (g.seen[p.id] || 0) + 1; if (p.gold) { g.gold[p.id] = 1; g.count.gold++; } g.picks++; g.count.pick++; note(g, 'pick'); const tip = Math.round(pay0(p.id) * (isNew ? 6 : 1.5) * (p.gold ? 5 : 1)); g.coins += tip; return { id: p.id, gold: p.gold, isNew, star: stars(g, p.id) > was ? stars(g, p.id) : 0, tip }; }
function dig(g) { const n = g.plots.length; if (n >= PLOTS.length || g.coins < PLOTS[n]) return false; g.coins -= PLOTS[n]; g.plots.push(null); return true; }
const plotPrice = g => PLOTS[g.plots.length] || 0;
function earn(g, sec, now) { const k = Math.max(0, Math.min(sec, (g.boost - (now - sec * 1000)) / 1000)), n = income(g) / 60 * (sec + k); g.coins += n; return n; } // a boost doubles the seconds it covers
function back(g, now) { const s = Math.max(0, Math.min(AWAY, (now - g.last) / 1000)); g.last = now; return s < 60 ? (earn(g, s, now), null) : { sec: s, n: earn(g, s, now) }; }
// two friends became one of size k in the crate: coins, a push for every plant in the garden, and a free mix for each of the biggest
const cheer = (g, k, now) => { const n = Math.max(k, income(g) * .035 * k); g.coins += n; g.count.join++; note(g, 'join'); let sec = 0; for (const p of g.plots) if (p && !ripe(p, now)) { const c = Math.min(8, Math.max(.4, p.dur * .0015)) * k; p.t -= c * 1000; sec = Math.max(sec, c); } if (k >= 7) { if (found(g) < ALL) g.magic = Math.min(9, g.magic + k - 6); else g.coins += income(g) * 30; } return { n, sec }; };
const hurry = (g, sec, now) => { let n = 0; for (const p of g.plots) if (p && !ripe(p, now)) { p.t -= sec * 1000; n++; } return n; };
// neighbours ask to meet a creature: something the player has, or can make next
function order(g) { const own = Object.keys(g.seen).map(Number), can = new Set(); for (const x of own) for (const y of own) if (canMix(g, x, y)) for (const c of kids(x, y)) if (!g.seen[c]) can.add(c); const pool = [...can], from = pool.length && rnd(g) < .6 ? pool : own; if (!from.length) return null; const id = from[Math.floor(rnd(g) * from.length)]; g.orderN++; return { id, who: Math.floor(rnd(g) * 6), n: 0, need: 1 + (g.seen[id] ? 1 : 0), pay: Math.round(Math.max(60, income(g) * (g.seen[id] ? 8 : 14))) }; }
function orders(g) { while (g.orders.length < 3 && found(g) >= 3) { const o = order(g); if (!o || g.orders.some(q => q.id === o.id) && g.orderN % 5) { if (!o) break; continue; } g.orders.push(o); } return g.orders; }
const serve = (g, id) => { for (const o of g.orders) if (o.id === id && o.n < o.need) { o.n++; return o; } return null; }, pays = (g, i) => { const o = g.orders[i]; if (!o || o.n < o.need) return 0; g.orders.splice(i, 1); g.coins += o.pay; g.count.order++; note(g, 'order'); orders(g); return o.pay; };
// a gift every day and three small jobs
const JOBS = { pick: [6, 10], mix: [2, 4], water: [5, 8], order: [1, 2], join: [60, 100], stop: [2, 3] }, DAY = d => { const t = new Date(d); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); };
const chores = g => { const all = Object.keys(JOBS).filter(k => !g.tasks.some(t => t.k === k) && (k !== 'mix' && k !== 'order' && k !== 'join' && k !== 'stop' || found(g) >= 3)); let n = 0; while (g.tasks.length < 3 && all.length) { const k = all.splice(Math.floor(rnd(g) * all.length), 1)[0], [a, b] = JOBS[k], z = a >= 60 ? 10 : 1; g.tasks.push({ k, n: 0, need: a + Math.floor(rnd(g) * ((b - a) / z + 1)) * z, got: 0 }); n++; } return n > 0; }; // a beginner gets the third one as soon as there are friends to mix
function daily(g, now) { const d = DAY(now); if (g.day === d) return chores(g); const y = DAY(now - 864e5); g.streak = g.day === y ? g.streak % 7 + 1 : 1; g.day = d; g.gift = 0; g.tasks = []; chores(g); return true; }
const note = (g, k) => { for (const t of g.tasks) if (t.k === k && t.n < t.need) t.n++; }, prize = g => Math.round(Math.max(80, income(g) * 12)), claimJob = (g, i) => { const t = g.tasks[i]; if (!t || t.got || t.n < t.need) return 0; t.got = 1; const n = prize(g); g.coins += n; return n; }, gift = g => Math.round(Math.max(100, income(g) * 10) * (1 + g.streak * .25)), claimGift = (g, twice) => { if (g.gift) return 0; g.gift = 1; const n = gift(g) * (twice ? 2 : 1); g.coins += n; return n; };
// a pair whose child is still missing, in the order that gives it: the cheapest one
function pair(g) { const own = Object.keys(g.seen).map(Number); let best = null, low = Infinity; for (const x of own) for (const y of own) if (canMix(g, x, y) && fee(x, y) < low && !g.seen[child(x, y)] && !growing(g, child(x, y))) { best = [x, y]; low = fee(x, y); } return best; }
// a saved game: anything odd is dropped piece by piece
function read(o, now) {
  const g = fresh(); if (!o || typeof o !== 'object') return g; const n = (v, d, a, b) => typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d, w = (...q) => Math.floor(n(...q)), id = v => Number.isInteger(v) && v >= 0 && v < ALL, obj = v => v && typeof v === 'object' ? v : {}, list = v => Array.isArray(v) ? v : [];
  g.coins = n(o.coins, 60, 0, 1e18); for (const k in obj(o.seen)) if (id(+k) && w(o.seen[k], 0, 0, 1e6)) g.seen[+k] = w(o.seen[k], 0, 0, 1e6); for (const k in obj(o.gold)) if (g.seen[+k] && o.gold[k]) g.gold[+k] = 1;
  g.plots = list(o.plots).slice(0, PLOTS.length).map(p => p && id(p.id) ? { id: p.id, gold: p.gold ? 1 : 0, dur: n(p.dur, grow(p.id), 1, 2e5), t: n(p.t, now, 0, now), wet: w(p.wet, 0, 0, 2) } : null); while (g.plots.length < 3) g.plots.push(null);
  for (const k of ['picks', 'dry', 'mixes', 'made', 'rare', 'orderN', 'gift', 'best']) g[k] = w(o[k], 0, 0, 1e9); g.picks = Math.max(g.picks, found(g)); g.streak = w(o.streak, 0, 0, 7); g.last = n(o.last, now, 0, now); g.boost = n(o.boost, 0, 0, now + 36e5); g.seed = w(o.seed, 7, 1, 2147483646); g.day = typeof o.day === 'string' ? o.day.slice(0, 12) : ''; g.land = w(o.land, 0, 0, landsOpen(g) - 1);
  g.trip = Array.from(list(o.trip).slice(0, 48), v => w(v, 0, 0, 3)); g.team = [...new Set(list(o.team).filter(a => Number.isInteger(a) && a >= 0 && a < N))].slice(0, 3); g.fail = Array.isArray(o.fail) && Number.isInteger(o.fail[0]) && Number.isInteger(o.fail[1]) && o.fail[0] >= 0 && o.fail[0] < 48 && o.fail[1] > 0 && o.fail[1] < 100 ? [o.fail[0], o.fail[1]] : null; g.story = o.story ? 1 : 0; g.star = o.star ? 1 : 0; g.magic = w(o.magic, 0, 0, 9); for (const k in g.count) g.count[k] = w(obj(o.count)[k], 0, 0, 1e9); g.orders = list(o.orders).filter(q => q && id(q.id)).slice(0, 3).map(q => ({ id: q.id, who: w(q.who, 0, 0, 5), need: w(q.need, 1, 1, 9), n: w(q.n, 0, 0, 9), pay: n(q.pay, 60, 0, 1e15) })); g.tasks = list(o.tasks).filter(t => t && Object.hasOwn(JOBS, t.k)).slice(0, 3).map(t => ({ k: t.k, n: w(t.n, 0, 0, 999), need: w(t.need, 1, 1, 999), got: t.got ? 1 : 0 }));
  if (!found(g) && !g.plots.some(Boolean) && g.coins < PRICE[0]) g.coins = 60; return g;
}
return { PLANTS, ANIMALS, N, ALL, PAY, PRICE, GROW, OPEN, PLOTS, STARS, BONUS, LANDS, AWAY, plant, animal, make, pure, pay0, grow, fee, fresh, rnd, found, golds, stars, next, landsOpen, lift, worth, income, onSale, left, ripe, free, buy, kids, child, toGold, canMix, mix, growing, thirsty, water, pair, read, pick, dig, plotPrice, earn, back, cheer, hurry, orders, serve, pays, note, daily, prize, claimJob, gift, claimGift };
})();
if (typeof module !== 'undefined') module.exports = SIM;
// Browsers from before 2022 (Chrome 98, iOS 15 and older) lack these two: the game would not open there, or would draw without its panels.
if (!Object.hasOwn) Object.hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
if (typeof window !== 'undefined') for (const C of [window.Path2D, window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) if (C && !C.prototype.roundRect) C.prototype.roundRect = function (x, y, w, h, r = 0) {
  if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } r = Math.min(r, w / 2, h / 2);
  this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); this.moveTo(x, y);
};
