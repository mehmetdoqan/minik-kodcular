// 11. tur bölüm üreteci: kurallar rules5.js'ten, BFS çözücü + tekrarla sıkıştırmalı en az blok (par)
const fs = require('fs');
const W = 8, H = 6, D = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
const inb = (c, r) => c >= 0 && c < W && r >= 0 && r < H, eq = (a, b) => a && b && a[0] === b[0] && a[1] === b[1], k = p => p[0] + ',' + p[1], add = (p, d) => [p[0] + d[0], p[1] + d[1]];
function grid(rows, fn) { rows.forEach((row, r) => [...row].forEach((ch, c) => fn(ch, c, r))); }
const rockSet = rows => { const s = new Set(); grid(rows, (ch, c, r) => { if (ch === '#') s.add(c + ',' + r); }); return s; };
const G = {}; eval(fs.readFileSync(__dirname + '/rules5.js', 'utf8'));
let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const clone = S => JSON.parse(JSON.stringify(S));

// BFS: en kısa çözüm uzunluğu + o uzunluktaki yolların bir kısmı
function solve(g, L, acts, maxD = 18, keyFn) {
  const S0 = g.init(L, 0), key = keyFn || g.key; let front = [{ S: S0, path: [] }], seen = new Map([[key(S0), [0, 9]]]), sols = [];
  for (let dpt = 0; dpt < maxD && front.length; dpt++) {
    const nf = [];
    for (const { S, path } of front) for (const a of acts) {
      const S2 = clone(S); const ev = g.act(L, S2, 0, a);
      if (ev.some(e => e.t === 'bump' || e.t === 'no')) continue;
      if (g.dead && g.dead(S2)) continue;
      const p2 = [...path, a];
      if (g.done(L, S2)) { sols.push(p2); continue; }
      const kk = key(S2), sv = seen.get(kk); if (sv && (sv[0] < dpt + 1 || sv[1] >= 3)) continue; seen.set(kk, sv ? [sv[0], sv[1] + 1] : [dpt + 1, 1]);
      if (nf.length < 60000) nf.push({ S: S2, path: p2 });
    }
    if (sols.length) return sols.slice(0, 400);
    front = nf;
  }
  return null;
}
// tekrarla sıkıştırması: en az blok
function compress(seq) {
  const n = seq.length, best = Array(n + 1).fill(1e9), how = Array(n + 1); best[0] = 0;
  for (let i = 1; i <= n; i++) {
    if (best[i - 1] + 1 < best[i]) { best[i] = best[i - 1] + 1; how[i] = [i - 1, 1, 1]; }
    for (let j = 0; j < i - 1; j++) { const len = i - j; for (let p = 1; p * 2 <= len; p++) { if (len % p || len / p > 9) continue; let ok = true; for (let q = j + p; q < i; q++) if (seq[q] !== seq[q - p]) { ok = false; break; } if (ok && best[j] + 1 + p < best[i]) { best[i] = best[j] + 1 + p; how[i] = [j, p, len / p]; } } }
  }
  const prog = []; let i = n; while (i > 0) { const [j, p, c] = how[i]; prog.unshift(c === 1 && p === 1 ? seq[j] : ['rep', c, seq.slice(j, j + p)]); i = j; } return { cost: best[n], prog };
}
function par(sols) { let b = null; for (const s of sols) { const c = compress(s); if (!b || c.cost < b.cost) b = Object.assign(c, { seq: s }); } return b; }
const blank = () => Array.from({ length: H }, () => Array(W).fill('.'));
const rowsOf = m => m.map(r => r.join(''));
function place(m, ch, avoid = []) { for (let g = 0; g < 200; g++) { const c = ri(0, W - 1), r = ri(0, H - 1); if (m[r][c] === '.' && !avoid.some(([a, b]) => a === c && b === r)) { m[r][c] = ch; return [c, r]; } } return null; }
const MOVES = ['right', 'left', 'up', 'down'];

function build(gameKey, groups, makeMap, acts, test, extra) {
  const g = G[gameKey], out = [], sols = [], used = new Set();
  groups.forEach((grp, gi) => {
    let got = 0, tries = 0;
    while (got < 5 && tries++ < 40000) {
      const m = makeMap(gi, grp); if (!m) continue; const rows = rowsOf(Array.isArray(m) ? m : m.map), key = rows.join('/'); if (used.has(key)) continue;
      const lvArr = [grp.names[got], rows, 0, ...(m.extra ? [m.extra] : [])];
      const L = g.parse(lvArr); const sol = solve(g, L, acts, Math.min(grp.maxD || 16, grp.len[1] + 1), extra && extra.key && extra.key(L)); if (!sol) continue;
      const len = sol[0].length; if (len < grp.len[0] || len > grp.len[1]) continue;
      const b = par(sol); if (test && !test(L, b, sol, grp)) continue;
      used.add(key); lvArr[2] = 1 + b.cost; out.push(lvArr); sols.push(b.prog); got++;
    }
    if (got < 5) console.error(gameKey, 'grup', gi, 'eksik', got);
  });
  return { levels: out, sols };
}
// yardımcı: bir eylem dizisini oynat, olayları say
function play(g, L, seq) { const S = g.init(L, 0), evs = []; seq.forEach(a => evs.push(...g.act(L, S, 0, a))); return evs; }
const N = (...a) => a;
const RES = {}; const ONLY = process.argv[2];

// ---- Futbol
if (ONLY === 'futbol') RES.futbol = build('futbol', [
  { names: N('İlk Gol', 'Vur Gol Olsun', 'Kaleye', 'Şut', 'Gooool'), len: [1, 3], balls: 1, rocks: 0 },
  { names: N('Topa Yürü', 'Koş ve Vur', 'Topa Git', 'Hazırlan', 'Isınma'), len: [3, 5], balls: 1, rocks: 0 },
  { names: N('Kaya Durdurur', 'Taşlı Saha', 'Engel', 'Dur Top', 'Kayalık'), len: [4, 7], balls: 1, rocks: 3, needRock: 1 },
  { names: N('Arkasına Geç', 'Dolaş', 'Doğru Taraf', 'Yan Vuruş', 'Dönüp Vur'), len: [5, 8], balls: 1, rocks: 2, kicks: 1, around: 1 },
  { names: N('Uzun Koşu', 'Saha Boyu', 'Koş Koş', 'Uzak Top', 'Maraton'), len: [7, 11], balls: 1, rocks: 2 },
  { names: N('İki Vuruş', 'Bant', 'Paslaş', 'Çift Şut', 'Kombine'), len: [5, 10], balls: 1, rocks: 4, kicks: 2 },
  { names: N('İki Top', 'Çifte Gol', 'Top Top', 'İkisini de', 'Hat-trick Yolu'), len: [5, 11], balls: 2, rocks: 2 },
  { names: N('Usta Golcü', 'Final Maçı', 'Kupa', 'Şampiyon', 'Yılın Golü'), len: [8, 14], balls: 2, rocks: 4, kicks: 3 }
], (gi, grp) => {
  const m = blank(); const side = pick(['L', 'R', 'T', 'B']);
  if (side === 'L' || side === 'R') { const c = side === 'L' ? 0 : W - 1, r = ri(1, H - 3); m[r][c] = 'G'; m[r + 1][c] = 'G'; } else { const r = side === 'T' ? 0 : H - 1, c = ri(2, W - 3); m[r][c] = 'G'; m[r][c + 1] = 'G'; }
  for (let i = 0; i < grp.balls; i++) { const p = place(m, 'O'); if (!p || p[0] === 0 || p[0] === W - 1 || p[1] === 0 || p[1] === H - 1) return null; }
  for (let i = 0; i < ri(Math.max(0, grp.rocks - 2), grp.rocks); i++) place(m, '#');
  place(m, 'R'); return m;
}, MOVES, (L, b, sol, grp) => {
  const evs = play(G.futbol, L, b.seq), kicks = evs.filter(e => e.t === 'roll').length;
  if (grp.kicks && kicks < grp.kicks) return false;
  if (gi0(grp) && kicks !== 1) return false;
  return true;
});
function gi0(grp) { return grp.len[1] <= 3; }

// ---- Uzay
if (ONLY === 'uzay') RES.uzay = build('uzay', [
  { names: N('Kalkış', 'İlk Yıldız', 'Uzaya', 'Parla', 'Yıldız Avı'), len: [2, 4], st: [1, 1], ast: [0, 0] },
  { names: N('İki Yıldız', 'Takımyıldız', 'Yıldız Yolu', 'Işık Hızı', 'Gökyüzü'), len: [4, 7], st: [2, 2], ast: [0, 1] },
  { names: N('Göktaşı', 'Dikkat Taş!', 'Kaçış', 'Dolanma', 'Taş Yağmuru'), len: [4, 8], st: [1, 2], ast: [3, 5], detour: 1 },
  { names: N('Uzun Yolculuk', 'Galaksi', 'Uzak Yıldız', 'Samanyolu', 'Derin Uzay'), len: [7, 11], st: [2, 3], ast: [1, 3] },
  { names: N('Gezegenler', 'Halka', 'Yörünge', 'Ay Turu', 'Gezegen Yolu'), len: [6, 10], st: [2, 3], ast: [2, 4], rock: 3 },
  { names: N('Yıldız Tozu', 'Dört Yıldız', 'Yıldız Kümesi', 'Parlak Gece', 'Işıltı'), len: [8, 12], st: [4, 4], ast: [2, 4] },
  { names: N('Göktaşı Kuşağı', 'Dar Geçit', 'Taş Labirent', 'Kuşak', 'Tehlikeli Yol'), len: [7, 12], st: [2, 3], ast: [6, 9], detour: 1 },
  { names: N('Usta Kaptan', 'Son Görev', 'Yıldız Filosu', 'Eve Dönüş', 'Uzay Kahramanı'), len: [10, 15], st: [4, 5], ast: [4, 7], maxD: 16 }
], (gi, grp) => { const m = blank(); for (let i = 0; i < ri(...grp.st); i++) place(m, '*'); for (let i = 0; i < ri(...grp.ast); i++) place(m, 'A'); for (let i = 0; i < (grp.rock || 0); i++) place(m, '#'); place(m, 'R'); return m; }, MOVES, (L, b, sol, grp) => {
  if (!grp.detour) return true; const L2 = Object.assign({}, L, { ast: new Set() }); const s2 = solve(G.uzay, L2, MOVES, 16); return s2 && s2[0].length < sol[0].length;
}, { key: L => S => k(S.p) + '|' + S.got });

// ---- Kaçış Odası
if (ONLY === 'kacis') RES.kacis = build('kacis', [
  { names: N('Kapı Kilitli', 'Anahtar Burada', 'İlk Kaçış', 'Al ve Aç', 'Dışarı'), len: [3, 6], keys: 'a', doors: 'A', wall: 1 },
  { names: N('Anahtarı Bul', 'Saklı Anahtar', 'Önce Anahtar', 'Ters Yön', 'Geri Dön'), len: [5, 9], keys: 'a', doors: 'A', wall: 1, detour: 1 },
  { names: N('Uzun Koridor', 'Kocaman Oda', 'Uzak Kapı', 'Koş Koş', 'Uzun Kaçış'), len: [7, 12], keys: 'a', doors: 'A', wall: 1 },
  { names: N('Mavi Kapı', 'Mavi Anahtar', 'Yanlış Anahtar', 'Renk Önemli', 'Mavi Oda'), len: [5, 10], keys: 'ab', doors: 'B', wall: 1 },
  { names: N('İki Kapı', 'Kırmızı Mavi', 'İki Anahtar', 'Sırayla Aç', 'Çift Kilit'), len: [7, 13], keys: 'ab', doors: 'AB', wall: 2 },
  { names: N('Dolambaç', 'Taşlı Oda', 'Engeller', 'Labirent Oda', 'Kıvrık Yol'), len: [8, 13], keys: 'a', doors: 'A', wall: 1, rocks: 5 },
  { names: N('Büyük Kaçış', 'İki Oda', 'Zindan', 'Kale', 'Gizli Geçit'), len: [9, 15], keys: 'ab', doors: 'AB', wall: 2, rocks: 3 },
  { names: N('Usta Kaçışçı', 'Son Kapı', 'Şato', 'Hazine Odası', 'Özgürlük'), len: [11, 16], keys: 'ab', doors: 'AB', wall: 2, rocks: 4, maxD: 17 }
], (gi, grp) => {
  const m = blank(); const walls = []; let col = ri(3, 5); // dikey duvar(lar) ve kapılar
  const wcols = grp.wall === 2 ? [ri(2, 3), ri(5, 6)] : [col];
  wcols.forEach((c, wi) => { const dr = ri(0, H - 1); for (let r = 0; r < H; r++) m[r][c] = r === dr ? (grp.doors[wi] || grp.doors[0]) : '#'; walls.push(c); });
  const left = wcols[0]; for (let i = 0; i < (grp.rocks || 0); i++) place(m, '#');
  // çıkış en sağda, robot ve anahtarlar solda
  let e; for (let g = 0; g < 50; g++) { const c = ri(Math.max(...wcols) + 1, W - 1), r = ri(0, H - 1); if (m[r][c] === '.') { m[r][c] = 'E'; e = 1; break; } } if (!e) return null;
  const rp = (() => { for (let g = 0; g < 50; g++) { const c = ri(0, left - 1), r = ri(0, H - 1); if (m[r][c] === '.') { m[r][c] = 'R'; return 1; } } })(); if (!rp) return null;
  for (const kch of grp.keys) { const zone = kch === 'b' && grp.wall === 2 ? [wcols[0] + 1, wcols[1] - 1] : [0, left - 1]; let ok; for (let g = 0; g < 50; g++) { const c = ri(...zone), r = ri(0, H - 1); if (m[r][c] === '.') { m[r][c] = kch; ok = 1; break; } } if (!ok) return null; }
  return m;
}, [...MOVES, 'take'], (L, b, sol, grp) => {
  if (!grp.detour) return true; const L0 = L.keys[0].p, P = L.pin; return Math.abs(L0[0] - P[0]) + Math.abs(L0[1] - P[1]) >= 3;
});

// ---- Buz Pateni
if (ONLY === 'buz') RES.buz = build('buz', [
  { names: N('Kay!', 'İlk Kayış', 'Buz Gibi', 'Vıııın', 'Pürüzsüz'), len: [1, 2], rocks: [2, 4], snow: 0 },
  { names: N('İki Kayış', 'Dönemeç', 'Köşe', 'Kay ve Dön', 'Buz Pisti'), len: [2, 3], rocks: [3, 5], snow: 0 },
  { names: N('Kaya Fren', 'Durmak Lazım', 'Taşa Çarp', 'Buz Kayası', 'Fren Taşı'), len: [3, 4], rocks: [4, 7], snow: 0 },
  { names: N('Kar Yaması', 'Karda Dur', 'Yumuşak Kar', 'Kar Topu', 'Kar Fren'), len: [3, 4], rocks: [3, 5], snow: 2 },
  { names: N('Uzun Pist', 'Beş Kayış', 'Kıvrım', 'Buz Labirenti', 'Kaygan Yol'), len: [4, 6], rocks: [5, 8], snow: 1 },
  { names: N('Buz Bulmaca', 'Düşün Taşın', 'Doğru Sıra', 'Akıllı Penguen', 'Planla'), len: [5, 7], rocks: [6, 9], snow: 1 },
  { names: N('Kutup', 'Buzul', 'Kar Fırtınası', 'Soğuk Yol', 'Antarktika'), len: [6, 8], rocks: [6, 10], snow: 2 },
  { names: N('Usta Patenci', 'Son Pist', 'Altın Paten', 'Buz Kraliçesi', 'Penguen Ustası'), len: [7, 10], rocks: [7, 11], snow: 2 }
], (gi, grp) => { const m = blank(); for (let i = 0; i < ri(...grp.rocks); i++) place(m, '#'); for (let i = 0; i < grp.snow; i++) place(m, 's'); place(m, 'F'); place(m, 'R'); return m; }, MOVES, null);

// ---- Işınlanma
if (ONLY === 'isin') RES.isin = build('isin', [
  { names: N('İlk Portal', 'Işınlan', 'Vınn', 'Kapıdan Geç', 'Sihirli Kapı'), len: [2, 4], pairs: 1, wall: 1 },
  { names: N('Portal Yolu', 'Öteye Geç', 'Kısa Yol', 'Uzaktan', 'Hop!'), len: [3, 6], pairs: 1, wall: 1 },
  { names: N('Yürü ve Işınlan', 'Uzun Yol', 'Portala Koş', 'Gidip Gel', 'Portal Turu'), len: [5, 9], pairs: 1, wall: 1 },
  { names: N('İki Portal', 'Mavi Yeşil', 'Çift Işınlanma', 'Hangisi?', 'İki Kapı'), len: [4, 8], pairs: 2, wall: 1 },
  { names: N('Duvarın Ardı', 'Kapalı Oda', 'Kale', 'Hapis', 'Çıkış Yok mu?'), len: [4, 9], pairs: 2, wall: 2 },
  { names: N('Taşlı Evren', 'Engeller', 'Kayalık', 'Dolaş', 'Taş Yolu'), len: [6, 10], pairs: 2, wall: 1, rocks: 4 },
  { names: N('Üç Portal', 'Portal Ağı', 'Işınlanma Ağı', 'Zıp Zıp', 'Karmaşa'), len: [6, 11], pairs: 3, wall: 2 },
  { names: N('Usta Işınlanıcı', 'Son Portal', 'Boyut Kapısı', 'Galaksi Ağı', 'Zaman Yolcusu'), len: [8, 13], pairs: 3, wall: 2, rocks: 3 }
], (gi, grp) => {
  const m = blank(); const cols = grp.wall === 2 ? [2, 5] : [ri(3, 4)]; cols.forEach(c => { for (let r = 0; r < H; r++) m[r][c] = '#'; });
  for (let i = 0; i < (grp.rocks || 0); i++) place(m, '#');
  const zones = grp.wall === 2 ? [[0, 1], [3, 4], [6, 7]] : [[0, cols[0] - 1], [cols[0] + 1, W - 1]];
  const putIn = (z, ch) => { for (let g = 0; g < 60; g++) { const c = ri(...z), r = ri(0, H - 1); if (m[r][c] === '.') { m[r][c] = ch; return 1; } } };
  if (!putIn(zones[0], 'R') || !putIn(zones[zones.length - 1], 'G')) return null;
  for (let p = 1; p <= grp.pairs; p++) { const za = pick(zones), zb = pick(zones.filter(z => z !== za)); if (!putIn(za, '' + p) || !putIn(zb, '' + p)) return null; }
  return m;
}, MOVES, null);

// ---- Sessiz Fare
if (ONLY === 'fare') RES.fare = build('fare', [
  { names: N('Kedi Uyuyor', 'Sessizce', 'Pati Pati', 'Peynir Kokusu', 'Fare Adımı'), len: [3, 6], cats: 1, needWait: 0 },
  { names: N('Bekle!', 'Kedi Geçsin', 'Sabırlı Fare', 'Dur Bekle', 'Doğru An'), len: [4, 7], cats: 1, needWait: 1 },
  { names: N('Uzun Koridor', 'Kedi Yolu', 'Gece Turu', 'Mutfak', 'Kiler'), len: [6, 10], cats: 1, needWait: 1 },
  { names: N('İki Kedi', 'Çifte Devriye', 'Kedi Kedi', 'Gözcüler', 'İki Bekçi'), len: [5, 10], cats: 2, needWait: 0 },
  { names: N('Bekle ve Koş', 'Zamanlama', 'Tik Tak', 'Fırsat', 'Şimdi!'), len: [6, 11], cats: 2, needWait: 1 },
  { names: N('Dolap Arkası', 'Engeller', 'Saklan', 'Masa Altı', 'Sandık'), len: [7, 12], cats: 1, needWait: 1, rocks: 4 },
  { names: N('Kedi Sarayı', 'Büyük Ev', 'Halı Altı', 'Koltuk', 'Kalabalık Ev'), len: [8, 13], cats: 2, needWait: 1, rocks: 3 },
  { names: N('Usta Fare', 'Son Peynir', 'Büyük Kaçış', 'Peynir Ziyafeti', 'Fare Kralı'), len: [8, 13], cats: 2, needWait: 1, rocks: 2 }
], (gi, grp) => {
  const m = blank(); for (let i = 0; i < (grp.rocks || 0); i++) place(m, '#');
  const rp = place(m, 'R'), pp = place(m, 'P'); if (!rp || !pp || Math.abs(rp[0] - pp[0]) + Math.abs(rp[1] - pp[1]) < 3) return null;
  const cats = [];
  for (let i = 0; i < grp.cats; i++) {
    const horiz = rnd() < .5, len = ri(3, 5); let path = null;
    for (let g = 0; g < 40 && !path; g++) { const c0 = ri(0, W - (horiz ? len : 1)), r0 = ri(0, H - (horiz ? 1 : len)); const p = Array.from({ length: len }, (_, j) => horiz ? [c0 + j, r0] : [c0, r0 + j]); if (p.every(([c, r]) => m[r][c] === '.')) path = p; }
    if (!path) return null; cats.push({ path, t0: 0 });
  }
  return { map: m, extra: cats };
}, [...MOVES, 'wait'], (L, b, sol, grp) => {
  // kedi başlangıçta faresiz karede; bekle gerekiyorsa: beklemesiz çözüm yok
  if (L.cats.some(c => c.path.some(p => eq(p, L.pin)))) return false;
  if (grp.needWait && !b.seq.includes('wait')) return false;
  if (grp.needWait) { const s2 = solve(G.fare, L, MOVES, 16, S => k(S.p) + '|' + S.t % 24); if (s2 && s2[0].length <= sol[0].length) return false; }
  if (!grp.needWait) { /* kedi yolu etkili olmalı: kedisiz en kısa yol yakalanır */ }
  return true;
}, { key: L => S => k(S.p) + '|' + (S.t % 24) });

const levels = {}, sols = {};
Object.entries(RES).forEach(([g, r]) => { levels[g] = r.levels; sols[g] = r.sols; console.error(g, r.levels.length, 'par', r.levels.map(l => l[2]).join(',')); });
fs.writeFileSync(__dirname + '/lv5_' + ONLY + '.json', JSON.stringify({ levels: levels[ONLY], sols: sols[ONLY] }));
