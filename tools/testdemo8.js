// "Nasıl oynanır?" örneklerini her oyunda oynatır: sonda başarı kapağı, yıldız ve kazanma kaydı yok, listede giriş var.
const { chromium } = require('playwright'); const path = require('path');
const D = require('./demo8.json'), only = process.argv.slice(2);
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { const st = window.setTimeout; window.setTimeout = (f, d, ...a) => st(f, Math.max(0, (d || 0) / 20), ...a); localStorage.setItem('mk-teacher', JSON.stringify({ unlockAll: true })); window.__mkBot = true; });
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(500);
  let bad = 0;
  for (const k of Object.keys(D)) { if (only.length && !only.includes(k)) continue;
    await pg.evaluate(k => { location.hash = (window.MK_GAMES.find(g => g.key === k) || {}).href || '#' + k; }, k); await pg.waitForTimeout(150);
    const r = await pg.evaluate(async () => {
      const wins0 = (window.mkData.log(window.mkData.active()) || []).filter(e => e.e === 'win').length;
      const entry = !!document.querySelector('#lvlList .u8demo'); window.MK8_DEMO.play();
      for (let t = 0; t < 1500 && window.MK8_DEMO.on(); t++) await new Promise(r => setTimeout(r, 20));
      await new Promise(r => setTimeout(r, 50));
      const cover = document.querySelector('#stage .demo-cover.end'), s = window.gridGame._t.st();
      const wins1 = (window.mkData.log(window.mkData.active()) || []).filter(e => e.e === 'win').length;
      const ok = /sıra sende/.test(document.getElementById('tip').textContent);
      document.querySelector('#stage .demo-cover.end [data-go]') && document.querySelector('#stage .demo-cover.end [data-go]').click();
      const blocks = document.querySelectorAll('#canvas [data-id]').length;
      return { entry, cover: !!cover, ok, winShown: s.win, stars: s.stars, newWins: wins1 - wins0, blocksAfter: blocks };
    });
    const good = r.entry && r.cover && r.ok && !r.winShown && !r.stars && !r.newWins;
    if (!good) { bad++; console.log(k, JSON.stringify(r)); }
  }
  console.log('örnek hata', bad, errs.length ? [...new Set(errs)].slice(0, 4).join(' | ') : ''); await br.close(); })();
