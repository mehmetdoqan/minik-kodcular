// 12. tur: tekrar oyunlarının bölüm üreteci (80'er bölüm). Kurallar rules6.js; çözücü gen5.js'ten.
const fs = require('fs');
const W = 8, H = 6, D = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
const inb = (c, r) => c >= 0 && c < W && r >= 0 && r < H, eq = (a, b) => a && b && a[0] === b[0] && a[1] === b[1], k = p => p[0] + ',' + p[1], add = (p, d) => [p[0] + d[0], p[1] + d[1]];
function grid(rows, fn) { rows.forEach((row, r) => [...row].forEach((ch, c) => fn(ch, c, r))); }
const rockSet = rows => { const s = new Set(); grid(rows, (ch, c, r) => { if (ch === '#') s.add(c + ',' + r); }); return s; };
const G = {}; eval(fs.readFileSync(__dirname + '/rules6.js', 'utf8'));
const clone = S => JSON.parse(JSON.stringify(S));
const gen = fs.readFileSync(__dirname + '/gen5.js', 'utf8'); const DUPS = process.argv[2] === 'kova' ? 1 : 3; eval(gen.slice(gen.indexOf('// BFS'), gen.indexOf('// tekrarla sıkıştırması')).replace('sv[1] >= 3', 'sv[1] >= DUPS'));
const ONLY = process.argv[2];
// sıkıştırma: iç içe tekrar (nest) ve hedefe varınca duran döngü (son tur yarım kalabilir)
const NEST = ONLY === 'pist';
const memo = new Map();
function comp(seq) {
  const key = seq.join(' '); if (memo.has(key)) return memo.get(key);
  const n = seq.length, best = Array(n + 1).fill(1e9), how = Array(n + 1); best[0] = 0;
  for (let i = 1; i <= n; i++) {
    if (best[i - 1] + 1 < best[i]) { best[i] = best[i - 1] + 1; how[i] = [i - 1, 1, 1]; }
    for (let j = 0; j < i - 1; j++) { const len = i - j; for (let p = 1; p * 2 <= len; p++) { if (len % p || len / p > 9) continue; let ok = true; for (let q = j + p; q < i; q++) if (seq[q] !== seq[q - p]) { ok = false; break; } if (!ok) continue; const body = NEST && p > 1 ? comp(seq.slice(j, j + p)) : { cost: p, prog: seq.slice(j, j + p) }; if (best[j] + 1 + body.cost < best[i]) { best[i] = best[j] + 1 + body.cost; how[i] = [j, p, len / p, body.prog]; } } }
  }
  const prog = []; let i = n; while (i > 0) { const [j, p, c, bp] = how[i]; prog.unshift(c === 1 && p === 1 ? seq[j] : ['rep', c, bp]); i = j; }
  const r = { cost: best[n], prog }; memo.set(key, r); return r;
}
function compress(seq) {
  let b = comp(seq);
  // son döngü yarıda bitebilir: seq[j..] bir desenin c tekrarının başı ise
  const n = seq.length;
  for (let j = 0; j < n; j++) for (let p = 1; p <= n - j; p++) { const c = Math.ceil((n - j) / p); if (c < 2 || c > 9 || (n - j) % p === 0) continue; let ok = true; for (let q = j + p; q < n; q++) if (seq[q] !== seq[q - p]) { ok = false; break; } if (!ok) continue; const pre = comp(seq.slice(0, j)), body = NEST && p > 1 ? comp(seq.slice(j, j + p)) : { cost: p, prog: seq.slice(j, j + p) }; const cost = pre.cost + 1 + body.cost; if (cost < b.cost) b = { cost, prog: [...pre.prog, ['rep', c, body.prog]] }; }
  return b;
}
function par(sols) { let b = null; for (const s of sols) { const c = compress(s); if (!b || c.cost < b.cost) b = Object.assign(c, { seq: s }); } return b; } let seed = 777 + (ONLY || '').length * 1000; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const blank = () => Array.from({ length: H }, () => Array(W).fill('.'));
const MOVES = ['right', 'left', 'up', 'down'], OPP = { right: 'left', left: 'right', up: 'down', down: 'up' };
const walk = (p, seq) => { const pts = [p]; for (const a of seq) { p = add(p, D[a]); pts.push(p); } return pts; };
const CAP = { kova: 18, yaris2: 14, ari: 14, parkur: 17 };
const hasRep = prog => prog.some(x => Array.isArray(x));
function build(key, groups, make, acts, maxD, extraParse) {
  const g = G[key], out = [], sols = [], used = new Set();
  groups.forEach((grp, gi) => {
    let got = 0, tries = 0;
    while (got < 5 && tries++ < 20000) {
      const m = make(grp, gi); if (!m) continue; const rows = m.map(r => r.join('')), kk = rows.join('/') + '|' + (m.extra || ''); if (used.has(kk)) continue;
      const arr = [`${grp.name} ${got + 1}`, rows, 0]; if (m.extra) arr.push(m.extra);
      const L = g.parse(arr); const sol = solve(g, L, acts, maxD); if (!sol) continue;
      const b = par(sol); if (!hasRep(b.prog)) continue; if (grp.minGain && sol[0].length - b.cost < grp.minGain) continue; if (1 + b.cost > (CAP[key] || 99)) continue;
      used.add(kk); arr[2] = 1 + b.cost; out.push(arr); sols.push(b.prog); got++;
    }
    if (got < 5) console.error(key, 'grup', gi, grp.name, 'eksik', got);
  });
  console.error(key, out.length, out.map(l => l[2]).join(','));
  fs.writeFileSync(__dirname + '/lv6_' + key + '.json', JSON.stringify({ levels: out, sols }));
}
const free = (m, p) => inb(...p) && m[p[1]][p[0]] === '.';
function rocks(m, n, avoid) { for (let i = 0; i < n; i++) for (let g = 0; g < 30; g++) { const c = ri(0, W - 1), r = ri(0, H - 1); if (m[r][c] === '.' && !avoid.some(q => eq(q, [c, r]))) { m[r][c] = '#'; break; } } }

// ---- Bal Arısı: desen(ler) tekrar edilir, her tekrarın sonunda çiçek
if (ONLY === 'ari') build('ari', [
  ['İlk Bal', 1, [3, 4], 1], ['Sıra Sıra', 1, [4, 6], 1], ['İkişer Adım', 2, [3, 4], 1], ['Yukarı Aşağı', 1, [3, 5], 1, 'v'],
  ['Merdiven Çiçekler', 2, [3, 4], 1, 'st'], ['Uzun Bahçe', 2, [3, 5], 1], ['Üçer Adım', 3, [2, 3], 1], ['Çalılı Bahçe', 2, [3, 4], 1, null, 4],
  ['Köşeli Yol', 1, [3, 4], 2], ['İki Sıra', 2, [2, 3], 2], ['Merdiven ve Düz', 2, [2, 3], 2, 'st'], ['Geniş Tarla', 2, [2, 3], 2, null, 3],
  ['Zikzak', 3, [2, 3], 1, 'zz'], ['Çiçek Denizi', 1, [4, 6], 2], ['Kovan Yolu', 1, [3, 3], 3, null, 2], ['Usta Arı', 2, [3, 4], 2, 'st', 3]
].map(([name, plen, nr, segs, kind, nrock]) => ({ name, plen, nr, segs, kind, nrock })), (grp) => {
  const m = blank(); let p = [ri(0, W - 1), ri(0, H - 1)]; const start = p, path = [p], flowers = [];
  for (let s = 0; s < grp.segs; s++) {
    const d1 = pick(grp.kind === 'v' ? ['up', 'down'] : MOVES), d2 = pick(MOVES.filter(d => d !== d1 && d !== OPP[d1]));
    const pat = grp.kind === 'st' ? [d1, d2].slice(0, Math.max(2, grp.plen)) : grp.kind === 'zz' ? [d1, d2, d1] : Array(grp.plen).fill(d1);
    const n = ri(...grp.nr); for (let i = 0; i < n; i++) { for (const a of pat) { p = add(p, D[a]); if (!inb(...p) || path.some(q => eq(q, p))) return null; path.push(p); } flowers.push(p); }
  }
  flowers.forEach(([c, r]) => { m[r][c] = 'F'; }); m[start[1]][start[0]] = 'R'; rocks(m, grp.nrock || 0, path); return m;
}, [...MOVES, 'take'], 30);

// ---- Engelli Parkur
if (ONLY === 'parkur') build('parkur', [
  ['İlk Engeller', 3, 2, 1, 0], ['Engel Engel', 2, 3, 1, 0], ['Koş Zıpla', 3, 2, 1, 3], ['Sık Engeller', 2, 3, 1, 3], ['Kısa Parkur', 2, 3, 1, 2],
  ['İki Sıra', 3, 2, 2, 0], ['Geri Dönüş', 2, 3, 2, 2], ['Kayalı Parkur', 3, 2, 1, 5], ['Uzun Zıplayış', 2, 3, 2, 4], ['Zikzak Parkur', 3, 2, 2, 4],
  ['Çift Sıra', 2, 3, 2, 1], ['Engel Ormanı', 2, 3, 3, 2], ['Karışık Parkur', 3, 2, 2, 6], ['Maraton', 2, 3, 3, 3], ['Şampiyon', 3, 2, 3, 4], ['Usta Atlet', 2, 3, 3, 5]
].map(([name, gap, nh, rows, nrock, nh2]) => ({ name, gap, nh: nh2 ? nh2 : nh, rows, nrock })), (grp) => {
  const m = blank(), span = grp.nh * grp.gap + 2; if (span > W) return null;
  const off = ri(0, W - span), line0 = ri(0, H - 1 - (grp.rows - 1) * 2), path = []; let dirPos = rnd() < .7, start = null, end = null;
  if (grp.rows === 1 && !dirPos) dirPos = true;
  for (let rw = 0; rw < grp.rows; rw++) {
    const L = line0 + rw * 2, cells = Array.from({ length: span }, (_, i) => off + i); if (!dirPos) cells.reverse();
    cells.forEach((x, i) => { path.push([x, L]); if (i > 0 && i < span - 1 && i % grp.gap === 0) m[L][x] = 'H'; });
    if (rw === 0) start = [cells[0], L]; end = [cells[span - 1], L];
    if (rw < grp.rows - 1) path.push([cells[span - 1], L + 1]);
    dirPos = !dirPos;
  }
  for (let rw = 0; rw < grp.rows - 1; rw++) { const L = line0 + rw * 2 + 1; for (let x = 0; x < W; x++) if (m[L][x] === '.' && !path.some(q => eq(q, [x, L]))) m[L][x] = '#'; }
  m[start[1]][start[0]] = 'R'; m[end[1]][end[0]] = 'G'; rocks(m, grp.nrock, path); return m;
}, [...MOVES, 'jump'], 40);

// ---- Su Taşıyıcı
if (ONLY === 'kova') build('kova', [
  ['İlk Kova', 1, [2, 2], [1, 2]], ['İki Kova', 1, [2, 3], [1, 2]], ['Uzak Fidan', 1, [2, 3], [2, 3]], ['Susuz Fidan', 1, [3, 4], [1, 2]],
  ['Yukarıdaki Fidan', 1, [2, 3], [1, 3], 'v'], ['Dört Kova', 1, [4, 4], [1, 2]], ['Köşedeki Fidan', 1, [2, 3], [2, 3], 'c'], ['İki Fidan', 2, [2, 2], [1, 2]],
  ['Taşlı Yol', 1, [3, 3], [2, 3], null, 3], ['Çok Susamış', 1, [4, 5], [2, 3]], ['İki Fidan Uzak', 2, [2, 3], [2, 3]], ['Köşe Dönen', 1, [3, 4], [2, 3], 'c'],
  ['Bahçe Turu', 2, [2, 3], [1, 3], 'c'], ['Büyük Susuzluk', 1, [5, 5], [1, 3]], ['Üç Fidan', 3, [2, 2], [1, 2]], ['Usta Bahçıvan', 2, [2, 3], [1, 3], 'c', 2]
].map(([name, np, need, dist, kind, nrock]) => ({ name, np, need, dist, kind, nrock })), (grp) => {
  const m = blank(), wp = [ri(0, W - 1), ri(0, H - 1)]; m[wp[1]][wp[0]] = 'W';
  const keep = [wp];
  for (let i = 0; i < grp.np; i++) {
    let ok = false;
    for (let g = 0; g < 40 && !ok; g++) {
      const dd = ri(...grp.dist), d1 = pick(grp.kind === 'v' ? ['up', 'down'] : MOVES); let p = wp; const seq = Array(dd).fill(d1);
      if (grp.kind === 'c') seq.push(...Array(ri(1, 2)).fill(pick(MOVES.filter(d => d !== d1 && d !== OPP[d1]))));
      const pts = walk(wp, seq); p = pts[pts.length - 1]; if (!pts.every(q => inb(...q)) || !free(m, p)) continue;
      m[p[1]][p[0]] = '' + ri(...grp.need); keep.push(...pts); ok = true;
    }
    if (!ok) return null;
  }
  m[wp[1]][wp[0]] = 'W'; const rp = wp; // robot kuyunun üstünde başlar
  // robot kuyunun yanında başlasın
  const nb = MOVES.map(d => add(wp, D[d])).filter(q => free(m, q)); if (!nb.length) return null; const r0 = pick(nb); m[r0[1]][r0[0]] = 'R';
  rocks(m, grp.nrock || 0, keep.concat([r0])); return m;
}, [...MOVES, 'take', 'drop'], 44);

// ---- Yarış Pisti: dikdörtgen halka; bitiş çizgisi ve karşı köşede kontrol bayrağı; 2-4 tur
if (ONLY === 'pist') build('yaris2', [
  ['İlk Tur', [3, 3], [2, 2], 1], ['İki Tur', [3, 3], [2, 2], 2], ['Küçük Pist', [2, 3], [2, 2], 3], ['Uzun Pist', [4, 5], [2, 2], 2],
  ['Yüksek Pist', [2, 3], [3, 4], 2], ['Üç Tur', [3, 4], [2, 3], 3], ['Ters Yön', [3, 4], [2, 3], 2, 'ccw'], ['Büyük Pist', [5, 6], [3, 4], 2],
  ['Dört Tur', [2, 3], [2, 2], 4], ['Uzun Yarış', [4, 5], [2, 3], 3], ['İki Bayrak', [3, 5], [2, 3], 2, 'cp2'], ['Şampiyona', [4, 6], [3, 4], 3],
  ['Ters Üç Tur', [3, 4], [2, 3], 3, 'ccw'], ['Dev Pist', [6, 6], [4, 4], 2], ['Dört Tur Büyük', [3, 5], [3, 3], 4], ['Usta Pilot', [4, 6], [3, 4], 4, 'cp2']
].map(([name, wr, hr, laps, kind]) => ({ name, wr, hr, laps, kind })), (grp) => {
  const w = ri(...grp.wr), h = ri(...grp.hr); if (w + 1 > W - 1 || h + 1 > H - 1) return null;
  const x0 = ri(0, W - 1 - w), y0 = ri(0, H - 1 - h), m = Array.from({ length: H }, () => Array(W).fill('#'));
  const ring = []; for (let x = x0; x <= x0 + w; x++) ring.push([x, y0]); for (let y = y0 + 1; y <= y0 + h; y++) ring.push([x0 + w, y]); for (let x = x0 + w - 1; x >= x0; x--) ring.push([x, y0 + h]); for (let y = y0 + h - 1; y > y0; y--) ring.push([x0, y]);
  ring.forEach(([c, r]) => { m[r][c] = '.'; });
  const fi = ri(0, ring.length - 1), F = ring[fi], N = ring.length; m[F[1]][F[0]] = 'F';
  const C = ring[(fi + Math.floor(N / 2)) % N]; m[C[1]][C[0]] = 'C';
  if (grp.kind === 'cp2') { const C2 = ring[(fi + Math.floor(N / 4)) % N]; if (m[C2[1]][C2[0]] === '.') m[C2[1]][C2[0]] = 'C'; }
  const R0 = ring[(fi + (grp.kind === 'ccw' ? 1 : N - 1)) % N]; m[R0[1]][R0[0]] = 'R';
  // ters yön: bir tarafa duvar koyma, sadece başlangıç bitişin öbür yanında
  m.extra = grp.laps; return m;
}, MOVES, 60);
