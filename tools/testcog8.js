// Bilişsel oyunları bot kipinde oynatır (doğru cevabı seçer), kazanmayı ve konsol hatasını denetler.
const { chromium } = require('playwright'); const path = require('path');
const KEYS = ['hizlisay', 'karsilastir', 'eksiksayi', 'zartopla', 'sesavci', 'ugurbocek', 'canta', 'rakam', 'noktahaf', 'gecen', 'melodi', 'simetri', 'dondur', 'parcabul', 'kupsay', 'sekilsay', 'hangiyol', 'boyut', 'hece', 'kafiye', 'sonharf', 'duygu', 'meslek', 'neisi', 'uymaz', 'konum2'];
const args = process.argv.slice(2), keys = args.filter(a => !a.startsWith('--')).length ? args.filter(a => !a.startsWith('--')) : KEYS, shot = args.includes('--shot');
(async () => {
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/Fetch API|manifest|paket/.test(m.text())) errs.push(m.text()); });
  await pg.addInitScript(() => { localStorage.setItem('mk-teacher', JSON.stringify({ unlockAll: true })); window.__mkBot = true; });
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(500);
  let bad = 0;
  for (const key of keys) {
    await pg.evaluate(k => { location.hash = '#' + k; }, key); await pg.waitForTimeout(250);
    for (const i of [0, 12, 27, 39]) {
      const r = await pg.evaluate(async i => { const T = window.gridGame._t; T.load(i); await new Promise(r => setTimeout(r, 50)); T.run(); for (let t = 0; t < 900; t++) { await new Promise(r => setTimeout(r, 40)); const s = T.st(); if (s.win || s.fail) return s; } return Object.assign(T.st(), { timeout: 1 }); }, i);
      if (!r.win) { bad++; console.log(key, i, JSON.stringify(r)); }
      if (shot && i === 27) { await pg.evaluate(async i => { const T = window.gridGame._t; window.__mkBot = false; T.load(i); await new Promise(r => setTimeout(r, 50)); T.run(); }, i); await pg.waitForTimeout(2600); await pg.screenshot({ path: `/tmp/q8_${key}.png` }); await pg.evaluate(() => { window.__mkBot = true; window.gridGame._t.load(0); }); }
    }
    console.log(key, 'tamam');
  }
  console.log('hata', bad, errs.length ? [...new Set(errs)].slice(0, 6).join(' | ') : '');
  await br.close();
})();
