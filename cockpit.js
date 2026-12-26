// Zestaw wskaźników i komputer pokładowy Laguny III. Układ, kolejność i napisy według instrukcji obsługi 1041-3.
const $ = (s, r = document) => r.querySelector(s);
const f = (k, u, max, dec = 0, len = 6) => ({ k, u, max, dec, len });
export const SCREENS = [
  { id: 'odo', name: 'Przebieg', f: [f('odo', 'KM', 1999999, 0, 7), f('trip', 'KM', 9999.9, 1)] },
  { id: 'used', name: 'Zużyte paliwo', ic: 'trip', f: [f('used', 'L', 999.9, 1, 5)] },
  { id: 'avg', name: 'Średnie zużycie', ic: 'trip', f: [f('avg', 'L/100', 40, 1, 4)] },
  { id: 'range', name: 'Zasięg', ic: 'pump', f: [f('range', 'km', 2000, 0, 4)] },
  { id: 'dist', name: 'Przejechane', ic: 'trip', f: [f('dist', 'km', 9999.9, 1)] },
  { id: 'speed', name: 'Średnia prędkość', ic: 'trip', f: [f('speed', 'km/h', 250, 1, 5)] },
  { id: 'srv', name: 'Przegląd za', f: [f('srvKm', 'Kms', 60000, 0, 5), f('srvMo', 'mies.', 48, 0, 2)] },
  { id: 'oil', name: 'Wymień olej za', f: [f('oilKm', 'Kms', 60000, 0, 5), f('oilMo', 'mies.', 48, 0, 2)] },
  { id: 'log', name: 'Dziennik pokładowy', f: [] },
  { id: 'fuel', name: 'Tankowanie', ic: 'pumpOnly', f: [f('liters', 'L', 120, 2), f('total', 'zł', 9999, 2, 7)] },
];
// Komunikaty z instrukcji: 1 = klucz (nieprawidłowość), 2 = STOP (alarm)
export const MESSAGES = [
  ['Skontroluj samochód', 1], ['Skontroluj oświetlenie', 1], ['Airbag poduszkę pow.', 1], ['Skontroluj układ wydechowy', 1], ['Oczyść odstojnik oleju napędow.', 1], ['Wymień akumulator', 1],
  ['Skontroluj układ wtrysku paliwa', 2], ['Ryzyko awarii silnika', 2], ['Usterka układu kierowniczego', 2], ['Ryzyko zablokowania kierownicy', 2], ['Usterka hamulca parking.', 2], ['Unieruchom samochód', 2], ['Usterka ładowania akumulatora', 2], ['Przebita opona', 2],
];
const rad = a => a * Math.PI / 180, P = (cx, cy, r, a) => `${(cx + r * Math.sin(rad(a))).toFixed(1)} ${(cy - r * Math.cos(rad(a))).toFixed(1)}`;
// kąt 0 = góra, rośnie zgodnie z ruchem wskazówek
const REV = v => -130 + v / 7 * 260, KMH = v => -130 + v / 250 * 260, SMALL = v => -52 + v * 104;
function dial(cx, cy, r, ang, max, big, small, label, red) {
  let o = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#face)" stroke="#54585e" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="${r - 5}" fill="none" stroke="#000" stroke-width="2"/>`;
  for (let v = 0; v <= max + 1e-6; v += small) { const b = Math.abs(v / big - Math.round(v / big)) < 1e-6; o += `<path d="M${P(cx, cy, r - 11, ang(v))}L${P(cx, cy, r - (b ? 23 : 17), ang(v))}" stroke="${red && v >= red ? '#e5484d' : '#d9dbde'}" stroke-width="${b ? 2.2 : 1}"/>`; }
  for (const [v, t] of label) { const [x, y] = P(cx, cy, r - 38, ang(v)).split(' '); o += `<text x="${x}" y="${+y + 6}" class="dn">${t}</text>`; }
  return o;
}
const car = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" class="ln"><path d="M3 18.500H1.500V13.500Q2 9.500 6 8.500Q12 2.500 19 2Q26 1.500 31 6L36 9Q42 10 42.500 13V18.500H40M12.500 18.500H30.500"/><circle cx="7.700" cy="18.500" r="4"/><circle cx="35.200" cy="18.500" r="4"/></g>`;
const pin = (x, y) => `<g transform="translate(${x} ${y})" class="ln"><circle cx="5" cy="5" r="3.600"/><path d="M5 9V20"/><path d="M12 19h2.500M17.500 19H20M23 19h2.500" stroke-width="2.600"/></g>`;
const pump = (x, y) => `<g transform="translate(${x} ${y})" class="ln"><path d="M1.500 20V3.500Q1.500 1.500 3.500 1.500H10Q12 1.500 12 3.500V20M0 20H13.500M4 5H9.500V9H4ZM12 11H14Q15.500 11 15.500 13V16.500Q16 18.500 17.500 18.500T19 16.500V7L15.500 3.500"/></g>`;
const ICON = { trip: pin(103, 122) + car(132, 121), pump: car(100, 121) + `<path d="M149 134H157M154 130.500L158 134L154 137.500" class="ln"/>` + pump(163, 121), pumpOnly: '' };

export function createCockpit(el, { save, toast }) {
  let v = {}, hint = {}, msgs = new Set(), full = true, i = 0, j = 0, keep = null, fresh = false, dirty = false, holdT = 0, held = false;
  const cur = () => SCREENS[i], fld = () => cur().f[j], group = s => { const [a, b] = s.split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b === undefined ? '' : '.' + b); };
  el.innerHTML = `<div class="ck-top"><button class="icon" data-ck="close" aria-label="Zamknij"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><input type="date" aria-label="Data odczytu"><button class="ck-save" data-ck="save">Zapisz</button></div>
  <svg class="cluster" viewBox="42 0 306 332" role="group" aria-label="Zestaw wskaźników"><defs><radialGradient id="face"><stop offset="0" stop-color="#0b0c0e"/><stop offset=".72" stop-color="#101215"/><stop offset="1" stop-color="#1c1f23"/></radialGradient><pattern id="px" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 0H2M0 0V2" stroke="#000" stroke-width=".55" opacity=".55"/></pattern></defs>
    <g>${dial(-42, 160, 148, REV, 7, 1, .25, [0, 1, 2, 3, 4, 5, 6, 7].map(x => [x, x]), 6)}${dial(432, 160, 148, KMH, 250, 20, 10, [10, 30, 50, 70, 90, 110, 130].map(x => [x, x]).concat([[150, 150], [170, 170], [190, 190], [210, 210], [230, 230], [250, 250]]), 0).replace(/stroke-width="(2.2|1)"/g, 'stroke-width="1.400"')}
    <g class="needle" id="nr"><path d="M-44.500 168L-42 44L-39.500 168Z"/></g><circle cx="-42" cy="160" r="17" fill="#17191c"/><g class="needle" id="ns"><path d="M429.500 168L432 44L434.500 168Z"/></g><circle cx="432" cy="160" r="17" fill="#17191c"/></g>
    <g id="turnL" class="turn"><path d="M98 13l9-7v4h8v6h-8v4z"/></g><g id="turnR" class="turn"><path d="M292 13l-9-7v4h-8v6h8v4z"/></g>
    <rect x="91" y="28" width="208" height="198" rx="6" fill="#020203" stroke="#3a3d42" stroke-width="1.500"/>
    <g id="disp"></g><rect x="92" y="29" width="206" height="196" rx="5" fill="url(#px)" pointer-events="none"/><path d="M92 71H298M92 181H298" stroke="#24272b" stroke-width="2"/>
    <g id="stop" class="lamp"><rect x="121" y="234" width="66" height="19" rx="8"/><text x="154" y="248.500">STOP</text></g><g id="wr" class="lamp"><rect x="203" y="234" width="66" height="19" rx="8"/><path fill-rule="evenodd" d="M220 238.600a5.400 5.400 0 0 1 8.800 2.900h17.700a2.200 2.200 0 0 1 0 4.400h-17.700a5.400 5.400 0 0 1-8.800 2.900l3.600-2.900v-4.400z"/></g>
    ${[[152, 'wt'], [238, 'nf']].map(([x, n]) => `<circle cx="${x}" cy="295" r="35" fill="url(#face)" stroke="#54585e" stroke-width="1.200"/>${[0, .25, .5, .75, 1].map(t => `<path d="M${P(x, 304, 34, SMALL(t))}L${P(x, 304, 28, SMALL(t))}" stroke="${n === 'wt' && t === 1 || n === 'nf' && t === 0 ? '#e5484d' : '#d9dbde'}" stroke-width="1.800"/>`).join('')}<g class="needle" id="${n}" style="transform-origin:${x}px 304px"><path d="M${x - 2} 307L${x} 276L${x + 2} 307Z"/></g><circle cx="${x}" cy="304" r="6" fill="#17191c"/>`).join('')}
    <g transform="translate(144 311) scale(.7)" class="ln dim"><path d="M10 1V11M10 2.500H14M10 6H14M1 14q3-3 5.500 0t5.500 0 5.500 0"/><circle cx="10" cy="13" r="2"/></g><g transform="translate(231 310) scale(.7)" class="dim">${pump(0, 0)}</g>
  </svg><p class="ck-pos" aria-live="polite"></p><div class="ck-pad"></div>`;
  const dt = $('input', el), pad = $('.ck-pad', el), disp = $('#disp', el), turn = (id, a) => { $('#' + id, el).style.transform = `rotate(${a}deg)`; };
  const show = (k, F) => v[k] !== undefined ? group(v[k]) : hint[k] !== undefined ? group(String(hint[k])) : F.dec === 1 ? '--.-' : '---';
  // jedno pole na wyświetlaczu: wartość z jednostką, wyrównana do prawej
  function field(n, x, y, size = 22, unit = true) { const F = cur().f[n], on = n === j, has = v[F.k] !== undefined; return `<g data-f="${n}" class="fld ${has ? '' : 'ghost'} ${on ? 'on' : ''}"><rect x="${x - 128}" y="${y - 22}" width="132" height="30" fill="transparent"/><text x="${x}" y="${y}" text-anchor="end" font-size="${size}">${show(F.k, F)}${unit ? `<tspan font-size="${size * .8}" dx="5">${F.u}</tspan>` : ''}</text>${on ? `<path d="M${x - 62} ${y + 6.500}H${x}" class="caret"/>` : ''}</g>`; }
  function draw() {
    const s = cur(), t = (y, x, z = 17) => `<text x="195" y="${y}" text-anchor="middle" font-size="${z}">${x}</text>`; let o = '';
    if (s.id === 'odo') o = t(56, 'Przebieg') + field(0, 270, 112, 25) + field(1, 270, 158, 25);
    else if (s.id === 'srv' || s.id === 'oil') o = t(56, s.name) + field(0, 270, 112, 24) + field(1, 270, 158, 24);
    else if (s.id === 'fuel') o = t(56, 'Tankowanie') + pump(108, 116) + field(0, 282, 112, 24) + field(1, 282, 158, 24);
    else if (s.id === 'log') { const L = [...msgs]; if (!L.length) o = t(56, s.name) + t(118, 'Brak komunikatu') + t(142, 'w pamięci'); else { const w = L[L.length - 1].split(' '), l = ['']; for (const x of w) { if ((l[l.length - 1] + ' ' + x).trim().length > 19) l.push(x); else l[l.length - 1] = (l[l.length - 1] + ' ' + x).trim(); } o = t(56, s.name) + l.map((x, n) => t(131 - (l.length - 1) * 12 + n * 24, x, 19)).join(''); } }
    else o = t(56, s.name) + (ICON[s.ic] || '') + field(0, 288, 142, 24);
    const od = v.odo ?? hint.odo; o += `<text x="195" y="209" text-anchor="middle" font-size="17" class="${v.odo === undefined ? 'ghost' : ''}">${s.id === 'odo' ? (v.odo === undefined ? 'Przepisz z auta' : 'Zapisz lub przewiń') : s.id === 'log' && msgs.size > 1 ? 'Komunikaty: ' + msgs.size : od !== undefined ? group(String(od)) + ' KM' : '------ KM'}</text>`;
    disp.innerHTML = o; const b = $('.on text', disp)?.getBBox(), c = $('.on .caret', disp); if (c && b?.width) c.setAttribute('d', `M${b.x} ${b.y + b.height + 1}H${b.x + b.width}`);
    const lv = Math.max(0, ...MESSAGES.filter(m => msgs.has(m[0])).map(m => m[1])); $('#stop', el).classList.toggle('on', lv === 2); $('#wr', el).classList.toggle('on', [...msgs].some(m => MESSAGES.find(x => x[0] === m)?.[1] === 1) || !!msgs.size && lv < 2);
    $('.ck-pos', el).textContent = `${i + 1} z ${SCREENS.length} · ${s.name}`;
    turn('ns', KMH(s.id === 'speed' && v.speed ? Math.min(250, +v.speed) : 0)); turn('nf', SMALL(s.id === 'fuel' && v.liters ? (full ? 1 : .5) : 0));
  }
  const arrows = `<div class="stalk"><button data-ck="up" aria-label="Poprzedni ekran"><svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg></button><button data-ck="down" aria-label="Następny ekran"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button></div>`;
  function keys() {
    const s = cur(); pad.innerHTML = (s.id === 'log' ? `<div class="msgs">${MESSAGES.map(([m, l], n) => `<button data-ck="msg" data-n="${n}" aria-pressed="${msgs.has(m)}"><i class="l${l}"></i>${m}</button>`).join('')}</div>` : `<div class="keys">${s.id === 'fuel' ? `<button data-ck="full" class="wide" aria-pressed="${full}">Do pełna: ${full ? 'tak' : 'nie'}</button>` : ''}${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '<'].map(k => `<button data-ck="key" data-k="${k}" ${k === '.' && !fld()?.dec ? 'disabled' : ''} aria-label="${k === '<' ? 'Skasuj cyfrę' : k === '.' ? 'Kropka dziesiętna' : k}">${k === '<' ? '<svg viewBox="0 0 24 24"><path d="M9 6h11v12H9l-6-6zM12 9.500l5 5M17 9.500l-5 5"/></svg>' : k}</button>`).join('')}</div>`) + arrows;
  }
  function go(n, k = 0) { i = (n + SCREENS.length) % SCREENS.length; j = k < 0 ? Math.max(0, cur().f.length - 1) : k; fresh = true; draw(); keys(); }
  const step = d => { const n = cur().f.length; if (d > 0 && j < n - 1) { j++; fresh = true; draw(); keys(); } else if (d < 0 && j > 0) { j--; fresh = true; draw(); keys(); } else go(i + d, d < 0 ? -1 : 0); };
  function key(k) {
    const F = fld(); if (!F) return; let s = fresh && k !== '<' ? '' : v[F.k] ?? ''; fresh = false; dirty = true;
    if (k === '<') s = s.slice(0, -1); else if (k === '.') { if (!F.dec || s.includes('.')) return; s = (s || '0') + '.'; } else { if (s === '0') s = ''; const n = s + k; if (n.replace('.', '').length > F.len || (n.split('.')[1] || '').length > F.dec) return; s = n; }
    if (s) v[F.k] = s; else delete v[F.k]; draw();
  }
  const clear = () => { for (const F of cur().f) delete v[F.k]; if (cur().id === 'log') { msgs.clear(); keys(); } dirty = true; draw(); navigator.vibrate?.(30); toast('Ekran wyzerowany'); };
  const shut = () => { if (dirty && (Object.keys(v).length || msgs.size) && !confirm('Zamknąć bez zapisywania?')) return; el.close(); };
  async function store() {
    const out = {}; for (const [n, s] of SCREENS.entries()) for (const [q, F] of s.f.entries()) if (v[F.k] !== undefined) { const x = parseFloat(v[F.k]); if (!(x <= F.max)) { go(n, q); return toast(`${s.name}: sprawdź wartość.`); } out[F.k] = x; }
    if (!Object.keys(out).length && !msgs.size) return toast('Przepisz przynajmniej jedną wartość.'); if (!/^\d{4}-\d\d-\d\d$/.test(dt.value)) return toast('Podaj datę.');
    if (out.total && !out.liters) { go(SCREENS.length - 1); return toast('Podaj też litry.'); }
    const b = $('.ck-save', el); b.disabled = true; try { if (await save({ values: out, msgs: [...msgs], full, date: dt.value, was: keep })) { dirty = false; el.close(); } } finally { b.disabled = false; }
  }
  el.addEventListener('click', e => {
    const g = e.target.closest('[data-f]'); if (g) { j = +g.dataset.f; fresh = true; draw(); return keys(); } const b = e.target.closest('[data-ck]'); if (!b) return;
    ({ close: shut, save: store, key: () => key(b.dataset.k), up: () => held || step(-1), down: () => held || step(1), full: () => { full = !full; draw(); keys(); }, msg: () => { const m = MESSAGES[b.dataset.n][0]; msgs.has(m) ? msgs.delete(m) : msgs.add(m); dirty = true; b.setAttribute('aria-pressed', msgs.has(m)); draw(); } })[b.dataset.ck](); held = false;
  });
  // przytrzymanie przycisku zeruje ekran, tak jak w aucie
  pad.addEventListener('pointerdown', e => { held = false; clearTimeout(holdT); if (e.target.closest('.stalk button')) holdT = setTimeout(() => { held = true; clear(); }, 900); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) pad.addEventListener(n, () => clearTimeout(holdT)); pad.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('keydown', e => { if (e.target === dt) return; if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === '.' || e.key === ',') key('.'); else if (e.key === 'Backspace') key('<'); else if (e.key === 'ArrowDown') step(1); else if (e.key === 'ArrowUp') step(-1); else return; e.preventDefault(); });
  el.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  return { open({ values = {}, hints = {}, date, was = null, screen = 'odo', max } = {}) {
    v = Object.fromEntries(Object.entries(values).filter(([, x]) => x != null).map(([k, x]) => [k, String(x)])); hint = Object.fromEntries(Object.entries(hints).filter(([, x]) => x != null)); msgs = new Set(); full = true; keep = was; dirty = false; dt.value = date; dt.max = max;
    el.showModal(); el.classList.add('boot'); go(SCREENS.findIndex(s => s.id === screen)); turn('nr', REV(0)); turn('wt', SMALL(0));
    // włączenie zapłonu: wskazówki do końca skali i z powrotem
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(() => { turn('nr', REV(7)); turn('ns', KMH(250)); turn('wt', SMALL(1)); turn('nf', SMALL(1)); setTimeout(() => { turn('nr', REV(0)); turn('wt', SMALL(0)); draw(); el.classList.remove('boot'); }, 750); }); else el.classList.remove('boot');
  } };
}
