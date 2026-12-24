// Playwright ile 13. tur oyunlarının her bölümünü çözüm programıyla oynatır.
// node tools/test8.js [oyun...] [--every=N] [--shot]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), every = +((args.find(a => a.startsWith('--every=')) || '--every=1').split('=')[1]), shot = args.includes('--shot');
const dir = path.join(__dirname, 'lv8');
const META = {}; // hata oyunları: base
for (const f of fs.readdirSync(dir)) { const J = JSON.parse(fs.readFileSync(path.join(dir, f))); META[f.slice(0, -5)] = J; }
let keys = args.filter(a => !a.startsWith('--')); if (!keys.length) keys = Object.keys(META);
(async () => {
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.addInitScript(() => { const st = window.setTimeout; window.setTimeout = (f, d, ...a) => st(f, Math.max(0, (d || 0) / 25), ...a); localStorage.setItem('mk-teacher', JSON.stringify({ unlockAll: true })); window.__mkBot = true; });
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await pg.waitForTimeout(500);
  let bad = 0, n = 0;
  for (const key of keys) {
    const J = META[key]; const base = J.base || key, B = META[base];
    await pg.evaluate(k => { location.hash = '#' + k; }, key); await pg.waitForTimeout(300);
    const ok = await pg.evaluate(k => !!window.gridGame && window.gridGame.games().includes(k), key);
    if (!ok) { console.log(key, 'TANIMSIZ'); bad++; continue; }
    for (let i = 0; i < B.levels.length; i += every) {
      const sol = B.sols[i]; n++;
      const res = await pg.evaluate(async ([i, sol, isBug]) => {
        const T = window.gridGame._t; T.load(i); await new Promise(r => setTimeout(r, 30));
        const out = {};
        if (isBug) { T.run(); for (let t = 0; t < 1500; t++) { await new Promise(r => setTimeout(r, 20)); const s = T.st(); if (s.win || s.fail) { out.bugFail = s.fail; break; } } T.load(i); await new Promise(r => setTimeout(r, 30)); }
        T.put(sol.ps || [sol.p], null, sol.fn); T.run();
        for (let t = 0; t < 1500; t++) { await new Promise(r => setTimeout(r, 20)); const s = T.st(); if (s.win || s.fail) return Object.assign(out, s); }
        return Object.assign(out, T.st(), { timeout: 1 });
      }, [i, sol, !!J.base]);
      const good = res.win && (J.base ? res.bugFail : res.stars === 3);
      if (!good) { bad++; console.log(key, i, B.levels[i][0], JSON.stringify(res)); }
      if (shot && i % 20 === 0) await pg.screenshot({ path: `/tmp/u8_${key}_${i}.png` });
    }
    console.log(key, 'bitti');
  }
  console.log('test', n, 'hata', bad, errs.length ? 'konsol: ' + [...new Set(errs)].slice(0, 5).join(' | ') : '');
  await br.close();
})();
