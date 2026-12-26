// Obliczenia komputera pokładowego. Zasady z instrukcji 1041-3: bak ok. 66 l, zasięg liczony ze średniego zużycia
// od ostatniego Top Départ, wartości dopiero po 400 m, zerowanie po przepełnieniu licznika.
export const TANK = 66, MIN = .4;
const DAY = 864e5, MONTH = 30.44, clamp = x => Math.max(0, Math.min(TANK, x)), has = x => x !== null && x !== undefined;
const byTime = (a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at || 0) - (b.at || 0);

// Co pokazałby komputer przy przebiegu `odo`, licząc od ostatnich zapisanych odczytów
export function estimate(log, { odo = null, date, avg0 = null }) {
  const last = {}; let pos = null, A = avg0; const L = log.filter(e => e.date <= date).sort(byTime);
  for (const e of L) { if (e.odo) pos = e.odo; if (e.type === 'trip') { if (e.avg > 0) A = e.avg; for (const k of ['trip', 'dist', 'used', 'avg', 'speed', 'srvKm', 'srvMo', 'oilKm', 'oilMo']) if (e[k] !== undefined) last[k] = { v: e[k], odo: pos, date: e.date, e }; if (e.speed > 0) last.pace = e.speed; } }
  const now = odo ?? pos, gone = r => has(r?.odo) && has(now) ? Math.max(0, now - r.odo) : 0, burn = km => has(A) ? km * A / 100 : 0, plus = (k, f) => has(last[k]?.v) ? f(last[k]) : null;
  // poziom paliwa: tankowania dodają, przejechane kilometry odejmują
  let lvl = null, at = null; for (const e of L) {
    if (e.odo) { if (has(lvl) && has(at)) lvl = clamp(lvl - burn(Math.max(0, e.odo - at))); at = e.odo; }
    if (e.type === 'fuel' && e.liters) lvl = e.full ? TANK : has(lvl) ? clamp(lvl + e.liters) : null;
    if (e.type === 'trip') { if (has(e.lvl)) lvl = e.lvl; else if (e.lvl === undefined && e.range > 0 && e.avg > 0) lvl = clamp(e.range * e.avg / 100); }
  }
  if (has(lvl) && has(at) && has(now)) lvl = clamp(lvl - burn(Math.max(0, now - at)));
  const trip = plus('trip', r => (r.v + gone(r)) % 10000), raw = plus('dist', r => r.v + gone(r)), dist = has(raw) ? raw % 10000 : null;
  const used = has(raw) && raw >= 10000 ? burn(dist) : plus('used', r => r.v + burn(gone(r))), on = !has(dist) || dist >= MIN;
  const left = k => plus(k, r => Math.max(0, r.v - gone(r))), mon = k => plus(k, r => Math.max(0, r.v - (Date.parse(date) - Date.parse(r.date)) / DAY / MONTH));
  return { odo: now, A, trip, dist, used, avg: on ? last.avg?.v ?? A : null, speed: on ? last.speed?.v ?? last.pace ?? null : null, lvl, srvKm: left('srvKm'), srvMo: mon('srvMo'), oilKm: left('oilKm'), oilMo: mon('oilMo'), prev: last.dist && last.dist.e === last.used?.e ? last.dist.e : null };
}

// Wartości przepisane z auta (T, w kolejności wpisywania) plus wszystko, co z nich wynika
export function solve(log, T, { date, avg0 = null, liters = null, full = true }) {
  const base = estimate(log, { date, avg0 }), keys = Object.keys(T); let odo = T.odo ?? null;
  if (!has(odo) && has(base.odo)) for (const k of ['dist', 'trip']) if (!has(odo) && has(T[k]) && has(base[k]) && T[k] >= base[k]) odo = Math.round(base.odo + T[k] - base[k]);
  const e = estimate(log, { odo, date, avg0 }), both = has(T.used) && has(T.avg), ref = T.avg > 0 ? T.avg : e.A;
  const dist = T.dist ?? (both && T.avg > 0 && !(has(T.odo) && has(e.dist)) ? T.used / T.avg * 100 : e.dist), on = !has(dist) || dist >= MIN;
  let used = T.used ?? e.used, avg = T.avg ?? e.avg; const newer = both ? (keys.indexOf('avg') > keys.indexOf('used') ? 'avg' : 'used') : has(T.avg) ? 'avg' : has(T.used) ? 'used' : has(T.dist) ? 'dist' : '';
  if (has(dist)) { if (newer === 'avg') used = dist * T.avg / 100; else if (newer === 'used') avg = on ? T.used / dist * 100 : null; else if (newer === 'dist') { avg = on ? e.avg ?? e.A : null; used = has(ref) ? dist * ref / 100 : null; } }
  if (!on && !has(T.avg)) avg = null;
  let lvl = e.lvl; if (has(lvl) && has(used) && has(e.used) && has(dist) && has(e.dist) && Math.abs(dist - e.dist) <= 1) lvl = clamp(lvl - (used - e.used));
  if (liters > 0) lvl = full ? TANK : has(lvl) ? clamp(lvl + liters) : null;
  if (has(T.range) && avg > 0) lvl = clamp(T.range * avg / 100);
  const range = T.range ?? (avg > 0 && has(lvl) ? lvl / avg * 100 : null), p = e.prev, run = p && has(dist) && has(used) && has(p.used) && has(p.dist) ? dist - p.dist : 0;
  const pick = k => T[k] ?? e[k];
  return { odo: odo ?? base.odo, moved: has(odo), trip: pick('trip'), dist, used, avg, cur: run >= 1 && used > p.used ? (used - p.used) / run * 100 : null, range, speed: T.speed ?? (on ? e.speed : null), lvl, srvKm: pick('srvKm'), srvMo: pick('srvMo'), oilKm: pick('oilKm'), oilMo: pick('oilMo') };
}
