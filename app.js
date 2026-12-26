import { CODES, SEV, norm, explain } from './codes.js';
import { MODS, RENAULT, parse, base, hints } from './renault.js';
import { createCockpit, SCREENS, MESSAGES } from './cockpit.js';
import { estimate, TANK } from './trip.js';
import { MANUAL } from './manual.js';
export const VERSION = 8;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const view = $('#view'), dock = $('#dock'), sheet = $('#sheet');
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = v => { const n = parseFloat(String(v ?? '').replace(/[\s\u00a0]/g, '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const nf = (v, d = 0) => v.toLocaleString('pl-PL', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
const zl = v => nf(v, v % 1 && v < 1000 ? 2 : 0) + ' zł', km = v => nf(v) + ' km';
const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const days = (a, b) => Math.round((day(b) - day(a)) / 864e5);
const plusDays = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const plusMonths = (s, n) => { const d = day(s), k = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(k, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d); };
const date = s => day(s).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short', year: day(s).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
const plural = (n, a, b, c) => n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
const inDays = n => n === 0 ? 'dziś' : n < 0 ? `${-n} ${plural(-n, 'dzień', 'dni', 'dni')} po terminie` : n < 60 ? `za ${n} ${plural(n, 'dzień', 'dni', 'dni')}` : `za ${Math.round(n / 30.4)} mies.`;

const I = Object.fromEntries(Object.entries({
  car: '<path d="M3 15v-2.6l3-1 3.2-3.9h6l3.6 3.9 2.2 1V15h-1.6M9.4 15h5.2M4.6 15H3"/><circle cx="7" cy="15.4" r="2"/><circle cx="17" cy="15.4" r="2"/>', list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', code: '<path d="M7 7h8l2 3h3v7h-3l-1.500 2H8l-2-2.500H4V10h1.500zM11 4.500V7M8.500 4.500h5M12.500 9.500l-2 3.500h3l-2 3"/>', stat: '<path d="M5 20v-7M12 20V5M19 20v-10"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', light: '<path d="M10 5.500c5 0 9 2 9 6.500s-4 6.500-9 6.500c1.500-4 1.500-9 0-13zM6.500 7 3 6M6.500 10.500H2.500M6.500 14H2.500M6.500 17.500 3 18.500"/>', warn: '<path d="M12 4 3 19.500h18zM12 9.500l-4 7h8z"/>', hood: '<path d="M3 16h18M3 16v-2.500l3-1.500M6 12 16 4.500M14 12h4l3 2v2"/><circle cx="7.500" cy="17" r="1.700"/><circle cx="17" cy="17" r="1.700"/>', door: '<path d="M6 20V11l5-7h7v16zM6 11h12M14.500 14.500h1.500"/>', boot: '<path d="M3 16.500h15v-4l-2-1-3.500-3.500H7l-3 4-1 .500zM13 7.500l7-4"/><circle cx="7" cy="17" r="1.700"/><circle cx="15" cy="17" r="1.700"/>',
  fuel: '<path d="M5 20V5.500A1.500 1.500 0 0 1 6.500 4h6A1.500 1.500 0 0 1 14 5.500V20M4 20h11M5 10h9M14 12h2v4.500a1.500 1.500 0 0 0 3 0V9l-3-3"/>', service: '<path d="M14.500 6.500a4 4 0 0 0-5 5L4 17l3 3 5.500-5.500a4 4 0 0 0 5-5L15 12l-3-3z"/>', fault: '<path d="M12 4 3 19.500h18zM12 10v4.500M12 17h.01"/>', cost: '<path d="M6 3.500h12V20l-2.500-1.500L12 20l-3.500-1.500L6 20zM9 8.500h6M9 12.500h6"/>', odo: '<path d="M4.500 18a9 9 0 1 1 15 0M12 13l4-4"/>', check: '<path d="m5 12.500 4.500 4.500L19 7"/>', cam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.200"/>', cal: '<path d="M5 6h14v14H5zM5 10.500h14M9 3.500V7M15 3.500V7"/>', right: '<path d="m9 6 6 6-6 6"/>',
}).map(([k, v]) => [k, `<svg viewBox="0 0 24 24" aria-hidden="true">${v}</svg>`]));
const TYPES = { trip: 'Komputer pokładowy', fuel: 'Tankowanie', service: 'Serwis', fault: 'Usterka', cost: 'Wydatek', odo: 'Przebieg', check: 'Kontrola' };
const ENGINES = { '': ['Nie wybrano', null, null], k9k: ['1.5 dCi', 'on', 1], m9r: ['2.0 dCi', 'on', 0], v9x: ['3.0 dCi V6', 'on', 0], k4m: ['1.6 16V', 'pb', 1], m4r: ['2.0 16V', 'pb', 0], f4r: ['2.0 Turbo', 'pb', 1], v4y: ['3.5 V6', 'pb', 0] };
const CHECKS = [['oil', 'Poziom oleju', 'engine', 'hood'], ['coolant', 'Płyn chłodniczy', 'engine', 'hood'], ['brake', 'Płyn hamulcowy', 'engine', 'hood'], ['washer', 'Płyn do spryskiwaczy', 'engine', 'hood'], ['tyres', 'Ciśnienie i bieżnik opon', 'wheel', ''], ['lights', 'Wszystkie światła', 'front', 'lights'], ['wipers', 'Wycieraczki', 'front', ''], ['kit', 'Gaśnica, trójkąt, apteczka', 'boot', 'tailgate']];
const DOC = { Ubezpieczenie: 'oc', 'Przegląd': 'bt' };
const COSTS = ['Ubezpieczenie', 'Przegląd', 'Opony', 'Mycie', 'Autostrada i parking', 'Akcesoria', 'Mandat', 'Inne'];

/* ---------- dane: tylko w tym telefonie ---------- */
const blank = () => ({ v: 1, car: { plate: '', engine: '', year: '', tyre: '', note: '' }, rhythm: { odo: 7, check: 30 }, log: [], codes: [], backup: null, since: iso(), plans: [
  ['Olej i filtr oleju', 15000, 12], ['Filtr powietrza', 30000, 24], ['Filtr kabinowy', 15000, 12], ['Płyn hamulcowy', 0, 24], ['Płyn chłodniczy', 90000, 60], ['Klimatyzacja', 0, 24],
].map(([name, k, m]) => ({ id: id(), name, km: k, months: m, date: '', odo: null })).concat([['Ubezpieczenie OC', 'oc'], ['Badanie techniczne', 'bt']].map(([name, key]) => ({ id: id(), key, name, km: 0, months: 12, date: '', odo: null, due: '' }))) });
let db = blank(), idb, photos = {};
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function openDb() {
  const r = indexedDB.open('laguna', 1); r.onupgradeneeded = () => { r.result.createObjectStore('main'); r.result.createObjectStore('photos'); };
  idb = await req(r); const t = idb.transaction(['main', 'photos']), saved = await req(t.objectStore('main').get('db')); if (saved) db = { ...blank(), ...saved };
  const ps = t.objectStore('photos'), [k, v] = await Promise.all([req(ps.getAllKeys()), req(ps.getAll())]); k.forEach((x, i) => photos[x] = v[i]);
}
async function save() { try { const t = idb.transaction('main', 'readwrite'); t.objectStore('main').put(JSON.parse(JSON.stringify(db)), 'db'); await new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); }); return true; } catch { toast('Nie udało się zapisać. Sprawdź wolne miejsce w telefonie.'); return false; } }
async function putPhoto(k, v) { const t = idb.transaction('photos', 'readwrite'); v ? t.objectStore('photos').put(v, k) : t.objectStore('photos').delete(k); await new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); }); if (v) photos[k] = v; else delete photos[k]; }

/* ---------- obliczenia ---------- */
const sorted = () => [...db.log].sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : (b.at || 0) - (a.at || 0));
const reads = () => db.log.filter(e => e.odo).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.odo - b.odo);
const odoNow = () => { const r = reads(); return r.length ? r[r.length - 1].odo : null; };
const costOf = e => e.type === 'fuel' ? e.total || 0 : e.cost || 0;
export function perDay() { const r = reads(); if (r.length < 2) return null; const last = r[r.length - 1], from = r.find(e => days(e.date, last.date) <= 180), n = days(from.date, last.date); return n >= 7 && last.odo > from.odo ? (last.odo - from.odo) / n : null; }
export function burns() { // spalanie od pełna do pełna
  const f = db.log.filter(e => e.type === 'fuel' && e.odo && e.liters).sort((a, b) => a.odo - b.odo), out = []; let from = null, sum = 0;
  for (const e of f) { if (e.missed) { from = null; sum = 0; } sum += e.liters; if (e.full) { if (from && e.odo > from.odo) out.push({ date: e.date, km: e.odo - from.odo, l: sum, v: sum / (e.odo - from.odo) * 100 }); from = e; sum = 0; } }
  return out;
}
export function planState(p) {
  const t = iso(), odo = odoNow(); if (p.key) { if (!p.due) return { s: 'none', text: 'Uzupełnij termin', left: 1e6 }; const n = days(t, p.due); return { s: n < 0 ? 'over' : n <= 30 ? 'soon' : 'ok', text: inDays(n), left: n, due: p.due }; }
  if (p.zero) return { s: 'over', text: 'Wykonaj przegląd', left: -1 };
  if (!p.date && p.odo == null) return { s: 'none', text: 'Uzupełnij, kiedy ostatnio', left: 1e6 };
  const out = []; if (p.months && p.date) { const due = plusMonths(p.date, p.months), n = days(t, due); out.push({ left: n, due, text: inDays(n), s: n < 0 ? 'over' : n <= 30 ? 'soon' : 'ok' }); }
  if (p.km && p.odo != null && odo != null) { const k = p.odo + p.km - odo, d = perDay(), left = k <= 0 ? -1 : d ? Math.round(k / d) : k / 40; out.push({ left, due: d && k > 0 ? plusDays(t, left) : null, text: k < 0 ? km(-k) + ' po terminie' : 'za ' + km(k), s: k < 0 ? 'over' : k <= 1000 ? 'soon' : 'ok' }); }
  return out.length ? out.sort((a, b) => ({ over: 0, soon: 1, ok: 2 })[a.s] - ({ over: 0, soon: 1, ok: 2 })[b.s] || a.left - b.left)[0] : { s: 'none', text: 'Brak danych o przebiegu', left: 1e6 };
}
const lastOf = f => { const e = db.log.filter(f).map(x => x.date).sort(); return e.length ? e[e.length - 1] : null; };
function todos() {
  const out = [], t = iso(), lo = lastOf(e => e.odo), lc = lastOf(e => e.type === 'check');
  if (!lo) out.push({ act: 'new', arg: 'odo', name: 'Wpisz przebieg', text: 'Od tego zaczynają się statystyki', s: 'soon', p: 0 });
  else if (days(lo, t) >= db.rhythm.odo) out.push({ act: 'new', arg: 'odo', name: 'Uzupełnij przebieg', text: `Ostatnio ${days(lo, t)} dni temu`, s: 'soon', p: 2 });
  if (days(lc || db.since, t) >= db.rhythm.check) out.push({ act: 'new', arg: 'check', name: 'Zrób szybką kontrolę', text: lc ? `Ostatnia ${days(lc, t)} dni temu` : 'Płyny, opony, światła', s: 'soon', p: 3 });
  for (const p of db.plans) { const s = planState(p); if (s.s === 'over' || s.s === 'soon') out.push({ act: 'plan', arg: p.id, name: p.name, text: s.text, s: s.s, p: s.s === 'over' ? 1 : 2.5 }); }
  const f = db.log.filter(e => e.type === 'fault' && e.status === 'open'); if (f.length) out.push({ act: 'faults', name: f.length === 1 ? f[0].name : `${f.length} ${plural(f.length, 'otwarta usterka', 'otwarte usterki', 'otwartych usterek')}`, text: f.length === 1 ? 'Otwarta usterka' : 'Zobacz listę', s: 'over', p: 1.5 });
  if (db.log.length >= 10 && (!db.backup || days(db.backup, t) >= 45)) out.push({ act: 'settings', name: 'Zrób kopię zapasową', text: 'Dane są tylko w tym telefonie', s: 'soon', p: 4 });
  return out.sort((a, b) => a.p - b.p);
}

/* ---------- auto w tle ---------- */
let car = null, tab = 'home', filter = 'all', period = '12', query = '';
const on = f => { if (car) f(car); };
const SCENES = { // co robi auto na danym ekranie i w danym formularzu
  home: { v: 'home', o: [], shift: .37, sway: true }, log: { v: 'boot', o: ['tailgate'], shift: .2 }, faults: { v: 'front', o: [], shift: .2, haz: true }, codes: { v: 'engine', o: ['hood'], shift: .22 }, stats: { v: 'drive', o: [], shift: .19, speed: 11 },
  fuel: { v: 'fuel', o: ['fuel'], shift: .18 }, service: { v: 'engine', o: ['hood'], shift: .18 }, fault: { v: 'front', o: [], shift: .17, haz: true }, cost: { v: 'cabin', o: ['doorFL'], shift: .18 }, odo: { v: 'drive', o: [], shift: .17, speed: 15 }, check: { v: 'top', o: ['hood', 'tailgate', 'doorFL', 'doorFR'], shift: .19 }, trip: { v: 'cabin', o: ['doorFL'], shift: .18 }, add: { v: 'cabin', o: ['doorFL', 'doorRL'], shift: .2 }, settings: { v: 'tail', o: [], shift: .18 }, plan: { v: 'side', o: [], shift: .18 }, tyres: { v: 'wheel', o: [], shift: .19 }, front: { v: 'front', o: [], shift: .18 }, cabin: { v: 'cabin', o: ['doorFL'], shift: .18 }, tail: { v: 'tail', o: [], shift: .18 }, route: { v: 'drive', o: [], shift: .17, speed: 22 },
};
let scene = '';
function stage(name) { if (scene === name) return; scene = name; on(c => { const s = SCENES[name] || SCENES.home; c.look(s.v, { shift: s.shift, sway: s.sway }); c.open(s.o); c.drive(s.speed || 0); c.fog(false); if (!!s.haz !== c.warns) c.hazard(!!s.haz); }); }
const tabScene = () => stage(tab === 'log' && filter === 'fault' && db.log.some(e => e.type === 'fault' && e.status === 'open') ? 'faults' : tab);

/* ---------- ekrany ---------- */
const row = (act, arg, ic, name, sub, end = '', cls = '') => `<button class="row" data-act="${act}" data-arg="${h(arg)}">${ic ? I[ic] : ''}<div><b>${h(name)}</b>${sub ? `<small class="${cls}">${h(sub)}</small>` : ''}</div>${end ? `<div class="end num">${end}</div>` : ''}</button>`;
const cls = s => s === 'over' ? 'red' : s === 'soon' ? 'amber' : '';
function home() {
  const o = odoNow(), t = todos(), next = db.plans.map(p => [p, planState(p)]).filter(([, s]) => s.s === 'ok').sort((a, b) => a[1].left - b[1].left).slice(0, 2);
  const list = t.slice(0, 2).map(x => row(x.act, x.arg, '', x.name, x.text, '', cls(x.s))).join('') || next.map(([p, s]) => row('plan', p.id, '', p.name, s.text)).join('') || row('plans', '', '', 'Plan przeglądów', 'Wpisz, kiedy co było robione');
  return `<div class="head"><div><h1>Laguna III</h1><p class="soft">Grandtour${db.car.plate ? ' · ' + h(db.car.plate) : ''}</p></div><button class="icon" data-act="settings" aria-label="Ustawienia">${I.gear}</button></div>
  <div class="gap"></div>
  <div class="ctl">${[['lights', 'light', 'Światła'], ['hazard', 'warn', 'Światła awaryjne'], ['hood', 'hood', 'Maska'], ['doors', 'door', 'Drzwi'], ['tailgate', 'boot', 'Bagażnik']].map(([a, i, n]) => `<button data-act="ctl" data-arg="${a}" class="${a === 'hazard' ? 'warn' : ''}" aria-label="${n}" aria-pressed="false">${I[i]}</button>`).join('')}</div>
  <button class="odo num" data-act="new" data-arg="odo"><b>${o == null ? '– – –' : nf(o)}</b><span>km</span></button><div class="quick"><button class="chip" data-act="route">Trasa</button><button class="chip" data-act="manual">Ściąga</button></div>${list}${t.length > 2 ? `<button class="row opt" data-act="todos"><div class="soft">Jeszcze ${t.length - 2} ${plural(t.length - 2, 'przypomnienie', 'przypomnienia', 'przypomnień')}</div></button>` : ''}`;
}
function describe(e) {
  if (e.type === 'fuel') return [e.liters ? nf(e.liters, 2) + ' l' : 'Tankowanie', e.full ? 'do pełna' : ''];
  if (e.type === 'trip') return ['Komputer pokładowy', [e.avg != null && nf(e.avg, 1) + ' l/100 km', e.range != null && 'zasięg ' + km(e.range), e.dist != null && 'przejechane ' + nf(e.dist, 1) + ' km'].filter(Boolean).join(' · ')];
  if (e.type === 'odo') return ['Przebieg', '']; if (e.type === 'check') { const bad = CHECKS.filter(c => !e.items?.[c[0]]); return ['Kontrola', bad.length ? 'Niesprawdzone: ' + bad.map(c => c[1].toLowerCase()).join(', ') : 'Wszystko w porządku']; }
  if (e.type === 'fault') return [e.name, [{ open: 'Otwarta', watch: 'Obserwuję', fixed: 'Naprawiona' }[e.status], ...(e.codes || [])].join(' · ')];
  return [e.name, e.type === 'service' ? e.who : e.cat === e.name ? '' : e.cat];
}
const entry = e => { const [n, s] = describe(e), c = costOf(e); return row('open', e.id, e.type === 'trip' ? 'odo' : e.type, n, [date(e.date), s].filter(Boolean).join(' · '), `${c ? zl(c) : ''}${e.odo ? `<small>${km(e.odo)}</small>` : ''}`, e.type === 'fault' && e.status === 'open' ? 'red' : ''); };
function log() {
  const L = sorted().filter(e => filter === 'all' || e.type === filter); let m = '', out = '';
  for (const e of L) { const k = e.date.slice(0, 7); if (k !== m) { m = k; const s = day(k + '-01').toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' }); out += `<p class="month">${s[0].toUpperCase() + s.slice(1)}</p>`; } out += entry(e); }
  return `<h1>Dziennik</h1><div class="chips">${[['all', 'Wszystko'], ['service', 'Serwis'], ['fault', 'Usterki'], ['fuel', 'Tankowania'], ['cost', 'Wydatki'], ['check', 'Kontrole'], ['trip', 'Komputer']].map(([k, n]) => `<button class="chip" data-act="filter" data-arg="${k}" aria-pressed="${filter === k}">${n}</button>`).join('')}</div>${filter === 'service' ? row('plans', '', 'cal', 'Plan przeglądów', 'Terminy i odstępy') : ''}
  ${out || `<p class="empty">${{ all: 'Tu pojawi się historia auta. Dodaj pierwszy wpis plusem na dole.', fault: 'Brak usterek. Oby tak zostało.' }[filter] || 'Nie ma jeszcze takich wpisów.'}</p>`}`;
}
const allCodes = () => { const mine = db.codes.map(c => ({ ...c, mine: true, why: c.why || [] })), k = new Set(mine.map(c => c.code)); return [...mine, ...CODES.filter(c => !k.has(c.code))]; };
const seen = code => db.log.filter(e => e.type === 'fault' && (e.codes || []).includes(code));
// Wszystkie znaczenia kodu: własny opis, ogólne OBD i moduły Renault
function lookup(code) {
  const p = parse(code), mine = db.codes.find(c => c.code === code), gen = base(p.std);
  return { p, mine: mine && { ...mine, why: mine.why || [] }, gen, ren: RENAULT.filter(r => r.code === code || (p.std && r.std.includes(p.std))) };
}
function brief(code) {
  const { mine, gen, ren } = lookup(code), n = new Set(ren.map(r => r.name)), sev = Math.max(0, ...ren.map(r => r.sev));
  if (mine) return mine; if (gen) return { code, name: gen.name, sev: gen.sev };
  return { code, name: !n.size ? 'Spoza bazy' : n.size === 1 ? ren[0].name : 'Znaczenie zależy od modułu', sev: n.size === 1 ? sev : 0 };
}
let mod = 'obd';
function codeList() {
  const q = query.trim().toLowerCase(), Q = norm(query), had = [...new Set(db.log.flatMap(e => e.codes || []))], A = allCodes();
  const item = c => `<button class="row" data-act="code" data-arg="${h(c.code)}"><i class="dot s${c.sev}"></i><span class="code">${h(c.code)}</span><div><small>${h(c.name)}</small></div></button>`;
  const ren = (r, tag) => `<button class="row" data-act="code" data-arg="${r.code}@${r.mod}"><i class="dot s${r.sev}"></i><span class="code">${r.code}</span><div><small>${h(r.name)}</small>${tag ? `<small class="tag">${MODS[r.mod]}</small>` : ''}</div></button>`;
  if (!q) {
    const mine = A.filter(c => c.mine && !had.includes(c.code)), chip = (k, n) => `<button class="chip" data-act="mod" data-arg="${k}" aria-pressed="${mod === k}">${n}</button>`;
    return `${had.length ? `<h2>W Twoim aucie</h2>${had.map(c => item(brief(c))).join('')}` : ''}${mine.length ? `<h2>Dodane przez Ciebie</h2>${mine.map(item).join('')}` : ''}<h2>Moduły</h2><div class="chips" id="mods">${chip('obd', 'Ogólne OBD')}${Object.entries(MODS).map(([k, n]) => chip(k, n)).join('')}</div>${mod === 'obd' ? CODES.map(item).join('') : RENAULT.filter(r => r.mod === mod).map(r => ren(r)).join('')}`;
  }
  const words = q.split(/\s+/), hit = t => words.every(w => t.toLowerCase().includes(w)), p = parse(Q);
  const r = A.filter(c => (Q.length > 1 && c.code.startsWith(Q)) || c.code === p.std || hit(c.code + ' ' + c.name + ' ' + c.why.join(' ')));
  const R = RENAULT.filter(c => (Q.length > 1 && c.code.startsWith(Q)) || (p.std && c.std.includes(p.std)) || hit(`${c.code} ${c.dtc.map(d => 'dtc' + d).join(' ')} ${c.name} ${MODS[c.mod]}`));
  const ex = !R.length && !r.some(c => c.code === Q || c.code === p.std) && explain(p.std || Q), long = p.full && (r.length || R.length);
  return `${long ? row('code', Q, 'code', Q, 'Pełny kod' + (p.kind ? ': ' + p.kind : '')) : ''}${r.filter(c => c.mine).map(item).join('')}${R.map(c => ren(c, true)).join('')}${r.filter(c => !c.mine).map(item).join('')}${ex ? row('code', Q, 'code', Q, 'Nie ma go w bazie. Zobacz, co wiadomo') : ''}${!r.length && !R.length && !ex ? `<p class="empty">Nic nie pasuje. Wpisz kod, np. DF001, DTC50C6 lub P0401, albo słowo, np. turbina.</p>${row('addcode', Q, 'plus', 'Dodaj własny kod', 'Przepisz opis z programu Renault CLIP')}` : ''}`;
}
const codes = () => `<div class="head"><h1>Kody błędów</h1><button class="icon" data-act="addcode" data-arg="" aria-label="Dodaj własny kod">${I.plus}</button></div><input class="search" id="q" type="search" placeholder="Kod albo słowo" aria-label="Szukaj kodu" autocapitalize="characters" autocomplete="off" value="${h(query)}"><div id="codes">${codeList()}</div>`;

/* ---------- statystyki ---------- */
function bars(data, unit) { // jedna seria, dotknięcie pokazuje wartość
  const W = 340, H = 130, max = Math.max(...data.map(d => d.v), 1), w = Math.min(20, W / data.length - 4), st = W / data.length;
  return `<div class="chart" data-chart><p class="tip"><b>${data[data.length - 1].full}</b> · ${unit(data[data.length - 1].v)}</p><svg viewBox="0 0 ${W} ${H + 18}" role="img" aria-label="Wykres kolumnowy, wartości w tabeli poniżej"><path d="M0 ${H + .5}H${W}" stroke="#ffffff26"/>${data.map((d, i) => { const y = d.v ? Math.max(3, d.v / max * (H - 8)) : 0, x = st * i + (st - w) / 2, r = Math.min(4, y); return `<g data-tip="${h(d.full)}|${h(unit(d.v))}"><rect x="${st * i}" width="${st}" height="${H + 18}" fill="transparent"/>${y ? `<path class="b" fill="#fff" opacity="${i === data.length - 1 ? 1 : .42}" d="M${x} ${H}v${-(y - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${y - r}z"/>` : ''}<text x="${st * (i + .5)}" y="${H + 14}" text-anchor="middle">${d.k}</text></g>`; }).join('')}</svg></div>`;
}
function lineChart(data) {
  const W = 340, H = 120, v = data.map(d => d.v), lo = Math.floor(Math.min(...v) - .5), hi = Math.ceil(Math.max(...v) + .5), X = i => 24 + i / Math.max(1, data.length - 1) * (W - 34), Y = q => 6 + (hi - q) / (hi - lo) * (H - 12), l = data[data.length - 1], u = d => nf(d.v, 1) + ' l/100 km', st = (W - 34) / Math.max(1, data.length - 1);
  return `<div class="chart" data-chart><p class="tip"><b>${date(l.date)}</b> · ${u(l)}</p><svg viewBox="0 0 ${W} ${H + 4}" role="img" aria-label="Wykres spalania, wartości w tabeli poniżej">${[lo, (lo + hi) / 2, hi].map(q => `<path d="M24 ${Y(q)}H${W}" stroke="#ffffff1c"/><text x="0" y="${Y(q) + 4}">${nf(q, q % 1 ? 1 : 0)}</text>`).join('')}<path d="M${data.map((d, i) => X(i).toFixed(1) + ' ' + Y(d.v).toFixed(1)).join('L')}" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>${data.map((d, i) => `<g data-tip="${date(d.date)}|${u(d)}"><rect x="${X(i) - st / 2}" width="${st}" height="${H}" fill="transparent"/><circle class="b" cx="${X(i)}" cy="${Y(d.v)}" r="4" fill="#fff" stroke="#000" stroke-width="2" opacity="${i === data.length - 1 ? 1 : data.length > 16 ? 0 : .8}"/></g>`).join('')}</svg></div>`;
}
function stats() {
  const t = iso(), from = period === 'all' ? '0' : period === 'year' ? t.slice(0, 4) + '-01-01' : plusMonths(t, -12), L = db.log.filter(e => e.date >= from), money = L.filter(costOf), total = money.reduce((s, e) => s + costOf(e), 0), r = reads().filter(e => e.date >= from), dist = r.length > 1 ? r[r.length - 1].odo - r[0].odo : 0;
  const head = `<h1>Statystyki</h1><div class="chips">${[['12', '12 miesięcy'], ['year', 'Ten rok'], ['all', 'Całość']].map(([k, n]) => `<button class="chip" data-act="period" data-arg="${k}" aria-pressed="${period === k}">${n}</button>`).join('')}</div>`;
  if (!L.length) return head + `<p class="empty">Statystyki policzą się z tankowań, serwisów i przebiegu. Dodaj pierwszy wpis plusem na dole.</p>`;
  const B = burns().filter(b => b.date >= from), bl = B.reduce((s, b) => s + b.l, 0), bk = B.reduce((s, b) => s + b.km, 0), fuel = L.filter(e => e.type === 'fuel' && e.liters && e.total), pl = fuel.reduce((s, e) => s + e.liters, 0), pz = fuel.reduce((s, e) => s + e.total, 0), pd = perDay();
  const trips = L.filter(e => e.type === 'trip' && e.avg != null && !(e.calc?.includes('avg') && e.calc.includes('used')));
  const tile = (v, n) => `<div><b class="num">${v}</b><span>${n}</span></div>`;
  const months = Array.from({ length: 12 }, (_, i) => { const k = plusMonths(t.slice(0, 7) + '-01', i - 11), m = day(k); return { k: 'SLMKMCLSWPLG'[m.getMonth()], full: m.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' }), v: db.log.filter(e => e.date.slice(0, 7) === k.slice(0, 7)).reduce((s, e) => s + costOf(e), 0) }; });
  const cats = Object.entries(money.reduce((o, e) => { const k = { fuel: 'Paliwo', service: 'Serwis', fault: 'Naprawy usterek' }[e.type] || e.cat || 'Inne'; o[k] = (o[k] || 0) + costOf(e); return o; }, {})).sort((a, b) => b[1] - a[1]);
  const F = L.filter(e => e.type === 'fault'), fixed = F.filter(e => e.status === 'fixed' && e.fixDate), cc = Object.entries(F.flatMap(e => e.codes || []).reduce((o, c) => (o[c] = (o[c] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]).slice(0, 4);
  return `${head}<div class="tiles">${tile(zl(Math.round(total)), 'wydane razem')}${tile(dist ? nf(total / dist, 2) + ' zł' : '–', 'za każdy kilometr')}${tile(bk ? nf(bl / bk * 100, 1) + ' l' : '–', 'spalanie na 100 km')}${trips.length ? tile(nf(trips.reduce((s, e) => s + e.avg, 0) / trips.length, 1) + ' l', 'według komputera') : ''}${tile(dist ? km(dist) : '–', 'przejechane')}${tile(pl ? nf(pz / pl, 2) + ' zł' : '–', 'średnio za litr')}${tile(pd ? '≈ ' + km(Math.round(pd * 30.4 / 10) * 10) : '–', 'w miesiącu')}</div>
  ${bk ? '' : '<p class="soft">Spalanie policzy się po dwóch tankowaniach do pełna z wpisanym przebiegiem.</p>'}
  <h2>Wydatki, ostatnie 12 miesięcy</h2>${bars(months, v => zl(Math.round(v)))}
  ${B.length > 1 ? `<h2>Spalanie, l/100 km</h2>${lineChart(B.slice(-24))}` : ''}
  ${cats.length ? `<h2>Na co idą pieniądze</h2>${cats.map(([n, v]) => `<div class="row"><div><span style="display:flex;justify-content:space-between"><b>${h(n)}</b><span class="num">${zl(Math.round(v))}</span></span><div class="bar"><i style="width:${v / cats[0][1] * 100}%"></i></div></div></div>`).join('')}` : ''}
  <h2>Usterki</h2><div class="tiles">${tile(F.length, 'zgłoszone')}${tile(F.filter(e => e.status !== 'fixed').length, 'jeszcze otwarte')}${fixed.length ? tile(nf(fixed.reduce((s, e) => s + Math.max(0, days(e.date, e.fixDate)), 0) / fixed.length) + ' dni', 'średnio do naprawy') : ''}</div>${cc.map(([c, n]) => row('code', c, '', c, allCodes().find(x => x.code === c)?.name || 'Spoza bazy', n + '×')).join('')}
  <details><summary>Wartości w tabeli</summary><table><tr><th>Miesiąc</th><th>Wydatki</th></tr>${months.map(m => `<tr><td>${m.full}</td><td class="num">${zl(Math.round(m.v))}</td></tr>`).join('')}</table>${B.length ? `<table style="margin-top:16px"><tr><th>Tankowanie</th><th>l/100 km</th></tr>${B.map(b => `<tr><td>${date(b.date)}</td><td class="num">${nf(b.v, 1)}</td></tr>`).join('')}</table>` : ''}</details>`;
}
function render(top) {
  const y = view.scrollTop; view.className = tab === 'home' ? 'home' : ''; view.innerHTML = tab === 'home' ? home() : `<section class="page">${{ log, codes, stats }[tab]()}</section>`; view.scrollTop = top ? 0 : y;
  dock.innerHTML = [['home', 'car', 'Auto'], ['log', 'list', 'Dziennik'], ['add', 'plus', ''], ['codes', 'code', 'Kody'], ['stats', 'stat', 'Statystyki']].map(([k, i, n]) => k === 'add' ? `<button class="add" data-act="add" aria-label="Dodaj wpis">${I.plus}</button>` : `<button data-act="tab" data-arg="${k}" ${tab === k ? 'aria-current="page"' : ''}>${I[i]}${n}</button>`).join('');
  if (!sheet.open) tabScene(); syncCtl();
}
function syncCtl() { on(c => $$('.ctl button').forEach(b => { const a = b.dataset.arg; b.setAttribute('aria-pressed', a === 'lights' ? c.lit : a === 'hazard' ? c.warns : a === 'doors' ? c.isOpen('doorFL') : c.isOpen(a)); })); }

/* ---------- arkusze ---------- */
let toastT, form = null;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3200); ([$('#cluster'), sheet].find(d => d.open) || document.body).append(e); }
function openSheet(title, body, sc) { sheet.innerHTML = `<div class="sh"><h2>${h(title)}</h2><button class="icon" data-act="close" aria-label="Zamknij">${I.x}</button></div>${body}`; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; if (sc) stage(sc); }
sheet.addEventListener('close', () => { form = null; document.body.append($('#toast')); render(); });
sheet.addEventListener('click', e => { if (e.target === sheet && e.clientY < sheet.getBoundingClientRect().top) sheet.close(); });
const F = (n, label, v = '', a = '') => `<label class="f"><span>${label}</span><input name="${n}" value="${h(v ?? '')}" ${a}></label>`;
const dec = 'inputmode="decimal" autocomplete="off"', int = 'inputmode="numeric" autocomplete="off"';
const sel = (n, label, opts, v) => `<label class="f"><span>${label}</span><select name="${n}">${opts.map(([k, t]) => `<option value="${h(k)}" ${String(k) === String(v ?? '') ? 'selected' : ''}>${h(t)}</option>`).join('')}</select></label>`;
const seg = (n, opts, v) => `<div class="seg">${opts.map(([k, t]) => `<label><input type="radio" name="${n}" value="${k}" ${String(k) === String(v) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
const ck = (n, t, v, s = '') => `<label class="ck"><span>${h(t)}${s ? `<small>${h(s)}</small>` : ''}</span><input type="checkbox" name="${n}" ${v ? 'checked' : ''}></label>`;
const comma = v => v == null || v === '' ? '' : String(v).replace('.', ',');
const pics = () => form.photos.map(p => `<button type="button" data-act="pic" data-arg="${p}" aria-label="Powiększ zdjęcie"><img src="${photos[p] || form.fresh[p]}" alt=""></button>`).join('') + `<button type="button" data-act="pickpic" aria-label="Dodaj zdjęcie">${I.cam}</button>`;
function edit(type, e = {}) {
  const isNew = !e.id; form = { type, id: e.id, photos: [...(e.photos || [])], fresh: {}, was: e };
  const base = `<div class="two">${F('date', 'Data', e.date || iso(), `type="date" required max="${plusDays(iso(), 1)}"`)}${F('odo', 'Przebieg, km', e.odo, `${int} ${type === 'odo' ? 'required' : ''} placeholder="${odoNow() ?? ''}"`)}</div>`;
  const note = `<label class="f"><span>Notatka</span><textarea name="note">${h(e.note)}</textarea></label><div class="pics">${pics()}</div>`;
  const body = {
    odo: () => base, fuel: () => `${base}<div class="two">${F('liters', 'Litry', comma(e.liters), dec + ' required')}${F('total', 'Zapłacone, zł', comma(e.total), dec)}</div><div style="height:12px"></div>${ck('full', 'Do pełna', isNew || e.full, 'Potrzebne do liczenia spalania')}${ck('missed', 'Wcześniej było tankowanie bez wpisu', e.missed)}${note}`,
    service: () => `${F('name', 'Co było robione', e.name, 'required placeholder="Np. wymiana oleju"')}${base}<div class="two">${F('cost', 'Koszt, zł', comma(e.cost), dec)}${F('who', 'Kto robił', e.who, 'placeholder="Warsztat lub sam"')}</div><h2>Odśwież terminy w planie</h2>${db.plans.filter(p => p.key !== 'oc').map(p => ck('p_' + p.id, p.name, (e.plans || []).includes(p.id))).join('')}${note}`,
    fault: () => `${F('name', 'Co się dzieje', e.name, 'required placeholder="Np. szarpie przy przyspieszaniu"')}${F('codes', 'Kody błędów', (e.codes || []).join(', '), 'autocapitalize="characters" autocomplete="off" placeholder="Np. DF001, DTC50C6, P0401"')}${base}<label class="f"><span>Stan</span></label>${seg('status', [['open', 'Otwarta'], ['watch', 'Obserwuję'], ['fixed', 'Naprawiona']], e.status || 'open')}<div id="fix" ${e.status === 'fixed' ? '' : 'hidden'}>${F('fix', 'Co pomogło', e.fix)}<div class="two">${F('fixDate', 'Data naprawy', e.fixDate || iso(), 'type="date"')}${F('cost', 'Koszt, zł', comma(e.cost), dec)}</div></div>${note}`,
    cost: () => `${sel('cat', 'Rodzaj', COSTS.map(c => [c, c]), e.cat)}${F('name', 'Opis', e.name)}<div class="two">${F('cost', 'Kwota, zł', comma(e.cost), dec + ' required')}<div id="due" ${DOC[e.cat || COSTS[0]] ? '' : 'hidden'}>${F('due', 'Ważne do', isNew ? plusDays(plusMonths(iso(), 12), -1) : '', 'type="date"')}</div></div>${base}${note}`,
    check: () => `${CHECKS.map(c => ck('c_' + c[0], c[1], e.items?.[c[0]])).join('')}${base}${note}`,
  }[type]();
  openSheet(isNew ? { odo: 'Aktualny przebieg', fuel: 'Tankowanie', service: 'Serwis', fault: 'Nowa usterka', cost: 'Wydatek', check: 'Szybka kontrola' }[type] : TYPES[type], `<form data-form="entry" novalidate>${body}<button class="btn main" style="margin-top:20px">Zapisz</button>${isNew ? '' : `<button type="button" class="btn del" data-act="del" data-arg="${e.id}">Usuń wpis</button>`}</form>`, type);
}
/* Komputer pokładowy: przepisane ekrany zamieniają się we wpisy, terminy i usterki */
let cluster = null;
function cockpit(was = null) {
  cluster ||= createCockpit($('#cluster'), { save: saveTrip, toast }); if (sheet.open) sheet.close();
  const ks = SCREENS.filter(s => s.id !== 'fuel').flatMap(s => s.f.map(f => f.k)), b = burns(), names = new Set(MESSAGES.map(m => m[0]));
  const entries = was ? db.log.filter(e => e.id !== was.id && (e.date < was.date || e.date === was.date && (e.at || 0) < (was.at || 0))) : db.log;
  cluster.open({ was, entries, settings, avg0: b.length ? b[b.length - 1].v : null, messages: was ? [] : db.log.filter(e => e.type === 'fault' && e.status !== 'fixed' && names.has(e.name)).map(e => e.name),
    diesel: ENGINES[db.car.engine]?.[1] !== 'pb', date: was?.date || iso(), max: plusDays(iso(), 1), values: was ? Object.fromEntries(ks.filter(k => !was.calc?.includes(k)).map(k => [k, was[k]])) : {} });
}
async function saveTrip({ typed, state, zeroed, msgs, gone, full, date: when, was }) {
  const { liters, total, ...t } = typed, at = Date.now(), add = [], odo = state.moved ? state.odo : null, base = { date: when, odo, note: '', photos: [] }, only = !zeroed.length && !Object.keys(t).some(k => k !== 'odo');
  if (odo) { const o = oddOdo({ ...base, id: was?.id }); if (o && !confirm(o + ' Zapisać mimo to?')) return false; }
  // wpis trzyma cały stan komputera; `calc` mówi, czego nie przepisano, tylko wyliczono
  const v = {}, own = k => k in t || zeroed.includes(k); if (!only || was) {
    for (const k of ['trip', 'dist', 'used', 'avg', 'speed', 'range', 'lvl']) if (state[k] != null || zeroed.includes(k)) v[k] = state[k] == null ? null : Math.round(state[k] * 1000) / 1000;
    for (const k of ['srv', 'oil']) if (own(k + 'Km') || own(k + 'Mo')) for (const q of ['Km', 'Mo']) if (state[k + q] != null) v[k + q] = Math.round(state[k + q]);
    v.calc = ['odo', ...Object.keys(v)].filter(k => !own(k));
  }
  if (liters) add.push({ ...base, id: id(), at, type: 'fuel', liters, total: total ?? null, full, missed: false });
  if (was) add.push({ ...base, ...v, note: was.note || '', photos: was.photos || [], id: was.id, at: was.at, type: 'trip' });
  else if (!only) add.push({ ...base, ...v, id: id(), at: at + 1, type: 'trip' });
  else if (odo && !liters) add.push({ ...base, id: id(), at, type: 'odo' });
  const cured = db.log.filter(e => e.type === 'fault' && e.status !== 'fixed' && gone.includes(e.name)); if (cured.length && confirm(`Oznaczyć jako naprawione: ${cured.map(e => e.name).join(', ')}?`)) for (const e of cured) { e.status = 'fixed'; e.fixDate = when; }
  for (const m of msgs) if (!db.log.some(e => e.type === 'fault' && e.status !== 'fixed' && e.name === m)) add.push({ ...base, id: id(), at: at + 2, type: 'fault', name: m, codes: [], status: 'open', fixDate: '', fix: '', cost: null, note: 'Komunikat z komputera pokładowego' });
  // termin z ekranu działa jak pozycja planu liczona od dziś; starszy odczyt nie nadpisuje nowszego
  for (const [tag, name, k, m] of [['ckSrv', 'Przegląd według komputera', 'srvKm', 'srvMo'], ['ckOil', 'Wymiana oleju według komputera', 'oilKm', 'oilMo']]) if (v[k] != null || v[m] != null) {
    let p = db.plans.find(x => x.tag === tag); if (p && p.date > when) continue; if (!p) db.plans.push(p = { id: id(), tag }); Object.assign(p, { name, km: v[k] ?? 0, months: v[m] ?? 0, date: when, odo: odo ?? odoNow(), zero: v[k] === 0 || v[m] === 0 });
  }
  const ids = new Set(add.map(e => e.id)); db.log = db.log.filter(e => !ids.has(e.id)).concat(add); if (!await save()) return false;
  setTimeout(() => { render(); on(c => { c.flash(); if (msgs.length) c.blink(3); }); toast(add.length > 1 ? `Zapisane: ${add.length} ${plural(add.length, 'wpis', 'wpisy', 'wpisów')}` : 'Zapisane'); }, 60); return true;
}
function show(e) {
  const [n] = describe(e), l = (k, v) => v ? `<div class="row"><div class="soft">${k}</div><div class="end">${v}</div></div>` : '', c = costOf(e);
  const b = e.type === 'fuel' && burns().find(x => x.date === e.date);
  openSheet(n, `${l('Data', date(e.date))}${l('Przebieg', e.odo && km(e.odo))}${l('Koszt', c && zl(c))}${e.type === 'fuel' ? l('Cena litra', e.liters && e.total && nf(e.total / e.liters, 2) + ' zł') + l('Spalanie od ostatniego pełna', b && nf(b.v, 1) + ' l/100 km') : ''}${l('Wykonanie', h(e.who))}${l('Rodzaj', h(e.cat))}${e.type === 'fault' ? l('Stan', { open: '<span class="red">Otwarta</span>', watch: 'Obserwuję', fixed: 'Naprawiona ' + (e.fixDate ? date(e.fixDate) : '') }[e.status]) + l('Co pomogło', h(e.fix)) + (e.codes || []).map(x => row('code', x, 'code', x, allCodes().find(q => q.code === x)?.name || 'Spoza bazy')).join('') : ''}
  ${e.type === 'trip' ? SCREENS.flatMap(s => s.f.map(f => f.k === 'odo' || e[f.k] == null ? '' : l(f.k === 'trip' ? 'Licznik częściowy' : s.name, `${nf(e[f.k], f.dec)} ${{ L: 'l', 'L/100': 'l/100 km', KM: 'km', Kms: 'km' }[f.u] || f.u}${e.calc?.includes(f.k) ? '<small>wyliczone</small>' : ''}`))).join('') + (e.lvl != null ? l('Paliwo w baku', 'ok. ' + nf(e.lvl, 0) + ' l<small>wyliczone</small>') : '') : ''}${e.type === 'check' ? CHECKS.map(x => l(x[1], e.items?.[x[0]] ? 'OK' : '<span class="amber">nie sprawdzono</span>')).join('') : ''}${e.note ? `<p class="det">${h(e.note)}</p>` : ''}${e.photos?.length ? `<div class="pics">${e.photos.map(p => `<button data-act="pic" data-arg="${p}" aria-label="Powiększ zdjęcie"><img src="${photos[p] || ''}" alt=""></button>`).join('')}</div>` : ''}
  ${e.type === 'fault' && e.status !== 'fixed' ? `<button class="btn main" data-act="fixed" data-arg="${e.id}">Naprawiona</button>` : ''}<button class="btn" data-act="edit" data-arg="${e.id}">Zmień</button>`, e.type === 'fault' && e.status === 'fixed' ? 'service' : e.type);
}
function codeSheet(arg) {
  const [code, m] = arg.split('@'), { p, mine, gen, ren } = lookup(code), S = seen(code), R = m ? ren.filter(r => r.mod === m && r.code === code) : ren, rest = m ? ren.filter(r => r.code === code && r.mod !== m) : [], ex = explain(p.std || code);
  const why = (w, t = 'h2') => w.length ? `<${t}>Co sprawdzić</${t}><ul class="why">${w.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : '', sev = c => c.sev ? `<p class="${c.sev === 3 ? 'red' : c.sev === 2 ? 'amber' : 'soft'}" style="margin-top:4px">${SEV[c.sev]}</p>` : '';
  const one = c => `<p style="font-size:18px">${h(c.name)}</p>${sev(c)}${why(c.why)}`;
  const same = r => `<p class="soft" style="margin-top:10px">${r.dtc.length ? `W CLIP także ${r.dtc.map(d => 'DTC' + d).join(', ')}, w zwykłym czytniku ${r.std.join(', ')}.` : ''}</p>`;
  const many = !mine && R.length > 1;
  const body = mine ? one(mine) : R.length === 1 ? `<p class="soft">${MODS[R[0].mod]}</p>${one({ ...R[0], why: hints(R[0]) })}${same(R[0])}` : many ? `<p class="soft">${new Set(R.map(r => r.mod)).size > 1 ? 'Znaczenie zależy od modułu. Wybierz ten, w którym CLIP pokazał kod.' : 'Ten kod ma w tym module kilka opisów.'}</p><div style="height:10px"></div>${R.map(r => row('code', r.code + '@' + r.mod, '', MODS[r.mod], r.df && r.df !== code ? r.df + ': ' + r.name : r.name)).join('')}` : gen ? one(gen) : ex ? `<p>Dotyczy: ${ex.sys}${ex.sub ? ' (' + ex.sub + ')' : ''}.</p><p class="soft" style="margin-top:8px">${ex.own ? 'To kod producenta. Dokładne znaczenie poda program Renault CLIP albo warsztat.' : 'To kod ogólny, ale nie ma go w bazie.'}</p>` : '<p class="soft">Nie ma go w bazie.</p>';
  openSheet(code, `${body}${p.kind ? `<p style="margin-top:12px">Końcówka ${p.full}: ${p.kind}.</p>` : ''}${(mine || R.length) && gen && (mine || many) ? `<h2>Opis ogólny OBD</h2>${one(gen)}` : ''}
  ${rest.length ? `<h2>W innych modułach</h2>${rest.map(r => row('code', r.code + '@' + r.mod, '', MODS[r.mod], r.name)).join('')}` : ''}
  ${S.length ? `<h2>W Twoim aucie: ${S.length} ${plural(S.length, 'raz', 'razy', 'razy')}</h2>${S.map(entry).join('')}` : ''}
  <button class="btn main" data-act="codefault" data-arg="${h(arg)}">Zapisz jako usterkę</button><button class="btn" data-act="addcode" data-arg="${h(code)}">${mine ? 'Zmień opis' : 'Wpisz własny opis'}</button>
  <p class="soft" style="font-size:14px;margin-top:14px">To typowe tropy, nie diagnoza.${R.length ? ' Jeśli CLIP pokazuje inny opis, ważniejszy jest ten z CLIP.' : ''}</p>`);
  stage((mine || R[0] || gen)?.sev === 3 ? 'fault' : 'service');
}
function plansSheet() { openSheet('Plan przeglądów', `<p class="soft">Odstępy to typowe wartości warsztatowe, nie zalecenia Renault. Zmień je według swojej książki serwisowej.</p><div style="height:10px"></div>${db.plans.map(p => { const s = planState(p); return row('plan', p.id, '', p.name, s.text, '', cls(s.s)); }).join('')}<button class="btn" data-act="plan" data-arg="new">Dodaj pozycję</button><button class="btn" data-act="ics">Dodaj terminy do Kalendarza</button>`, 'plan'); }
function planSheet(k) {
  const p = db.plans.find(x => x.id === k) || { name: '', km: '', months: 12 }, doc = !!p.key; form = { plan: k };
  openSheet(doc ? p.name : p.id ? p.name : 'Nowa pozycja', `<form data-form="plan" novalidate>${doc ? F('due', 'Ważne do', p.due, 'type="date"') : `${F('name', 'Nazwa', p.name, 'required')}<div class="two">${F('km', 'Co ile km', p.km || '', int + ' placeholder="bez limitu"')}${F('months', 'Co ile miesięcy', p.months || '', int + ' placeholder="bez limitu"')}</div><h2>Ostatnio zrobione</h2><div class="two">${F('date', 'Data', p.date, 'type="date"')}${F('odo', 'Przebieg, km', p.odo, int)}</div>`}<button class="btn main" style="margin-top:20px">Zapisz</button>${doc && p.due ? `<button type="button" class="btn" data-act="renew" data-arg="${p.id}">Odnowione na kolejny rok</button>` : ''}${p.id && !doc ? `<button type="button" class="btn" data-act="plandone" data-arg="${p.id}">Zrobione teraz</button><button type="button" class="btn del" data-act="delplan" data-arg="${p.id}">Usuń z planu</button>` : ''}</form>`, doc ? 'cost' : 'service');
}
/* ---------- kalkulator trasy ---------- */
const avgNow = () => { const b = burns(), e = estimate(db.log, { date: iso(), avg0: b.length ? b[b.length - 1].v : null }); return { avg: e.avg ?? e.A, lvl: e.lvl }; };
export function routeCalc({ dist, back, avg, price, fuel, people }) {
  if (!(dist > 0) || !(avg > 0)) return null; const way = dist * (back ? 2 : 1), need = way * avg / 100, cost = price > 0 ? need * price : null, range = fuel != null ? fuel / avg * 100 : null, left = fuel != null ? fuel - need : null;
  // rezerwa jak w aucie: kontrolka zapala się, gdy zostaje ok. 50 km
  const spare = 50 * avg / 100, stops = left == null || left >= spare ? 0 : Math.ceil((need + spare - fuel) / Math.max(1, TANK - spare));
  return { way, need, cost, each: cost != null && people > 1 ? cost / people : null, range, left, ok: left == null ? null : left >= spare, tight: left != null && left >= 0 && left < spare, stops, add: stops ? need + spare - fuel : 0, until: stops ? Math.max(0, Math.floor(range - 50)) : null };
}
const routeOut = f => {
  const v = k => num(f.elements[k].value), r = routeCalc({ dist: v('dist'), back: f.elements.back.checked, avg: v('avg'), price: v('price'), fuel: v('fuel'), people: v('people') || 1 });
  if (!r) return `<p class="soft">${v('dist') > 0 ? 'Podaj średnie spalanie.' : 'Podaj, ile kilometrów masz do przejechania.'}</p>`;
  const t = (b, n) => `<div><b class="num">${b}</b><span>${n}</span></div>`;
  const msg = r.ok == null ? '<p class="soft">Podaj, ile masz paliwa, a powiem, czy dojedziesz bez tankowania.</p>' : r.ok ? `<p>Dojedziesz bez tankowania. Zostanie ok. ${nf(r.left, 0)} l, czyli ${km(Math.round(r.left / v('avg') * 100))}.</p>` : `<p class="${r.tight ? 'amber' : 'red'}">${r.tight ? 'Dojedziesz na rezerwie, lepiej zatankuj po drodze.' : 'Nie dojedziesz bez tankowania.'}</p><p class="soft">${r.until > 0 ? `Zatankuj najdalej po ${km(r.until)}.` : 'Zatankuj przed wyjazdem.'} Na całą trasę dolej co najmniej ${nf(Math.ceil(r.add), 0)} l${r.stops > 1 ? `, potrzebne będą ${r.stops} ${plural(r.stops, 'tankowanie', 'tankowania', 'tankowań')}` : ''}.</p>`;
  return `<div class="tiles">${r.cost != null ? t(zl(Math.round(r.cost)), 'za paliwo') : ''}${t(nf(r.need, 1) + ' l', 'zużyjesz na ' + km(r.way))}${r.each != null ? t(zl(Math.round(r.each)), 'na osobę') : ''}</div>${msg}`;
};
function route() {
  const { avg, lvl } = avgNow(), last = sorted().find(e => e.type === 'fuel' && e.liters && e.total), n = (x, d) => x == null ? '' : comma(+x.toFixed(d));
  openSheet('Trasa', `<form id="route" novalidate>${F('dist', 'Ile kilometrów w jedną stronę', '', dec + ' placeholder="Np. 320"')}${ck('back', 'Tam i z powrotem', false)}<div class="two">${F('avg', 'Spalanie, l/100 km', n(avg, 1), dec)}${F('price', 'Cena litra, zł', last ? n(last.total / last.liters, 2) : '', dec)}${F('fuel', 'Paliwo w baku, l', n(lvl, 0), dec + ` placeholder="Pełny: ${TANK}"`)}${F('people', 'Na ile osób', '1', int)}</div><div id="routeout" aria-live="polite"></div></form><p class="soft" style="font-size:14px;margin-top:14px">${avg || lvl ? 'Spalanie, cena i paliwo są z Twoich ostatnich wpisów. Możesz je zmienić.' : 'Po kilku wpisach spalanie, cena i paliwo uzupełnią się same.'}</p>`, 'route');
  $('#routeout').innerHTML = routeOut($('#route'));
}

/* ---------- ściąga z instrukcji ---------- */
const OWN = [['tyre', 'Ciśnienie w oponach', 'Np. 2,3 / 2,1, naklejka w drzwiach kierowcy'], ['tyreSize', 'Rozmiar opon', 'Np. z boku opony'], ['oil', 'Olej silnikowy', 'Klasa i lepkość'], ['oilQty', 'Ile oleju wchodzi', 'Z faktury po wymianie'], ['wipers', 'Długości wycieraczek', 'Zmierz stare pióra'], ['battery', 'Akumulator', 'Pojemność i prąd z etykiety']];
const manual = () => openSheet('Ściąga', row('own', '', '', 'Twoje liczby', OWN.filter(o => db.car[o[0]]).map(o => o[1]).join(', ') || 'Ciśnienie, olej, opony, wycieraczki') + MANUAL.map(m => row('page', m.id, '', m.name, m.sub)).join('') + '<p class="soft" style="font-size:14px;margin-top:14px">Z polskiej instrukcji obsługi Laguny III po liftingu. Działa bez internetu.</p>', 'service');
function page(k) {
  const m = MANUAL.find(x => x.id === k), li = ([n, v, s, car]) => `<${car ? `button data-act="show" data-arg="${car}"` : 'div'} class="row"><div><b>${h(n)}</b>${s ? `<small>${h(s)}</small>` : ''}</div><div class="end num">${h(v)}</div></${car ? 'button' : 'div'}>`;
  openSheet(m.name, `${m.id === 'bulbs' ? '<p class="soft">Dotknij pozycji, a auto pokaże, gdzie to jest.</p>' : ''}${m.parts.map(p => `${p.h ? `<h2>${h(p.h)}</h2>` : ''}${p.list ? p.list.map(li).join('') : ''}${p.steps ? `<ol class="steps">${p.steps.map(x => `<li>${h(x)}</li>`).join('')}</ol>` : ''}${p.note ? `<p class="det">${h(p.note)}</p>` : ''}${p.warn ? `<p class="amber" style="margin-top:14px">${h(p.warn)}</p>` : ''}`).join('')}<p class="soft" style="font-size:14px;margin-top:18px">Instrukcja obsługi, strony ${m.p}</p><button class="btn" data-act="manual">Wróć do ściągi</button>`, m.scene);
}
const own = () => openSheet('Twoje liczby', `<form data-form="own" novalidate><p class="soft">Tego nie ma w instrukcji albo zależy od Twojego auta. Wpisz raz i miej pod ręką.</p>${OWN.map(([k, n, p]) => F(k, n, db.car[k], `placeholder="${p}"`)).join('')}<button class="btn main" style="margin-top:20px">Zapisz</button></form><button class="btn" data-act="manual">Wróć do ściągi</button>`, 'tyres');

function settings() {
  const c = db.car; openSheet('Ustawienia', `<form data-form="settings" novalidate><div class="two">${F('plate', 'Numer rejestracyjny', c.plate, 'autocapitalize="characters" autocomplete="off" maxlength="10"')}${F('year', 'Rocznik', c.year, int + ' maxlength="4"')}</div>${sel('engine', 'Silnik', Object.entries(ENGINES).map(([k, v]) => [k, v[0]]), c.engine)}${F('tyre', 'Ciśnienie w oponach', c.tyre, 'placeholder="Z naklejki na aucie, np. 2,3 / 2,1"')}${F('note', 'VIN, kod lakieru, inne', c.note)}
  <label class="f"><span>Przypominaj o przebiegu</span></label>${seg('odo', [[7, 'Co tydzień'], [14, 'Co 2 tygodnie'], [30, 'Co miesiąc']], db.rhythm.odo)}<label class="f"><span>Przypominaj o kontroli płynów, opon i świateł</span></label>${seg('check', [[7, 'Co tydzień'], [14, 'Co 2 tygodnie'], [30, 'Co miesiąc']], db.rhythm.check)}<button class="btn main" style="margin-top:20px">Zapisz</button></form>
  <h2>Przypomnienia w telefonie</h2><p class="soft">Ta apka nie wyśle powiadomienia, gdy jest zamknięta. Zrobi to Kalendarz, jeśli dodasz do niego terminy.</p><button class="btn" data-act="ics">Dodaj terminy do Kalendarza</button><button class="btn" data-act="plans">Plan przeglądów</button>
  <h2>Kopia zapasowa</h2><p class="soft">Dane i zdjęcia są tylko w tym telefonie. Usunięcie apki je kasuje. ${db.backup ? 'Ostatnia kopia: ' + date(db.backup) + '.' : 'Nie masz jeszcze kopii.'}</p><div class="two" style="margin-top:12px"><button class="btn" data-act="export">Zapisz kopię</button><button class="btn" data-act="import">Wczytaj kopię</button></div><button class="btn" data-act="csv">Historia do arkusza (CSV)</button><p class="soft" style="font-size:14px;margin-top:18px">Wersja aplikacji: ${VERSION}</p><button class="btn" data-act="update">Sprawdź aktualizację</button>`, 'settings');
}

/* ---------- pliki ---------- */
async function share(file) {
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); return true;
}
export function ics() {
  const esc = s => s.replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n'), d = s => s.replace(/-/g, ''), st = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), ev = [], t = iso();
  const add = (u, s, name, rule, alarm) => ev.push(`BEGIN:VEVENT\r\nUID:${u}@laguna\r\nDTSTAMP:${st}\r\nDTSTART:${d(s)}T180000\r\nDURATION:PT15M\r\nSUMMARY:${esc(name)}\r\n${rule ? `RRULE:${rule}\r\n` : ''}${alarm.map(a => `BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${esc(name)}\r\nTRIGGER:${a}\r\nEND:VALARM\r\n`).join('')}END:VEVENT`);
  const rule = n => n >= 30 ? 'FREQ=MONTHLY' : `FREQ=WEEKLY;INTERVAL=${n / 7}`, start = n => n >= 30 ? plusMonths(t.slice(0, 8) + '01', 1) : plusDays(t, 7);
  add('odo', start(db.rhythm.odo), 'Laguna: wpisz przebieg', rule(db.rhythm.odo), ['PT0M']); add('check', start(db.rhythm.check), 'Laguna: kontrola płynów, opon i świateł', rule(db.rhythm.check), ['PT0M']);
  for (const p of db.plans) { const s = planState(p); if (s.due && s.due >= t) add(p.id, s.due, 'Laguna: ' + p.name, '', ['-P14D', '-P2D']); }
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Laguna//PL\r\nCALSCALE:GREGORIAN\r\n${ev.join('\r\n')}\r\nEND:VCALENDAR\r\n`;
}
const shrink = async f => { const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); const k = Math.min(1, 1400 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = i.naturalWidth * k; c.height = i.naturalHeight * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .8); } finally { URL.revokeObjectURL(u); } };
$('#pick').onchange = async e => { const fs = [...e.target.files]; e.target.value = ''; if (!form?.fresh) return; const f0 = form; for (const f of fs) try { const k = id(); f0.fresh[k] = await shrink(f); f0.photos.push(k); } catch { toast('Nie udało się wczytać zdjęcia.'); } if (form === f0) $('.pics', sheet).innerHTML = pics(); };
$('#load').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; let d;
  try { d = JSON.parse(await f.text()); if (d.app !== 'laguna' || !Array.isArray(d.db?.log) || !Array.isArray(d.db.plans) || !d.db.log.every(x => typeof x.id === 'string' && TYPES[x.type] && /^\d{4}-\d\d-\d\d$/.test(x.date))) throw 0; } catch { return toast('To nie jest kopia z tej aplikacji.'); }
  if (db.log.length && !confirm('Zastąpić obecne dane danymi z kopii?')) return;
  for (const k of Object.keys(photos)) await putPhoto(k); for (const [k, v] of Object.entries(d.photos || {})) if (/^[a-z0-9]+$/.test(k) && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v)) await putPhoto(k, v);
  db = { ...blank(), ...d.db }; for (const x of db.log) x.photos = (x.photos || []).filter(p => photos[p]); if (await save()) { sheet.close(); plate(); toast('Kopia wczytana'); }
};
const plate = () => on(c => c.plate(db.car.plate || 'GRANDTOUR'));

/* ---------- zapisywanie ---------- */
function oddOdo(e) { const r = reads().filter(x => x.id !== e.id), lo = Math.max(0, ...r.filter(x => x.date < e.date).map(x => x.odo)), hi = Math.min(Infinity, ...r.filter(x => x.date > e.date).map(x => x.odo)); return e.odo < lo ? `Wcześniej było już ${km(lo)}.` : e.odo > hi ? `Później wpisano ${km(hi)}.` : ''; }
const FORMS = {
  async entry(d) {
    const { type, was, fresh } = form, e = { ...was, type, id: form.id || id(), at: was.at || Date.now(), date: d.get('date'), odo: num(d.get('odo')), note: (d.get('note') || '').trim(), photos: form.photos }, need = (c, t) => { if (!c) { toast(t); throw 'stop'; } };
    need(/^\d{4}-\d\d-\d\d$/.test(e.date || ''), 'Podaj datę.'); if (e.odo != null) e.odo = Math.round(e.odo); need(e.odo == null || (e.odo > 0 && e.odo < 2e6), 'Sprawdź przebieg.');
    for (const k of ['name', 'who', 'cat', 'fix']) if (d.has(k)) e[k] = d.get(k).trim(); for (const k of ['liters', 'total', 'cost']) if (d.has(k)) { e[k] = num(d.get(k)); need(e[k] == null || e[k] >= 0, 'Kwota i litry nie mogą być ujemne.'); }
    if (type === 'odo') need(e.odo, 'Wpisz przebieg.'); if (type === 'fuel') { need(e.liters > 0, 'Wpisz litry.'); e.full = d.has('full'); e.missed = d.has('missed'); } if (type === 'service' || type === 'fault') need(e.name, type === 'fault' ? 'Napisz, co się dzieje.' : 'Napisz, co było robione.');
    if (type === 'cost') { need(e.cost > 0, 'Wpisz kwotę.'); e.name ||= e.cat; const p = db.plans.find(x => x.key === DOC[e.cat]); if (p && d.get('due')) p.due = d.get('due'); } if (type === 'check') e.items = Object.fromEntries(CHECKS.map(c => [c[0], d.has('c_' + c[0])]));
    if (type === 'fault') { e.codes = [...new Set(d.get('codes').split(/[,;\s]+/).map(norm).filter(Boolean))]; e.status = d.get('status'); e.fixDate = e.status === 'fixed' ? d.get('fixDate') || iso() : ''; if (e.status !== 'fixed') { e.fix = ''; e.cost = null; } }
    if (e.odo) { const o = oddOdo(e); if (o && !confirm(o + ' Zapisać mimo to?')) return; }
    if (type === 'service') { e.plans = db.plans.filter(p => d.has('p_' + p.id)).map(p => p.id); for (const p of db.plans) if (e.plans.includes(p.id)) { if (p.key) { const due = plusMonths(e.date, p.months); if (due > (p.due || '')) p.due = due; } else if (!p.date || e.date >= p.date) { p.date = e.date; if (e.odo) p.odo = e.odo; } } }
    // odczyt z komputera po serwisie jest nieaktualny, nowy trzeba przepisać z auta
    if (type === 'service') db.plans = db.plans.filter(p => !(p.tag?.startsWith('ck') && e.plans.includes(p.id) && e.date >= p.date));
    try { for (const p of e.photos) if (fresh[p]) await putPhoto(p, fresh[p]); for (const p of was.photos || []) if (!e.photos.includes(p)) await putPhoto(p); } catch { return toast('Zabrakło miejsca na zdjęcia.'); }
    db.log = db.log.filter(x => x.id !== e.id).concat(e); await done('Zapisane');
  },
  async plan(d) {
    let p = db.plans.find(x => x.id === form.plan); if (p?.key) p.due = d.get('due'); else { const n = { name: d.get('name').trim(), km: num(d.get('km')) || 0, months: num(d.get('months')) || 0, date: d.get('date'), odo: num(d.get('odo')) }; if (!n.name) return toast('Podaj nazwę.'); if (!n.km && !n.months) return toast('Podaj odstęp w km albo w miesiącach.'); if (p) Object.assign(p, n); else db.plans.push({ id: id(), ...n }); }
    await done('Zapisane', true);
  },
  async settings(d) {
    for (const k of ['plate', 'year', 'engine', 'tyre', 'note']) db.car[k] = d.get(k).trim(); db.car.plate = db.car.plate.toUpperCase(); db.rhythm = { odo: +d.get('odo'), check: +d.get('check') };
    const [, fuel, belt] = ENGINES[db.car.engine], want = (tag, name, k, m, yes) => { const has = db.plans.find(p => p.tag === tag); if (yes && !has) db.plans.push({ id: id(), tag, name, km: k, months: m, date: '', odo: null }); if (!yes && has && !has.date && has.odo == null) db.plans = db.plans.filter(p => p !== has); };
    want('belt', 'Pasek rozrządu', 120000, 60, belt === 1); want('ff', 'Filtr paliwa', 60000, 48, fuel === 'on'); want('spark', 'Świece zapłonowe', 60000, 48, fuel === 'pb'); plate(); await done('Zapisane');
  },
  async own(d) { for (const [k] of OWN) db.car[k] = d.get(k).trim(); if (!await save()) return; manual(); on(c => c.flash()); toast('Zapisane'); },
  async code(d) { const c = { code: norm(d.get('code')), name: d.get('name').trim(), sev: +d.get('sev'), why: d.get('why').split(/[\n;]/).map(s => s.trim()).filter(Boolean) }; if (!c.code || !c.name) return toast('Podaj kod i jego znaczenie.'); db.codes = db.codes.filter(x => x.code !== c.code).concat(c); await done('Dodane do bazy'); },
};
async function done(t, back) { if (!await save()) return; if (back) { render(); plansSheet(); } else sheet.close(); on(c => c.flash()); toast(t); }
document.addEventListener('submit', async e => { e.preventDefault(); if (e.target.id === 'route') { document.activeElement?.blur(); return; } const b = $('.btn.main', e.target); b.disabled = true; try { await FORMS[e.target.dataset.form](new FormData(e.target)); } catch (x) { if (x !== 'stop') { console.error(x); toast('Coś poszło nie tak. Spróbuj jeszcze raz.'); } } b.disabled = false; });
const byId = k => db.log.find(e => e.id === k);
let armed = '';
const sure = (k, t, b) => { if (armed === k) { armed = ''; return true; } armed = k; b.textContent = t; setTimeout(() => { if (armed === k) armed = ''; }, 4000); return false; };
const ACT = {
  tab(k) { tab = k; if (k !== 'codes') query = ''; render(true); }, filter(k) { filter = k; render(); }, period(k) { period = k; render(); }, faults() { tab = 'log'; filter = 'fault'; render(true); },
  add() { openSheet('Co dodać?', Object.entries(TYPES).filter(([k]) => k !== 'odo').map(([k, n]) => row('new', k, k === 'trip' ? 'odo' : k, n, { trip: 'Przebieg, spalanie, zasięg i komunikaty', fuel: 'Litry, koszt i spalanie', service: 'Wymiany, naprawy, przeglądy', fault: 'Objawy i kody błędów', cost: 'Ubezpieczenie, opony, mycie', odo: 'Sam stan licznika', check: 'Płyny, opony, światła' }[k])).join(''), 'add'); },
  new: k => k === 'trip' || k === 'odo' ? cockpit() : edit(k), edit: k => byId(k).type === 'trip' ? cockpit(byId(k)) : edit(byId(k).type, byId(k)), open: k => show(byId(k)), close: () => sheet.close(), settings, plans: plansSheet, plan: planSheet, code: codeSheet,
  fixed(k) { edit('fault', { ...byId(k), status: 'fixed' }); }, codefault(a) { const [c, m] = a.split('@'), r = m && RENAULT.find(q => q.code === c && q.mod === m), x = brief(c); edit('fault', { codes: [c], name: r ? MODS[m] + ': ' + r.name : /^(Spoza|Znaczenie)/.test(x.name) ? '' : x.name }); }, mod(k) { const x = $('#mods').scrollLeft; mod = k; $('#codes').innerHTML = codeList(); $('#mods').scrollLeft = x; },
  route, manual, own, page,
  show(k) { on(c => { const back = ['brake', 'rblink', 'rear', 'boot'].includes(k); c.look(back ? 'tail' : 'front', { shift: .18 }); c.open(k === 'boot' ? ['tailgate'] : []); if (k === 'beam') { c.lights(true); c.flash(); } c.fog(k === 'fog'); if (k === 'brake') c.brake(); if (k === 'rear') c.lights(true); if (k.endsWith('blink')) c.blink(3); }); scene = 'c'; },
  todos() { openSheet('Przypomnienia', todos().map(x => row(x.act, x.arg, '', x.name, x.text, '', cls(x.s))).join(''), 'plan'); },
  addcode(c) { const x = db.codes.find(q => q.code === c) || { code: c, sev: 2 }; openSheet('Własny kod', `<form data-form="code" novalidate>${F('code', 'Kod', x.code, 'autocapitalize="characters" autocomplete="off" placeholder="Np. DF123"')}${F('name', 'Co oznacza', x.name)}${`<label class="f"><span>Pilność</span></label>` + seg('sev', [[1, 'Obserwuj'], [2, 'Wkrótce'], [3, 'Pilne']], x.sev)}<label class="f"><span>Co sprawdzić, każda rzecz w nowej linii</span><textarea name="why">${h((x.why || []).join('\n'))}</textarea></label><button class="btn main" style="margin-top:20px">Zapisz</button></form>`, 'service'); },
  async del(k, b) { if (!sure(k, 'Na pewno usunąć?', b)) return; const e = byId(k); for (const p of e.photos || []) await putPhoto(p); db.log = db.log.filter(x => x !== e); await save(); sheet.close(); on(c => c.blink(1)); toast('Usunięte'); },
  async delplan(k, b) { if (!sure(k, 'Na pewno usunąć?', b)) return; db.plans = db.plans.filter(p => p.id !== k); await save(); plansSheet(); },
  plandone(k) { const p = db.plans.find(x => x.id === k); edit('service', { name: p.name, plans: [k] }); }, async renew(k) { const p = db.plans.find(x => x.id === k); do p.due = plusMonths(p.due, 12); while (p.due < iso()); await done('Ważne do ' + date(p.due), true); },
  ctl(k) { on(c => { if (k === 'lights') c.lights(!c.lit); else if (k === 'hazard') c.hazard(!c.warns); else if (k === 'doors') { const o = !c.isOpen('doorFL'); for (const d of ['doorFL', 'doorFR', 'doorRL', 'doorRR']) if (c.isOpen(d) !== o) c.toggle(d); } else c.toggle(k); syncCtl(); }); },
  pickpic: () => $('#pick').click(), pic(k) { const src = photos[k] || form?.fresh?.[k]; const d = document.createElement('div'); d.style.cssText = 'position:sticky;inset:0;z-index:3;margin-bottom:12px'; d.innerHTML = `<img class="big" src="${src}" alt="Zdjęcie do wpisu">${form?.fresh ? '<button type="button" class="btn del">Usuń zdjęcie</button>' : ''}`; $('.shown', sheet)?.remove(); d.className = 'shown'; $('.pics', sheet).before(d); d.querySelector('img').onclick = () => d.remove(); const x = d.querySelector('button'); if (x) x.onclick = () => { form.photos = form.photos.filter(p => p !== k); d.remove(); $('.pics', sheet).innerHTML = pics(); }; },
  async export() { if (await share(new File([JSON.stringify({ app: 'laguna', db, photos })], `laguna-${iso()}.json`, { type: 'application/json' }))) { db.backup = iso(); await save(); sheet.close(); toast('Kopia gotowa'); } }, import: () => $('#load').click(),
  async update(k, b) { b.disabled = true; try { if (!swReg) throw 0; await swReg.update(); if (swReg.installing || swReg.waiting || stale) { toast('Pobieram nową wersję…'); sheet.close(); } else toast('Masz najnowszą wersję'); } catch { toast('Nie udało się sprawdzić. Potrzebny internet.'); } b.disabled = false; },
  ics: () => share(new File([ics()], 'laguna.ics', { type: 'text/calendar' })),
  csv() { const q = s => { s = String(s ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }; return share(new File(['\ufeff' + [['Data', 'Rodzaj', 'Opis', 'Przebieg', 'Koszt', 'Litry', 'Kody', 'Stan', 'Notatka'], ...sorted().map(e => [e.date, TYPES[e.type], e.type === 'trip' ? describe(e)[1] : describe(e)[0], e.odo, comma(costOf(e) || ''), comma(e.liters), (e.codes || []).join(' '), e.status ? { open: 'otwarta', watch: 'obserwuję', fixed: 'naprawiona' }[e.status] : '', e.note])].map(r => r.map(q).join(';')).join('\r\n')], `laguna-historia-${iso()}.csv`, { type: 'text/csv' })); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) ACT[b.dataset.act]?.(b.dataset.arg, b); });
document.addEventListener('input', e => { if (e.target.id === 'q') { query = e.target.value; $('#codes').innerHTML = codeList(); } });
document.addEventListener('input', e => { const f = e.target.closest('#route'); if (f) $('#routeout').innerHTML = routeOut(f); });
document.addEventListener('change', e => {
  const t = e.target; if (t.name === 'cat') $('#due').hidden = !DOC[t.value];
  if (t.name === 'status') { $('#fix').hidden = t.value !== 'fixed'; on(c => { c.hazard(t.value === 'open'); if (t.value === 'fixed') c.flash(); }); }
  if (t.name?.startsWith('c_')) { const c = CHECKS.find(x => 'c_' + x[0] === t.name); on(k => { k.look(c[2], { shift: .19 }); k.open(['lights', ''].includes(c[3]) ? [] : c[3]); if (c[3] === 'lights') { k.lights(true); k.blink(2); k.brake(); } }); scene = 'c'; }
});
const tip = e => { const g = e.target.closest?.('[data-tip]'); if (!g) return; const c = g.closest('[data-chart]'), [a, b] = g.dataset.tip.split('|'); $('.tip', c).innerHTML = `<b>${h(a)}</b> · ${h(b)}`; $$('.b', c).forEach(x => x.setAttribute('opacity', g.contains(x) ? 1 : .42)); };
document.addEventListener('pointerdown', tip); document.addEventListener('pointerover', tip);

/* obracanie auta palcem i otwieranie dotknięciem */
{ let p = null; const cv = $('#car');
  cv.addEventListener('pointerdown', e => { p = { x: e.clientX, y: e.clientY, t: performance.now(), m: 0 }; cv.setPointerCapture(e.pointerId); on(c => c.hold(true)); });
  cv.addEventListener('pointermove', e => { if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y, t = performance.now(); p.m += Math.abs(dx) + Math.abs(dy); on(c => c.drag(dx, dy, (t - p.t) / 1000)); p.x = e.clientX; p.y = e.clientY; p.t = t; });
  const end = e => { if (!p) return; const tap = p.m < 8; p = null; on(c => { c.hold(false); if (!tap || e.type === 'pointercancel') return; const k = c.pick(e.clientX, e.clientY); if (!k) return; if (k === 'lights') c.lights(!c.lit); else if (k === 'hazard') c.hazard(!c.warns); else if (k === 'body') c.flash(); else c.toggle(k); syncCtl(); }); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.style.touchAction = 'none'; }

/* ---------- start ---------- */
try { await openDb(); } catch { toast('Telefon nie pozwala zapisywać danych. Wyłącz tryb prywatny.'); }
render(true); navigator.storage?.persist?.();
// aktualizacje: iPhone zwykle wybudza apkę z tła zamiast uruchamiać, więc sprawdzamy też przy każdym powrocie
let swReg = null, stale = false;
const busy = () => sheet.open || $('#cluster').open;
const refresh = () => { if (stale && !busy()) { stale = false; location.reload(); } };
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const had = navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { swReg = r; }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { stale = true; refresh(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) swReg?.update().catch(() => {}); });
  for (const d of [sheet, $('#cluster')]) d.addEventListener('close', () => setTimeout(refresh, 1500));
}
try {
  const { createCar } = await import('./car.js'); car = await createCar($('#car')); document.fonts.load('400 40px Saira').finally(plate);
  scene = ''; tabScene(); car.S.shift = car.S.shiftTo; car.blink(2); setTimeout(() => { car.lights(true); syncCtl(); }, 700); syncCtl();
} catch (e) { console.error(e); $('#car').remove(); }
export const _ = { get db() { return db; }, set db(v) { db = v; }, render, save, car: () => car };
