// 13. tur bölüm üreteci. Kullanım: node tools/gen8.js <oyun> [<oyun>...]  → tools/lv8/<oyun>.json
// Her oyun 16 grup × 5 bölüm = 80 bölüm. Hedef (par) = bayrak + en az blok (tekrar / şart / fonksiyon ile).
const C = require('./core8.js');
const { fs, W, H, D, G, inb, eq, k, add, solve, compress, cost, run, setSeed, rnd, ri, pick, shuffle, blank, hasRep, flat, bestPlain, MOVES, OPP } = C;
const OUT = __dirname + '/lv8'; if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);
const MK = {};
const rowsOf = m => m.map(r => Array.isArray(r) ? r.join('') : r);
const free = (m, p) => inb(...p) && m[p[1]][p[0]] === '.';
const cells = () => { const a = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) a.push([c, r]); return a; };
const put = (m, p, ch) => { m[p[1]][p[0]] = ch; };
const randFree = (m, avoid = []) => { for (let t = 0; t < 60; t++) { const p = [ri(0, W - 1), ri(0, H - 1)]; if (free(m, p) && !avoid.some(q => eq(q, p))) return p; } return null; };
function rocks(m, n, ch = '#', avoid = []) { for (let i = 0; i < n; i++) { const p = randFree(m, avoid); if (p) put(m, p, ch); } }
const walk = (p, seq) => { const pts = [p]; for (const a of seq) { p = add(p, D[a]); pts.push(p); } return pts; };
// BFS yol (yalnızca serbest kareler + hedef)
function bfsPath(m, a, b, pass = ch => ch === '.') {
  const prev = new Map([[k(a), null]]); let q = [a];
  while (q.length) { const nq = []; for (const p of q) { if (eq(p, b)) { const s = []; let x = k(p); while (prev.get(x)) { const [px, d] = prev.get(x); s.unshift(d); x = px; } return s; } for (const d of MOVES) { const n = add(p, D[d]); if (!inb(...n) || prev.has(k(n)) || !(eq(n, b) || pass(m[n[1]][n[0]]))) continue; prev.set(k(n), [k(p), d]); nq.push(n); } } q = nq; }
  return null;
}

// Genel kurucu: groups [{name, ...}], make(grp, gi) → {m (satır dizisi), ex?, seq? (hazır çözüm)} | null
// plan(L, sols, grp, m) → {par, prog, fn?} | null ; accept(plan, grp, m) → bool
// Hedef blok tavanı: ilk gruptan son gruba yumuşak artış [ilk, son]. Tabloda olmayan oyunlar eski tavanı kullanır.
const CAPS = { fcicek: [12, 17], fkule: [11, 19], fboncuk: [10, 16], fyildiz: [12, 17], fhasat: [12, 18], fkar: [10, 16], fkazi: [12, 17], fekim: [13, 19],
  kurtar: [8, 16], ttasi: [14, 21], tboya: [10, 20], ucev: [10, 20], ucmeyve: [10, 20], tkar: [8, 18], ikiari: [10, 18],
  besle: [7, 19], hasat: [7, 19], hsira: [8, 18], fayans: [8, 16], korsan: [6, 16], piksel: [7, 16], dondurma: [8, 16], lav: [8, 16], ydesen: [7, 16], boncuk: [7, 16], ekim: [5, 16], cicek: [6, 15], bant: [7, 15], elma: [5, 16], karanlik: [5, 16], cop2: [5, 16], karyol: [5, 16], posta2: [5, 16], engel: [10, 17] };
function build(key, groups, make, o = {}) {
  setSeed(o.seed || (1234 + key.length * 97 + key.charCodeAt(0) * 13));
  const g = G[o.sim || key], out = [], sols = [], used = new Set(), t0 = Date.now();
  const capOf = (gi, grp) => CAPS[key] ? Math.round(CAPS[key][0] + (CAPS[key][1] - CAPS[key][0]) * gi / Math.max(1, groups.length - 1)) : (grp.cap || o.cap || 99);
  const fill = (grp, gi, name, need, tries, capGi = gi) => {
    let got = 0, t = 0;
    while (got < need && t++ < tries) {
      const m = make(grp, gi, got); if (!m) continue;
      const rows = rowsOf(m.m), kk = rows.join('/') + JSON.stringify(m.ex || {}); if (used.has(kk)) continue;
      const arr = [name(got), rows, 0]; if (m.ex) arr.push(m.ex);
      const L = g.parse(arr);
      let plan;
      if (o.plan) plan = o.plan(L, grp, m, g); else {
        const ss = m.seqs || (m.seq ? [m.seq] : solve(g, L, o.acts, o.maxD || 30)); if (!ss) continue;
        const b = bestPlain(g, L, ss, !!o.nest); if (!b) continue;
        plan = { par: 1 + b.cost, prog: b.prog, raw: ss[0].length };
      }
      if (!plan) continue;
      if (o.accept && !o.accept(plan, grp, m, L)) continue;
      if (plan.par > capOf(capGi, grp)) continue;
      used.add(kk); arr[2] = plan.par; got++; res.push([arr, plan.fn ? { p: plan.prog, fn: plan.fn } : plan.progs ? { ps: plan.progs } : { p: plan.prog }]);
    }
    return got;
  };
  let res;
  groups.forEach((grp, gi) => {
    res = []; const nm = j => `${grp.name} ${j + 1}`;
    let got = fill(grp, gi, nm, 5, o.tries || 900);
    // yetmezse komşu grupların ayarlarıyla tamamla (ad aynı kalır)
    for (const d of [-1, 1, -2, 2, -3, -4, -5, -6]) { if (got >= 5) break; const alt = groups[gi + d]; if (!alt) continue; got += fill(alt, gi + d, j => nm(got + j), 5 - got, Math.max(250, Math.round((o.tries || 900) / 3)), gi); }
    res.forEach(([arr, sol]) => { out.push(arr); sols.push(sol); });
    if (got < 5) console.error(key, 'grup', gi, grp.name, 'eksik', got);
  });
  console.error(key, out.length, 'bölüm', ((Date.now() - t0) / 1000).toFixed(1) + 's', 'par:', out.map(l => l[2]).join(','));
  fs.writeFileSync(`${OUT}/${key}.json`, JSON.stringify({ levels: out, sols, names: groups.map(x => x.name) }));
  return out;
}
const G16 = (arr, f) => arr.map((a, i) => Object.assign({ name: a[0] }, f(a, i)));

// ================= Tekrar: Kar Küreyici =================
// Karlı kareleri (*) temizle: hepsinin üstünden geç. Desenler: şerit, dikdörtgen yılan, merdiven, çerçeve.
function snakeRect(c0, r0, w, h, horiz = true) { // sol üstten yılan; dönüş: kareler ve yol
  const pts = [], seq = [];
  if (horiz) for (let r = 0; r < h; r++) { const cs = [...Array(w).keys()].map(i => c0 + (r % 2 ? w - 1 - i : i)); cs.forEach(c => pts.push([c, r0 + r])); }
  else for (let c = 0; c < w; c++) { const rs = [...Array(h).keys()].map(i => r0 + (c % 2 ? h - 1 - i : i)); rs.forEach(r => pts.push([c0 + c, r])); }
  for (let i = 1; i < pts.length; i++) seq.push(MOVES.find(d => eq(add(pts[i - 1], D[d]), pts[i])));
  return { pts, seq };
}
function orient(pts, seq) { // rastgele aynala (sağ-sol / yukarı-aşağı)
  const fx = rnd() < .5, fy = rnd() < .5, mp = { right: fx ? 'left' : 'right', left: fx ? 'right' : 'left', up: fy ? 'down' : 'up', down: fy ? 'up' : 'down' };
  return { pts: pts.map(([c, r]) => [fx ? W - 1 - c : c, fy ? H - 1 - r : r]), seq: seq.map(d => mp[d]) };
}
MK.kar = () => build('kar', G16([
  ['İlk Kar', { sh: 'line', n: [3, 4] }], ['Uzun Şerit', { sh: 'line', n: [5, 7] }], ['Dik Şerit', { sh: 'vline', n: [3, 5] }], ['Köşe Dönüş', { sh: 'L' }],
  ['İki Sıra', { sh: 'rect', w: [3, 5], h: [2, 2] }], ['Merdiven', { sh: 'stair', n: [3, 4], s: 1 }], ['Üç Sıra', { sh: 'rect', w: [3, 5], h: [3, 3] }], ['Dik Sıralar', { sh: 'vrect', w: [2, 3], h: [4, 6] }],
  ['Dört Sıra', { sh: 'rect', w: [4, 6], h: [4, 4] }], ['İki Yol', { sh: 'two' }], ['Büyük Merdiven', { sh: 'stair', n: [2, 3], s: 2 }], ['Uzun Sıralar', { sh: 'rect', w: [6, 8], h: [2, 3] }],
  ['Geniş Avlu', { sh: 'rect', w: [5, 7], h: [4, 5] }], ['Çerçeve', { sh: 'frame' }], ['Dev Avlu', { sh: 'rect', w: [7, 8], h: [5, 6] }], ['Usta Küreyici', { sh: 'mix' }]
], a => a[1]), (grp) => {
  const m = blank(); let pts, seq, sh = grp.sh;
  if (sh === 'mix') sh = pick(['rect', 'vrect', 'stair', 'two', 'frame']);
  if (sh === 'line' || sh === 'vline') { const n = ri(...grp.n); const s = snakeRect(0, 0, sh === 'line' ? n : 1, sh === 'line' ? 1 : n, true); ({ pts, seq } = s); }
  else if (sh === 'L') { const a = ri(3, 5), b = ri(2, 4); pts = [[0, 0]]; seq = [...Array(a - 1).fill('right'), ...Array(b).fill('down')]; pts = walk([0, 0], seq); }
  else if (sh === 'rect' || sh === 'vrect') { const w = ri(...(grp.w || [3, 5])), h = ri(...(grp.h || [3, 4])); ({ pts, seq } = snakeRect(0, 0, w, h, sh === 'rect')); }
  else if (sh === 'stair') { const n = ri(...grp.n), s = grp.s || 1; seq = []; for (let i = 0; i < n; i++) seq.push(...Array(s).fill('right'), ...Array(s).fill('down')); pts = walk([0, 0], seq); }
  else if (sh === 'two') { const a = ri(3, 6), b = ri(3, 6), gap = ri(1, 2); seq = [...Array(a - 1).fill('right'), ...Array(gap + 1).fill('down'), ...Array(b - 1).fill('left')]; pts = walk([0, 0], seq).filter((p, i) => i < a || i > a + gap - 1); }
  else if (sh === 'frame') { const w = ri(4, 7), h = ri(3, 5); seq = [...Array(w - 1).fill('right'), ...Array(h - 1).fill('down'), ...Array(w - 1).fill('left'), ...Array(h - 2).fill('up')]; pts = walk([0, 0], seq); }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); if (Math.max(...xs) >= W || Math.max(...ys) >= H) return null;
  ({ pts, seq } = orient(pts, seq));
  const dx = ri(0, W - 1 - (Math.max(...pts.map(p => p[0])) - Math.min(...pts.map(p => p[0])))) - Math.min(...pts.map(p => p[0])), dy = ri(0, H - 1 - (Math.max(...pts.map(p => p[1])) - Math.min(...pts.map(p => p[1])))) - Math.min(...pts.map(p => p[1]));
  pts = pts.map(([c, r]) => [c + dx, r + dy]); if (!pts.every(p => inb(...p))) return null;
  pts.forEach(p => put(m, p, '*')); put(m, pts[0], 'R');
  if (rnd() < .5) rocks(m, ri(0, 3), '#');
  return { m, seq };
}, { acts: MOVES, nest: true, accept: (p, grp, m) => hasRep(p.prog) });

// ================= Macera: Korsan Hazinesi =================
// Deniz (~) içinde ada; X'leri kaz, sonra gemiye (G) dön.
function island(n) { const m = blank('~'); let p = [ri(1, W - 2), ri(1, H - 2)]; const land = [p]; put(m, p, '.'); let t = 0; while (land.length < n && t++ < 400) { const q = pick(land), n2 = add(q, D[pick(MOVES)]); if (!inb(...n2) || m[n2[1]][n2[0]] === '.') continue; put(m, n2, '.'); land.push(n2); } return { m, land }; }
MK.korsan = () => build('korsan', G16([
  ['İlk Hazine', { land: [6, 9], x: 1 }], ['Uzak X', { land: [10, 14], x: 1 }], ['İki Hazine', { land: [10, 14], x: 2 }], ['Palmiyeler', { land: [12, 16], x: 2, tree: 2 }],
  ['Üç Hazine', { land: [12, 16], x: 3 }], ['Büyük Ada', { land: [18, 24], x: 2 }], ['Dar Geçit', { land: [12, 15], x: 3 }], ['Ormanlık Ada', { land: [16, 22], x: 3, tree: 4 }],
  ['Dört Hazine', { land: [16, 22], x: 4 }], ['Kıyı Kıyı', { land: [14, 18], x: 3, tree: 2 }], ['Uzun Ada', { land: [20, 26], x: 3 }], ['Gizli Koy', { land: [18, 24], x: 4, tree: 3 }],
  ['Dev Ada', { land: [26, 32], x: 4 }], ['Hazine Avı', { land: [22, 28], x: 4, tree: 4 }], ['Korsan Kaptan', { land: [26, 34], x: 5, tree: 3 }], ['Usta Korsan', { land: [28, 36], x: 5, tree: 5 }]
], a => a[1]), (grp) => {
  const { m, land } = island(ri(...grp.land)); if (land.length < grp.x + 3) return null;
  const L = shuffle(land); put(m, L[0], 'R');
  const shore = L.filter(p => MOVES.some(d => { const n = add(p, D[d]); return !inb(...n) || m[n[1]][n[0]] === '~'; }) && !eq(p, L[0]));
  if (!shore.length) return null; const gp = pick(shore); put(m, gp, 'G');
  const rest = L.slice(1).filter(p => !eq(p, gp)); for (let i = 0; i < grp.x; i++) put(m, rest[i], 'X');
  for (let i = 0; i < (grp.tree || 0); i++) if (rest[grp.x + i]) put(m, rest[grp.x + i], '#');
  return { m };
}, { acts: [...MOVES, 'dig'], maxD: 40, accept: (p, grp) => p.raw >= grp.x * 2 + 1 });

// ================= Şart: Elma Bahçesi =================
// Yol boyunca ağaçlar: bazılarında elma (a), bazılarında yok (t). "Eğer elma varsa Al".
// Yol: tek sıra ya da yılan sıralar. Hedef: koşullu tekrarla ([git, eğer elma: Al]).
function condPlan(condToks, moves = MOVES) { // açık çözüm vs. genelleştirilmiş (her adımda şart) program
  return (L, grp, m, g) => {
    const ss = m.seq ? [m.seq] : solve(g, L, grp.acts, 40); if (!ss) return null;
    const ex = bestPlain(g, L, ss, true); if (!ex) return null;
    let best = null;
    for (const s of [m.full || ss[0]]) {
      const tok = [...condToks]; for (const a of s) if (moves.includes(a)) tok.push(a, ...condToks);
      const c = compress(tok, true); if (!run(g, L, [c.prog]).ok) continue;
      if (!best || c.cost < best.cost) best = c;
    }
    if (!best) return null;
    return best.cost < ex.cost ? { par: 1 + best.cost, prog: best.prog, ex: ex.cost } : { par: 1 + ex.cost, prog: ex.prog, ex: ex.cost, noCond: 1 };
  };
}
function condPath(grp) { // yol kareleri ve yürüyüş: tek sıra / yılan / dik
  const sh = grp.sh;
  let pts, seq;
  if (sh === 'row') { const n = ri(...grp.n); seq = Array(n - 1).fill('right'); pts = walk([0, 0], seq); }
  else if (sh === 'col') { const n = ri(...grp.n); seq = Array(n - 1).fill('down'); pts = walk([0, 0], seq); }
  else { const w = ri(...grp.n), h = grp.h ? ri(...grp.h) : 2; ({ pts, seq } = snakeRect(0, 0, w, h, sh === 'snake')); }
  ({ pts, seq } = orient(pts, seq));
  const mx = Math.max(...pts.map(p => p[0])) - Math.min(...pts.map(p => p[0])), my = Math.max(...pts.map(p => p[1])) - Math.min(...pts.map(p => p[1]));
  if (mx >= W || my >= H) return null;
  const dx = ri(0, W - 1 - mx) - Math.min(...pts.map(p => p[0])), dy = ri(0, H - 1 - my) - Math.min(...pts.map(p => p[1]));
  return { pts: pts.map(([c, r]) => [c + dx, r + dy]), seq };
}
const SART_G = (names) => G16(names.map((n, i) => [n, [{ sh: 'row', n: [4, 5] }, { sh: 'row', n: [6, 7] }, { sh: 'col', n: [4, 6] }, { sh: 'row', n: [7, 8] },
  { sh: 'snake', n: [4, 5] }, { sh: 'snake', n: [5, 6] }, { sh: 'vsnake', n: [2, 2], h: [4, 5] }, { sh: 'snake', n: [5, 6] },
  { sh: 'snake', n: [4, 5], h: [3, 3] }, { sh: 'vsnake', n: [3, 3], h: [4, 5] }, { sh: 'snake', n: [6, 7] }, { sh: 'snake', n: [4, 5], h: [3, 3] },
  { sh: 'snake', n: [5, 6], h: [3, 3] }, { sh: 'vsnake', n: [4, 4], h: [4, 6] }, { sh: 'snake', n: [4, 6], h: [4, 4] }, { sh: 'snake', n: [6, 8], h: [3, 4] }][i]]), a => a[1]);
MK.elma = () => build('elma', SART_G(['İlk Elmalar', 'Uzun Sıra', 'Dik Sıra', 'Bahçe Boyu', 'İki Sıra', 'Geniş Bahçe', 'Dik Bahçe', 'Uzun Bahçe', 'Üç Sıra', 'Sütun Sütun', 'Upuzun', 'Büyük Bahçe', 'Elma Ormanı', 'Dört Sütun', 'Dört Sıra', 'Usta Toplayıcı']), (grp) => {
  const P = condPath(grp); if (!P) return null; const m = blank();
  P.pts.slice(1).forEach(p => put(m, p, rnd() < .5 ? 'a' : 't')); put(m, P.pts[0], 'R');
  const n = P.pts.slice(1).filter(p => m[p[1]][p[0]] === 'a').length; if (n < 2 || n > P.pts.length - 2) return null;
  // açık çözüm: yol boyunca yürü, elmada Al (son elmada biter)
  const seq = [], last = P.pts.map((p, i) => m[p[1]][p[0]] === 'a' ? i : -1).reduce((a, b) => Math.max(a, b));
  for (let i = 1; i <= last; i++) { seq.push(P.seq[i - 1]); if (m[P.pts[i][1]][P.pts[i][0]] === 'a') seq.push('take'); }
  return { m, seq, full: P.seq.slice(0, last) };
}, { plan: condPlan([['if', ['take'], 'ifapple']]), accept: (p, grp, m) => !p.noCond });

// ================= Örüntü: Çiçek Tarhı =================
// Satırın başında çiçek deseni (f) var. Soru bölgesinde (ex.zone) deseni devam ettir: Koy (put) ile çiçek dik.
const PATS = { a: [1, 0], b: [1, 0, 0], c: [1, 1, 0], d: [1, 0, 1, 1], e: [1, 1, 0, 0], f: [1, 0, 0, 1], g: [1, 1, 1, 0], h: [1, 0, 1, 0, 0] };
MK.cicek = () => build('cicek', G16([
  ['Bir Boş Bir Dolu', { p: ['a'], rows: 1 }], ['İki Boş', { p: ['b'], rows: 1 }], ['İki Dolu', { p: ['c'], rows: 1 }], ['Karışık Desen', { p: ['a', 'b', 'c'], rows: 1 }],
  ['Dörtlü Desen', { p: ['d', 'e'], rows: 1 }], ['İki Sıra', { p: ['a', 'b'], rows: 2 }], ['Dik Desen', { p: ['a', 'b', 'c'], rows: 1, vert: 1 }], ['Uzun Desen', { p: ['f', 'g'], rows: 1 }],
  ['İki Farklı Sıra', { p: ['a', 'b', 'c'], rows: 2 }], ['Dik İki Sıra', { p: ['a', 'b', 'c'], rows: 2, vert: 1 }], ['Beşli Desen', { p: ['h'], rows: 1 }], ['Üç Sıra', { p: ['a', 'b', 'c'], rows: 3 }],
  ['Zor Desen', { p: ['d', 'e', 'f'], rows: 2 }], ['Dik Zor', { p: ['d', 'e', 'f', 'g'], rows: 2, vert: 1 }], ['Bahçe Dolusu', { p: ['b', 'c', 'd', 'e'], rows: 3 }], ['Usta Bahçıvan', { p: ['d', 'e', 'f', 'g', 'h'], rows: 3 }]
], a => a[1]), (grp) => {
  const m = blank(), zone = [], vert = !!grp.vert, len = vert ? H : W;
  const lines = shuffle([...Array(vert ? W : H).keys()]).slice(0, grp.rows).sort((a, b) => a - b);
  if (grp.rows > 1 && lines.some((l, i) => i && l - lines[i - 1] < 2)) return null;
  for (const ln of lines) {
    const pat0 = PATS[pick(grp.p)], ph = ri(0, pat0.length - 1), pat = [...pat0.slice(ph), ...pat0.slice(0, ph)], P = pat.length, show = Math.min(P * 2, P + 1 + ri(0, Math.ceil(P / 2))); if (show > len - 2) return null;
    if (pat.slice(0, show).every(x => !x)) return null;
    for (let i = 0; i < len; i++) { const p = vert ? [ln, i] : [i, ln], on = pat[i % P]; if (i < show) { if (on) put(m, p, 'f'); } else { zone.push(p); if (on) put(m, p, 'o'); } }
  }
  if (zone.filter(p => m[p[1]][p[0]] === 'o').length < 2) return null;
  const st = randFree(m, zone); if (!st) return null; put(m, st, 'R');
  return { m, ex: { zone } };
}, { acts: [...MOVES, 'put'], maxD: 40 });

// ================= Olaylar: İki Arı =================
// Sarı arı (A) a çiçeklerinden, mavi arı (B) b çiçeklerinden bal alır. Her arının kendi bayrağı ve kodu var.
function multiPlan(nest = true, acts) {
  return (L, grp, m, g) => {
    const rows = m.m.map(r => [...r]); const progs = []; let par = 0;
    for (let a = 0; a < L.pins.length; a++) {
      const sub = rows.map(r => r.map(ch => { const pi = 'ABC'.indexOf(ch); if (pi > -1) return pi === a ? 'R' : '.'; return ch; }).join(''));
      const sp = Object.assign({}, g.sp, { multi: 0, ch: Object.fromEntries(Object.entries(g.sp.ch).map(([c, d]) => { d = typeof d === 'string' ? { k: d } : d; return [c, d.who != null && d.who !== a ? (d.k === 'goal' || d.k === 'sink' ? undefined : 'deco') : Object.assign({}, d, { who: undefined })]; }).filter(x => x[1])) });
      const g1 = G.__mk(sp), L1 = g1.parse(['', sub, 0, m.ex]);
      const ss = solve(g1, L1, acts, 44); if (!ss) return null;
      const b = bestPlain(g1, L1, ss, nest, false); if (!b) return null;
      progs.push(b.prog); par += 1 + b.cost;
    }
    if (!run(g, L, progs).ok) return null;
    return { par, progs };
  };
}
MK.ikiari = () => build('ikiari', G16([
  ['Merhaba Arılar', { n: 1 }], ['İki Çiçek', { n: 2 }], ['Sıra Sıra', { n: 3, line: 1 }], ['Çalılar', { n: 2, rock: 3 }], ['Uzun Sıra', { n: 4, line: 1 }], ['Arayla', { n: 3, line: 1, st: 2 }], ['Üç Çiçek', { n: 3 }], ['Merdiven', { n: 3, stair: 1 }],
  ['Çalılı Sıra', { n: 4, line: 1, rock: 3 }], ['Karışık', { n: 3, mix: 1 }], ['Uzun Merdiven', { n: 4, stair: 1 }], ['Beşli Sıra', { n: 5, line: 1 }], ['Bahar', { n: 4, mix: 1, rock: 2 }], ['Kalabalık', { n: 5, mix: 1 }], ['Kovan Yolu', { n: 5, stair: 1, rock: 2 }], ['Usta Arılar', { n: 6, mix: 1, rock: 2 }]
], a => a[1]), (grp) => {
  const m = blank();
  for (const [ch, pin] of [['a', 'A'], ['b', 'B']]) {
    const kind = grp.mix ? pick(['line', 'stair']) : grp.line ? 'line' : grp.stair ? 'stair' : 'rand';
    const r = randFree(m); if (!r) return null; put(m, r, pin);
    if (kind === 'rand') { for (let i = 0; i < grp.n; i++) { const p = randFree(m); if (!p) return null; put(m, p, ch); } continue; }
    const d = pick(MOVES), d2 = pick(MOVES.filter(x => x !== d && x !== OPP[d])), st = grp.st || ri(1, 2); let p = r;
    for (let i = 0; i < grp.n; i++) { const steps = kind === 'line' ? Array(st).fill(d) : [d, d2]; for (const s of steps) { p = add(p, D[s]); if (!free(m, p)) return null; } put(m, p, ch); }
  }
  rocks(m, grp.rock || 0, '#');
  return { m };
}, { plan: multiPlan(true, [...MOVES, 'take']), cap: 20 });

// ================= Fonksiyon: Çiçek Kümesi =================
// Aynı çiçek kümesi birkaç yerde. Kümeyi bir kez "benim bloğum" içine yaz, her yerde çağır.
const MOTIFS = { 2: [[[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 1]]], 3: [[[0, 0], [1, 0], [2, 0]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 1], [2, 0]], [[0, 0], [0, 1], [0, 2]]], 4: [[[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 1], [2, 0], [1, 2]]], 5: [[[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]] };
function motifWalk(mot, stampSeq) { // motif kareleri üzerinde sol üstten başlayan en kısa yürüyüş (kareler sırası BFS ile)
  const pts = [...mot].sort((a, b) => a[1] - b[1] || a[0] - b[0]); const seq = []; let cur = pts[0]; const left = pts.slice(1); seq.push(...stampSeq);
  while (left.length) { left.sort((a, b) => (Math.abs(a[0] - cur[0]) + Math.abs(a[1] - cur[1])) - (Math.abs(b[0] - cur[0]) + Math.abs(b[1] - cur[1]))); const n = left.shift(); let dx = n[0] - cur[0], dy = n[1] - cur[1]; while (dx) { seq.push(dx > 0 ? 'right' : 'left'); dx -= Math.sign(dx); } while (dy) { seq.push(dy > 0 ? 'down' : 'up'); dy -= Math.sign(dy); } seq.push(...stampSeq); cur = n; }
  return { seq, entry: pts[0], exit: cur };
}
function fnBuild(m, anchors, mot, stampSeq, start) { // çözüm dizisi + fonksiyon planı
  const body = motifWalk(mot, stampSeq); let p = start; const main = [], seqAll = [];
  for (const an of anchors) { const e = add(an, body.entry), tr = bfsPath(m, p, e, ch => ch !== '#' && ch !== '~'); if (!tr) return null; main.push(...tr, 'fcall'); seqAll.push(...tr, ...body.seq); p = add(an, body.exit); }
  return { main, body: body.seq, seqAll };
}
function fnPlan(L, grp, m, g) {
  const { main, body, seqAll } = m.fn; const cm = compress(main, true), cb = compress(body, true);
  const fcost = 1 + cm.cost + 1 + cb.cost;
  if (!run(g, L, [cm.prog], cb.prog).ok) return null;
  const ex = compress(seqAll, true); const exc = run(g, L, [ex.prog]).ok ? 1 + ex.cost : 99;
  if (fcost > exc + 2) return null;
  return { par: fcost, prog: cm.prog, fn: cb.prog, ex: exc };
}
function placeMotifs(grp, chOf, avoid = []) {
  const m = blank(); const mot = pick(MOTIFS[grp.k]); const mw = Math.max(...mot.map(p => p[0])) + 1, mh = Math.max(...mot.map(p => p[1])) + 1;
  const anchors = [];
  for (let t = 0; t < 200 && anchors.length < grp.n; t++) {
    const prev = anchors[anchors.length - 1], near = !grp.row && !grp.col && prev && grp.gap != null;
    const an = near ? [prev[0] + ri(-grp.gap - mw, grp.gap + mw), prev[1] + ri(-grp.gap - mh, grp.gap + mh)] : grp.row ? [anchors.length ? anchors[anchors.length - 1][0] + mw + ri(0, 1) : ri(0, 1), anchors.length ? anchors[0][1] : ri(0, H - mh)] : grp.col ? [anchors.length ? anchors[0][0] : ri(0, W - mw), anchors.length ? anchors[anchors.length - 1][1] + mh + ri(0, 1) : 0] : [ri(0, W - mw), ri(0, H - mh)];
    if (an[0] < 0 || an[1] < 0) continue; if (an[0] + mw > W || an[1] + mh > H) { if (near) continue; return null; } const cs = mot.map(q => [an[0] + q[0], an[1] + q[1]]);
    if (!cs.every(p => free(m, p) && MOVES.every(d => { const n = add(p, D[d]); return !inb(...n) || cs.some(q => eq(q, n)) || m[n[1]][n[0]] === '.'; }))) continue;
    cs.forEach((p, i) => put(m, p, chOf(i))); anchors.push(an);
  }
  if (anchors.length < grp.n) return null;
  anchors.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  return { m, mot, anchors };
}
MK.fcicek = () => build('fcicek', G16([
  ['İlk Küme', { k: 3, n: 3 }], ['Üç Küme', { k: 3, n: 3 }], ['Kare Küme', { k: 4, n: 2 }], ['Dağınık Kümeler', { k: 4, n: 3 }], ['Dörtlü', { k: 4, n: 3 }], ['Uzak Kümeler', { k: 3, n: 4 }],
  ['Çalılı Bahçe', { k: 4, n: 3, rock: 3 }], ['Kare Kümeler', { k: 4, n: 4 }], ['Beşli Küme', { k: 5, n: 2 }], ['Karışık', { k: 5, n: 3 }], ['Büyük Kümeler', { k: 4, n: 4, rock: 2 }], ['Dev Küme', { k: 5, n: 3, rock: 2 }],
  ['Kalabalık', { k: 3, n: 5 }], ['Bahçe Dolusu', { k: 5, n: 4 }], ['Dev Kümeler', { k: 4, n: 4, rock: 3 }], ['Usta Bahçıvan', { k: 5, n: 4, rock: 1 }]
], a => a[1]), (grp) => {
  const P = placeMotifs(grp, () => 'o'); if (!P) return null; const { m, mot, anchors } = P;
  rocks(m, grp.rock || 0); const st = randFree(m); if (!st) return null; put(m, st, 'R');
  const fn = fnBuild(m, anchors, mot, ['put'], st); if (!fn) return null;
  return { m, fn };
}, { plan: fnPlan, cap: 24 });

// ================= Hata Ayıklama: böcekli kodlar (bir oyunun bölümleri + çözümleri) =================
// Böcek türleri: tekrar sayısı, ters ok, eksik blok, fazla blok, yer değiştirme
function mutate(prog, kind, acts) {
  const P = JSON.parse(JSON.stringify(prog)); const spots = [];
  (function walkP(arr, path) { arr.forEach((t, i) => { spots.push([arr, i, t]); if (Array.isArray(t)) walkP(t[0] === 'rep' ? t[2] : t[1], path); }); })(P, []);
  const reps = spots.filter(s => Array.isArray(s[2]) && s[2][0] === 'rep'), mv = spots.filter(s => MOVES.includes(s[2])), act = spots.filter(s => typeof s[2] === 'string' && !MOVES.includes(s[2]));
  if (kind === 'num' && reps.length) { const s = pick(reps); const n = s[2][1]; let v; do v = ri(2, 9); while (v === n || Math.abs(v - n) > 2); s[2][1] = v; return P; }
  if (kind === 'flip' && mv.length) { const s = pick(mv); s[0][s[1]] = OPP[s[2]]; return P; }
  if (kind === 'turn' && mv.length) { const s = pick(mv); s[0][s[1]] = pick(MOVES.filter(d => d !== s[2] && d !== OPP[s[2]])); return P; }
  if (kind === 'miss') { const s = pick(spots.filter(s => !Array.isArray(s[2]) && s[0].length > 1)); if (!s) return null; s[0].splice(s[1], 1); return P; }
  if (kind === 'act' && act.length) { const s = pick(act); s[0].splice(s[1], 1); return P; }
  if (kind === 'swap') { const s = pick(spots.filter(s => s[1] + 1 < s[0].length && JSON.stringify(s[0][s[1]]) !== JSON.stringify(s[0][s[1] + 1]))); if (!s) return null; const a = s[0]; [a[s[1]], a[s[1] + 1]] = [a[s[1] + 1], a[s[1]]]; return P; }
  return null;
}
function bugs(key, base, kinds) { // kinds: grup başına böcek türleri (16 eleman)
  setSeed(4242 + key.length * 31);
  const J = JSON.parse(fs.readFileSync(`${OUT}/${base}.json`, 'utf8')), g = G[base], out = [];
  J.levels.forEach((lv, i) => {
    const L = g.parse(lv), sol = J.sols[i], gi = Math.floor(i / 5); let b = null;
    for (let t = 0; t < 300 && !b; t++) {
      const ks = kinds[gi]; const two = Array.isArray(ks[0]); const kk = two ? ks : [ks];
      let p = sol.p; for (const kl of kk) { p = mutate(p, t < 100 ? pick(kl) : pick(['num', 'flip', 'turn', 'miss', 'act', 'swap'])); if (!p) break; }
      if (!p) continue; const r = run(g, L, [p], sol.fn); if (r.ok) continue; if (JSON.stringify(p) === JSON.stringify(sol.p)) continue;
      b = p;
    }
    if (!b) console.error(key, 'böcek yok', i);
    out.push(b || sol.p);
  });
  fs.writeFileSync(`${OUT}/${key}.json`, JSON.stringify({ base, bugs: out }));
  console.error(key, out.length, 'böcekli kod');
}
const BUGK = (spec) => spec; // okunurluk
MK.hkar = () => bugs('hkar', 'kar', [['flip'], ['num'], ['flip'], ['miss'], ['num'], ['turn', 'flip'], ['num'], ['swap', 'flip'], ['num'], ['miss', 'flip'], ['num', 'flip'], ['swap'], [['num'], ['flip']], [['num'], ['miss', 'flip']], [['num', 'swap'], ['flip']], [['num'], ['turn', 'flip']]]);

module.exports = { MK, build, bugs, G16, condPlan, condPath, multiPlan, fnPlan, fnBuild, placeMotifs, motifWalk, snakeRect, orient, island, PATS, MOTIFS, rocks, randFree, free, put, walk, bfsPath, mutate, SART_G, rowsOf };
if (require.main === module) {
  const want = process.argv.slice(2); for (const w of want) { if (!MK[w]) { console.error('yok:', w); continue; } MK[w](); }
}
