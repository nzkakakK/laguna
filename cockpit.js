// Zestaw wskaźników i komputer pokładowy Laguny III. Kolejność i napisy według instrukcji obsługi 1041-3, wygląd według zdjęć zegarów.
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
const KMH = v => -124 + v * .886, SMALL = v => -32 + v * 64, C = { l: [-172, 239, 222], r: [553, 239, 222], w: [103, 406, 78], f: [287, 406, 78] };
const wedge = (cx, cy, r, a, len, w, fill) => `<path d="M${P(cx, cy, r, a - w)}L${P(cx, cy, r, a + w)}L${P(cx, cy, r - len, a)}Z" fill="${fill}"/>`;
const line = (cx, cy, r, a, len, col, w = 2) => `<path d="M${P(cx, cy, r, a)}L${P(cx, cy, r - len, a)}" stroke="${col}" stroke-width="${w}"/>`;
const band = (cx, cy, r, a, b, w) => `<path d="M${P(cx, cy, r, a)}A${r} ${r} 0 0 1 ${P(cx, cy, r, b)}L${P(cx, cy, r - w, b)}A${r - w} ${r - w} 0 0 0 ${P(cx, cy, r - w, a)}Z" fill="#e23a30"/>`;
const ring = ([cx, cy, r], w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#face)" stroke="url(#chrome)" stroke-width="${w}"/><circle cx="${cx}" cy="${cy}" r="${r - w / 2 - .6}" fill="none" stroke="#000" stroke-width="1.5"/>`;
const num = (cx, cy, r, a, t, z, col = '#f1f2f0') => { const [x, y] = P(cx, cy, r, a).split(' '); return `<text x="${x}" y="${+y + z * .36}" class="dn" font-size="${z}" style="fill:${col}">${t}</text>`; };
// wskazówka: cienkie ostrze i szeroka, rozcięta nasada za osią
const needle = (id, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * .15}" fill="#1b1d1f"/><g class="needle" id="${id}" style="transform-origin:${x}px ${y}px"><path d="M${x - r * .009} ${y - r * .9}h${r * .018}L${x + r * .026} ${y - r * .14}L${x + r * .042} ${y - r * .06}V${y + r * .08}L${x + r * .02} ${y + r * .3}h${-r * .04}L${x - r * .042} ${y + r * .08}V${y - r * .06}L${x - r * .026} ${y - r * .14}Z"/><path d="M${x - r * .015} ${y - r * .1}V${y + r * .29}M${x + r * .015} ${y - r * .1}V${y + r * .29}" stroke="#3a3d38" stroke-width="${r * .008}"/></g>`;
// diesel ma obrotomierz do 5, benzyna do 7
const revs = d => d ? { a: v => -126 + v * 45, top: 5, end: 5.5, red: 4.5, solid: 5.03 } : { a: v => -126 + v * 36, top: 7, end: 7, red: 6.05, solid: 6.42 };
function tacho(d) {
  const [x, y, r] = C.l, R = revs(d); let o = ring(C.l, 6);
  for (let i = 0; i <= R.top * 4; i++) { const v = i / 4; if (v % 1 === 0 && !(v === 7)) o += wedge(x, y, r - 8, R.a(v), 27, 1.5, '#f1f2f0'); else if (v < R.red) o += line(x, y, r - 9, R.a(v), 20, '#f1f2f0'); }
  for (let v = R.red; v < R.solid; v += .08) o += line(x, y, r - 9, R.a(v), 24, '#a8322c', 2.6);
  o += band(x, y, r - 9, R.a(R.solid), R.a(R.end) - 2, 24) + line(x, y, r - 9, R.a(R.end), 26, '#e23a30', 3);
  for (let v = 0; v <= R.top; v++) o += num(x, y, r - 54, R.a(v), v, 31, v === 7 ? '#e23a30' : undefined); return o + `<text x="${x}" y="${y - 88}" class="dn" font-size="15">x1000</text>`;
}
function speedo() {
  const [x, y, r] = C.r; let o = ring(C.r, 6);
  for (let v = 10; v <= 280; v += 10) { const red = v === 50 || v === 90 || v === 130; o += (v - 10) % 40 === 0 ? wedge(x, y, r - 8, KMH(v), 27, 1.5, red ? '#c0392f' : '#f1f2f0') : line(x, y, r - 9, KMH(v), 20, '#f1f2f0'); }
  for (let v = 10; v <= 270; v += 20) { const big = (v - 10) % 40 === 0; o += num(x, y, r - (big ? 60 : 54), KMH(v), v, big ? 28 : 20); } return o + `<text x="${x}" y="${y - 88}" class="dn" font-size="17">km/h</text>`;
}
const small = (k, icon) => { const [x, y, r] = C[k], py = y + 16; return ring(C[k], 4) + [0, .25, .5, .75, 1].map(t => k === 'w' && t === 1 || k === 'f' && t === 0 ? line(x, py, r * 1.03, SMALL(t), 15, k === 'f' ? '#e23a30' : '#d9dbd8', 11) : line(x, py, r * 1.06, SMALL(t), t === .5 ? 17 : 14, '#e8e9e7', 2)).join('') + icon + needle(k === 'w' ? 'wt' : 'nf', x, py, r * .92); };
const car = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" class="ln"><path d="M3 15H1V11L5 8L12 3H26L33 8L42 10V15H39M12 15H32"/><path d="M5 13L7 11H10L12 13V16L10 18H7L5 16ZM32 13L34 11H37L39 13V16L37 18H34L32 16Z"/></g>`;
const pin = (x, y) => `<g transform="translate(${x} ${y})" class="ln"><path d="M3 1h5l2 2v4l-2 2H3L1 7V3zM5.500 9V19"/><path d="M14 18h3M20 18h3" stroke-width="3"/></g>`;
const pump = (x, y) => `<g transform="translate(${x} ${y})" class="ln"><path d="M1.500 20V2H12V20M0 20H13.500M4 5H9.500V9H4ZM12 11H15.500V18H19V7L15.500 3.500"/></g>`;
const topCar = `<g class="ln" transform="translate(97 180)"><path d="M12 6L17 1H31L36 6V58L31 64H17L12 58ZM16 21L19 15H29L32 21M16 21L18 27H30L32 21M18 27V46M30 27V46M18 46H30L33 53H15ZM12 28H18M30 28H36M12 42H18M30 42H36M16 57L20 60H28L32 57"/><path d="M12 26L1 36" stroke-width="4"/></g>`;
const ICON = { trip: pin(97, 138) + car(124, 139), pump: car(97, 139) + `<path d="M144 149H153M150 145L154 149L150 153" class="ln"/>` + pump(159, 137), pumpOnly: '' };

export function createCockpit(el, { save, toast }) {
  let v = {}, hint = {}, msgs = new Set(), full = true, i = 0, j = 0, keep = null, fresh = false, dirty = false, holdT = 0, bootT = 0, held = false;
  const cur = () => SCREENS[i], fld = () => cur().f[j], group = s => { const [a, b] = s.split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b === undefined ? '' : '.' + b); };
  el.innerHTML = `<div class="ck-top"><button class="icon" data-ck="close" aria-label="Zamknij"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><input type="date" aria-label="Data odczytu"><button class="ck-save" data-ck="save">Zapisz</button></div>
  <svg class="cluster" role="group" aria-label="Zestaw wskaźników"><defs><radialGradient id="face"><stop offset="0" stop-color="#131517"/><stop offset=".8" stop-color="#0b0c0e"/><stop offset="1" stop-color="#060708"/></radialGradient><linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#9a9d9f"/><stop offset=".55" stop-color="#eceeee"/><stop offset=".8" stop-color="#6d7072"/><stop offset="1" stop-color="#e6e8e8"/></linearGradient>
    <linearGradient id="pod" x2="0" y2="1"><stop offset="0" stop-color="#1c1e21"/><stop offset=".5" stop-color="#0e0f11"/><stop offset="1" stop-color="#08090a"/></linearGradient><linearGradient id="blue" x2="0" y2="1"><stop offset="0" stop-color="#3a3a86"/><stop offset=".6" stop-color="#30307a"/><stop offset="1" stop-color="#3f4888"/></linearGradient><linearGradient id="alarm" x2="0" y2="1"><stop offset="0" stop-color="#a8160d"/><stop offset=".5" stop-color="#8a0f08"/><stop offset="1" stop-color="#9c130b"/></linearGradient><pattern id="px" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 0H2M0 0V2" stroke="#0a0a2a" stroke-width=".5" opacity=".28"/></pattern></defs>
    <path d="M-430 330Q-440 90-330 40Q195-70 710 40Q830 90 820 330Q815 470 700 485Q195 560-310 485Q-425 470-430 330Z" fill="url(#pod)" stroke="#26292c" stroke-width="2"/>
    <g id="tacho"></g>${needle('nr', ...C.l)}${speedo()}${needle('ns', ...C.r)}
    <g class="turn"><path d="M54 26l12-9v5h9v8h-9v5zM336 26l-12-9v5h-9v8h9v5z"/></g>
    <rect x="86" y="23" width="218" height="232" rx="4" fill="#050507"/><rect id="lcd" x="91" y="28" width="208" height="222" fill="url(#blue)"/><g id="disp"></g><rect x="91" y="28" width="208" height="222" fill="url(#px)" pointer-events="none"/>
    <g id="stop" class="lamp"><rect x="112" y="276" width="70" height="22" rx="11"/><text x="147" y="292.500">STOP</text></g><g id="wr" class="lamp"><rect x="208" y="276" width="70" height="22" rx="11"/><path fill-rule="evenodd" d="M227 281.600a5.400 5.400 0 0 1 8.800 2.900h20a2.300 2.300 0 0 1 0 4.600h-20a5.400 5.400 0 0 1-8.800 2.900l3.600-2.900v-4.600z"/></g>
    ${small('w', '<g transform="translate(92 366)" class="ln"><path d="M11 0V14M11 2H16M11 6H16M0 17q3-3 5.500 0t5.500 0 5.500 0 5.500 0M3 13q2-2 4 0M15 13q2-2 4 0"/></g>')}${small('f', pump(278, 364))}
  </svg><p class="ck-pos" aria-live="polite"></p><div class="ck-pad"></div>`;
  const dt = $('input', el), pad = $('.ck-pad', el), disp = $('#disp', el), svg = $('.cluster', el), turn = (id, a) => { $('#' + id, el).style.transform = `rotate(${a}deg)`; };
  const show = (k, F) => v[k] !== undefined ? group(v[k]) : hint[k] !== undefined ? group(String(hint[k])) : F.dec === 1 ? '--.-' : '---';
  // jedno pole na wyświetlaczu: wartość z jednostką, wyrównana do prawej
  function field(n, x, y, size = 30, unit = true) { const F = cur().f[n], on = n === j, has = v[F.k] !== undefined; return `<g data-f="${n}" class="fld ${has ? '' : 'ghost'} ${on ? 'on' : ''}"><rect x="${x - 128}" y="${y - 22}" width="132" height="30" fill="transparent"/><text x="${x}" y="${y}" text-anchor="end" font-size="${size}">${show(F.k, F)}${unit ? `<tspan font-size="${size * .86}" dx="5">${F.u}</tspan>` : ''}</text>${on ? `<path d="M${x - 62} ${y + 6.500}H${x}" class="caret"/>` : ''}</g>`; }
  function draw() {
    const s = cur(), t = (y, x, z = 27) => `<text x="195" y="${y}" text-anchor="middle" font-size="${z}">${x}</text>`, alarm = s.id === 'log' && msgs.size; let o = '';
    if (s.f.length === 2) o = t(78, s.name) + (s.id === 'fuel' ? pump(102, 118) : '') + field(0, 292, 118, 32) + field(1, 292, 158, 32);
    else if (alarm) { const L = [...msgs], w = L[L.length - 1].split(' '), l = ['']; for (const x of w) { if ((l[l.length - 1] + ' ' + x).trim().length > 17) l.push(x); else l[l.length - 1] = (l[l.length - 1] + ' ' + x).trim(); } const H = l.length * 27 + 16; o = `<rect x="97" y="${134 - H / 2}" width="196" height="${H}" class="box"/>` + l.map((x, n) => t(143 - (l.length - 1) * 13.5 + n * 27, x)).join('') + (L.length > 1 ? t(232, 'Komunikaty: ' + L.length, 22) : ''); }
    else if (s.id === 'log') o = t(126, 'Brak komunikatu') + t(156, 'w pamięci');
    else o = t(126, s.name) + (ICON[s.ic] || '') + field(0, 294, 159);
    const od = v.odo ?? hint.odo; $('#lcd', el).setAttribute('fill', alarm ? 'url(#alarm)' : 'url(#blue)'); disp.classList.toggle('alarm', !!alarm);
    if (!alarm) { const sub = s.id === 'odo' ? (v.odo === undefined ? ['Przepisz', 'z auta'] : ['Zapisz lub', 'przewiń']) : [od !== undefined ? group(String(od)) + ' KM' : '------ KM']; o += `<path d="M96 173H294" stroke="#fff" stroke-width="2.500"/>` + topCar + sub.map((x, n) => `<text x="218" y="${220 - (sub.length - 1) * 13 + n * 26}" text-anchor="middle" font-size="24" class="${v.odo === undefined ? 'ghost' : ''}">${x}</text>`).join(''); }
    disp.innerHTML = o; const b = $('.on text', disp)?.getBBox(), c = $('.on .caret', disp); if (c && b?.width) c.setAttribute('d', `M${b.x} ${b.y + b.height + 1}H${b.x + b.width}`);
    const lv = Math.max(0, ...MESSAGES.filter(m => msgs.has(m[0])).map(m => m[1])); $('#stop', el).classList.toggle('on', lv === 2); $('#wr', el).classList.toggle('on', [...msgs].some(m => MESSAGES.find(x => x[0] === m)?.[1] === 1) || !!msgs.size && lv < 2);
    $('.ck-pos', el).textContent = `${i + 1} z ${SCREENS.length} · ${s.name}`;
    turn('ns', KMH(s.id === 'speed' && v.speed ? Math.min(280, +v.speed) : 0)); turn('nf', SMALL(s.id === 'fuel' && v.liters ? (full ? 1 : .5) : 0));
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
  // kamera: najpierw cały zestaw wskaźników, potem zbliżenie na wyświetlacz
  const WIDE = [-440, -40, 1270, 600]; let vb = WIDE, raf = 0;
  const near = () => { const H = Math.max(294, Math.min(398, 326 * svg.clientHeight / (svg.clientWidth || 1))); return [32, 12, 326, H]; };
  const view = b => svg.setAttribute('viewBox', (vb = b).map(x => x.toFixed(1)).join(' '));
  function zoom() { const a = vb, b = near(), t0 = performance.now(); cancelAnimationFrame(raf); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / 700)), e = k * k * (3 - 2 * k); view(a.map((x, n) => x + (b[n] - x) * e)); if (k < 1 && el.open) raf = requestAnimationFrame(f); })(t0); }
  addEventListener('resize', () => { if (el.open && !el.classList.contains('boot')) view(near()); });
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
  return { open({ values = {}, hints = {}, date, was = null, screen = 'odo', max, diesel = true } = {}) {
    v = Object.fromEntries(Object.entries(values).filter(([, x]) => x != null).map(([k, x]) => [k, String(x)])); hint = Object.fromEntries(Object.entries(hints).filter(([, x]) => x != null)); msgs = new Set(); full = true; keep = was; dirty = false; dt.value = date; dt.max = max;
    const R = revs(diesel); $('#tacho', el).innerHTML = tacho(diesel); el.showModal(); el.classList.add('boot'); cancelAnimationFrame(raf); clearTimeout(bootT); go(SCREENS.findIndex(s => s.id === screen)); turn('nr', R.a(0)); turn('wt', SMALL(0));
    // włączenie zapłonu: wskazówki do końca skali i z powrotem
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { view(WIDE); requestAnimationFrame(() => { turn('nr', R.a(R.end)); turn('ns', KMH(280)); turn('wt', SMALL(1)); turn('nf', SMALL(1)); bootT = setTimeout(() => { turn('nr', R.a(0)); turn('wt', SMALL(0)); draw(); el.classList.remove('boot'); zoom(); }, 750); }); } else { el.classList.remove('boot'); view(near()); }
  } };
}
