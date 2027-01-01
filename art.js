// Pigmelon: every picture. The creatures, the beds and the four places were made in 3D and baked into img/*.webp by hinh3d/nuong_pig.py; atlas.js says where each one sits.
// ATLAS[sheet][name] = [x, y, w, h, offset x, offset y, dots per unit]; the origin of a creature is the ground between its feet.
'use strict';
const ART = (() => {
const TAU = Math.PI * 2, INK = '#4a2333', sheets = {}, going = new Set(), hooks = [];
const load = n => sheets[n] ? Promise.resolve(sheets[n]) : new Promise(ok => {
  hooks.push(m => m === n && ok(sheets[n])); if (going.has(n)) return; going.add(n); let tries = 0; const i = new Image(); i.onload = async () => { try { await i.decode(); } catch {} sheets[n] = i; for (const f of [...hooks]) f(n); }; i.onerror = () => { if (++tries < 6) setTimeout(() => { i.src = `img/${n}.webp?${tries}`; }, 400 * tries); else { going.delete(n); setTimeout(() => load(n), 8000); } }; i.src = `img/${n}.webp`;
});

// ---------- golden ones ---------- the same picture, its light and shade read as gold
const RAMP = [[0, 58, 26, 14], [.16, 84, 38, 12], [.36, 196, 112, 12], [.56, 246, 164, 18], [.76, 255, 200, 44], [.91, 255, 226, 112], [1, 255, 252, 224]];
const gild = c => { const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; const r = a[i], n = a[i + 1], b = a[i + 2], hi = Math.max(r, n, b), l = Math.min(1, (hi * .55 + (r * .3 + n * .59 + b * .11) * .45) / 255); let k = 1; while (k < RAMP.length - 1 && RAMP[k][0] < l) k++; const [p, ...u] = RAMP[k - 1], [q, ...v] = RAMP[k], t = (l - p) / (q - p); for (let j = 0; j < 3; j++) a[i + j] = u[j] + (v[j] - u[j]) * t; } g.putImageData(d, 0, 0); return c; };
const dark = c => { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3d2a44'; g.fillRect(0, 0, c.width, c.height); return c; };

// ---------- ready pictures ---------- cut to the size they are shown at; look: '' | 'g' golden | 'd' only a shadow of it
const store = new Map(), ROOM = 12e6; let used = 0; const paper = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; return [c, g]; };
const FIX = typeof OffscreenCanvas === 'function' && !!OffscreenCanvas.prototype.transferToImageBitmap, still = c => { if (!FIX) return c; const o = new OffscreenCanvas(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); return o.transferToImageBitmap(); }; // a still picture stays on the graphics card, a canvas is copied there again and again
const STEP = 1.14, size = u => Math.pow(STEP, Math.ceil(Math.log(u) / Math.log(STEP)));
const pick = (n, k) => sheets[n] || (n === 'nho' && k < 8 ? sheets.nho0 : null); // nho0: only the first row of nho, so that a new player does not wait for all 64
function cut(n, k, u, look = '') { // u: dots on the screen for one unit of the 3D world
  const at = ATLAS[n]?.[k], img = pick(n, k); if (!at) return null; if (!img) { load(n); return null; } const s = Math.min(at[6], size(u)), id = `${n}|${k}|${s.toFixed(2)}|${look}`, old = store.get(id); if (old) { store.delete(id); store.set(id, old); return old; }
  const z = s / at[6], [c, g] = paper(at[2] * z, at[3] * z); g.drawImage(img, at[0], at[1], at[2], at[3], 0, 0, c.width, c.height); if (look === 'g') gild(c); if (look === 'd') dark(c); const o = { c: still(c), x: at[4] * z, y: at[5] * z, s }; store.set(id, o); used += c.width * c.height; for (const [q, b] of store) { if (used <= ROOM || b === o) break; store.delete(q); used -= b.c.width * b.c.height; } return o;
}
const fresh = () => { store.clear(); used = 0; }; // the phone may throw the pictures away while the game sleeps
function put(g, n, k, x, y, u, o = {}) { // x, y and u in dots; sx, sy squash it
  const q = cut(n, k, u, o.look); if (!q) return false; const z = u / q.s; g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(z * (o.sx ?? 1), z * (o.sy ?? 1)); if (o.a != null) g.globalAlpha *= o.a; g.drawImage(q.c, q.x, q.y); g.restore(); return true;
}

// ---------- small pictures for buttons and lists ----------
const urls = new Map(), BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function url(n, k, look = '') { const id = `${n}|${k}|${look}`; let u = urls.get(id); if (u) return u; const at = ATLAS[n]?.[k], i = pick(n, k); if (!i || !at) { if (at) load(n); return BLANK; } const [c, g] = paper(at[2], at[3]); g.drawImage(i, at[0], at[1], at[2], at[3], 0, 0, at[2], at[3]); if (look === 'g') gild(c); urls.set(id, u = c.toDataURL()); return u; }

// ---------- what each place looks like behind the beds ----------
const PLACE = {
  clover: { low: '#62b244', panel: ['#93d660', '#5fae40'], rim: 'rgba(225,255,170,.65)', tuft: ['rgba(50,120,36,.5)', 'rgba(196,244,126,.7)'], sky: '#5fc0ff' }, beach: { low: '#ecc678', panel: ['#fbe6ae', '#e8bf72'], rim: 'rgba(255,252,226,.8)', dot: ['rgba(190,132,72,.4)', 'rgba(255,255,255,.7)'], sky: '#38b4f4' },
  snow: { low: '#cfe3f5', panel: ['#f4faff', '#c3dcf2'], rim: 'rgba(255,255,255,.95)', dot: ['rgba(140,184,228,.5)', '#fff'], sky: '#6fb0ee' }, moon: { low: '#6c5dac', panel: ['#9584d2', '#6353a2'], rim: 'rgba(226,212,255,.6)', dot: ['rgba(58,42,116,.4)', 'rgba(255,240,176,.8)'], sky: '#241c58' },
};
return { TAU, INK, sheets, load, onload: f => hooks.push(f), cut, still, put, url, fresh, BLANK, PLACE, get used() { return used; } };
})();
