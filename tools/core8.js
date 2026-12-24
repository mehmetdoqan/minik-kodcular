// 13. tur üreteç çekirdeği: kurallar (rules8.js), çözücü, ağırlıklı sıkıştırma (tekrar, şart, fonksiyon), yorumlayıcı.
const fs = require('fs');
const W = 8, H = 6, D = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
const inb = (c, r) => c >= 0 && c < W && r >= 0 && r < H, eq = (a, b) => a && b && a[0] === b[0] && a[1] === b[1], k = p => p[0] + ',' + p[1], add = (p, d) => [p[0] + d[0], p[1] + d[1]];
function grid(rows, fn) { rows.forEach((row, r) => [...row].forEach((ch, c) => fn(ch, c, r))); }
const rockSet = rows => { const s = new Set(); grid(rows, (ch, c, r) => { if (ch === '#') s.add(c + ',' + r); }); return s; };
const G = {}; eval(fs.readFileSync(__dirname + '/rules8.js', 'utf8'));
const clone = S => JSON.parse(JSON.stringify(S));
const MOVES = ['right', 'left', 'up', 'down'], OPP = { right: 'left', left: 'right', up: 'down', down: 'up' };

// ---- BFS: en kısa çözümler
function solve(g, L, acts, maxD = 30, cap = 400) {
  const S0 = g.init(L, 0); let front = [{ S: S0, path: [] }]; const seen = new Map([[g.key(S0), [0, 9]]]), sols = [];
  if (g.done(L, S0)) return [[]];
  for (let dpt = 0; dpt < maxD && front.length; dpt++) {
    const nf = [];
    for (const { S, path } of front) for (const a of acts) {
      const S2 = clone(S); const ev = g.act(L, S2, 0, a);
      if (ev.some(e => e.t === 'bump' || e.t === 'no')) continue;
      if (g.dead(S2)) continue;
      const p2 = [...path, a];
      if (g.done(L, S2)) { sols.push(p2); continue; }
      const kk = g.key(S2), sv = seen.get(kk); if (sv && (sv[0] < dpt + 1 || sv[1] >= 3)) continue; seen.set(kk, sv ? [sv[0], sv[1] + 1] : [dpt + 1, 1]);
      if (nf.length < 80000) nf.push({ S: S2, path: p2 });
    }
    if (sols.length) return sols.slice(0, cap);
    front = nf;
  }
  return null;
}

// ---- program biçimi: 'right' | ['rep', n, body] | ['if', body, tür] | 'fcall'
const cost = p => p.reduce((s, t) => s + (Array.isArray(t) ? 1 + cost(t[0] === 'rep' ? t[2] : t[1]) : 1), 0);
const tokCost = new Map();
const tid = t => { const s = typeof t === 'string' ? t : JSON.stringify(t); if (!tokCost.has(s)) tokCost.set(s, { c: typeof t === 'string' ? 1 : cost([t]), t }); return s; };
// Ağırlıklı tekrar sıkıştırması. nest: tekrar içinde tekrar. tail: son tur yarım kalabilir (hedefte durur).
function compress(seqT, nest = false, tail = true) {
  const seq = seqT.map(tid), memo = new Map();
  const w = s => tokCost.get(s).c, T = s => tokCost.get(s).t;
  function comp(a) {
    const key = a.join('\u0001'); if (memo.has(key)) return memo.get(key);
    const n = a.length, best = Array(n + 1).fill(1e9), how = Array(n + 1); best[0] = 0;
    for (let i = 1; i <= n; i++) {
      if (best[i - 1] + w(a[i - 1]) < best[i]) { best[i] = best[i - 1] + w(a[i - 1]); how[i] = [i - 1, 0]; }
      for (let j = 0; j < i - 1; j++) {
        const len = i - j;
        for (let p = 1; p * 2 <= len; p++) {
          if (len % p || len / p > 9) continue;
          let ok = true; for (let q = j + p; q < i; q++) if (a[q] !== a[q - p]) { ok = false; break; }
          if (!ok) continue;
          const body = nest && p > 1 ? comp(a.slice(j, j + p)) : { cost: a.slice(j, j + p).reduce((s, x) => s + w(x), 0), prog: a.slice(j, j + p).map(T) };
          const c = best[j] + 1 + body.cost; if (c < best[i]) { best[i] = c; how[i] = [j, 1, len / p, body.prog]; }
        }
      }
    }
    const prog = []; let i = n; while (i > 0) { const h = how[i]; if (!h[1]) prog.unshift(T(a[h[0]])); else prog.unshift(['rep', h[2], h[3]]); i = h[0]; }
    const r = { cost: best[n], prog }; memo.set(key, r); return r;
  }
  let b = comp(seq);
  if (tail) {
    const n = seq.length;
    for (let j = 0; j < n; j++) for (let p = 1; p <= n - j; p++) {
      const c = Math.ceil((n - j) / p); if (c < 2 || c > 9 || (n - j) % p === 0) continue;
      let ok = true; for (let q = j + p; q < n; q++) if (seq[q] !== seq[q - p]) { ok = false; break; } if (!ok) continue;
      const pre = comp(seq.slice(0, j)), body = nest && p > 1 ? comp(seq.slice(j, j + p)) : { cost: seq.slice(j, j + p).reduce((s, x) => s + w(x), 0), prog: seq.slice(j, j + p).map(T) };
      const cc = pre.cost + 1 + body.cost; if (cc < b.cost) b = { cost: cc, prog: [...pre.prog, ['rep', c, body.prog]], tail: true };
    }
  }
  return b;
}

// ---- yorumlayıcı (uygulamadaki exec ile aynı anlam): hedefe varınca ya da düşünce durur
function run(g, L, progs, fn, opt = {}) {
  const S = g.init(L, 0); let steps = 0, bumps = 0;
  const stop = () => g.done(L, S) || g.dead(S) || steps > 400;
  function ex(arr, a, depth) {
    for (const t of arr) {
      if (stop()) return;
      if (Array.isArray(t)) {
        if (t[0] === 'rep') { for (let i = 0; i < t[1] && !stop(); i++) ex(t[2], a, depth); }
        else if (t[0] === 'if') { if (g.cond(L, S, t[2])) ex(t[1], a, depth); }
      } else if (t === 'fcall') { if (fn && depth < 3) ex(fn, a, depth + 1); }
      else { steps++; const ev = g.act(L, S, a, t); if (ev.some(e => e.t === 'bump' || e.t === 'no')) bumps++; }
    }
  }
  if (g.multi) progs.forEach((p, a) => p && ex(p, a, 0)); else ex(progs[0], 0, 0);
  return { ok: g.done(L, S), S, bumps };
}

let seed = 1;
const setSeed = s => { seed = s; };
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const blank = (ch = '.') => Array.from({ length: H }, () => Array(W).fill(ch));
const hasRep = p => p.some(t => Array.isArray(t) && (t[0] === 'rep' || hasRep(t[0] === 'rep' ? t[2] : t[1])));
const flat = p => p.flatMap(t => Array.isArray(t) ? (t[0] === 'rep' ? Array(t[1]).fill(flat(t[2])).flat() : [t]) : [t]);

// En iyi düz (tekrarlı) program: BFS çözümlerinin her birini sıkıştır, en ucuzu al, doğrula.
function bestPlain(g, L, sols, nest, tail = true) {
  let b = null;
  for (const s of sols) { const c = compress(s, nest, tail); if (!b || c.cost < b.cost) { const r = run(g, L, [c.prog]); if (r.ok) b = Object.assign(c, { seq: s }); } }
  return b;
}

module.exports = { fs, W, H, D, G, inb, eq, k, add, grid, clone, MOVES, OPP, solve, compress, cost, run, setSeed, rnd, ri, pick, shuffle, blank, hasRep, flat, bestPlain, tid };
