// Balon, Çit Ören, Duvara Kadar Git: 41-80. bölümler
const fs = require('fs');
const html = fs.readFileSync('/home/claude/minik-kodcular/index.html', 'utf8');
const a = html.indexOf('  const SIMS = (() => {'), b = html.indexOf('    return { G, D, W, H, MIRROR };\n  })();', a);
const SIMS = eval(html.slice(a + '  const SIMS = '.length, b) + '    return { G, D, W, H, MIRROR };\n  })()');
const W = 8, H = 6, D = SIMS.D, G = SIMS.G;
const inb = (c, r) => c >= 0 && c < W && r >= 0 && r < H, eq = (x, y) => x && y && x[0] === y[0] && x[1] === y[1], k = p => p[0] + ',' + p[1], add = (p, d) => [p[0] + d[0], p[1] + d[1]];
const clone = S => JSON.parse(JSON.stringify(S));
const g6 = fs.readFileSync(__dirname + '/gen6.js', 'utf8');
const gen = fs.readFileSync(__dirname + '/gen5.js', 'utf8'); const DUPS = 3; eval(gen.slice(gen.indexOf('// BFS'), gen.indexOf('// tekrarla sıkıştırması')));
const ONLY = process.argv[2]; const NEST = ONLY === 'cit';
eval(g6.slice(g6.indexOf('const memo = new Map();'), g6.indexOf("function par(sols)")));
function par(sols) { let bb = null; for (const s of sols) { const c = compress(s); if (!bb || c.cost < bb.cost) bb = Object.assign(c, { seq: s }); } return bb; }
let seed = 4242 + ONLY.length * 99; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const ri = (x, y) => x + Math.floor(rnd() * (y - x + 1)), pick = arr => arr[Math.floor(rnd() * arr.length)];
const MOVES = ['right', 'left', 'up', 'down'], OPP = { right: 'left', left: 'right', up: 'down', down: 'up' };
const blank = () => Array.from({ length: H }, () => Array(W).fill('.'));
const hasRep = p => p.some(x => Array.isArray(x)), hasNest = p => p.some(x => Array.isArray(x) && x[2].some(y => Array.isArray(y)));
const out = [], sols = [], used = new Set();
function add1(name, rows, extra, solFn) { const kk = rows.join('/'); if (used.has(kk)) return false; const r = solFn(rows); if (!r) return false; used.add(kk); out.push(extra === undefined ? [name, rows, r.par] : [name, rows, r.par, extra]); sols.push(r.prog); return true; }
const groups = (list, make) => list.forEach(([gname, ...opt]) => { let got = 0, t = 0; while (got < 5 && t++ < 20000) { const r = make(opt, got, gname); if (r) got++; } if (got < 5) console.error(ONLY, gname, 'eksik', got); });

if (ONLY === 'balon') {
  // balonlar desenli aralıklarla; çözüm: [git…, patlat] tekrarı. Uygulama hedefi kendisi hesaplar (parOf/parPattern).
  const BAL = { parse: ([n, rows]) => { const L = { rock: new Set(), fl: [], pin: null }; rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '#') L.rock.add(k([c, r])); if (ch === 'B') L.fl.push([c, r]); if (ch === 'R') L.pin = [c, r]; })); return L; } };
  const solveB = rows => { const L = BAL.parse(['', rows]); const g = { init: () => ({ p: [...L.pin], got: 0 }), act(LL, S, aa, t) { if (t === 'pop') { const i = L.fl.findIndex((f, i) => eq(f, S.p) && !(S.got >> i & 1)); if (i < 0) return [{ t: 'no' }]; S.got |= 1 << i; return [{ t: 'ok' }]; } const n = add(S.p, D[t]); if (!inb(...n) || L.rock.has(k(n))) return [{ t: 'bump' }]; S.p = n; return [{ t: 'move' }]; }, done: (LL, S) => S.got === (1 << L.fl.length) - 1, key: S => k(S.p) + '|' + S.got };
    const s = solve(g, L, [...MOVES, 'pop'], 30); if (!s) return null; const bb = par(s); if (!hasRep(bb.prog)) return null; return { par: 0, prog: bb.prog }; };
  groups([['Uzun Yollar', 1, [4, 6], 1], ['Balon Sırası', 2, [3, 4], 1], ['Köşe Köşe', 1, [3, 4], 2], ['Kale Duvarı', 2, [2, 3], 2, 4], ['Merdiven Balonlar', 2, [3, 4], 1, 0, 'st'], ['Dolambaç', 1, [3, 4], 2, 5], ['Balon Bahçesi', 2, [2, 3], 2, 2, 'st'], ['Büyük Final', 2, [2, 3], 2, 3]], ([plen, nr, segs, nrock, kind], got, gname) => {
    const m = blank(); let p = [ri(0, W - 1), ri(0, H - 1)]; const st = p, path = [p], bal = [];
    for (let s = 0; s < segs; s++) { const d1 = pick(MOVES), d2 = pick(MOVES.filter(d => d !== d1 && d !== OPP[d1])); const pat = kind === 'st' ? [d1, d2] : Array(plen).fill(d1); const n = ri(...nr); for (let i = 0; i < n; i++) { for (const x of pat) { p = add(p, D[x]); if (!inb(...p) || path.some(q => eq(q, p))) return false; path.push(p); } bal.push(p); } }
    bal.forEach(([c, r]) => { m[r][c] = 'B'; }); m[st[1]][st[0]] = 'R';
    for (let i = 0; i < (nrock || 0); i++) { const c = ri(0, W - 1), r = ri(0, H - 1); if (m[r][c] === '.' && !path.some(q => eq(q, [c, r]))) m[r][c] = '#'; }
    return add1(`${gname} ${got + 1}`, m.map(r => r.join('')), undefined, solveB);
  });
  fs.writeFileSync(__dirname + '/lv7_balon.json', JSON.stringify({ levels: out.map(l => [l[0], l[1]]), sols }));
}

if (ONLY === 'cit') {
  // şekil = iç içe tekrarlı bir programın ördüğü kareler; hedef bu programın maliyeti
  const run = (start, seq) => { let p = start; const set = new Set([k(p)]); for (const x of seq) { p = add(p, D[x]); if (!inb(...p)) return null; set.add(k(p)); } return set; };
  const flat = prog => prog.flatMap(x => Array.isArray(x) ? Array(x[1]).fill(0).flatMap(() => flat(x[2])) : [x]);
  const T = {
    basamak: () => { const a = ri(1, 2), b = ri(1, 2), n = ri(2, 4), d1 = pick(['right', 'left']), d2 = pick(['up', 'down']); return [['rep', n, [['rep', a + 1, [d1]], ['rep', b + 1, [d2]]]]]; },
    tarak: () => { const h = ri(2, 4), n = ri(2, 4), d1 = pick(['up', 'down']), s = pick(['right', 'left']); return [['rep', n, [['rep', h, [d1]], ['rep', h, [OPP[d1]]], s, s]]]; },
    kare: () => { const a = 3, n = 2, s = pick(['right', 'left']); return [['rep', n, [['rep', a, ['up']], ['rep', a, [s]], ['rep', a, ['down']], s]]]; },
    zikzak: () => { const a = ri(3, 6), n = 2, d = pick(['up', 'down']); return [['rep', n, [['rep', a, ['right']], d, ['rep', a, ['left']], d]]]; },
    kale: () => { const n = ri(2, 4), w = ri(1, 2); return [['rep', n, ['up', ['rep', w, ['right']], 'down', ['rep', w, ['right']]]]]; },
    dalga: () => { const n = ri(2, 3), a = ri(2, 3); return [['rep', n, [['rep', a, ['up']], 'right', ['rep', a, ['down']], 'right']]]; }
  };
  groups([['Büyük Basamak', 'basamak'], ['Uzun Tarak', 'tarak'], ['Dalga Dalga', 'dalga'], ['Zikzak Tarla', 'zikzak'], ['Uzun Basamak', 'basamak'], ['Dalga', 'dalga'], ['Karışık Çit', 'mix'], ['Usta Örücü', 'mix']], ([kind], got, gname) => {
    const t = kind === 'mix' ? pick(Object.keys(T)) : kind, prog = T[t](), seq = flat(prog); if (seq.length < 8) return false;
    const st = [ri(0, W - 1), ri(0, H - 1)], set = run(st, seq); if (!set) return false;
    const rows = Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, c) => eq([c, r], st) ? 'r' : set.has(k([c, r])) ? 'o' : '.').join(''));
    const bb = compress(seq); if (!hasNest(bb.prog)) return false;
    return add1(`${gname} ${got + 1}`, rows, undefined, () => ({ par: 1 + bb.cost, prog: bb.prog }));
  });
  fs.writeFileSync(__dirname + '/lv7_cit.json', JSON.stringify({ levels: out, sols }));
}

if (ONLY === 'duvar') {
  // tek haritalı koridorlar: uzun düz yollar (tekrarla ya da duvara kadar)
  const solveD = rows => { const lv = ['x', [rows], 0]; const L = G.duvar.parse(lv); const s = solve(G.duvar, L, MOVES, 24, S => k(S.p)); if (!s) return null; if (s[0].length < 7) return null; const bb = par(s); if (!hasRep(bb.prog) || s[0].length - bb.cost < 3) return null; return { par: 1 + bb.cost, prog: bb.prog }; };
  groups([['Uzun Koridor', 2], ['Kıvrık Koridor', 3], ['Büyük Salon', 3], ['Labirent Koridor', 4], ['Merdiven Koridor', 'st'], ['Kayalı Yol', 4, 4], ['Dev Labirent', 5], ['Usta Kaşif', 5, 3]], ([turns, nrock], got, gname) => {
    const m = Array.from({ length: H }, () => Array(W).fill('#')); let p = [ri(0, W - 1), ri(0, H - 1)]; const st = p; m[p[1]][p[0]] = '.';
    let dir = pick(MOVES); const segs = turns === 'st' ? 6 : turns;
    for (let s = 0; s < segs; s++) {
      if (turns === 'st') dir = s % 2 ? 'up' : pick(['right']); else if (s) dir = pick(MOVES.filter(d => d !== dir && d !== OPP[dir]));
      const len = turns === 'st' ? ri(1, 2) : ri(2, 5);
      for (let i = 0; i < len; i++) { const n = add(p, D[dir]); if (!inb(...n)) break; p = n; m[p[1]][p[0]] = '.'; }
    }
    if (eq(p, st)) return false; m[st[1]][st[0]] = 'R'; m[p[1]][p[0]] = 'G';
    for (let i = 0; i < (nrock || 0); i++) { const c = ri(0, W - 1), r = ri(0, H - 1); if (m[r][c] === '#') m[r][c] = '.'; }
    const rows = m.map(r => r.join('')); return add1(`${gname} ${got + 1}`, rows, undefined, rr => { const x = solveD(rr); return x; });
  });
  fs.writeFileSync(__dirname + '/lv7_duvar.json', JSON.stringify({ levels: out.map(l => [l[0], [l[1]], l[2]]), sols }));
}
console.error(ONLY, out.length, out.map(l => l[l.length - 1] && typeof l[2] === 'number' ? l[2] : '').join(','));
