// tek haritalı bölümler için yeni par (koşulsuz en kısa kod) — SIMS index.html'den alınır
const fs = require('fs'); const html = fs.readFileSync('/home/claude/minik-kodcular/index.html', 'utf8');
const a = html.indexOf('  const SIMS = (() => {'), b = html.indexOf('    return { G, D, W, H, MIRROR };\n  })();', a);
const SIMS = eval(html.slice(a + '  const SIMS = '.length, b) + '    return { G, D, W, H, MIRROR };\n  })()');
const lv = name => { const i = html.indexOf(`const ${name} = `); const j = html.indexOf(';\n', i); return JSON.parse(html.slice(i + `const ${name} = `.length, j)); };
const gen = fs.readFileSync('gen5.js', 'utf8'); const solveSrc = gen.slice(gen.indexOf('// BFS'), gen.indexOf('const blank'));
const clone = S => JSON.parse(JSON.stringify(S)); eval(solveSrc.replace('function solve', 'global.solve = function solve').replace('function compress', 'global.compress = function compress').replace('function par(', 'global.par = function par('));
const MOVES = ['right', 'left', 'up', 'down'];
const out = {};
for (const [g, name, acts] of [['bahce', 'BAHCE_LEVELS', [...MOVES, 'water']], ['duvar', 'DUVAR_LEVELS', MOVES], ['trafik', 'TRAFIK_LEVELS', MOVES], ['sis', 'SIS_LEVELS', MOVES]]) {
  const G = SIMS.G[g], arr = lv(name), res = [];
  arr.forEach((l, i) => {
    const L = G.parse(l); let best = 0;
    if (g === 'bahce') best = L.variants.map((v, k) => [[...v].filter(x => x === '1').length, k]).sort((x, y) => y[0] - x[0])[0][1];
    // tek varyantlı L
    const L1 = G.parse(l); L1.variants = [L.variants[best]];
    const S0 = G.init(L1, 0); const key = s => JSON.stringify(s);
    const g2 = Object.assign({}, G, { init: () => G.init(L1, 0), key: G.key || key });
    const g3 = Object.assign({}, g2, { done: (L, S) => G.done(L, S) || (G.win ? G.win(L, S) : false) }); const sol = solve(g3, L1, acts, 22, G.key ? null : key); const p = sol ? 1 + par(sol).cost : null;
    res.push([best, p, l[2]]);
  });
  out[g] = res; console.error(g, res.map(r => r[1] + '/' + r[2]).join(' '));
}
fs.writeFileSync('single.json', JSON.stringify(out));
