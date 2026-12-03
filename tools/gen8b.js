// 13. tur: kalan oyunların üreteçleri (gen8.js'in yardımcılarını kullanır)
const C = require('./core8.js');
const { fs, W, H, D, G, inb, eq, k, add, solve, compress, cost, run, setSeed, rnd, ri, pick, shuffle, blank, hasRep, bestPlain, MOVES, OPP } = C;
const X = require('./gen8.js');
const { MK, build, bugs, G16, condPlan, condPath, multiPlan, fnBuild, placeMotifs, motifWalk, snakeRect, orient, island, PATS, MOTIFS, rocks, randFree, free, put, walk, bfsPath, SART_G, rowsOf } = X;
const ST = ['put'];
const shift = (pts, seq) => { // şekli tahtaya rastgele yerleştir
  const o = orient(pts, seq); pts = o.pts; seq = o.seq;
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), mx = Math.max(...xs) - Math.min(...xs), my = Math.max(...ys) - Math.min(...ys);
  if (mx >= W || my >= H) return null;
  const dx = ri(0, W - 1 - mx) - Math.min(...xs), dy = ri(0, H - 1 - my) - Math.min(...ys);
  return { pts: pts.map(([c, r]) => [c + dx, r + dy]), seq };
};
// motif tekrarlı yol: [motif]×n (+ başlangıç)
function motifPath(motif, n) { const seq = []; for (let i = 0; i < n; i++) seq.push(...motif); return { pts: walk([0, 0], seq), seq }; }
const selfAvoid = pts => new Set(pts.map(k)).size === pts.length;

// ================= Macera =================
// Piksel Boyacı: şablon resimler (r kırmızı, b mavi, y sarı)
const PIX = [
  [['rr'], ['bbb'], ['yy']], [['rrrr'], ['bbbbb'], ['yyyy']], [['rb'], ['rrbb'], ['byb']], [['r..', 'r..', 'rrr'], ['bb', '.b'], ['y.', 'yy']],
  [['rby'], ['rbyr'], ['ybr']], [['rb', 'br'], ['yy', 'bb'], ['ry', 'ry']], [['rrr', 'r.r', 'rrr'], ['bbb', 'b.b', 'bbb']], [['rrrr', '....', 'bbbb'], ['yyyyy', '.....', 'rrrrr']],
  [['r...', 'rr..', '.rr.', '..rr'], ['b..', 'bb.', '.bb', '..b']], [['.r.', 'ryr', '.r.'], ['.b.', 'byb', '.b.']], [['r.r', 'rrr', '.r.'], ['rr.rr', 'rrrrr', '.rrr.', '..r..']], [['.r.', 'rrr', 'bbb', 'byb'], ['..r..', '.rrr.', 'bbbbb', 'bbybb']],
  [['rby', 'byr', 'yrb'], ['rrr', 'bbb', 'yyy']], [['rbrbr', 'bybyb'], ['ryryry', 'bbbbbb']], [['yyyy', 'yrry', 'yrry', 'yyyy'], ['bbbbb', 'b.y.b', 'bbbbb']], [['r.b.y', '.r.b.', 'r.b.y'], ['rrbbyy', 'rrbbyy']]
];
MK.piksel = () => build('piksel', G16(['İlk Renk', 'Çizgi', 'İki Renk', 'Köşe', 'Üç Renk', 'Küçük Resim', 'Kare', 'Uzun Çizgiler', 'Merdiven', 'Çiçek', 'Kalp', 'Ev', 'Büyük Resim', 'Renkli Şerit', 'Usta Resim', 'Piksel Ustası'].map((n, i) => [n, { t: PIX[i] }]), a => a[1]), (grp) => {
  let t = pick(grp.t); if (rnd() < .5) t = t.map(r => [...r].reverse().join('')); if (rnd() < .5 && t.length > 1) t = [...t].reverse();
  if (rnd() < .3 && t.length === 1) t = [...t[0]]; // dikey
  const h = t.length, w = Math.max(...t.map(r => r.length)); if (w > W || h > H) return null;
  const m = blank(), ox = ri(0, W - w), oy = ri(0, H - h);
  t.forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== '.') put(m, [ox + c, oy + r], ch); }));
  const st = randFree(m); if (!st) return null; put(m, st, 'R');
  const tg = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if ('rby'.includes(m[r][c])) tg.push([c, r]);
  const tour = (order) => { const seq = []; let p = st; for (const q of order) { let dx = q[0] - p[0], dy = q[1] - p[1]; while (dx) { seq.push(dx > 0 ? 'right' : 'left'); dx -= Math.sign(dx); } while (dy) { seq.push(dy > 0 ? 'down' : 'up'); dy -= Math.sign(dy); } seq.push(NEED[m[q[1]][q[0]]]); p = q; } return seq; };
  const rowsO = [...new Set(tg.map(q => q[1]))]; const snake = rowsO.flatMap((r, i) => tg.filter(q => q[1] === r).sort((a, b) => (a[0] - b[0]) * (i % 2 ? -1 : 1)));
  const colsO = [...new Set(tg.map(q => q[0]))].sort((a, b) => a - b); const vsnake = colsO.flatMap((c, i) => tg.filter(q => q[0] === c).sort((a, b) => (a[1] - b[1]) * (i % 2 ? -1 : 1)));
  const nn = []; { let p = st; const left = [...tg]; while (left.length) { left.sort((a, b) => Math.abs(a[0] - p[0]) + Math.abs(a[1] - p[1]) - Math.abs(b[0] - p[0]) - Math.abs(b[1] - p[1])); p = left.shift(); nn.push(p); } }
  return { m, seqs: [snake, [...snake].reverse(), vsnake, [...vsnake].reverse(), nn].map(tour) };
}, { acts: [...MOVES, 'kr', 'mv', 'sr'], maxD: 48, nest: true, cap: 26 });

// Çatlak Buz: buz yolu (kendini kesmeyen yürüyüş) + balıklar + iglo; geri kalan su ya da fazladan buz
MK.catlak = () => build('catlak', G16([
  ['İlk Balık', { n: [4, 6], f: 1, ex: 0 }], ['İki Balık', { n: [6, 8], f: 2, ex: 1 }], ['Yolu Çiz', { n: [7, 9], f: 2, ex: 2 }], ['Dolambaç', { n: [9, 11], f: 2, ex: 2 }],
  ['Üç Balık', { n: [9, 12], f: 3, ex: 2 }], ['Geri Dönüş Yok', { n: [10, 12], f: 3, ex: 3 }], ['Kayalı Göl', { n: [10, 13], f: 3, ex: 3, rock: 2 }], ['Büyük Göl', { n: [12, 15], f: 3, ex: 4 }],
  ['Dört Balık', { n: [12, 15], f: 4, ex: 3 }], ['Uzun Yolculuk', { n: [14, 17], f: 3, ex: 4 }], ['Bir Kez', { n: [14, 17], f: 4, ex: 5 }], ['Dar Buz', { n: [15, 18], f: 4, ex: 2 }],
  ['Zor Göl', { n: [16, 19], f: 4, ex: 6 }], ['Beş Balık', { n: [16, 20], f: 5, ex: 4 }], ['Büyük Yolculuk', { n: [18, 22], f: 5, ex: 5 }], ['Usta Penguen', { n: [20, 24], f: 5, ex: 6 }]
], a => a[1]), (grp) => {
  const m = blank('~'), n = ri(...grp.n); let p = [ri(0, W - 1), ri(0, H - 1)]; const pts = [p];
  for (let t = 0; t < 200 && pts.length < n; t++) { const d = pick(MOVES), q = add(p, D[d]); if (!inb(...q) || pts.some(x => eq(x, q))) continue; pts.push(q); p = q; }
  if (pts.length < n) return null;
  pts.forEach(q => put(m, q, '.')); put(m, pts[0], 'R'); put(m, pts[pts.length - 1], 'G');
  shuffle(pts.slice(1, -1)).slice(0, grp.f).forEach(q => put(m, q, 'F'));
  for (let i = 0; i < grp.ex; i++) { const c = shuffle(pts).find(q => MOVES.some(d => { const z = add(q, D[d]); return inb(...z) && m[z[1]][z[0]] === '~'; })); if (!c) break; const d = pick(MOVES), z = add(c, D[d]); if (inb(...z) && m[z[1]][z[0]] === '~') put(m, z, '.'); }
  for (let i = 0; i < (grp.rock || 0); i++) { const z = randFree(m); if (z) put(m, z, '#'); }
  return { m };
}, { acts: MOVES, maxD: 30, accept: (p, grp) => p.raw >= grp.n[0] - 2 });

// Nilüfer Zıplama: kurbağa yolu (yürü / zıpla), sinekler
MK.nilufer = () => build('nilufer', G16([
  ['İlk Zıplama', { j: 1, w: [0, 1], f: 1 }], ['İki Sinek', { j: 1, w: [1, 2], f: 2 }], ['Yukarı Aşağı', { j: 2, w: [0, 1], f: 2, v: 1 }], ['Göl Büyüyor', { j: 2, w: [1, 2], f: 2 }],
  ['Üç Sinek', { j: 2, w: [1, 2], f: 3 }], ['Nilüferler', { j: 3, w: [0, 1], f: 2 }], ['Taşlı Göl', { j: 2, w: [1, 2], f: 3, rock: 2 }], ['Uzun Göl', { j: 3, w: [1, 2], f: 3 }],
  ['Dört Sinek', { j: 3, w: [1, 2], f: 4 }], ['Karışık Göl', { j: 3, w: [0, 2], f: 3, side: 2 }], ['Zıpla Yürü', { j: 4, w: [1, 1], f: 3 }], ['Büyük Göl', { j: 4, w: [0, 2], f: 4, side: 2 }],
  ['Beş Sinek', { j: 4, w: [1, 2], f: 5 }], ['Dev Göl', { j: 5, w: [0, 1], f: 4 }], ['Bataklık', { j: 4, w: [1, 2], f: 4, side: 3, rock: 2 }], ['Usta Kurbağa', { j: 5, w: [1, 2], f: 5, side: 2 }]
], a => a[1]), (grp) => {
  const m = blank('~'); let p = [ri(0, W - 1), ri(0, H - 1)]; const land = [p]; put(m, p, '.'); let d = grp.v ? pick(['up', 'down']) : pick(MOVES);
  for (let j = 0; j < grp.j; j++) {
    if (rnd() < .5) d = pick(MOVES); const nw = ri(...grp.w);
    const ws = Math.max(1, nw); for (let s = 0; s < ws; s++) { const q = add(p, D[d]); if (!inb(...q) || m[q[1]][q[0]] !== '~' && !land.some(x => eq(x, q))) return null; if (land.some(x => eq(x, q))) return null; put(m, q, '.'); land.push(q); p = q; }
    const w = add(p, D[d]), q = add(w, D[d]); if (!inb(...q) || m[w[1]][w[0]] !== '~' || m[q[1]][q[0]] !== '~') return null; put(m, q, '.'); land.push(q); p = q;
  }
  for (let s = 0; s < (grp.side || 0); s++) { const c = pick(land), z = add(c, D[pick(MOVES)]); if (inb(...z) && m[z[1]][z[0]] === '~') { put(m, z, '.'); land.push(z); } }
  put(m, land[0], 'R'); shuffle(land.slice(1)).slice(0, grp.f).forEach(q => put(m, q, 'F'));
  for (let i = 0; i < (grp.rock || 0); i++) { const z = randFree(m); if (z) put(m, z, '#'); }
  if (land.slice(1).filter(q => m[q[1]][q[0]] === 'F').length < grp.f) return null;
  return { m };
}, { acts: [...MOVES, 'jump'], maxD: 30, accept: (p) => p.prog.flat(9).includes('jump') || JSON.stringify(p.prog).includes('jump') });

// Lav Mağarası
MK.lav = () => build('lav', G16([
  ['Sıcak Taş', { k: 1, lava: [3, 5] }], ['İki Kristal', { k: 2, lava: [4, 6] }], ['Lav Nehri', { k: 2, river: 1 }], ['Dar Yol', { k: 2, lava: [8, 11] }],
  ['Üç Kristal', { k: 3, lava: [6, 9] }], ['Lav Gölü', { k: 3, lava: [10, 13] }], ['Kayalar', { k: 3, lava: [7, 9], rock: 4 }], ['Uzun Mağara', { k: 3, river: 2 }],
  ['Dört Kristal', { k: 4, lava: [8, 11] }], ['Lav Labirenti', { k: 3, lava: [13, 16] }], ['Derin Mağara', { k: 4, lava: [11, 14], rock: 3 }], ['Sıcak Yol', { k: 4, river: 2, lava: [3, 5] }],
  ['Beş Kristal', { k: 5, lava: [9, 12] }], ['Büyük Mağara', { k: 5, lava: [12, 15], rock: 2 }], ['Volkan', { k: 5, lava: [15, 18] }], ['Usta Kaşif', { k: 6, lava: [13, 17], rock: 2 }]
], a => a[1]), (grp) => {
  const m = blank();
  for (let r = 0; r < (grp.river || 0); r++) { const vert = rnd() < .5, at = vert ? ri(2, W - 3) : ri(1, H - 2), gap = ri(0, (vert ? H : W) - 1); for (let i = 0; i < (vert ? H : W); i++) if (i !== gap) put(m, vert ? [at, i] : [i, at], '~'); }
  for (let i = 0; i < (grp.lava ? ri(...grp.lava) : 0); i++) { const z = randFree(m); if (z) put(m, z, '~'); }
  rocks(m, grp.rock || 0); const st = randFree(m), g = randFree(m, [st]); if (!st || !g) return null; put(m, st, 'R'); put(m, g, 'G');
  for (let i = 0; i < grp.k; i++) { const z = randFree(m); if (!z) return null; put(m, z, 'K'); }
  return { m };
}, { acts: [...MOVES, 'take'], maxD: 40, cap: 22 });

// Yürüyen Bant
MK.bant = () => build('bant', G16([
  ['İlk Bant', { b: 1, s: 1 }], ['İleri Atış', { b: 1, s: 1, len: [3, 5] }], ['İki Yıldız', { b: 2, s: 2 }], ['Karşı Karşıya', { b: 2, s: 2, opp: 1 }],
  ['Uzun Bant', { b: 2, s: 2, len: [4, 6] }], ['Üç Yıldız', { b: 2, s: 3 }], ['Bant Labirenti', { b: 3, s: 2, rock: 3 }], ['Kutular', { b: 2, s: 3, rock: 5 }],
  ['Dönen Bantlar', { b: 3, s: 3, turn: 1 }], ['Dört Yıldız', { b: 3, s: 4 }], ['Büyük Fabrika', { b: 4, s: 3, rock: 3 }], ['Kısayol', { b: 3, s: 3, len: [4, 6] }],
  ['Karışık Bantlar', { b: 4, s: 4, turn: 1 }], ['Beş Yıldız', { b: 4, s: 5 }], ['Dev Fabrika', { b: 5, s: 4, rock: 4 }], ['Usta İşçi', { b: 5, s: 5, turn: 1, rock: 3 }]
], a => a[1]), (grp) => {
  const m = blank(), AR = { right: '>', left: '<', up: '^', down: 'v' };
  for (let i = 0; i < grp.b; i++) {
    let p = randFree(m); if (!p) return null; let d = pick(MOVES); const len = ri(...(grp.len || [2, 4]));
    for (let s = 0; s < len; s++) { if (!free(m, p)) break; put(m, p, AR[d]); if (grp.turn && s === Math.floor(len / 2) && rnd() < .6) d = pick(MOVES.filter(x => x !== OPP[d])); p = add(p, D[d]); }
  }
  rocks(m, grp.rock || 0); const st = randFree(m), g = randFree(m, [st]); if (!st || !g) return null; put(m, st, 'R'); put(m, g, 'G');
  for (let i = 0; i < grp.s; i++) { const z = randFree(m); if (!z) return null; put(m, z, 'S'); }
  return { m };
}, { acts: MOVES, maxD: 30, cap: 18, accept: (p, grp, m, L) => { // bant gerçekten işe karışmalı
  const rows = rowsOf(m.m).map(r => r.replace(/[<>^v]/g, '.')); const g = G.bant, L2 = g.parse(['', rows, 0]); const s2 = solve(g, L2, MOVES, 30); return !s2 || s2[0].length !== p.raw; } });

// ================= Sıralama ve Plan =================
MK.dondurma = () => build('dondurma', G16([
  ['İlk Top', { n: 2 }], ['İki Top', { n: 2, far: 1 }], ['Sıraya Dikkat', { n: 2, trap: 1 }], ['Üç Top', { n: 3 }], ['Buz Kalıpları', { n: 3, rock: 3 }], ['Uzak Toplar', { n: 3, trap: 1 }], ['Dört Top', { n: 4 }], ['Karışık Dükkan', { n: 4, rock: 2 }],
  ['Zor Sıra', { n: 4, trap: 1 }], ['Büyük Kule', { n: 4, rock: 4 }], ['Uzun Yol', { n: 4, trap: 1, rock: 2 }], ['Dört Top Buzlar', { n: 4, rock: 5 }], ['Dev Kule', { n: 4, trap: 1, rock: 3 }], ['Karışık Sipariş', { n: 4, trap: 1, rock: 4 }], ['Büyük Dükkan', { n: 4, trap: 1, rock: 5 }], ['Usta Dondurmacı', { n: 4, trap: 1, rock: 6 }]
], a => a[1]), (grp) => {
  const m = blank(); rocks(m, grp.rock || 0); const st = randFree(m), g = randFree(m, [st]); if (!st || !g) return null; put(m, st, 'R'); put(m, g, 'G');
  for (let i = 1; i <= grp.n; i++) { const z = randFree(m); if (!z) return null; put(m, z, String(i)); }
  return { m };
}, { acts: [...MOVES, 'take'], maxD: 40, cap: 22, accept: (p, grp, m) => { if (!grp.trap) return true; const rows = rowsOf(m.m); const sp = Object.assign({}, G.dondurma.sp, { ordered: 0 }), g2 = G.__mk(sp), L2 = g2.parse(['', rows, 0]); const s2 = solve(g2, L2, [...MOVES, 'take'], 40); return s2 && s2[0].length < p.raw; } });

MK.kurtar = () => build('kurtar', G16([
  ['İlk Kurtarma', { n: 1, r: 2 }], ['Biraz Uzak', { n: 1, r: 4 }], ['İki Hayvan', { n: 2, r: 2 }], ['Ağaçlar', { n: 2, r: 2, rock: 3 }], ['İki Uzak Hayvan', { n: 2, r: 3 }], ['Hangisi Önce', { n: 2, r: 3, rock: 2 }], ['Üç Hayvan', { n: 3, r: 2 }], ['Büyük Park', { n: 2, r: 4, rock: 3 }],
  ['Dolambaç', { n: 2, r: 3, rock: 6 }], ['Üç Hayvan Daha', { n: 3, r: 2, rock: 2 }], ['Uzun Yolculuk', { n: 2, r: 5 }], ['Kalabalık Park', { n: 3, r: 3 }], ['Orman', { n: 3, r: 2, rock: 5 }], ['Büyük Kurtarma', { n: 3, r: 3, rock: 3 }], ['Zor Yol', { n: 3, r: 3, rock: 6 }], ['Usta Kurtarıcı', { n: 4, r: 2, rock: 3 }]
], a => a[1]), (grp) => {
  const m = blank(); const h = [ri(1, W - 2), ri(1, H - 2)]; put(m, h, 'H'); rocks(m, grp.rock || 0);
  const near = (r) => { for (let t = 0; t < 60; t++) { const z = randFree(m); if (z && Math.abs(z[0] - h[0]) + Math.abs(z[1] - h[1]) <= r) return z; } return null; };
  const st = near(2); if (!st) return null; put(m, st, 'R');
  for (let i = 0; i < grp.n; i++) { const z = near(grp.r); if (!z) return null; put(m, z, pick(['a', 'b', 'c'])); }
  return { m };
}, { acts: [...MOVES, 'take', 'drop'], maxD: 44, tries: 800 });

// ================= Örüntü =================
const CPAT = ['rb', 'rby', 'rrb', 'rbb', 'byy', 'rbyb', 'rrbb', 'rbyy', 'ryb', 'bbyr', 'rbrby', 'rrbyy'];
const NEED = { r: 'kr', b: 'mv', y: 'sr' };
MK.boncuk = () => build('boncuk', G16([
  ['İki Renk', { p: [0], sh: 'row' }], ['Üç Renk', { p: [1, 8], sh: 'row' }], ['İki Bir', { p: [2, 3, 4], sh: 'row' }], ['Aşağı İnen', { p: [0, 1, 2], sh: 'col' }],
  ['Uzun Kolye', { p: [0, 1, 2, 3], sh: 'L' }], ['Dörtlü Desen', { p: [5, 6, 7], sh: 'row' }], ['Köşeli Kolye', { p: [1, 2, 3], sh: 'L' }], ['Karışık Renkler', { p: [4, 8, 9], sh: 'L' }],
  ['İki Kolye', { p: [0, 1, 2, 3], sh: 'two' }], ['Zor Desen', { p: [5, 6, 7, 9], sh: 'L' }], ['Uzun ve Zor', { p: [5, 6, 7, 9], sh: 'U' }], ['Büyük Kolye', { p: [1, 2, 3, 4, 8], sh: 'U' }],
  ['Beşli Desen', { p: [10, 11], sh: 'U' }], ['İki Zor Kolye', { p: [5, 6, 7, 9], sh: 'two' }], ['Dev Kolye', { p: [6, 7, 9, 10], sh: 'S' }], ['Usta Kuyumcu', { p: [9, 10, 11], sh: 'S' }]
], a => a[1]), (grp) => {
  const lines = [];
  if (grp.sh === 'two') { const a = ri(0, 1), b = ri(3, 5); lines.push(walk([0, a], Array(W - 1).fill('right')), walk([0, b], Array(W - 1).fill('right'))); }
  else {
    let seq; if (grp.sh === 'row') seq = Array(W - 1).fill('right'); else if (grp.sh === 'col') seq = Array(H - 1).fill('down');
    else if (grp.sh === 'L') seq = [...Array(ri(5, 7)).fill('right'), ...Array(ri(3, 5)).fill('down')];
    else if (grp.sh === 'U') seq = [...Array(ri(2, 4)).fill('down'), ...Array(ri(5, 7)).fill('right'), ...Array(ri(2, 4)).fill('up')];
    else seq = [...Array(7).fill('right'), 'down', 'down', ...Array(ri(4, 7)).fill('left')];
    const s = shift(walk([0, 0], seq), seq); if (!s) return null; lines.push(s.pts);
  }
  const m = blank(), need = {}, zone = [];
  for (const pts of lines) {
    if (pts.length < 6 || !pts.every(p => inb(...p))) return null;
    const pat = CPAT[pick(grp.p)], P = pat.length, show = Math.min(pts.length - 2, P * 2 + ri(0, 1));
    if (pts.length - show < 2) return null;
    pts.forEach((p, i) => { const c = pat[i % P]; zone.push(p); if (i < show) put(m, p, c); else { put(m, p, 'x'); need[k(p)] = { [NEED[c]]: 1 }; } });
  }
  const st = randFree(m); if (!st) return null; put(m, st, 'R');
  return { m, ex: { need, zone } };
}, { acts: [...MOVES, 'kr', 'mv', 'sr'], maxD: 44, nest: true, cap: 24 });

const FPAT = { rows: (c, r, n) => r % n, cols: (c, r, n) => c % n, chk: (c, r, n) => (c + r) % n, diag: (c, r, n) => (c + n - r % n) % n, shift: (c, r, n) => (c + 2 * r) % n };
MK.fayans = () => build('fayans', G16([
  ['Satır Satır', { f: ['rows'], n: [2], w: [3, 4], h: [3, 3] }], ['Satranç', { f: ['chk'], n: [2], w: [3, 4], h: [3, 3] }], ['Çizgili Duvar', { f: ['rows'], n: [2, 3], w: [4, 5], h: [3, 4] }], ['Dikey Çizgiler', { f: ['cols'], n: [2], w: [4, 5], h: [3, 3] }],
  ['Üç Renk', { f: ['cols', 'rows'], n: [3], w: [3, 5], h: [3, 4] }], ['Büyük Duvar', { f: ['chk', 'rows'], n: [2], w: [5, 6], h: [3, 4] }], ['Çapraz Desen', { f: ['diag'], n: [3], w: [3, 4], h: [3, 4] }], ['Kayan Desen', { f: ['chk'], n: [3], w: [4, 5], h: [3, 4] }],
  ['Geniş Zemin', { f: ['chk', 'cols'], n: [2], w: [5, 6], h: [4, 4] }], ['Karışık Desen', { f: ['diag', 'chk'], n: [3], w: [4, 5], h: [3, 4] }], ['Üç Renkli Satranç', { f: ['chk'], n: [3], w: [5, 6], h: [4, 4] }], ['Büyük Zemin', { f: ['rows', 'cols', 'chk'], n: [2, 3], w: [5, 6], h: [4, 5] }],
  ['Zor Desen', { f: ['shift', 'diag'], n: [3], w: [4, 5], h: [4, 4] }], ['Dev Duvar', { f: ['chk', 'diag'], n: [2, 3], w: [6, 7], h: [4, 5] }], ['Saray Zemini', { f: ['shift', 'diag', 'chk'], n: [3], w: [5, 6], h: [4, 5] }], ['Usta Fayansçı', { f: ['shift', 'diag'], n: [3], w: [6, 7], h: [4, 5] }]
], a => a[1]), (grp) => {
  const w = ri(...grp.w), h = ri(...grp.h), n = pick(grp.n), f = FPAT[pick(grp.f)], cols = shuffle(['r', 'b', 'y']).slice(0, n);
  const ox = ri(0, W - w), oy = ri(0, H - h), m = blank(), need = {}, zone = [];
  const total = w * h, given = Math.max(n * 2 + 1, Math.ceil(total * (.5 + rnd() * .15)));
  let i = 0; for (let r = 0; r < h; r++) for (let c = 0; c < w; c++, i++) { const ch = cols[f(c, r, n)], p = [ox + c, oy + r]; zone.push(p); if (i < given) put(m, p, ch); else { put(m, p, 'x'); need[k(p)] = { [NEED[ch]]: 1 }; } }
  const nt = Object.keys(need).length; if (nt < 2 || nt > 12) return null;
  const st = randFree(m); if (!st) return null; put(m, st, 'R');
  const tg = Object.keys(need).map(s => s.split(',').map(Number)), col = q => need[k(q)];
  const tour = order => { const seq = []; let p = st; for (const q of order) { let dx = q[0] - p[0], dy = q[1] - p[1]; while (dx) { seq.push(dx > 0 ? 'right' : 'left'); dx -= Math.sign(dx); } while (dy) { seq.push(dy > 0 ? 'down' : 'up'); dy -= Math.sign(dy); } seq.push(Object.keys(col(q))[0]); p = q; } return seq; };
  const rowsO = [...new Set(tg.map(q => q[1]))].sort((a, b) => a - b), snake = rowsO.flatMap((r, i) => tg.filter(q => q[1] === r).sort((a, b) => (a[0] - b[0]) * (i % 2 ? -1 : 1)));
  const snake2 = rowsO.flatMap((r, i) => tg.filter(q => q[1] === r).sort((a, b) => (a[0] - b[0]) * (i % 2 ? 1 : -1)));
  const colsO = [...new Set(tg.map(q => q[0]))].sort((a, b) => a - b), vs = colsO.flatMap((c, i) => tg.filter(q => q[0] === c).sort((a, b) => (a[1] - b[1]) * (i % 2 ? -1 : 1)));
  return { m, ex: { need, zone }, seqs: [snake, snake2, [...snake].reverse(), vs, [...vs].reverse()].map(tour) };
}, { acts: [...MOVES, 'kr', 'mv', 'sr'], maxD: 50, nest: true });

const KMOT = [['right'], ['right', 'up'], ['right', 'down'], ['right', 'right', 'up'], ['right', 'right', 'down'], ['up', 'right'], ['right', 'up', 'right', 'down'], ['right', 'down', 'right', 'up'], ['up', 'right', 'right'], ['right', 'up', 'up', 'right', 'down', 'down'], ['down', 'right', 'right', 'up'], ['right', 'down', 'down', 'right', 'up', 'up']];
MK.kopru = () => build('kopru', G16([
  ['Taş Taş', { mo: [1, 2], vis: 2 }], ['Merdiven', { mo: [1, 2, 5], vis: 2 }], ['İki İleri', { mo: [3, 4], vis: 2 }], ['Uzun Köprü', { mo: [1, 2, 3, 4], vis: 2 }],
  ['Aşağı İnen', { mo: [2, 4], vis: 2 }], ['Zikzak', { mo: [6, 7], vis: 1.5 }], ['Daha Çok Sis', { mo: [1, 2, 3, 4], vis: 1.5 }], ['Büyük Merdiven', { mo: [3, 4, 8], vis: 1.5 }],
  ['Üçlü Desen', { mo: [3, 4, 5, 8], vis: 1.5 }], ['Sisli Nehir', { mo: [6, 7], vis: 1.5 }], ['Uzun ve Sisli', { mo: [3, 4, 8], vis: 1.3 }], ['Karışık', { mo: [6, 7, 10], vis: 1.5 }],
  ['Dörtlü Desen', { mo: [6, 7, 10], vis: 1.3 }], ['Koyu Sis', { mo: [3, 4, 8, 10], vis: 1.2 }], ['Dev Köprü', { mo: [9, 11], vis: 1.2 }], ['Usta Yolcu', { mo: [6, 7, 9, 10, 11], vis: 1.2 }]
], a => a[1]), (grp) => {
  const mo = KMOT[pick(grp.mo)]; let pts = null, seq;
  for (let reps = 8; reps >= 2 && !pts; reps--) { seq = []; for (let i = 0; i < reps; i++) seq.push(...mo); const q = walk([0, 0], seq); const xs = q.map(p => p[0]), ys = q.map(p => p[1]); if (Math.max(...xs) - Math.min(...xs) < W && Math.max(...ys) - Math.min(...ys) < H && seq.length >= 6 && selfAvoid(q)) pts = q; }
  if (!pts) return null;
  const ox = ri(0, W - 1 - Math.max(...pts.map(p => p[0]))), ys = pts.map(p => p[1]), dy = ri(0, H - 1 - (Math.max(...ys) - Math.min(...ys))) - Math.min(...ys); pts = pts.map(([c, r]) => [c + ox, r + dy]);
  const vis = Math.ceil(mo.length * grp.vis) + 1; if (vis >= pts.length - 2) return null;
  const fogX = pts[vis][0]; const m = blank('~');
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (c > fogX) m[r][c] = 'w';
  pts.forEach(([c, r], i) => put(m, [c, r], c > fogX ? 't' : 's'));
  put(m, pts[0], 'R'); put(m, pts[pts.length - 1], 'G');
  if (pts.slice(0, vis + 1).length < mo.length * 1.2) return null;
  return { m, seq };
}, { acts: MOVES, cap: 14 });

const HPAT = [[1, 2], [1, 2, 3], [2, 1], [1, 1, 2], [3, 2, 1], [1, 3], [1, 2, 2], [2, 3], [1, 2, 3, 4], [3, 1, 2], [4, 3, 2, 1], [1, 2, 3, 2]];
MK.kale = () => build('kale', G16([
  ['Alçak Yüksek', { p: [0, 2], t: 1 }], ['Büyüyen', { p: [1], t: 1 }], ['Bir Bir İki', { p: [3, 0], t: 1 }], ['İki Boş', { p: [0, 1, 2], t: 2 }],
  ['Küçülen', { p: [4], t: 1 }], ['Üçlü Desen', { p: [1, 4, 6], t: 2 }], ['Uzun Duvar', { p: [0, 2, 3, 5], t: 2, gap: 1 }], ['Dik Duvar', { p: [0, 1, 2], t: 2, vert: 1 }],
  ['Karışık', { p: [5, 6, 7], t: 2 }], ['Büyük Kuleler', { p: [8, 10], t: 1 }], ['İki Duvar', { p: [0, 1, 2, 3], t: 1, two: 1 }], ['Zor Desen', { p: [9, 11], t: 2 }],
  ['Dev Kuleler', { p: [8, 10, 11], t: 2 }], ['Uzun ve Zor', { p: [6, 9, 11], t: 3, gap: 1 }], ['Büyük Kale', { p: [5, 6, 7, 9], t: 2, two: 1 }], ['Usta Mimar', { p: [8, 9, 10, 11], t: 3 }]
], a => a[1]), (grp) => {
  const m = blank(), need = {}, lines = grp.two ? 2 : 1, used = [];
  for (let l = 0; l < lines; l++) {
    const pat = HPAT[pick(grp.p)], P = pat.length, step = grp.gap ? 2 : 1, len = grp.vert ? H : W, show = Math.min(P * 2, Math.floor((len - 1) / step) + 1 - grp.t), tot = show + grp.t;
    if (show < P + 1 || (tot - 1) * step + 1 > len) return null;
    let ln; for (let t = 0; t < 20; t++) { ln = ri(0, (grp.vert ? W : H) - 1); if (!used.some(u => Math.abs(u - ln) < 2)) break; } used.push(ln);
    const o = ri(0, len - ((tot - 1) * step + 1));
    for (let i = 0; i < tot; i++) { const q = o + i * step, p = grp.vert ? [ln, q] : [q, ln], h = pat[i % P]; if (i < show) put(m, p, String(h)); else { put(m, p, 'x'); need[k(p)] = { put: h }; } }
  }
  const st = randFree(m); if (!st) return null; put(m, st, 'R');
  return { m, ex: { need } };
}, { acts: [...MOVES, 'put'], maxD: 40, cap: 18 });

const YPAT = [(c, r) => (c + r) % 2 === 0, (c, r) => c % 2 === 0, (c, r) => r % 2 === 0 && c % 2 === 0, (c, r) => (c - r + 9) % 3 === 0, (c, r) => (c + r) % 3 === 0, (c, r) => c % 3 === 0, (c, r) => (c + 2 * r) % 4 === 0, (c, r) => r % 2 ? c % 2 === 1 : c % 3 === 0, (c, r) => (c + r) % 4 < 2];
MK.ydesen = () => build('ydesen', G16([
  ['İlk Desen', { f: [1], rows: [3, 3], g: 2 }], ['Çapraz', { f: [0], rows: [3, 3], g: 2 }], ['Satır Satır', { f: [2, 1], rows: [4, 4], g: 2 }], ['Kayan', { f: [3], rows: [3, 4], g: 2 }],
  ['Büyük Gök', { f: [0, 1], rows: [4, 5], g: 2 }], ['İki Satır', { f: [2, 5], rows: [4, 5], g: 2 }], ['Dama', { f: [0], rows: [4, 5], g: 3 }], ['Karışık', { f: [3, 4], rows: [4, 4], g: 2 }],
  ['Üçlü', { f: [4, 5], rows: [4, 5], g: 2 }], ['Geniş Gök', { f: [0, 3, 4], rows: [5, 6], g: 3 }], ['Zor Desen', { f: [6], rows: [4, 5], g: 2 }], ['Uzun Desen', { f: [3, 4, 6], rows: [5, 6], g: 3 }],
  ['Yıldız Kümesi', { f: [7], rows: [4, 5], g: 2 }], ['Samanyolu', { f: [8], rows: [4, 5], g: 2 }], ['Büyük Gece', { f: [6, 7, 8], rows: [5, 6], g: 3 }], ['Usta Astronom', { f: [6, 7, 8], rows: [6, 6], g: 3 }]
], a => a[1]), (grp) => {
  const f = YPAT[pick(grp.f)], h = ri(...grp.rows), w = ri(5, W), ox = ri(0, W - w), oy = ri(0, H - h), sx = ri(0, 3), sy = ri(0, 3), m = blank(), zone = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const p = [ox + c, oy + r], on = f(c + sx, r + sy); if (r < grp.g) { if (on) put(m, p, 'f'); } else { zone.push(p); if (on) put(m, p, 'o'); } }
  const nt = zone.filter(p => m[p[1]][p[0]] === 'o').length; if (nt < 2 || nt > 9) return null;
  const st = randFree(m, zone); if (!st) return null; put(m, st, 'R');
  return { m, ex: { zone } };
}, { acts: [...MOVES, 'put'], maxD: 44, nest: true, cap: 24 });

const EPAT = [[1, 2, 3, 4, 5, 6], [1, 2, 1, 2, 1, 2], [2, 4, 6], [5, 4, 3, 2, 1], [1, 3, 1, 3, 1, 3], [1, 1, 2, 2, 3, 3], [2, 1, 2, 1, 2, 1], [3, 1, 3, 1, 3, 1], [1, 2, 3, 1, 2, 3], [6, 5, 4, 3, 2, 1], [1, 3, 5], [2, 3, 4, 5, 6]];
MK.elmaorn = () => build('elmaorn', G16([
  ['Birer Artan', { p: [0], show: [3, 3], t: 1 }], ['Bir İki', { p: [1, 6], show: [4, 4], t: 1 }], ['İki Boş', { p: [0, 1], show: [3, 4], t: 2 }], ['Bir Az Bir Çok', { p: [4, 7], show: [4, 4], t: 1 }],
  ['Azalan', { p: [3, 9], show: [3, 3], t: 1 }], ['İkişer', { p: [2, 10], show: [2, 2], t: 1 }], ['Uzun Sıra', { p: [0, 11], show: [3, 4], t: 2, gap: 1 }], ['Dik Sıra', { p: [0, 1, 3], show: [3, 3], t: 2, vert: 1 }],
  ['Karışık', { p: [5, 8], show: [4, 4], t: 2 }], ['Üç Boş', { p: [0, 1, 6], show: [3, 4], t: 3 }], ['Zor Desen', { p: [5, 8], show: [4, 5], t: 2 }], ['İki Sıra', { p: [0, 1, 4], show: [3, 4], t: 1, two: 1 }],
  ['Büyük Sayılar', { p: [9, 11], show: [3, 3], t: 2 }], ['Uzun ve Zor', { p: [5, 8, 7], show: [4, 5], t: 2 }], ['Büyük Pazar', { p: [2, 3, 10, 11], show: [2, 3], t: 2, two: 1 }], ['Usta Manav', { p: [5, 8, 9, 11], show: [3, 4], t: 3 }]
], a => a[1]), (grp) => {
  const m = blank(), need = {}, lines = grp.two ? 2 : 1, used = [];
  for (let l = 0; l < lines; l++) {
    const pat = EPAT[pick(grp.p)], show = ri(...grp.show), tot = show + grp.t; if (tot > pat.length) return null;
    const step = grp.gap ? 2 : 1, len = grp.vert ? H : W; if ((tot - 1) * step + 1 > len) return null;
    let ln; for (let t = 0; t < 20; t++) { ln = ri(0, (grp.vert ? W : H) - 1); if (!used.some(u => Math.abs(u - ln) < 2)) break; } used.push(ln);
    const o = ri(0, len - ((tot - 1) * step + 1));
    for (let i = 0; i < tot; i++) { const q = o + i * step, p = grp.vert ? [ln, q] : [q, ln], h = pat[i]; if (i < show) put(m, p, String(h)); else { put(m, p, 'x'); need[k(p)] = { put: h }; } }
  }
  const st = randFree(m); if (!st) return null; put(m, st, 'R');
  return { m, ex: { need } };
}, { acts: [...MOVES, 'put'], maxD: 44, cap: 20 });

const APAT = ['kd', 'kdt', 'kkd', 'kdd', 'ktd', 'kktt', 'kdtt', 'ktkd'];
MK.hsira = () => build('hsira', G16([
  ['Kedi Köpek', { p: [0], t: 1 }], ['Üç Hayvan', { p: [1], t: 1 }], ['İki Kedi', { p: [2, 3], t: 1 }], ['İki Yer Boş', { p: [0, 1], t: 2 }], ['Uzun Sıra', { p: [0, 2, 3], t: 2 }], ['Karışık Sıra', { p: [1, 4], t: 2 }], ['Uzak Ağıllar', { p: [0, 1, 2], t: 2, far: 1 }], ['Üç Yer Boş', { p: [0, 1], t: 3 }],
  ['Dik Sıra', { p: [0, 1, 2], t: 2, vert: 1 }], ['Zor Sıra', { p: [3, 4], t: 3 }], ['Büyük Çiftlik', { p: [1, 4], t: 3, far: 1 }], ['Dörtlü Desen', { p: [5, 6, 7], t: 2 }], ['Uzun Yol', { p: [5, 6], t: 3, far: 1 }], ['Kalabalık', { p: [6, 7], t: 3 }], ['Dev Çiftlik', { p: [5, 6, 7], t: 3, vert: 1 }], ['Usta Çoban', { p: [5, 6, 7], t: 4 }]
], a => a[1]), (grp) => {
  const pat = APAT[pick(grp.p)], P = pat.length, show = Math.min(P * 2, (grp.vert ? H : W) - grp.t), tot = show + grp.t, len = grp.vert ? H : W; if (tot > len || show < P + 1) return null;
  const m = blank(), slot = {}, ln = ri(0, (grp.vert ? W : H) - 1), o = ri(0, len - tot);
  for (let i = 0; i < tot; i++) { const q = o + i, p = grp.vert ? [ln, q] : [q, ln], a = pat[i % P]; if (i < show) put(m, p, a); else { put(m, p, 'x'); slot[k(p)] = a; } }
  const kinds = [...new Set(pat)]; for (const a of kinds) { let z; for (let t = 0; t < 40; t++) { z = randFree(m); if (z && (grp.vert ? Math.abs(z[0] - ln) : Math.abs(z[1] - ln)) >= (grp.far ? 3 : 2)) break; z = null; } if (!z) return null; put(m, z, a.toUpperCase()); }
  const st = randFree(m); if (!st) return null; put(m, st, 'R');
  return { m, ex: { slot } };
}, { acts: [...MOVES, 'take', 'drop'], maxD: 44, cap: 24 });

// ================= Tekrar =================
function shapePath(sh) { // kar benzeri şekiller → kareler + yol
  let pts, seq;
  if (sh === 'line') { const n = ri(5, 8); seq = Array(n - 1).fill('right'); }
  else if (sh === 'vline') { const n = ri(4, 6); seq = Array(n - 1).fill('down'); }
  else if (sh === 'L') seq = [...Array(ri(3, 6)).fill('right'), ...Array(ri(3, 5)).fill('down')];
  else if (sh === 'stair') { const n = ri(3, 5), s = ri(1, 2); seq = []; for (let i = 0; i < n; i++) seq.push(...Array(s).fill('right'), ...Array(s).fill('down')); }
  else if (sh === 'rect' || sh === 'vrect') { const w = ri(3, sh === 'rect' ? 8 : 4), h = ri(2, sh === 'rect' ? 4 : 6); return snakeRect(0, 0, w, h, sh === 'rect'); }
  else if (sh === 'frame') { const w = ri(4, 8), h = ri(3, 6); seq = [...Array(w - 1).fill('right'), ...Array(h - 1).fill('down'), ...Array(w - 1).fill('left'), ...Array(h - 2).fill('up')]; }
  else if (sh === 'zz') { const n = ri(3, 4); seq = []; for (let i = 0; i < n; i++) seq.push('right', 'right', i % 2 ? 'up' : 'down'); }
  return { pts: walk([0, 0], seq), seq };
}
function spaced(grp, ch, minT = 2) { // şekil üzerinde her "step" karede bir hedef
  const P0 = shapePath(pick(grp.sh)); const s = shift(P0.pts, P0.seq); if (!s) return null;
  const m = blank(), step = pick(grp.step || [1]), off = ri(0, step - 1); let n = 0; const tg = new Set();
  s.pts.forEach((p, i) => { if (i % step === off && i) { put(m, p, ch); n++; tg.add(i); } });
  if (n < minT) return null;
  put(m, s.pts[0], 'R'); rocks(m, grp.rock || 0, '#', s.pts);
  const last = Math.max(...tg), seq = []; for (let i = 1; i <= last; i++) { seq.push(s.seq[i - 1]); if (tg.has(i)) seq.push(...grp.acts8); }
  return { m, s, seq };
}
const SPG = n => G16(n, a => a[1]);
MK.domino = () => build('domino', SPG([
  ['İlk Dominolar', { sh: ['line'], step: [1] }], ['Arayla', { sh: ['line'], step: [2] }], ['Uzun Sıra', { sh: ['line'], step: [1, 2] }], ['Dik Sıra', { sh: ['vline'], step: [1, 2] }],
  ['İkişer Arayla', { sh: ['line'], step: [3] }], ['Köşeli Sıra', { sh: ['L'], step: [1, 2] }], ['İki Sıra', { sh: ['rect'], step: [1] }], ['Merdiven', { sh: ['stair'], step: [2] }],
  ['Uzun Köşe', { sh: ['L'], step: [2, 3] }], ['Üç Sıra', { sh: ['rect'], step: [2] }], ['Dolambaç', { sh: ['zz'], step: [3] }], ['Büyük Merdiven', { sh: ['stair'], step: [2, 4] }],
  ['Çerçeve', { sh: ['frame'], step: [1, 2] }], ['Dev Sıra', { sh: ['rect', 'vrect'], step: [2, 3] }], ['Karışık', { sh: ['frame', 'zz', 'stair'], step: [2, 3] }], ['Usta Dizici', { sh: ['rect', 'frame', 'vrect'], step: [2, 3], rock: 2 }]
]), (grp) => { const r = spaced(Object.assign({ acts8: ['put'] }, grp), 'o'); return r && { m: r.m, seq: r.seq }; }, { acts: [...MOVES, 'put'], maxD: 40, nest: true, cap: 16, accept: p => hasRep(p.prog) });

MK.fener = () => build('fener', SPG([
  ['İlk Fenerler', { sh: ['line'], step: [1] }], ['Arayla', { sh: ['line'], step: [2] }], ['Dik Sokak', { sh: ['vline'], step: [1, 2] }], ['Uzun Sokak', { sh: ['line'], step: [1, 2, 3] }],
  ['Köşe', { sh: ['L'], step: [1, 2] }], ['İki Sokak', { sh: ['rect'], step: [1] }], ['Merdiven', { sh: ['stair'], step: [2] }], ['Üçer Arayla', { sh: ['line', 'L'], step: [3] }],
  ['Üç Sokak', { sh: ['rect'], step: [2] }], ['Dolambaç', { sh: ['zz'], step: [3] }], ['Meydan', { sh: ['frame'], step: [1, 2] }], ['Büyük Merdiven', { sh: ['stair'], step: [2, 4] }],
  ['Dik Sokaklar', { sh: ['vrect'], step: [2] }], ['Büyük Mahalle', { sh: ['rect', 'vrect'], step: [2, 3] }], ['Şenlik', { sh: ['frame', 'zz', 'stair'], step: [2, 3] }], ['Usta Fenerci', { sh: ['rect', 'frame', 'vrect'], step: [2, 3], rock: 2 }]
]), (grp) => { const r = spaced(Object.assign({ acts8: ['light'] }, grp), 'o'); return r && { m: r.m, seq: r.seq }; }, { acts: [...MOVES, 'light'], maxD: 40, nest: true, cap: 16, accept: p => hasRep(p.prog) });

const TMOT = [['right'], ['right', 'up'], ['right', 'right'], ['down'], ['right', 'right', 'down'], ['right', 'down', 'right', 'up'], ['right', 'up', 'up'], ['up', 'up', 'right', 'right'], ['right', 'right', 'up', 'up', 'left']];
MK.tirtil = () => build('tirtil', SPG([
  ['İlk Yapraklar', { mo: [0], n: [3, 5] }], ['Uzun Sıra', { mo: [0, 3], n: [5, 7] }], ['Merdiven', { mo: [1], n: [3, 4] }], ['Dik Sıra', { mo: [3], n: [4, 5] }],
  ['İkişer Adım', { mo: [2], n: [3, 3] }], ['Zikzak', { mo: [5], n: [2, 3] }], ['Köşe', { mo: [0, 3], n: [3, 4], two: 1 }], ['Çiçekli Bahçe', { mo: [1, 2], n: [3, 3], rock: 4 }],
  ['Uzun Merdiven', { mo: [4], n: [2, 3] }], ['İki Desen', { mo: [1, 2, 4], n: [2, 3], two: 1 }], ['Büyük Bahçe', { mo: [5, 6], n: [2, 3], rock: 3 }], ['Üçlü Desen', { mo: [4, 6], n: [2, 3] }],
  ['Dolambaç', { mo: [7], n: [2, 2] }], ['Dev Bahçe', { mo: [5, 4, 6], n: [2, 3], two: 1 }], ['Karışık', { mo: [7, 8, 5], n: [2, 2], rock: 3 }], ['Usta Tırtıl', { mo: [5, 6, 7, 4], n: [2, 3], two: 1, rock: 2 }]
]), (grp) => {
  const seq = [], ends = [];
  const segs = grp.two ? 2 : 1; for (let s = 0; s < segs; s++) { const mo = TMOT[pick(grp.mo)], n = ri(...grp.n); for (let i = 0; i < n; i++) { seq.push(...mo); ends.push(seq.length); } }
  const P = shift(walk([0, 0], seq), seq); if (!P || !selfAvoid(P.pts)) return null;
  const m = blank(); ends.forEach(i => put(m, P.pts[i], 'L')); put(m, P.pts[0], 'R');
  const last = P.pts[P.pts.length - 1]; const gz = add(last, D[P.seq[P.seq.length - 1]]); if (!free(m, gz)) return null; put(m, gz, 'G');
  rocks(m, grp.rock || 0, '#', P.pts);
  return { m, seq: [...P.seq, P.seq[P.seq.length - 1]] };
}, { acts: MOVES, nest: true, cap: 16, accept: p => hasRep(p.prog) });

MK.ekim = () => build('ekim', SPG([
  ['İlk Tohumlar', { sh: ['line'], step: [1] }], ['Uzun Sıra', { sh: ['line'], step: [1, 2] }], ['Arayla', { sh: ['line'], step: [2] }], ['Dik Sıra', { sh: ['vline'], step: [1, 2] }],
  ['İki Sıra', { sh: ['rect'], step: [1] }], ['Merdiven', { sh: ['stair'], step: [2] }], ['Üç Sıra', { sh: ['rect'], step: [1, 2] }], ['İkişer Arayla', { sh: ['line', 'L'], step: [3] }],
  ['Büyük Tarla', { sh: ['rect'], step: [2] }], ['Dik Sıralar', { sh: ['vrect'], step: [1, 2] }], ['Köşeli Tarla', { sh: ['L', 'zz'], step: [2] }], ['Geniş Tarla', { sh: ['rect'], step: [2, 3] }],
  ['Dört Sıra', { sh: ['rect', 'vrect'], step: [2] }], ['Dev Tarla', { sh: ['rect', 'frame'], step: [2, 3] }], ['Karışık', { sh: ['frame', 'stair', 'zz'], step: [2] }], ['Usta Çiftçi', { sh: ['rect', 'vrect', 'frame'], step: [2, 3], rock: 2 }]
]), (grp) => { const r = spaced(Object.assign({ acts8: ['dig', 'put'] }, grp), 'o'); return r && { m: r.m, seq: r.seq }; }, { acts: [...MOVES, 'dig', 'put'], maxD: 44, nest: true, cap: 18, accept: p => hasRep(p.prog) });

// ================= Şart =================
// Ortak: yol kareleri (condPath), her karede bir şey olabilir; açık çözüm (yol boyunca) + şartlı genelleme
function condMaker(fill, actOf, tail) { // fill(i) → harf; actOf(ch) → eylem dizisi
  return (grp) => {
    const P = condPath(grp); if (!P) return null; const m = blank();
    P.pts.slice(1).forEach((p, i) => put(m, p, fill(i))); put(m, P.pts[0], 'R');
    const work = P.pts.map((p, i) => i && actOf(m[p[1]][p[0]]).length ? i : -1); const last = tail ? P.pts.length - 1 : Math.max(...work);
    if (work.filter(x => x > 0).length < 2) return null;
    const lastCh = m[P.pts[last][1]][P.pts[last][0]]; if (tail) put(m, P.pts[last], tail);
    const seq = []; for (let i = 1; i <= last; i++) { seq.push(P.seq[i - 1]); const ch = m[P.pts[i][1]][P.pts[i][0]]; seq.push(...actOf(ch)); }
    return { m, seq, full: P.seq.slice(0, last) };
  };
}
const LONGG = NAMES => G16(NAMES.map((n, i) => [n, [{ sh: 'row', n: [5, 6] }, { sh: 'row', n: [6, 7] }, { sh: 'col', n: [5, 6] }, { sh: 'row', n: [7, 8] },
  { sh: 'row', n: [8, 8] }, { sh: 'col', n: [6, 6] }, { sh: 'snake', n: [5, 6] }, { sh: 'row', n: [8, 8] },
  { sh: 'snake', n: [6, 7] }, { sh: 'vsnake', n: [2, 2], h: [5, 6] }, { sh: 'snake', n: [7, 8] }, { sh: 'snake', n: [6, 7] },
  { sh: 'snake', n: [7, 8] }, { sh: 'vsnake', n: [2, 2], h: [6, 6] }, { sh: 'snake', n: [8, 8] }, { sh: 'snake', n: [7, 8] }][i]]), a => a[1]);
const R3 = (a, b, c, pa = .45, pb = .3) => () => { const x = rnd(); return x < pa ? a : x < pa + pb ? b : c; };
MK.karanlik = () => build('karanlik', SART_G(['İlk Lambalar', 'Uzun Sokak', 'Yokuş', 'Sokak Boyu', 'İki Sokak', 'Geniş Mahalle', 'Dik Sokaklar', 'Uzun Mahalle', 'Üç Sokak', 'Sütun Sütun', 'Upuzun', 'Büyük Mahalle', 'Gece Yarısı', 'Dört Sokak', 'Büyük Şehir', 'Usta Lambacı']),
  condMaker(R3('o', 'O', 'O', .5, .5), ch => ch === 'o' ? ['light'] : []), { plan: condPlan([['if', ['light'], 'iflamp']]), accept: p => !p.noCond });
MK.besle = () => build('besle', LONGG(['İlk Mamalar', 'Uzun Sıra', 'Dik Sıra', 'Kalabalık', 'Upuzun Sıra', 'Dik ve Uzun', 'İki Sıra', 'Bahçe Boyu', 'Geniş Bahçe', 'Sütun Sütun', 'Uzun Bahçe', 'Büyük Bahçe', 'Hayvan Çiftliği', 'Uzun Sütunlar', 'Dev Bahçe', 'Usta Bakıcı']),
  condMaker(R3('k', 'd', '.', .4, .4), ch => ch === 'k' ? ['fish'] : ch === 'd' ? ['bone'] : []), { plan: condPlan([['if', ['fish'], 'ifcat'], ['if', ['bone'], 'ifdog']]), accept: p => !p.noCond, tries: 3000 });
MK.cop2 = () => build('cop2', SART_G(['İlk Çöpler', 'Uzun Yol', 'Dik Yol', 'Park Boyu', 'İki Sıra', 'Geniş Park', 'Dik Park', 'Uzun Park', 'Üç Sıra', 'Sütun Sütun', 'Upuzun', 'Büyük Park', 'Piknik Alanı', 'Dört Sütun', 'Dört Sıra', 'Usta Temizlikçi']),
  condMaker(R3('c', 'f', '.', .45, .3), ch => ch === 'c' ? ['take'] : []), { plan: condPlan([['if', ['take'], 'iftrash']]), accept: p => !p.noCond });
MK.karyol = () => build('karyol', SART_G(['İlk Kar', 'Uzun Yol', 'Dik Yol', 'Yol Boyu', 'İki Sıra', 'Geniş Yol', 'Dik Yollar', 'Uzun Yol', 'Üç Sıra', 'Sütun Sütun', 'Upuzun', 'Büyük Köy', 'Tipi', 'Dört Sütun', 'Dört Sıra', 'Usta Küreyici']),
  condMaker(R3('s', '.', '.', .5, .5), ch => ch === 's' ? ['dig'] : [], 'G'), { plan: condPlan([['if', ['dig'], 'ifsnow']]), accept: p => !p.noCond });
MK.hasat = () => build('hasat', LONGG(['İlk Hasat', 'Uzun Sıra', 'Dik Sıra', 'Tarla Boyu', 'Upuzun Sıra', 'Dik ve Uzun', 'İki Sıra', 'Uzun Tarla', 'Geniş Tarla', 'Sütun Sütun', 'İki Uzun Sıra', 'Büyük Tarla', 'Bereketli Tarla', 'Uzun Sütunlar', 'Dev Tarla', 'Usta Çiftçi']),
  condMaker(R3('r', 'w', 'g', .38, .3), ch => ch === 'r' ? ['take'] : ch === 'w' ? ['dig'] : []), { plan: condPlan([['if', ['take'], 'ifripe'], ['if', ['dig'], 'ifweed']]), accept: p => !p.noCond, tries: 3000 });
MK.posta2 = () => build('posta2', SART_G(['İlk Mektuplar', 'Uzun Sokak', 'Dik Sokak', 'Sokak Boyu', 'İki Sokak', 'Geniş Mahalle', 'Dik Sokaklar', 'Uzun Mahalle', 'Üç Sokak', 'Sütun Sütun', 'Upuzun', 'Büyük Mahalle', 'Bayram Postası', 'Dört Sütun', 'Dört Sokak', 'Usta Postacı']),
  condMaker(R3('m', 'e', 'e', .45, .55), ch => ch === 'm' ? ['take'] : [], 'P'), { plan: condPlan([['if', ['take'], 'ifmail']]), accept: p => !p.noCond });
// Engel Varsa: yol boyunca engeller (H, suya benzer: yürünmez, zıplanır). Şartlı tur: [eğer önde engel: zıpla, git]
MK.engel = () => build('engel', SART_G(['İlk Engeller', 'Uzun Yol', 'Sık Engeller', 'Upuzun Yol', 'İki Sıra', 'Geniş Parkur', 'Engel Ormanı', 'Uzun Parkur', 'Üç Sıra', 'Karışık', 'Upuzun', 'Büyük Parkur', 'Engel Engel', 'Dört Sıra', 'Maraton', 'Usta Atlet']).map(g => Object.assign(g, { sh: g.sh === 'col' ? 'row' : g.sh.startsWith('v') ? 'snake' : g.sh, n: [7, 8], h: g.h ? [Math.min(3, g.h[0]), Math.min(3, g.h[1])] : g.h })), (grp) => {
  // yılan yol, düz kısımlarda arada bir engel (engelden sonra en az bir boş kare)
  const P = condPath(grp); if (!P) return null; const m = blank(); const pts = P.pts, n = pts.length;
  const isH = new Array(n).fill(false);
  for (let i = 1; i < n - 1; i++) { const dIn = P.seq[i - 1], dOut = P.seq[i], face = i - 1 === 0 ? 'right' : P.seq[i - 2]; if (dIn === dOut && face === dIn && !isH[i - 1] && !(i >= 2 && isH[i - 2]) && rnd() < .6) isH[i] = true; }
  if (isH.filter(Boolean).length < Math.max(1, Math.round(n / 7))) return null;
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (!pts.some(p => eq(p, [c, r]))) m[r][c] = '#';
  pts.forEach((p, i) => { if (isH[i]) put(m, p, 'H'); }); put(m, pts[0], 'R'); put(m, pts[n - 1], 'G');
  const seq = []; for (let i = 1; i < n; i++) { if (isH[i]) continue; if (isH[i - 1]) seq.push('jump'); else seq.push(P.seq[i - 1]); }
  return { m, seq };
}, { plan: (L, grp, m, g) => {
  const ex = bestPlain(g, L, [m.seq], true); if (!ex) return null; const CT = ['if', ['jump'], 'ifhur'];
  const tok = []; const s = m.seq; for (let i = 0; i < s.length; i++) { if (s[i] === 'jump') { tok.push(CT); if (s[i + 1] && s[i + 1] !== 'jump') { tok.push(s[i + 1]); i++; } } else tok.push(CT, s[i]); }
  const c = compress(tok, true); if (!run(g, L, [c.prog]).ok || c.cost > ex.cost) return null;
  return { par: 1 + c.cost, prog: c.prog };
}, cap: 22, tries: 4000 });

// ================= Olaylar ve Takım =================
function teamLines(m, pins, chs, grp) { // her robot için çizgi/merdiven deseninde eşyalar
  for (let a = 0; a < pins.length; a++) {
    const kind = grp.mix ? pick(['line', 'stair']) : grp.line ? 'line' : grp.stair ? 'stair' : 'rand';
    const r = randFree(m); if (!r) return false; put(m, r, pins[a]);
    if (kind === 'rand') { for (let i = 0; i < grp.n; i++) { const p = randFree(m); if (!p) return false; put(m, p, chs[a]); } continue; }
    const d = pick(MOVES), d2 = pick(MOVES.filter(x => x !== d && x !== OPP[d])), st = grp.st || ri(1, 2); let p = r;
    for (let i = 0; i < grp.n; i++) { const steps = kind === 'line' ? Array(st).fill(d) : [d, d2]; for (const s of steps) { p = add(p, D[s]); if (!free(m, p)) return false; } put(m, p, chs[a]); }
  }
  return true;
}
MK.ucmeyve = () => build('ucmeyve', G16([
  ['İlk Meyveler', { n: 1, r: 2 }], ['İki Meyve', { n: 2, r: 2, line: 1 }], ['Üç Arkadaş', { n: 1, r: 3 }], ['Ağaçlar', { n: 2, r: 3, line: 1, rock: 2 }], ['Uzun Sıra', { n: 3, r: 3, line: 1 }], ['Arayla', { n: 2, r: 3, line: 1, st: 2 }], ['Üç Meyve', { n: 3, r: 3, line: 1 }], ['Merdiven', { n: 2, r: 3, stair: 1 }],
  ['Ağaçlı Sıra', { n: 3, r: 3, line: 1, rock: 3 }], ['Karışık', { n: 3, r: 3, mix: 1 }], ['Uzun Merdiven', { n: 3, r: 3, stair: 1 }], ['Dörtlü Sıra', { n: 4, r: 3, line: 1 }], ['Bahar', { n: 3, r: 3, mix: 1, rock: 2 }], ['Kalabalık', { n: 4, r: 3, mix: 1 }], ['Bahçe Yolu', { n: 4, r: 3, mix: 1, rock: 2 }], ['Usta Toplayıcılar', { n: 4, r: 3, mix: 1, rock: 3 }]
], a => a[1]), (grp) => { const m = blank(); if (!teamLines(m, ['A', 'B', 'C'].slice(0, grp.r), ['a', 'b', 'c'], grp)) return null; rocks(m, grp.rock || 0); return { m }; }, { plan: multiPlan(true, [...MOVES, 'take']), cap: 24 });
MK.ucev = () => build('ucev', G16([
  ['Eve Dön', { r: 2 }], ['Ağaçlar', { r: 2, rock: 4 }], ['Uzak Evler', { r: 2, far: 1 }], ['Üç Robot', { r: 3 }], ['Karşı Karşıya', { r: 3, rock: 2 }], ['Kalabalık', { r: 3, rock: 5 }], ['Uzun Yollar', { r: 3, far: 1 }], ['Dolambaç', { r: 3, rock: 8 }],
  ['Köşe Köşe', { r: 3, corner: 1 }], ['Büyük Mahalle', { r: 3, rock: 6, far: 1 }], ['Çapraz Evler', { r: 3, corner: 1, rock: 3 }], ['Ormanlık', { r: 3, rock: 10 }], ['Uzak Dolambaç', { r: 3, rock: 8, far: 1 }], ['Labirent', { r: 3, rock: 12 }], ['Büyük Şehir', { r: 3, rock: 10, far: 1 }], ['Usta Takım', { r: 3, rock: 13 }]
], a => a[1]), (grp) => {
  const m = blank(); rocks(m, grp.rock || 0);
  for (let a = 0; a < grp.r; a++) { const s = grp.corner ? [[0, 0], [W - 1, 0], [0, H - 1], [W - 1, H - 1]][ri(0, 3)] : randFree(m); if (!s || !free(m, s)) return null; put(m, s, 'ABC'[a]); let g; for (let t = 0; t < 40; t++) { g = randFree(m); if (g && Math.abs(g[0] - s[0]) + Math.abs(g[1] - s[1]) >= (grp.far ? 6 : 3)) break; g = null; } if (!g) return null; put(m, g, 'xyz'[a]); }
  return { m };
}, { plan: multiPlan(true, MOVES), cap: 26 });
MK.tboya = () => build('tboya', G16([
  ['İki Çizgi', { sh: ['line'] }], ['Uzun Çizgiler', { sh: ['line'] }], ['Dik Çizgiler', { sh: ['vline'] }], ['Köşeler', { sh: ['L'] }], ['İki Kare', { sh: ['rect'] }], ['Merdiven', { sh: ['stair'] }], ['Büyük Çizgiler', { sh: ['line', 'vline'] }], ['İki Sıra', { sh: ['rect'] }],
  ['Çerçeve', { sh: ['frame'] }], ['Uzun Merdiven', { sh: ['stair'] }], ['Büyük Kareler', { sh: ['rect', 'vrect'] }], ['Karışık', { sh: ['L', 'stair', 'line'] }], ['Dev Resim', { sh: ['rect', 'frame'] }], ['Büyük Duvar', { sh: ['rect', 'vrect', 'frame'] }], ['Zikzak', { sh: ['zz', 'stair'] }], ['Usta Boyacılar', { sh: ['frame', 'rect', 'zz'] }]
], a => a[1]), (grp) => {
  const m = blank(), seqs = [];
  for (const [ch, pin] of [['a', 'A'], ['b', 'B']]) {
    let ok = false;
    for (let t = 0; t < 30 && !ok; t++) { const P0 = shapePath(pick(grp.sh)), s = shift(P0.pts, P0.seq); if (!s || !s.pts.every(p => free(m, p))) continue; s.pts.forEach(p => put(m, p, ch)); seqs.push(s); ok = true; }
    if (!ok) return null;
  }
  // robotlar şeklin başlangıç karesinin yanında
  const runs = [];
  for (const [a, pin] of [[0, 'A'], [1, 'B']]) { const s0 = seqs[a].pts[0], d = MOVES.find(d => free(m, add(s0, D[OPP[d]]))); if (!d) return null; put(m, add(s0, D[OPP[d]]), pin); const q = [d, 'put']; seqs[a].seq.forEach(x => q.push(x, 'put')); runs.push(q); }
  return { m, seqs: runs };
}, { plan: (L, grp, m, g) => { const progs = m.seqs.map(s => compress(s, true, false)); if (!run(g, L, progs.map(p => p.prog)).ok) return null; return { par: progs.reduce((s, p) => s + 1 + p.cost, 0), progs: progs.map(p => p.prog) }; }, cap: 24 });
MK.ttasi = () => build('ttasi', G16([
  ['İlk Kutular', { n: [1, 2], d: [1, 1] }], ['İki Kutu', { n: [2, 2], d: [1, 2] }], ['Git Gel', { n: [2, 3], d: [2, 2] }], ['Biraz Uzak', { n: [2, 3], d: [2, 3] }], ['Üç Kutu', { n: [3, 3], d: [2, 3] }], ['Variller', { n: [2, 3], d: [2, 3], rock: 3 }], ['Uzak Kamyon', { n: [2, 3], d: [3, 4] }], ['Dört Kutu', { n: [4, 4], d: [2, 3] }],
  ['Köşeli Yol', { n: [2, 3], d: [2, 3], L: 1 }], ['Büyük Depo', { n: [3, 4], d: [3, 4], rock: 3 }], ['Uzun Yol', { n: [3, 4], d: [4, 5] }], ['Beş Kutu', { n: [5, 5], d: [2, 4] }], ['Köşe Köşe', { n: [3, 4], d: [3, 4], L: 1 }], ['Kalabalık Depo', { n: [4, 5], d: [3, 5], rock: 4 }], ['Dev Depo', { n: [5, 6], d: [3, 5], rock: 3 }], ['Usta Taşıyıcılar', { n: [5, 6], d: [3, 5], L: 1, rock: 3 }]
], a => a[1]), (grp) => {
  const m = blank(), cap = {}, seqs = [];
  for (const [src, pin, tr] of [['a', 'A', 'P'], ['b', 'B', 'Q']]) {
    let ok = false;
    for (let t = 0; t < 40 && !ok; t++) {
      const p = randFree(m); if (!p) break; const d = ri(...grp.d), d1 = grp.L ? ri(1, d - 1 || 1) : d, dirA = pick(MOVES), dirB = pick(MOVES.filter(x => x !== dirA && x !== OPP[dirA]));
      const path = [...Array(d1).fill(dirA), ...Array(grp.L ? Math.max(1, d - d1) : 0).fill(dirB)]; const pts = walk(p, path);
      if (!pts.every((q, i) => i === 0 ? free(m, q) : free(m, q))) continue;
      const n = ri(...grp.n); put(m, p, src); put(m, pts[pts.length - 1], tr); cap[k(pts[pts.length - 1])] = n;
      const st = MOVES.map(x => add(p, D[x])).find(q => free(m, q) && !pts.some(z => eq(z, q))); if (!st) return null; put(m, st, pin);
      const back = [...path].reverse().map(x => OPP[x]), toPile = MOVES.find(x => eq(add(st, D[x]), p));
      const seq = [toPile]; for (let i = 0; i < n; i++) seq.push('take', ...path, 'drop', ...back);
      seqs.push(seq); ok = true;
    }
    if (!ok) return null;
  }
  rocks(m, grp.rock || 0);
  return { m, seqs, ex: { cap } };
}, { plan: (L, grp, m, g) => { const progs = m.seqs.map(s => compress(s, true, false)); if (!run(g, L, progs.map(p => p.prog)).ok) return null; return { par: progs.reduce((s, p) => s + 1 + p.cost, 0), progs: progs.map(p => p.prog) }; }, tries: 3000 });
MK.tkar = () => build('tkar', G16([
  ['İlk Kar', { sh: ['line'] }], ['Uzun Şeritler', { sh: ['line'] }], ['Dik Şeritler', { sh: ['vline'] }], ['Köşeler', { sh: ['L'] }], ['İki Sıra', { sh: ['rect'] }], ['Merdiven', { sh: ['stair'] }], ['Üç Sıra', { sh: ['rect'] }], ['Dik Sıralar', { sh: ['vrect'] }],
  ['Büyük Avlu', { sh: ['rect', 'vrect'] }], ['İki Yol', { sh: ['L', 'line'] }], ['Büyük Merdiven', { sh: ['stair'] }], ['Uzun Sıralar', { sh: ['rect'] }], ['Geniş Avlu', { sh: ['rect', 'vrect'] }], ['Çerçeve', { sh: ['frame'] }], ['Dev Avlu', { sh: ['rect', 'frame'] }], ['Usta Takım', { sh: ['rect', 'vrect', 'frame', 'stair'] }]
], a => a[1]), (grp) => {
  const m = blank(), seqs = [];
  for (const [ch, pin] of [['a', 'A'], ['b', 'B']]) {
    let ok = false;
    for (let t = 0; t < 30 && !ok; t++) { const P0 = shapePath(pick(grp.sh)), s = shift(P0.pts, P0.seq); if (!s || !s.pts.every(p => free(m, p))) continue; s.pts.forEach(p => put(m, p, ch)); put(m, s.pts[0], pin); seqs.push(s.seq); ok = true; }
    if (!ok) return null;
  }
  return { m, seqs };
}, { plan: (L, grp, m, g) => { const progs = m.seqs.map(s => compress(s, true, false)); if (!run(g, L, progs.map(p => p.prog)).ok) return null; if (!progs.every(p => hasRep(p.prog))) return null; return { par: progs.reduce((s, p) => s + 1 + p.cost, 0), progs: progs.map(p => p.prog) }; }, cap: 22, tries: 4000 });

// ================= Fonksiyon =================
function fnGame(key, chOf, stampOf, opt = {}) {
  const capF = opt.cap || 24;
  return build(key, G16([
    ['İlk Küme', { k: 3, n: 2, gap: 1 }], ['Üç Küme', { k: 3, n: 3, gap: 1 }], ['Büyük Küme', { k: 4, n: 2, gap: 1 }], ['Yan Yana', { k: 3, n: 3, gap: 1 }], ['Dörtlü', { k: 4, n: 2, gap: 2 }], ['Biraz Uzak', { k: 3, n: 3, gap: 2 }],
    ['Engelli', { k: 4, n: 2, gap: 1, rock: 2 }], ['Üç Büyük Küme', { k: 4, n: 3, gap: 1 }], ['Beşli Küme', { k: 5, n: 2, gap: 1 }], ['Karışık', { k: 4, n: 3, gap: 2 }], ['Uzak Kümeler', { k: 3, n: 3, gap: 3 }], ['Beşli İkili', { k: 5, n: 2, gap: 2, rock: 1 }],
    ['Dört Küme', { k: 3, n: 4, gap: 1 }], ['Dev Kümeler', { k: 5, n: 3, gap: 1 }], ['Dört Büyük', { k: 4, n: 4, gap: 1 }], ['Usta', { k: 5, n: 3, gap: 2 }]
  ], a => a[1]), (grp) => {
    if (opt.kMax && grp.k > opt.kMax) grp = Object.assign({}, grp, { k: opt.kMax, n: Math.min(3, grp.n) });
    const hs = opt.heights ? Array.from({ length: grp.k }, () => ri(1, 3)) : null, cl = opt.colors ? Array.from({ length: grp.k }, () => pick(['r', 'b', 'y'])) : null;
    const P = placeMotifs(grp, i => chOf(i, cl)); if (!P) return null; const { m, mot, anchors } = P;
    if (opt.sea) { for (let i = 0; i < 8; i++) { const z = randFree(m); if (z) put(m, z, '~'); } }
    rocks(m, grp.rock || 0); const e0 = (() => { const idx = [...mot.keys()].sort((a, b) => mot[a][1] - mot[b][1] || mot[a][0] - mot[b][0])[0]; return add(anchors[0], mot[idx]); })();
    const st = shuffle(MOVES).map(d => add(e0, D[d])).find(q => free(m, q)); if (!st) return null; put(m, st, 'R');
    // motif içi yürüyüş: her karenin eylemi
    const order = [...mot.keys()].sort((a, b) => mot[a][1] - mot[b][1] || mot[a][0] - mot[b][0]);
    const body0 = motifWalk(mot, []); // sıralı kareler: motifWalk aynı sırayı izler
    const fn = fnBuild2(m, anchors, mot, i => stampOf(i, hs, cl), st); if (!fn) return null;
    const need = {}; if (hs) anchors.forEach(an => mot.forEach((q, i) => { need[k([an[0] + q[0], an[1] + q[1]])] = { put: hs[i] }; }));
    return { m, fn, ex: hs ? { need } : undefined };
  }, { plan: X.fnPlan, cap: capF, tries: 3000 });
}
function fnBuild2(m, anchors, mot, stampOf, start) { // motif karelerini en yakın sırayla gez, her karede kendi eylemi
  const idx = [...mot.keys()].sort((a, b) => mot[a][1] - mot[b][1] || mot[a][0] - mot[b][0]);
  const seq = []; let cur = mot[idx[0]]; const left = idx.slice(1); seq.push(...stampOf(idx[0]));
  while (left.length) { left.sort((a, b) => (Math.abs(mot[a][0] - cur[0]) + Math.abs(mot[a][1] - cur[1])) - (Math.abs(mot[b][0] - cur[0]) + Math.abs(mot[b][1] - cur[1]))); const ni = left.shift(), n = mot[ni]; let dx = n[0] - cur[0], dy = n[1] - cur[1]; while (dx) { seq.push(dx > 0 ? 'right' : 'left'); dx -= Math.sign(dx); } while (dy) { seq.push(dy > 0 ? 'down' : 'up'); dy -= Math.sign(dy); } seq.push(...stampOf(ni)); cur = n; }
  const entry = mot[idx[0]], exit = cur; let p = start; const main = [], seqAll = [];
  for (const an of anchors) { const e = add(an, entry), tr = bfsPath(m, p, e, ch => ch !== '#' && ch !== '~'); if (!tr) return null; main.push(...tr, 'fcall'); seqAll.push(...tr, ...seq); p = add(an, exit); }
  return { main, body: seq, seqAll };
}
MK.fkule = () => fnGame('fkule', () => 'o', (i, hs) => Array(hs[i]).fill('put'), { heights: 1 });
MK.fboncuk = () => fnGame('fboncuk', (i, cl) => cl[i], (i, hs, cl) => [NEED[cl[i]]], { colors: 1 });
MK.fyildiz = () => fnGame('fyildiz', () => 'o', () => ['light']);
MK.fhasat = () => fnGame('fhasat', () => 'a', () => ['take']);
MK.fkar = () => fnGame('fkar', () => '*', () => []);
MK.fkazi = () => fnGame('fkazi', () => 'X', () => ['dig'], { sea: 1 });
MK.fekim = () => fnGame('fekim', () => 'o', () => ['dig', 'put'], { kMax: 3 });

// ================= Hata Ayıklama =================
const K1 = [['flip'], ['num'], ['flip'], ['miss'], ['num'], ['turn', 'flip'], ['num'], ['swap', 'flip'], ['num'], ['miss', 'flip'], ['num', 'flip'], ['swap'], [['num'], ['flip']], [['num'], ['miss', 'flip']], [['num', 'swap'], ['flip']], [['num'], ['turn', 'flip']]];
const K2 = [['flip'], ['act'], ['flip'], ['miss'], ['act', 'flip'], ['turn'], ['num', 'act'], ['swap'], ['num'], ['miss', 'act'], ['flip', 'act'], ['swap', 'num'], [['act'], ['flip']], [['num'], ['miss']], [['act', 'swap'], ['flip']], [['num', 'act'], ['turn', 'flip']]];
MK.hcicek = () => bugs('hcicek', 'cicek', K2);
MK.hkorsan = () => bugs('hkorsan', 'korsan', K2);
MK.helma = () => bugs('helma', 'elma', K1);
MK.hdomino = () => bugs('hdomino', 'domino', K2);
MK.hdondurma = () => bugs('hdondurma', 'dondurma', [['swap'], ['flip'], ['swap'], ['miss'], ['act'], ['turn'], ['swap', 'flip'], ['num', 'swap'], ['miss'], ['swap'], ['flip', 'num'], ['act', 'swap'], [['swap'], ['flip']], [['num'], ['swap']], [['act'], ['flip']], [['swap'], ['turn']]]);
MK.hnilufer = () => bugs('hnilufer', 'nilufer', K2);

if (require.main === module) setImmediate(() => { for (const w of process.argv.slice(2)) { if (!MK[w]) { console.error('yok:', w); continue; } MK[w](); } });
module.exports = { MK };
// Çiçek Kümesi de ortak fonksiyon kurucusunu kullanır (yakın kümeler, robot ilk kümenin yanında)
MK.fcicek = () => fnGame('fcicek', () => 'o', () => ['put']);
