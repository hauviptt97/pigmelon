// Pigmelon, the trip on the screen: the map of the four lands, who comes along, and the cards at the end of a stop. The rules live in trip.js, the crate in basket.js.
'use strict';
const ROUTE = (() => {
const WAY = [[11, 31], [34, 27], [57, 32], [84, 30], [88, 60], [64, 57], [40, 61], [14, 59], [12, 88], [36, 85], [60, 89], [84, 88]]; // where the twelve stops of a land sit on its picture, in percent
let at = 0, crew = [], told = -1;
const sizeId = k => SIM.make(DROP.LINE[k], DROP.LINE[k]), thing = (b, c = '') => `<img class="${c}" src="${ART.url('w-' + TRIP.LANDS[TRIP.BUILD.findIndex(l => l.includes(b))], b)}" alt="">`, starsOf = (n, c = '') => `<span class="stars ${c}">${[1, 2, 3].map(i => icon('star', i <= n ? '' : 'off')).join('')}</span>`;
const needId = q => q.need ? q.need.id ?? SIM.make(q.need.a, q.need.a) : -1, needName = q => q.need.id !== undefined ? call(q.need.id) : TX.kin(q.need.a), bubble = (pic = '') => `<i class="bub">${pic}</i>`;
const aims = (q, t) => q.want.map(([k, n], i) => `<span class="aim ${t && t.made[i] >= n ? 'done' : ''}">${mini(sizeId(k))}<b>${t ? max(0, n - t.made[i]) || icon('tick') : '×' + n}</b></span>`).join('') + (q.free ? `<span class="aim ${t && t.free >= q.free ? 'done' : ''}">${bubble(mini(sizeId(1)))}<b>${t ? max(0, q.free - t.free) || icon('tick') : '×' + q.free}</b></span>` : '');

// ---------- the map ----------
function page() {
  const cur = TRIP.next(g), all = TRIP.stars(g), going = BASKET.way && !BASKET.way.end ? BASKET.way.L : -1, main = going >= 0 ? going : cur;
  html('#page', `${g.story ? '' : `<p class="lead">${T('tripSay')}</p>`}<div class="tally"><span>${icon('star')}<b>${all}</b>/${TRIP.ALL * 3}</span><span>${icon('coin')}<b>${T('starPay', { n: all })}</b></span><span>${icon('home')}<b>${TRIP.built(g).length}</b>/12</span></div><div class="mid">${main >= 0 ? `<button class="go" data-ride="${main}">${T(going >= 0 ? 'goOn' : 'stopN', { n: main + 1 })}${going >= 0 ? ' · ' + (main + 1) : ''}</button>` : ''}<button class="plain" data-loose="1">${T('freePlay')}</button></div>${TRIP.LANDS.map((k, l) => {
    const far = !TRIP.open(g, l * 12), have = TRIP.BUILD[l].filter((_, i) => TRIP.star(g, l * 12 + i * 4 + 3)).length;
    return `<div class="isle ${far ? 'far' : ''}" data-l="${l}"><img class="land" src="img/v-${k}.webp" alt="" loading="lazy"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${WAY.map(p => p.join(' ')).join('L')}"/></svg><h3>${T(k)}<small>${have}/3</small></h3>${WAY.map(([x, y], i) => { const L = l * 12 + i, n = TRIP.star(g, L), b = TRIP.build(L), open = TRIP.open(g, L); return `${b ? `<span class="thing ${n ? '' : 'off'}" style="left:${x}%;top:${y}%">${thing(b)}</span>` : ''}<button class="stop ${n ? 'won' : open ? 'open' : 'shut'} ${L === cur ? 'cur' : ''} ${b ? 'top' : ''}" data-stop="${L}" style="left:${x}%;top:${y}%" aria-label="${T('stopN', { n: L + 1 })}">${L + 1}${n ? `<small>${'★'.repeat(n)}</small>` : ''}</button>`; }).join('')}</div>`; }).join('')}<p>${T('perStar')}</p>`);
}
const shown = () => { for (const k of TRIP.LANDS) ART.load('w-' + k); const l = TRIP.land(max(0, TRIP.next(g))); if (l > 0) $(`.isle[data-l="${l}"]`)?.scrollIntoView({ block: 'center' }); };
function click(e) { const k = hit(e, 'stop'), r = hit(e, 'ride'); if (k !== null) { if (!TRIP.open(g, +k)) { sfx.no(); return tip(T('stopLock'), 2); } sfx.tap(); card(+k); } else if (r !== null) { sfx.tap(); if (BASKET.way && !BASKET.way.end && BASKET.way.L === +r) ride(() => BASKET.resume()); else card(+r); } else if (hit(e, 'loose')) { sfx.tap(); ride(() => BASKET.loose()); } }
const ride = f => { f(); if (tab === 'play') BASKET.open(); else openTab('play'); };

// ---------- before a stop: what to do and who comes along ----------
function card(L, retry) { at = L; crew = TRIP.team(g, L, retry ? crew : []); told = crew[0] ?? -1; if (!g.story) { g.story = 1; persist(); } draw(); }
function draw() {
  const L = at, q = TRIP.stop(L), ok = TRIP.ready(g, q.need), must = TRIP.must(q.need); if (q.build && !ART.sheets['w-' + TRIP.LANDS[q.land]]) ART.load('w-' + TRIP.LANDS[q.land]);
  const mates = SIM.ANIMALS.map((_, a) => { const id = TRIP.best(g, a, q.need), miss = id < 0 || a === must && !ok, on = crew.includes(a); return `<button class="mate ${miss ? 'none' : on ? 'on' : ''} ${a === must ? 'must' : ''}" data-do="mate" data-k="${a}" aria-label="${TX.kin(a)}">${mini(miss ? a === must ? needId(q) : SIM.make(a, a) : id, miss ? 'no' : '')}${miss ? '' : `<small>${TRIP.wait(g, id)}</small>`}${on ? icon('tick', 'yes') : ''}</button>`; }).join(''), id = told >= 0 ? TRIP.best(g, told, q.need) : -1;
  show(`<div class="prep"><div class="half"><h2>${T('stopN', { n: L + 1 })}</h2>${q.build ? `<div class="mend">${thing(q.build, TRIP.star(g, L) ? '' : 'off')}</div>` : ''}<div class="plan"><div><small>${T(q.want.length ? 'make' : 'letOut')}</small>${aims({ ...q, free: q.want.length ? 0 : q.free })}</div>${q.want.length && q.free ? `<div><small>${T('letOut')}</small>${aims({ want: [], free: q.free })}</div>` : ''}<div><small>${T('drops')}</small><span class="aim"><b>${q.drops}${TRIP.extra(g, L) ? ` +${TRIP.extra(g, L)}` : ''}</b></span></div></div>${ok ? '' : `<p class="wants">${T('stopNeeds', { n: L + 1, a: needName(q) })}</p>`}</div><div class="half"><b class="who">${T('takeThree')}</b><div class="mates">${mates}</div><p class="skill">${told >= 0 ? `${icon('heart')}<span><b>${powerOf(told)}</b><small>${id >= 0 ? T('readyIn', { n: TRIP.wait(g, id) }) : '???'}</small></span>` : ''}</p>${L < 3 ? `<p class="tiny">${T('stronger')}</p>` : ''}<div class="duo"><button class="plain" data-do="map">${T('toMap')}</button>${ok ? `<button class="go" data-do="ride">${T('letsGo')}</button>` : `<button class="go" data-do="how">${T('howGet')}</button>`}</div></div></div>`, q.build ? { n: 'w-' + TRIP.LANDS[q.land], f: draw } : null);
}
function pick(a) { // a tap takes a friend along or leaves it at home; the one the stop asks for stays
  const q = TRIP.stop(at), must = TRIP.must(q.need), top = $('#card .box').scrollTop; told = a; if (TRIP.best(g, a, q.need) >= 0 && !(a === must && !TRIP.ready(g, q.need))) { if (crew.includes(a)) { if (a !== must) crew = crew.filter(b => b !== a); } else { if (crew.length >= TRIP.HELD) crew.splice(crew.findIndex(b => b !== must), 1); crew.push(a); } } draw(); $('#card .box').scrollTop = top;
}
const off = () => { $('#card').hidden = true; now.redo = null; };
function act(k, d) {
  if (k === 'mate') pick(+d.k); else if (k === 'ride') { off(); ride(() => BASKET.begin(at, crew)); } else if (k === 'how') { const id = needId(TRIP.stop(at)); off(); if (tab === 'play') openTab(SIM.pure(id) ? null : 'mix'); infoCard(id); } else if (k === 'map') { off(); if (tab === 'trip') hud(); else openTab('trip'); }
  else if (k === 'onward') { off(); rest(() => { const L = TRIP.next(g); if (L < 0) return openTab('trip'); if (!TRIP.open(g, at + 1) || TRIP.star(g, at + 1)) card(L); else card(at + 1); }); } else if (k === 'redo') { off(); rest(() => card(at, true)); } else if (k === 'five') video(p => { if (p && BASKET.five()) off(); });
}

// ---------- after a stop ----------
function won(r, t) {
  at = t.L; const next = TRIP.next(g), b = r.build || (r.n > r.was ? t.q.build : null), id = t.ids[0]; if (r.build) sfx.gold(); else sfx.fresh();
  const again = () => show(`<h2>${T(r.all ? 'allUp' : 'won')}</h2>${starsOf(r.n, 'big3')}${r.build ? `<div class="ray gold">${thing(b, 'big')}</div><b class="name">${T('backUp', { a: T('b_' + b) })}</b>` : `<div class="ray">${id === undefined ? icon('star', 'big') : ART.sheets['c' + id] ? big(id, 'h') : mini(id, 'big')}</div>`}${r.all ? `<p>${T('allUpSay')}</p>` : ''}<div class="sum small">${icon('coin')}+${fmt(r.pay + t.s.coins)}${r.n > r.was ? `<span class="up">${icon('star')}${T('starPay', { n: r.n - r.was })}</span>` : ''}</div><div class="stack">${next >= 0 ? `<button class="go" data-do="onward">${T('nextStop')}</button>` : ''}<button class="plain" data-do="map">${T('toMap')}</button></div>`, b ? { n: 'w-' + TRIP.LANDS[t.q.land], f: again } : null); again();
}
function lost(t) { at = t.L; crew = t.ids.map(SIM.animal); TRIP.lose(g, t); persist(); const tired = g.fail[1] > 1; sfx.purr(); show(`<h2>${T(t.end === 'full' ? 'full' : 'outOf')}</h2><div class="plan"><div>${aims(t.q, t)}</div></div>${tired ? `<p class="tiny">${T('stronger')}</p>` : ''}<div class="stack">${!t.more && hasAd() ? `<button class="film" data-do="five">${icon('film')}${T(t.end === 'full' ? 'room' : 'fiveMore')}</button>` : ''}<button class="go" data-do="redo">${T('again')}</button><button class="plain" data-do="map">${T('toMap')}</button></div>`); }

// ---------- the next thing to do, always in sight in the garden ----------
function goal() { const L = TRIP.next(g); if (L < 0) return null; const q = TRIP.stop(L); return { L, q, ok: TRIP.ready(g, q.need) }; }
function quest() { const e = $('#quest'), o = !tab && SIM.found(g) && g.picks > 1 ? goal() : null; e.hidden = !o; if (!o) return; const n = o.L + 1, id = needId(o.q); e.classList.toggle('need', !o.ok); const b = TRIP.build(o.L - o.L % 4 + 3), have = o.L % 4; html(e, o.ok ? `${thing(b, 'off')}<span>${T('stopWaits', { n })}<small>${T('b_' + b)}</small><i class="steps">${[0, 1, 2, 3].map(i => `<u class="${i < have ? 'on' : ''}"></u>`).join('')}</i></span>` : `${mini(id, 'no')}<span>${T('stopNeeds', { n, a: needName(o.q) })}</span>`); }
function ask() { const o = goal(); if (!o) return; if (!o.ok) { const id = needId(o.q); if (o.q.need.id === undefined && SIM.found(g) < SIM.OPEN[SIM.plant(id)]) return card(o.L); return infoCard(id); } openTab('trip'); card(o.L); }
return { WAY, page, shown, click, card, act, won, lost, quest, ask, aims, sizeId, bubble, starsOf, get crew() { return crew; }, get at() { return at; } };
})();
