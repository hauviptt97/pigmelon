// Pigmelon, what the guided tour teaches: the garden, the map, who comes along, the crate, bubbles, free play, mixing. How a step works stands in tour.js.
'use strict';
const TOUR = (() => {
  const B = () => BASKET, run = () => BASKET.run, way = () => BASKET.way, clear = () => $('#card').hidden && !cards.length, prep = () => !$('#card').hidden && !!$('#card .prep'), css = (x, y, w, h) => [x / V.p, y / V.p, w / V.p, h / V.p], bedBox = i => { const [x, y] = bedAt(i), u = window.pigmelon.B; return css(x - u.cw * .5, y - u.ch * .735, u.cw, u.ch); }, beds = () => { const L = Array.from({ length: window.pigmelon.B.n }, (_, i) => bedBox(i)), x = Math.min(...L.map(b => b[0])), y = Math.min(...L.map(b => b[1])); return [x, y, max(...L.map(b => b[0] + b[2])) - x, max(...L.map(b => b[1] + b[3])) - y]; }, seed = i => `#seeds [data-seed="${i}"]`, tabOf = k => `#tabs [data-tab=${k}]`, first = f => max(0, g.plots.findIndex(f));
  const crate = () => { const c = B().C; return css(B().X(-9), c.top, 118 * c.s, B().Y(DROP.H + 8) - c.top); }, inCrate = () => tab === 'play' && clear() && !!run() && !run().over, onTrip = () => inCrate() && B().on && !way().end, ball = f => { const b = run().b.find(f); return b ? css(B().X(b.x - b.r), B().Y(b.y - b.r), b.r * 2 * B().C.s, b.r * 2 * B().C.s) : null; };
  let fresh = false, joins = 0, helps = 0, pick = -1; const line = () => `<div class="chain">${B().ids.map(id => mini(id)).join('<s></s>')}</div>`, tricks = () => `<div class="tricks">${way().ids.map(id => `<span>${mini(id)}<b>${powerOf(SIM.animal(id))}</b></span>`).join('')}</div>`;
  const room = () => { const b = beds(); return innerWidth >= innerHeight ? [0, innerHeight * .22, b[0], innerHeight * .4] : [0, b[1] - innerHeight * .24, innerWidth, innerHeight * .2]; }; // for the first words: beside or above the beds
  return Tour({ T, mem: save.tour, keep: persist, tongues: { all: () => Object.keys(LANG).map(k => [k, LANG[k].name]), now: () => save.lang, pick: k => { speak(k); persist(); } }, busy: () => mode !== 'play' || dead || treat(), tap: () => { wake(); sfx.tap(); }, hand: () => icon('hand'), lessons: {
    garden: { here: () => !tab && clear(), gone: () => g.picks > 1, steps: [
      { k: 'tPlant', soft: true, room, wait: .3, at: seed(0), can: () => !g.picks, done: () => g.plots.some(Boolean) || g.picks > 0 },
      { k: 'tWater', soft: true, room, at: () => bedBox(first(Boolean)), can: () => !g.picks, done: () => g.picks > 0 || g.plots.some(p => p && (p.wet || SIM.ripe(p, Date.now()))) },
      { k: 'u_wait', soft: true, room, at: () => bedBox(first(Boolean)), hand: false, skip: () => g.picks > 0, done: () => g.picks > 0 || g.plots.some(p => SIM.ripe(p, Date.now())) },
      { k: 'tPick', soft: true, room, at: () => bedBox(first(p => p && SIM.ripe(p, Date.now()))), skip: () => g.picks > 0, done: () => g.picks > 0 },
      { k: 'u_coins', soft: true, room, wait: .8, stay: 6 },
      { k: 'u_two', soft: true, room, at: seed(1), skip: () => g.picks > 1 || !SIM.onSale(g, 1) || g.coins < SIM.PRICE[1] || SIM.free(g) < 0, done: () => g.plots.some(p => p && SIM.plant(p.id) === 1) },
      { k: 'u_toplay', soft: true, room, at: tabOf('play'), done: () => tab === 'trip' || tab === 'play' }] },
    map: { here: () => tab === 'trip' && clear(), steps: [
      { k: 'u_map', at: () => { const r = $('.isle').getBoundingClientRect(), p = $('#page').getBoundingClientRect(), y = max(r.top, p.top); return [r.left, y, r.width, min(r.bottom, p.bottom) - y]; } },
      { k: 'u_go', at: '#page [data-ride]', skip: () => !$('#page [data-ride]'), done: () => prep() || tab === 'play' }] },
    prep: { here: prep, steps: [
      { k: 'u_plan', at: '#card .plan' },
      { k: 'u_mates', at: '#card .mates, #card .half > .skill', open: true },
      { k: 'u_ride', at: '#card [data-do=ride]', skip: () => !$('#card [data-do=ride]'), done: () => tab === 'play' }] },
    drop: { here: inCrate, steps: [ // the first two drops are practice and cost nothing on the trip
      { k: () => matchMedia('(pointer: coarse)').matches ? 'u_drop' : 'u_droppc', at: crate, sway: true, can: () => run()?.n === 0, set: does => { fresh = does; joins = g.count.join; if (does) { const r = run(); r.cur = r.next = 0; r.line = [1]; } }, hand: () => css(B().X(50), B().Y(12), 0, 0), done: () => run()?.n > 0 },
      { k: does => does ? 'u_twin' : 'tJoin', at: crate, wait: .6, can: () => fresh && g.count.join === joins, hand: () => { const b = run().b.find(b => !b.lock); return css(B().X(b ? b.x : 50), B().Y(12), 0, 0); }, done: () => { const r = run(); if (g.count.join > joins) return true; if (r && r.wait <= 0 && r.b.length && !r.b.some(b => b.k === r.cur && !b.lock)) r.cur = r.b.find(b => !b.lock)?.k ?? 0; return false; } },
      { k: 'u_line', at: () => null, pic: line, wait: .9 }] },
    stop: { here: onTrip, steps: [
      { k: 'u_aims', at: '#score .aims', set: () => { if (fresh) { fresh = false; way().left = max(way().left, way().q.drops); hud(); } } },
      { k: 'u_left', at: '#score .left' },
      { k: 'u_rim', at: () => css(B().X(-4), B().Y(-9), 108 * B().C.s, 18 * B().C.s) },
      { k: 'u_help', at: '#patch', skip: () => !way().ids.length },
      { k: 'u_tricks', at: '#patch', pic: tricks, skip: () => !way().ids.length, set: () => { helps = g.count.help; pick = -1; if (way().n > 6 || helps) return; const t = way(); for (let i = 0; i < t.ids.length && pick < 0; i++) { const was = t.load[i]; t.load[i] = t.need[i]; if (TRIP.able(t, i)) pick = i; else t.load[i] = was; } hud(); } },
      { k: 'u_try', at: () => { const r = $(`#patch [data-help="${pick}"]`)?.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height] : null; }, skip: () => pick < 0, done: () => g.count.help > helps },
      { k: 'u_end', at: '#ask', on: 'u_play', wait: .2 }] },
    bubble: { here: () => onTrip() && way().q.free > 0 && run().b.some(b => b.lock), steps: [{ k: 'tBubble', at: () => ball(b => b.lock), on: 'u_play' }] },
    free: { here: () => inCrate() && !B().on, steps: [{ k: 'u_free', at: '#patch', on: 'u_play' }] },
    mix: { here: () => tab === 'mix' && clear(), gone: () => g.mixes > 0, steps: [
      { k: 'u_mix', here: () => !tab && clear() && SIM.found(g) > 1 && SIM.free(g) >= 0 && (p => !!p && g.coins >= SIM.fee(...p))(SIM.pair(g)), at: tabOf('mix'), done: () => tab === 'mix' },
      { k: 'u_pair', at: '#page [data-auto]', skip: () => !$('#page [data-auto]') || pair[0] !== null && pair[1] !== null, done: () => pair[0] !== null && pair[1] !== null },
      { k: 'u_who', at: '#page .pair' },
      { k: 'u_sow', at: '#page [data-mix="1"]', skip: () => !$('#page [data-mix="1"]') || SIM.free(g) < 0, can: () => pair[0] !== null && pair[1] !== null && g.coins >= SIM.fee(...pair), done: () => tab !== 'mix' }] },
  } });
})();
