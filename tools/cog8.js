  // ======================================================================
  // 13. tur (2-3 Aralık 2026): 26 yeni bilişsel oyun (Sayı, Dikkat, Hafıza, Şekil ve Uzam, Kelime ve Kavram)
  // Ortak soru motoru Q8: her denemede üstte bir sahne, altta seçenekler; dikkat motoru (trial) kaydeder.
  // ======================================================================
  {
    const xsh = (R, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const xpick = (R, a) => a[Math.floor(R() * a.length)];
    const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
    const xEmo = s => `<span class="xe">${s}</span>`;
    const fast = () => bot() ? .04 : 1;
    const xsleep = ms => sleep(Math.max(10, ms * fast()));
    const say = s => { if (!bot() && window.mkSay) mkSay(s); };
    const good = () => tone(880, .1, 'triangle', .09), bad = () => tone(200, .15, 'square', .05);
    const setQ = (id, t) => { const e = $(id); if (e) e.innerHTML = t; };
    async function pickOne(st, tok, opts, ci, ms, box) {
      const c = absEl(st, 'achoice xch2', box || pctBox(2, 66, 96, 31)); c.innerHTML = opts.map(o => `<button type="button">${o}</button>`).join('');
      const bs = [...c.querySelectorAll('button')].map((b, i) => [b, i]);
      const r = await waitTap(bs, ms || 0, ci, tok); if (tok !== runToken) return null;
      bs[ci][0].classList.add('right');
      if (r.v === ci) { trial(true, r.rt, 'hit'); good(); } else if (r.v === null) { trial(false, null, 'miss'); tone(260, .15, 'square', .04); } else { bs[r.v][0].classList.add('wrong'); trial(false, r.rt, 'wrong'); bad(); }
      await xsleep(r.v === ci ? 900 : 1500); c.remove(); return r.v === ci;
    }
    const ask = (lbl, id) => `<span class="ask-lbl">${lbl}</span><span class="ask-q" id="${id}"></span><span class="adots"></span>`;
    const GN = n => n.map(g => [1, 2, 3, 4, 5].map(i => `${g} ${i}`));
    const lev = (names, fn, base) => mkLevels(GN(names), (g, i) => Object.assign({ seed: base + g * 10 + i, pass: .74, g, i }, fn(g, i)));
    const opt3 = (R, right, wrongs, n = 3) => { const o = xsh(R, [right, ...xsh(R, wrongs.filter(w => w !== right)).slice(0, n - 1)]); return { opts: o, ci: o.indexOf(right) }; };
    const numOpts = (R, v, n = 3, lo = 0) => { const w = new Set(); for (let d = 1; w.size < n - 1 && d < 9; d++) { if (R() < .5) { if (v - d >= lo) w.add(v - d); if (w.size < n - 1) w.add(v + d); } else { w.add(v + d); if (w.size < n - 1 && v - d >= lo) w.add(v - d); } } return opt3(R, v, [...w], n); };
    const big = n => `<b class="q8num">${n}</b>`;
    const Q8 = window.MK8_Q = {};
    const qgame = (key, o) => {
      SIMS.G[key] = { parse: ([name, P]) => ({ name, par: 0, P }), init: () => ({}), robots: () => [], act: () => [], done: () => false };
      SIM_UI[key] = {
        build(st) { st.classList.add('attn'); simEls.top = absEl(st, 'xzt q8top', pctBox(6, 2, 88, 61)); },
        ask: () => ask(o.lbl || 'Soru', 'q8_' + key),
        async play(L, tok) {
          const P = L.P, R = mulberry(P.seed), st = $('stage');
          for (let t = 0; t < P.trials; t++) {
            if (tok !== runToken) return;
            const Q = o.gen(R, P, t); setQ('q8_' + key, Q.q || '');
            if (Q.show != null) { simEls.top.innerHTML = Q.show; retrigger(simEls.top, 'pop'); if (Q.sayShow) say(Q.sayShow); await xsleep(Q.ms || 1500); if (tok !== runToken) return; }
            if (Q.pre) { await Q.pre(simEls.top, tok); if (tok !== runToken) return; }
            simEls.top.innerHTML = Q.top || ''; if (Q.show == null && !Q.pre) retrigger(simEls.top, 'pop');
            if (Q.say) say(Q.sayOpts ? `${Q.say} ${Q.sayOpts.join(', ')}.` : Q.say); // seçenekler okuma bilmeyen çocuk için sesli de söylenir
            st.style.setProperty('--bw', Q.bw || (Q.opts.length > 3 ? '22%' : '28%')); st.style.setProperty('--bf', Q.bf || '6cqw');
            await pickOne(st, tok, Q.opts, Q.ci, P.ms || 0);
          }
        }
      };
      Q8[key] = o;
    };
    // ---- çizim yardımcıları
    const dotsHtml = (n, e, R, cols = 5, rows = 3) => { const cells = xsh(R, [...Array(cols * rows).keys()]).slice(0, n); return `<div class="q8field">${cells.map(c => `<i style="left:${(c % cols) * (100 / cols) + 3}%;top:${Math.floor(c / cols) * (100 / rows) + 4}%;width:${100 / cols - 6}%;height:${100 / rows - 8}%">${e}</i>`).join('')}</div>`; };
    const gridSvg = (n, on, opt = {}) => { const s = 100 / n; return `<svg viewBox="0 0 100 100" class="q8g">${[...Array(n * n).keys()].map(i => { const c = i % n, r = Math.floor(i / n), v = on[i]; return `<rect x="${c * s + 2}" y="${r * s + 2}" width="${s - 4}" height="${s - 4}" rx="4" fill="${v ? (typeof v === 'string' ? v : '#f3952a') : '#eef2f8'}" stroke="#c9d3e3" stroke-width="1.5"/>`; }).join('')}${opt.mid ? `<path d="M50 0 V100" stroke="#a066dc" stroke-width="2.5" stroke-dasharray="5 4"/>` : ''}</svg>`; };
    const PAL = ['#e8504a', '#3a8de6', '#f6c512', '#35b878', '#a066dc'];
    const FRUIT = ['🍎', '🍌', '🍓', '🍇', '🍊', '🍐', '🍒', '🍉', '🥝', '🍋'], ANIM = ['🐶', '🐱', '🐰', '🐻', '🐸', '🐵', '🦊', '🐮', '🐷', '🐔', '🐘', '🦁'], VEH = ['🚗', '🚌', '🚲', '✈️', '🚂', '⛵', '🚁', '🚜', '🚀', '🛴'], OBJ = ['🎈', '⚽', '🧸', '📕', '✏️', '🔑', '🎩', '🧦', '🕶️', '🧢', '🪁', '🎁', '🧩', '🪀', '☂️', '🔔'];
    const ALL = [...FRUIT, ...ANIM, ...VEH, ...OBJ];

    // =================== SAYI ===================
    qgame('hizlisay', { lbl: 'Kaç tane?', gen(R, P) { const n = ri(R, ...P.n), e = xpick(R, ['🔵', '⭐', '🍎', '🐞', '🟣', '🌸']), o = numOpts(R, n, P.k, 1); return { show: dotsHtml(n, e, R), ms: P.flash, top: `<b class="q8big">?</b>`, q: 'Kaç tane gördün?', say: 'Kaç tane gördün?', opts: o.opts.map(big), ci: o.ci }; } });
    qgame('karsilastir', { lbl: 'Hangisi?', gen(R, P) {
      const a = ri(R, ...P.n); let b; do b = ri(R, ...P.n); while (Math.abs(a - b) < P.d || a === b); const e = xpick(R, ['🍎', '🍪', '⭐', '🐟', '🎈']), e2 = P.mix ? xpick(R, ['🍉', '🎃', '🐘']) : e;
      const less = P.less && R() < .5, want = less ? (a < b ? 0 : 1) : (a > b ? 0 : 1);
      const grp = (n, em, small) => `<span class="q8grp${small ? ' sm' : ''}">${Array(n).fill(em).join('')}</span>`;
      const swap = P.mix && R() < .5; // az olan iri, çok olan minik
      return { top: '', q: less ? 'Hangisinde <b>daha az</b> var?' : 'Hangisinde <b>daha çok</b> var?', say: less ? 'Hangisinde daha az var?' : 'Hangisinde daha çok var?', opts: [grp(a, a < b && swap ? e2 : e, a > b && swap), grp(b, b < a && swap ? e2 : e, b > a && swap)], ci: want, bw: '44%', bf: '4.2cqw' };
    } });
    qgame('eksiksayi', { lbl: 'Eksik sayı', gen(R, P) {
      const step = xpick(R, P.steps), len = P.len, st = ri(R, P.lo, P.hi), seq = Array.from({ length: len }, (_, i) => st + i * step), hole = P.hole === 'end' ? len - 1 : ri(R, 1, len - 2);
      if (seq.some(x => x < 0 || x > 20)) return this.gen(R, P);
      const o = numOpts(R, seq[hole], 3, 0);
      return { top: `<div class="q8train">${seq.map((v, i) => `<span class="${i === hole ? 'q' : ''}">${i === hole ? '?' : v}</span>`).join('')}</div>`, q: 'Hangi sayı eksik?', say: 'Hangi sayı eksik?', opts: o.opts.map(big), ci: o.ci };
    } });
    const DIE = n => `<svg viewBox="0 0 60 60" class="q8die"><rect x="3" y="3" width="54" height="54" rx="11" fill="#fff" stroke="#55657e" stroke-width="3"/>${({ 1: [[30, 30]], 2: [[18, 18], [42, 42]], 3: [[16, 16], [30, 30], [44, 44]], 4: [[18, 18], [42, 18], [18, 42], [42, 42]], 5: [[16, 16], [44, 16], [30, 30], [16, 44], [44, 44]], 6: [[18, 15], [42, 15], [18, 30], [42, 30], [18, 45], [42, 45]] })[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#2c3850"/>`).join('')}</svg>`;
    qgame('zartopla', { lbl: 'Zar', gen(R, P) {
      const ds = Array.from({ length: P.dice }, () => ri(R, 1, P.max)), s = ds.reduce((a, b) => a + b, 0); if (s > P.cap) return this.gen(R, P);
      const o = numOpts(R, s, P.k, 1);
      return { top: `<div class="q8dice">${ds.map(DIE).join('<b>+</b>')}</div>`, q: P.dice === 1 ? 'Zarda kaç nokta var?' : 'Hepsi birden kaç?', say: P.dice === 1 ? 'Zarda kaç nokta var?' : 'Hepsi birden kaç?', opts: o.opts.map(big), ci: o.ci, ms: 0 };
    } });

    // =================== DİKKAT ===================
    const HI = [880, 988, 1047], LO = [196, 220, 247];
    qgame('sesavci', { lbl: 'Dinle', gen(R, P) {
      const play = async (fs, tok) => { for (const f of fs) { if (tok !== runToken) return; tone(f, .45, 'sine', .14); await xsleep(650); } await xsleep(200); };
      if (P.mode === 'hl') { const hi = R() < .5, f = hi ? xpick(R, HI) : xpick(R, LO); return { pre: async (el, tok) => { el.innerHTML = `<b class="q8big">🎧</b>`; await xsleep(400); await play([f], tok); }, top: `<b class="q8big">🎧</b>`, q: 'İnce ses mi, kalın ses mi?', say: 'İnce ses mi, kalın ses mi?', opts: [`${xEmo('🐭')}<small>ince</small>`, `${xEmo('🐻')}<small>kalın</small>`], ci: hi ? 0 : 1 }; }
      if (P.mode === 'same') { const a = xpick(R, [...HI, ...LO, 523, 659]); const same = R() < .5; let b = a; if (!same) b = xpick(R, [...HI, ...LO, 523, 659].filter(x => Math.abs(x - a) >= P.gap)); return { pre: async (el, tok) => { el.innerHTML = `<b class="q8big">🎧</b>`; await xsleep(400); await play([a, b], tok); }, top: `<b class="q8big">🎧</b>`, q: 'İki ses aynı mı?', say: 'İki ses aynı mı, farklı mı?', opts: [`${xEmo('🟰')}<small>aynı</small>`, `${xEmo('↕️')}<small>farklı</small>`], ci: same ? 0 : 1 }; }
      if (P.mode === 'odd') { const a = xpick(R, [523, 659, 784]), b = a * (R() < .5 ? 1.5 : .6), k = ri(R, 0, 2), fs = [a, a, a]; fs[k] = b; return { pre: async (el, tok) => { el.innerHTML = `<div class="q8train">${[1, 2, 3].map(i => `<span>${i}</span>`).join('')}</div>`; await xsleep(300); for (let i = 0; i < 3; i++) { if (tok !== runToken) return; el.querySelectorAll('.q8train span').forEach((s, j) => s.classList.toggle('q', j === i)); tone(fs[i], .45, 'sine', .14); await xsleep(700); } }, top: `<div class="q8train"><span>1</span><span>2</span><span>3</span></div>`, q: 'Hangi ses farklıydı?', say: 'Hangi ses farklıydı?', opts: [1, 2, 3].map(big), ci: k }; }
      const n = P.len, his = Array.from({ length: n }, () => R() < .45), c = his.filter(Boolean).length; const fs = his.map(h => h ? xpick(R, HI) : xpick(R, LO)); const o = numOpts(R, c, 3, 0);
      return { pre: async (el, tok) => { el.innerHTML = `<b class="q8big">🐭?</b>`; await xsleep(400); await play(fs, tok); }, top: `<b class="q8big">🐭?</b>`, q: 'Kaç kez ince ses duydun?', say: 'Kaç kez ince ses duydun?', opts: o.opts.map(big), ci: o.ci };
    } });
    qgame('ugurbocek', { lbl: 'Say', gen(R, P) {
      const n = ri(R, ...P.n), tot = P.tot, others = xsh(R, P.dis), cells = xsh(R, [...Array(P.cols * P.rows).keys()]).slice(0, tot);
      const items = cells.map((c, i) => [c, i < n ? '🐞' : others[i % others.length]]);
      const o = numOpts(R, n, 3, 0);
      return { top: `<div class="q8field">${items.map(([c, e]) => `<i style="left:${(c % P.cols) * (100 / P.cols) + 1}%;top:${Math.floor(c / P.cols) * (100 / P.rows) + 2}%;width:${100 / P.cols - 2}%;height:${100 / P.rows - 4}%">${e}</i>`).join('')}</div>`, q: 'Kaç uğur böceği var?', say: 'Kaç uğur böceği var?', opts: o.opts.map(big), ci: o.ci };
    } });

    // =================== HAFIZA ===================
    qgame('canta', { lbl: 'Çanta', gen(R, P) {
      const pool = xsh(R, OBJ.concat(FRUIT)), list = pool.slice(0, P.k), rest = pool.slice(P.k);
      const notQ = P.not && R() < .5;
      const o = notQ ? opt3(R, rest[0], list, 4) : opt3(R, xpick(R, list), rest, P.opts);
      return { show: `<div class="q8row">${list.map(xEmo).join('')}</div><b class="q8cap">🎒 Çantaya koy!</b>`, ms: P.flash, top: `<b class="q8big">🎒</b>`, q: notQ ? 'Hangisi çantada <b>yoktu</b>?' : 'Hangisi çantadaydı?', say: notQ ? 'Hangisi çantada yoktu?' : 'Hangisi çantadaydı?', opts: o.opts.map(xEmo), ci: o.ci };
    } });
    qgame('rakam', { lbl: 'Rakamlar', gen(R, P) {
      const seq = Array.from({ length: P.len }, () => ri(R, 1, 9)), s = seq.join(' ');
      const sw = [...seq]; const i = ri(R, 0, seq.length - 2); [sw[i], sw[i + 1]] = [sw[i + 1], sw[i]]; const ch = [...seq]; ch[ri(R, 0, seq.length - 1)] = (seq[0] % 9) + 1;
      const cand = [s, sw.join(' '), ch.join(' '), [...seq].reverse().join(' ')].filter((x, j, a) => a.indexOf(x) === j);
      if (cand.length < 3) return this.gen(R, P);
      const o = opt3(R, s, cand.slice(1), 3);
      return { pre: async (el, tok) => { for (const d of seq) { if (tok !== runToken) return; el.innerHTML = `<b class="q8big">${d}</b>`; retrigger(el, 'pop'); say(String(d)); tone(500 + d * 40, .15, 'triangle', .08); await xsleep(P.gap); } el.innerHTML = ''; await xsleep(300); }, top: `<b class="q8big">🔢</b>`, q: 'Rakamlar hangi sırayla geldi?', say: 'Rakamlar hangi sırayla geldi?', opts: o.opts.map(x => `<b class="q8seq">${x}</b>`), ci: o.ci, bw: '30%' };
    } });
    qgame('noktahaf', { lbl: 'Yerler', gen(R, P) {
      const n = P.size, on = new Set(xsh(R, [...Array(n * n).keys()]).slice(0, P.k)), mk = s => gridSvg(n, [...Array(n * n).keys()].map(i => s.has(i)));
      const alts = []; for (let t = 0; t < 20 && alts.length < 3; t++) { const s = new Set(on); const a = xpick(R, [...on]); s.delete(a); let b; do b = ri(R, 0, n * n - 1); while (s.has(b) || b === a); s.add(b); const key = [...s].sort().join(); if (!alts.some(x => x[0] === key)) alts.push([key, s]); }
      const o = opt3(R, 'X', alts.map((_, i) => i), P.opts); const opts = o.opts.map(x => x === 'X' ? mk(on) : mk(alts[x][1]));
      return { show: `<div class="q8gbig">${mk(on)}</div>`, ms: P.flash, top: `<b class="q8big">❓</b>`, q: 'Hangi kareler yanıyordu?', say: 'Hangi kareler yanıyordu?', opts, ci: o.ci, bw: P.opts > 3 ? '22%' : '28%' };
    } });
    qgame('gecen', { lbl: 'Geçit', gen(R, P) {
      const items = xsh(R, ALL).slice(0, P.k), mode = xpick(R, P.modes);
      let right, q, sayq;
      if (mode === 'first') { right = items[0]; q = 'İlk hangisi geçti?'; } else if (mode === 'last') { right = items[items.length - 1]; q = 'En son hangisi geçti?'; }
      else { const j = ri(R, 0, items.length - 2); right = items[j + 1]; q = `${xEmo(items[j])} geçtikten <b>sonra</b> hangisi geçti?`; sayq = 'Bundan sonra hangisi geçti?'; }
      const o = opt3(R, right, items.filter(x => x !== right), Math.min(P.opts, items.length));
      return { pre: async (el, tok) => { for (const it of items) { if (tok !== runToken) return; el.innerHTML = `<span class="q8walk">${xEmo(it)}</span>`; tone(600, .05, 'triangle', .05); await xsleep(P.gap); } el.innerHTML = ''; await xsleep(200); }, top: mode === 'after' ? `<b class="q8big">${xEmo(items[items.indexOf(right) - 1])}➡️❓</b>` : `<b class="q8big">${mode === 'first' ? '1️⃣' : '🔚'}</b>`, q, say: sayq || q, opts: o.opts.map(xEmo), ci: o.ci };
    } });
    const NOTE8 = [[523, '#e8504a'], [587, '#f3952a'], [659, '#f6c512'], [784, '#35b878'], [880, '#3a8de6'], [988, '#a066dc']];
    qgame('melodi', { lbl: 'Melodi', gen(R, P) {
      const seq = Array.from({ length: P.len }, () => ri(R, 0, P.notes - 1)); const key = seq.join();
      const alts = []; for (let t = 0; t < 30 && alts.length < 3; t++) { const s = [...seq]; if (R() < .5) { const i = ri(R, 0, s.length - 2); [s[i], s[i + 1]] = [s[i + 1], s[i]]; } else s[ri(R, 0, s.length - 1)] = ri(R, 0, P.notes - 1); if (s.join() !== key && !alts.some(a => a.join() === s.join())) alts.push(s); }
      const dots = s => `<span class="q8mel">${s.map(i => `<i style="background:${NOTE8[i][1]}"></i>`).join('')}</span>`;
      const o = opt3(R, 'X', alts.map((_, i) => i), 3);
      return { pre: async (el, tok) => { el.innerHTML = `<div class="q8bars">${NOTE8.slice(0, P.notes).map(([, c]) => `<i style="background:${c}"></i>`).join('')}</div>`; await xsleep(500); const bars = el.querySelectorAll('.q8bars i'); for (const i of seq) { if (tok !== runToken) return; bars[i].classList.add('on'); tone(NOTE8[i][0], .4, 'triangle', .12); await xsleep(P.gap); bars[i].classList.remove('on'); await xsleep(120); } }, top: `<b class="q8big">🎵</b>`, q: 'Hangi melodiyi duydun?', say: 'Hangi melodiyi duydun?', opts: o.opts.map(x => dots(x === 'X' ? seq : alts[x])), ci: o.ci, bw: '30%' };
    } });

    // =================== ŞEKİL VE UZAM ===================
    qgame('simetri', { lbl: 'Ayna', gen(R, P) {
      const n = P.size, h = n / 2, cols = PAL.slice(0, P.colors);
      const left = Array.from({ length: n * h }, () => R() < P.fill ? xpick(R, cols) : 0); if (!left.some(Boolean)) return this.gen(R, P);
      const full = rightHalf => [...Array(n * n).keys()].map(i => { const c = i % n, r = Math.floor(i / n); return c < h ? left[r * h + c] : rightHalf[r * h + (c - h)]; });
      const mirror = left.map((_, i) => { const r = Math.floor(i / h), c = i % h; return left[r * h + (h - 1 - c)]; });
      const copy = [...left]; const rnd = mirror.map(v => R() < .3 ? (v ? 0 : xpick(R, cols)) : v);
      const half = arr => gridSvg(h, [...Array(h * h).keys()].map(i => 0)).replace(/.*/, '') || '';
      const halfSvg = arr => { const s = 100 / h; return `<svg viewBox="0 0 ${50} 100" class="q8g half">${[...Array(n * h).keys()].map(i => { const r = Math.floor(i / h), c = i % h; return `<rect x="${c * 50 / h + 1.5}" y="${r * 100 / n + 1.5}" width="${50 / h - 3}" height="${100 / n - 3}" rx="3" fill="${arr[i] || '#eef2f8'}" stroke="#c9d3e3" stroke-width="1.2"/>`; }).join('')}</svg>`; };
      const cand = [[mirror, 1], [copy, 0], [rnd, 0]].filter(([a], j, all) => all.findIndex(([b]) => b.join() === a.join()) === j);
      if (cand.length < 3 || copy.join() === mirror.join()) return this.gen(R, P);
      const o = xsh(R, cand); const lf = `<svg viewBox="0 0 100 100" class="q8g">${[...Array(n * n).keys()].map(i => { const c = i % n, r = Math.floor(i / n), v = c < h ? left[r * h + c] : 0; return `<rect x="${c * 100 / n + 1.5}" y="${r * 100 / n + 1.5}" width="${100 / n - 3}" height="${100 / n - 3}" rx="3" fill="${c < h ? (v || '#eef2f8') : '#fff'}" stroke="${c < h ? '#c9d3e3' : '#e3e9f2'}" stroke-width="1.2" ${c >= h ? 'stroke-dasharray="3 3"' : ''}/>`; }).join('')}<path d="M50 0 V100" stroke="#a066dc" stroke-width="2.5" stroke-dasharray="5 4"/></svg>`;
      return { top: `<div class="q8gbig">${lf}</div>`, q: 'Aynada öbür yarısı hangisi?', say: 'Aynanın öbür yarısı hangisi?', opts: o.map(([a]) => halfSvg(a)), ci: o.findIndex(([, ok]) => ok), bw: '20%' };
    } });
    const SHAPES = [[[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]], [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], [[1, 0], [0, 1], [1, 1], [1, 2], [2, 2]]];
    const rot = s => s.map(([x, y]) => [2 - y, x]), flip = s => s.map(([x, y]) => [2 - x, y]);
    const norm = s => { const mx = Math.min(...s.map(p => p[0])), my = Math.min(...s.map(p => p[1])); return s.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
    const shSvg = (s, col, mark) => `<svg viewBox="0 0 90 90" class="q8g">${s.map(([x, y], i) => `<rect x="${x * 30 + 2}" y="${y * 30 + 2}" width="26" height="26" rx="4" fill="${i === mark ? '#2c3850' : col}"/>`).join('')}</svg>`;
    qgame('dondur', { lbl: 'Döndür', gen(R, P) {
      let s = xpick(R, SHAPES.slice(0, P.shapes)); const col = xpick(R, PAL), mark = P.mark ? ri(R, 0, s.length - 1) : -1;
      const tag = s.map((p, i) => [...p, i]); const rotT = t => t.map(([x, y, i]) => [2 - y, x, i]), flipT = t => t.map(([x, y, i]) => [2 - x, y, i]);
      let a = tag; const r = ri(R, 1, 3); for (let i = 0; i < r; i++) a = rotT(a);
      const nm = t => { const mx = Math.min(...t.map(p => p[0])), my = Math.min(...t.map(p => p[1])); return t.map(([x, y, i]) => [x - mx, y - my, i]); };
      const key = t => nm(t).map(p => p.slice(0, 2)).sort((a, b) => a[0] - b[0] || a[1] - b[1]).join(';');
      const wrongs = []; let f = flipT(tag); for (let i = 0; i < 4; i++) { if (key(f) !== key(a) && !wrongs.some(w => key(w) === key(f))) wrongs.push(f); f = rotT(f); }
      if (wrongs.length < P.opts - 1) return this.gen(R, P);
      const o = xsh(R, [[a, 1], ...xsh(R, wrongs).slice(0, P.opts - 1).map(w => [w, 0])]);
      const draw = t => { const n = nm(t); return shSvg(n.map(p => p.slice(0, 2)), col, mark < 0 ? -1 : n.findIndex(p => p[2] === mark)); };
      return { top: `<div class="q8gbig">${draw(tag)}</div>`, q: 'Hangisi aynı şeklin <b>döndürülmüşü</b>?', say: 'Hangisi aynı şeklin döndürülmüşü?', opts: o.map(([t]) => draw(t)), ci: o.findIndex(([, ok]) => ok), bw: P.opts > 3 ? '20%' : '26%' };
    } });
    qgame('parcabul', { lbl: 'Eksik parça', gen(R, P) {
      const n = P.n, syms = xsh(R, P.pool === 'f' ? FRUIT : ANIM).slice(0, n), sh = xsh(R, [...Array(n).keys()]);
      const sq = [...Array(n).keys()].map(r => [...Array(n).keys()].map(c => syms[(sh[c] + r * (P.shift || 1)) % n]));
      const hr = ri(R, 0, n - 1), hc = ri(R, 0, n - 1), right = sq[hr][hc];
      const o = opt3(R, right, syms.filter(x => x !== right), Math.min(n, 4));
      return { top: `<div class="q8latin" style="--n:${n}">${sq.map((row, r) => row.map((e, c) => `<span class="${r === hr && c === hc ? 'q' : ''}">${r === hr && c === hc ? '?' : e}</span>`).join('')).join('')}</div>`, q: 'Her sırada ve her sütunda hepsinden bir tane var. Eksik hangisi?', say: 'Eksik parça hangisi?', opts: o.opts.map(xEmo), ci: o.ci };
    } });
    const CUBE = (x, y, col) => `<g transform="translate(${x},${y})"><path d="M0 8 L12 0 L36 0 L24 8Z" fill="${col}" filter="brightness(1.25)" opacity=".85"/><path d="M24 8 L36 0 L36 24 L24 32Z" fill="${col}" opacity=".7"/><rect x="0" y="8" width="24" height="24" fill="${col}" stroke="rgba(0,0,0,.25)"/><path d="M0 8 L12 0 L36 0 L36 24 L24 32 L0 32Z" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/></g>`;
    qgame('kupsay', { lbl: 'Küpler', gen(R, P) {
      const cols = ri(R, ...P.cols), hs = Array.from({ length: cols }, () => ri(R, 1, P.h)), tot = hs.reduce((a, b) => a + b, 0); if (tot > P.cap || tot < 2) return this.gen(R, P);
      const col = xpick(R, PAL); const W2 = cols * 26 + 20, H2 = P.h * 24 + 20;
      const svg = `<svg viewBox="0 0 ${W2} ${H2}" class="q8cubes">${hs.map((h, c) => Array.from({ length: h }, (_, k) => CUBE(4 + c * 26, H2 - 34 - k * 24, col)).join('')).join('')}</svg>`;
      const o = numOpts(R, tot, 3, 1);
      return { top: svg, q: 'Kaç küp var?', say: 'Kaç küp var?', opts: o.opts.map(big), ci: o.ci };
    } });
    const SHP = { ucgen: ['üçgen', (x, y, s, c) => `<path d="M${x} ${y - s} L${x + s} ${y + s * .8} L${x - s} ${y + s * .8}Z" fill="${c}"/>`], kare: ['kare', (x, y, s, c) => `<rect x="${x - s * .85}" y="${y - s * .85}" width="${s * 1.7}" height="${s * 1.7}" rx="2" fill="${c}"/>`], daire: ['daire', (x, y, s, c) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${c}"/>`], yildiz: ['yıldız', (x, y, s, c) => `<path d="${[...Array(10).keys()].map(i => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .45 : s * 1.1; return (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(1) + ' ' + (y + r * Math.sin(a)).toFixed(1); }).join(' ')}Z" fill="${c}"/>`] };
    qgame('sekilsay', { lbl: 'Şekiller', gen(R, P) {
      const kinds = Object.keys(SHP).slice(0, P.kinds), want = xpick(R, kinds), n = ri(R, ...P.n), tot = P.tot;
      const cells = xsh(R, [...Array(24).keys()]).slice(0, tot), others = kinds.filter(k => k !== want);
      const svg = `<svg viewBox="0 0 120 80" class="q8shapes">${cells.map((c, i) => { const k = i < n ? want : xpick(R, others); const x = (c % 6) * 20 + 10 + (R() - .5) * 4, y = Math.floor(c / 6) * 20 + 10 + (R() - .5) * 4; return SHP[k][1](x, y, P.var ? 5 + R() * 3 : 6.5, P.col ? xpick(R, PAL) : '#3a8de6'); }).join('')}</svg>`;
      const o = numOpts(R, n, 3, 0);
      return { top: svg, q: `Kaç tane <b>${SHP[want][0]}</b> var?`, say: `Kaç tane ${SHP[want][0]} var?`, opts: o.opts.map(big), ci: o.ci };
    } });
    qgame('hangiyol', { lbl: 'Yol', gen(R, P) {
      const n = P.lanes, tops = xsh(R, ANIM).slice(0, n), bots = xsh(R, ['🦴', '🐟', '🥕', '🍯', '🍌', '🌽']).slice(0, n), rungs = [];
      for (let i = 0; i < P.rungs; i++) { const l = ri(R, 0, n - 2), y = 18 + i * (64 / P.rungs) + R() * (40 / P.rungs); if (!rungs.some(r => Math.abs(r[1] - y) < 5 && Math.abs(r[0] - l) < 2)) rungs.push([l, y]); }
      rungs.sort((a, b) => a[1] - b[1]); const st = ri(R, 0, n - 1); let lane = st; for (const [l] of rungs) { if (l === lane) lane++; else if (l === lane - 1) lane--; }
      const X = i => 15 + i * (90 / (n - 1)) * .78 + (n === 2 ? 20 : 0), xs = [...Array(n).keys()].map(X);
      const svg = `<svg viewBox="0 0 100 100" class="q8ladder">${xs.map(x => `<path d="M${x} 14 V86" stroke="#8a97ab" stroke-width="2.5"/>`).join('')}${rungs.map(([l, y]) => `<path d="M${xs[l]} ${y} H${xs[l + 1]}" stroke="#8a97ab" stroke-width="2.5"/>`).join('')}${tops.map((e, i) => `<text x="${xs[i]}" y="11" font-size="11" text-anchor="middle" class="e">${e}</text>`).join('')}${bots.map((e, i) => `<text x="${xs[i]}" y="98" font-size="10" text-anchor="middle" class="e">${e}</text>`).join('')}<circle cx="${xs[st]}" cy="14" r="2.8" fill="#e8504a"/></svg>`;
      return { top: svg, q: `${xEmo(tops[st])} çizgiyi izlerse neye varır? Köprü görünce köprüden geç!`, say: 'Çizgiyi izle, köprü görünce geç. Nereye varır?', opts: bots.map(xEmo), ci: lane };
    } });
    qgame('boyut', { lbl: 'Boyut', gen(R, P) {
      const e = xpick(R, [...FRUIT, ...ANIM]), n = P.k, base = 2.6, sizes = xsh(R, Array.from({ length: n }, (_, i) => base + i * P.step)); const most = P.small ? false : (!P.both || R() < .5);
      const ci = sizes.indexOf(most ? Math.max(...sizes) : Math.min(...sizes));
      return { top: `<b class="q8big">${most ? '⬆️' : '⬇️'}</b>`, q: most ? 'En <b>büyük</b> hangisi?' : 'En <b>küçük</b> hangisi?', say: most ? 'En büyük hangisi?' : 'En küçük hangisi?', opts: sizes.map(s => `<span class="xe" style="font-size:${s}cqw">${e}</span>`), ci, bw: n > 3 ? '20%' : '26%' };
    } });

    // =================== KELİME VE KAVRAM ===================
    const WORDS = [['top', '⚽'], ['ev', '🏠'], ['göz', '👁️'], ['kuş', '🐦'], ['ay', '🌙'], ['kar', '❄️'], ['süt', '🥛'], ['diş', '🦷'], ['kedi', '🐱'], ['elma', '🍎'], ['balık', '🐟'], ['ayı', '🐻'], ['araba', '🚗'], ['kalem', '✏️'], ['çanta', '👜'], ['bulut', '☁️'], ['tavşan', '🐰'], ['çiçek', '🌸'], ['ağaç', '🌳'], ['muz', '🍌'], ['saat', '⏰'], ['kitap', '📕'], ['balon', '🎈'], ['yıldız', '⭐'], ['kelebek', '🦋'], ['domates', '🍅'], ['zürafa', '🦒'], ['bisiklet', '🚲'], ['penguen', '🐧'], ['kaplumbağa', '🐢'], ['uçurtma', '🪁'], ['dondurma', '🍦'], ['salyangoz', '🐌'], ['ayakkabı', '👟'], ['karpuz', '🍉'], ['şemsiye', '☂️'], ['portakal', '🍊'], ['helikopter', '🚁'], ['timsah', '🐊'], ['gemi', '🚢']];
    const syl = w => [...w].filter(ch => 'aeıioöuü'.includes(ch)).length;
    const wcard = ([w, e], hide) => `<div class="q8word">${xEmo(e)}<b>${hide ? hide(w) : w}</b></div>`;
    qgame('hece', { lbl: 'Hece', gen(R, P) {
      const pool = WORDS.filter(([w]) => syl(w) >= P.lo && syl(w) <= P.hi), it = xpick(R, pool), n = syl(it[0]);
      const o = numOpts(R, n, 3, 1);
      return { top: wcard(it, P.hideWord ? () => '' : null), q: 'Kaç hece? Elini çırparak say!', say: `${it[0]}. Kaç hece? El çırparak say.`, opts: o.opts.map(big), ci: o.ci };
    } });
    const RHY = [[['kale', '🏰'], ['lale', '🌷']], [['kova', '🪣'], ['yuva', '🪺']], [['kaşık', '🥄'], ['ışık', '💡']], [['fare', '🐭'], ['kare', '🟥']], [['armut', '🍐'], ['bulut', '☁️']], [['pasta', '🍰'], ['hasta', '🤒']], [['para', '💰'], ['yara', '🩹']], [['ay', '🌙'], ['çay', '🍵']], [['dil', '👅'], ['fil', '🐘']], [['tuz', '🧂'], ['buz', '🧊']], [['taç', '👑'], ['ağaç', '🌳']], [['koyun', '🐑'], ['oyun', '🎮']]];
    const NONR = [['kedi', '🐱'], ['top', '⚽'], ['elma', '🍎'], ['kitap', '📕'], ['ev', '🏠'], ['saat', '⏰'], ['balık', '🐟'], ['gemi', '🚢'], ['muz', '🍌'], ['kuş', '🐦'], ['kalem', '✏️'], ['çiçek', '🌸']];
    qgame('kafiye', { lbl: 'Kafiye', gen(R, P) {
      const [a, b] = xsh(R, xpick(R, RHY)); const ends = x => x.slice(-2);
      const wr = xsh(R, NONR.filter(([w]) => ends(w) !== ends(a[0]))).slice(0, P.opts - 1); const o = xsh(R, [b, ...wr]);
      return { top: wcard(a), q: `<b>${a[0]}</b> ile hangisi uyaklı? (sonları aynı ses)`, say: `${a[0]}. Hangisi ${a[0]} ile uyaklı?`, opts: o.map(x => `${xEmo(x[1])}<small>${P.words ? x[0] : ''}</small>`), ci: o.indexOf(b), sayOpts: o.map(x => x[0]) };
    } });
    const ABC = 'abcçdefgğhıijklmnoöprsştuüvyz';
    qgame('sonharf', { lbl: 'Son ses', gen(R, P) {
      const it = xpick(R, WORDS.filter(([w]) => w.length <= P.maxLen)), last = it[0].slice(-1);
      const o = opt3(R, last, xsh(R, [...(P.vowels ? 'aeıioöuü' : ABC)]).filter(x => x !== last), P.opts);
      return { top: wcard(it, w => w.slice(0, -1) + '_'), q: `<b>${it[0]}</b> hangi sesle biter?`, say: `${it[0]}. Hangi sesle biter?`, opts: o.opts.map(x => `<b class="q8num">${x.toLocaleUpperCase('tr')}</b>`), ci: o.ci, sayOpts: o.opts };
    } });
    const FEEL = [['mutlu', '😀'], ['üzgün', '😢'], ['kızgın', '😠'], ['şaşkın', '😮'], ['korkmuş', '😨'], ['uykulu', '😴']];
    const SCEN = [['Dondurması yere düştü.', '🍦', 'üzgün'], ['Doğum günü pastası geldi!', '🎂', 'mutlu'], ['Kardeşi oyuncağını kırdı.', '🧸', 'kızgın'], ['Kutudan birden palyaço fırladı!', '🤡', 'şaşkın'], ['Karanlıkta garip bir ses duydu.', '🌑', 'korkmuş'], ['Gece çok geç oldu.', '🌙', 'uykulu'], ['Arkadaşı ona sarıldı.', '🤗', 'mutlu'], ['En sevdiği arkadaşı taşındı.', '🚚', 'üzgün'], ['Hediye paketi açtı.', '🎁', 'mutlu'], ['Büyük bir köpek havladı.', '🐕', 'korkmuş']];
    // Bir olayda iki duygu da doğru olabiliyorsa öteki seçeneklere konmaz
    const YAKIN = { üzgün: ['kızgın'], kızgın: ['üzgün'], şaşkın: ['korkmuş', 'mutlu'], korkmuş: ['şaşkın', 'üzgün'], mutlu: ['şaşkın'], uykulu: [] };
    qgame('duygu', { lbl: 'Duygu', gen(R, P) {
      const pool = FEEL.slice(0, P.feels);
      if (P.scen && R() < .7) { const s = xpick(R, SCEN.filter(s => pool.some(f => f[0] === s[2]))); const right = pool.find(f => f[0] === s[2]); const o = opt3(R, right, pool.filter(f => !YAKIN[right[0]].includes(f[0])), P.opts); return { top: `<div class="q8word">${xEmo(s[1])}<b class="sm">${s[0]}</b></div>`, q: `${s[0]} Nasıl hisseder?`, say: `${s[0]} Nasıl hisseder?`, opts: o.opts.map(f => xEmo(f[1])), ci: o.ci }; }
      const right = xpick(R, pool); const o = opt3(R, right, pool, P.opts);
      return { top: `<b class="q8big">🤔</b>`, q: `Hangisi <b>${right[0]}</b>?`, say: `Hangisi ${right[0]}?`, opts: o.opts.map(f => xEmo(f[1])), ci: o.ci };
    } });
    const JOBS = [['doktor', '🧑‍⚕️', '🩺'], ['aşçı', '🧑‍🍳', '🍳'], ['itfaiyeci', '🧑‍🚒', '🚒'], ['pilot', '🧑‍✈️', '✈️'], ['çiftçi', '🧑‍🌾', '🚜'], ['tamirci', '🧑‍🔧', '🔧'], ['ressam', '🧑‍🎨', '🎨'], ['öğretmen', '🧑‍🏫', '📚'], ['astronot', '🧑‍🚀', '🚀'], ['şarkıcı', '🧑‍🎤', '🎤'], ['polis', '👮', '🚓'], ['diş hekimi', '🧑‍⚕️', '🦷']];
    qgame('meslek', { lbl: 'Meslek', gen(R, P) {
      const pool = JOBS.slice(0, P.jobs).filter(j => j[0] !== 'diş hekimi' || P.jobs > 11), j = xpick(R, pool), rev = P.rev && R() < .5;
      const o = opt3(R, j, pool.filter(x => x[1] !== j[1] && x[0] !== 'diş hekimi'), P.opts); // doktorla aynı resim: yanlış seçenek olamaz
      return rev ? { top: `<b class="q8big">${xEmo(j[1])}</b>`, q: `Bir ${j[0]} hangisini kullanır?`, say: `Bir ${j[0]} hangisini kullanır?`, opts: o.opts.map(x => xEmo(x[2])), ci: o.ci } : { top: `<b class="q8big">${xEmo(j[2])}</b>`, q: 'Bunu kim kullanır?', say: 'Bunu kim kullanır?', opts: o.opts.map(x => xEmo(x[1])), ci: o.ci };
    } });
    const USE = [['Hangisiyle yazarız?', '✏️'], ['Hangisiyle keseriz?', '✂️'], ['Hangisiyle çorba içeriz?', '🥄'], ['Hangisiyle yeri süpürürüz?', '🧹'], ['Hangisiyle dişimizi fırçalarız?', '🪥'], ['Hangisi karanlıkta ışık verir?', '🔦'], ['Hangisi saati gösterir?', '⏰'], ['Hangisiyle fotoğraf çekeriz?', '📷'], ['Hangisiyle uzaktakiyle konuşuruz?', '📞'], ['Hangisi yağmurdan korur?', '☂️'], ['Hangisiyle müzik dinleriz?', '🎧'], ['Hangisinde uyuruz?', '🛏️'], ['Hangisiyle saçımızı tararız?', '🪮'], ['Hangisiyle çivi çakarız?', '🔨'], ['Hangisi bizi sıcak tutar?', '🧣'], ['Hangisiyle resim yaparız?', '🖍️']];
    qgame('neisi', { lbl: 'Ne işe yarar?', gen(R, P) { const pool = USE.slice(0, P.k), it = xpick(R, pool), benzer = { '✏️': ['🖍️'], '🖍️': ['✏️'], '🧣': ['🛏️'] }[it[1]] || [], o = opt3(R, it[1], pool.map(x => x[1]).filter(e => !benzer.includes(e)), P.opts); return { top: `<b class="q8big">🤔</b>`, q: it[0], say: it[0], opts: o.opts.map(xEmo), ci: o.ci }; } });
    const CATS8 = { meyve: FRUIT, hayvan: ANIM, tasit: VEH, giysi: ['👕', '👖', '🧦', '👟', '🧢', '🧤', '🧣', '👗'], muzik: ['🎸', '🥁', '🎺', '🎻', '🎹', '🪗'], hava: ['☀️', '🌧️', '❄️', '⛈️', '🌈', '🌪️'], deniz: ['🐟', '🐙', '🦀', '🐬', '🐳', '🦈'], ucan: ['✈️', '🐦', '🦋', '🚁', '🪁', '🐝'], ciftlik: ['🐮', '🐷', '🐔', '🐑', '🐴', '🦆'] };
    // Listede olmasa da gruba uyan resimler "uymayan" olarak sorulmaz (kuş da hayvandır, roket de uçar)
    const UYAR = { hayvan: ['🐦', '🦋', '🐝'], ciftlik: ['🐦', '🦋', '🐝'], ucan: ['🚀', '🐔', '🦆'] };
    qgame('uymaz', { lbl: 'Uymayan', gen(R, P) {
      const cs = P.cats, [a, b] = xsh(R, cs); let same = xsh(R, CATS8[a]).slice(0, P.k - 1); const odd = xpick(R, CATS8[b].filter(x => !CATS8[a].includes(x) && !(UYAR[a] || []).includes(x)));
      const o = xsh(R, [...same, odd]); return { top: `<b class="q8big">🧐</b>`, q: 'Hangisi <b>uymuyor</b>?', say: 'Hangisi uymuyor?', opts: o.map(xEmo), ci: o.indexOf(odd) };
    } });
    const POS = { ust: ['üstünde', 'top:2%;left:30%'], alt: ['altında', 'bottom:0;left:30%'], yan: ['yanında', 'top:36%;left:72%'], ic: ['içinde', 'top:40%;left:34%'], on: ['önünde', 'top:52%;left:22%'] };
    const scene = (k, obj, box) => `<span class="q8scene"><i class="b">${box}</i><i class="o ${k}" style="${POS[k][1]}">${obj}</i></span>`;
    qgame('konum2', { lbl: 'Nerede?', gen(R, P) {
      const ks = P.pos, want = xpick(R, ks), box = xpick(R, ['🧺', '📦', '🪣']), obj = xpick(R, ['⚽', '🐱', '🧸', '🍎']); const o = xsh(R, ks).slice(0, P.opts); if (!o.includes(want)) o[0] = want; const oo = xsh(R, o);
      return { top: `<b class="q8big">${xEmo(obj)}❓${xEmo(box)}</b>`, q: `Hangi resimde ${xEmo(obj)} ${xEmo(box)} <b>${POS[want][0]}</b>?`, say: `Hangi resimde ${POS[want][0]}?`, opts: oo.map(k => scene(k, obj, box)), ci: oo.indexOf(want), bw: oo.length > 3 ? '22%' : '28%' };
    } });

    // =================== bölümler ve tanımlar ===================
    const L8 = {
      hizlisay: lev(['Bir İki Üç', 'Dörde Kadar', 'Beşe Kadar', 'Hızlı Bak', 'Altıya Kadar', 'Şimşek Bakış', 'Yediye Kadar', 'Usta Sayıcı'], g => ({ trials: 8, n: [[1, 3], [2, 4], [2, 5], [2, 5], [3, 6], [3, 6], [4, 7], [4, 8]][g], flash: [2200, 2000, 1800, 1000, 1400, 800, 1200, 800][g], k: g < 3 ? 3 : 4 }), 21000),
      karsilastir: lev(['Çok mu Az mı', 'Yakın Sayılar', 'Az Olan', 'Büyük Gruplar', 'İri ve Minik', 'Karışık Soru', 'Zor Karşılaştırma', 'Usta Gözlemci'], g => ({ trials: 8, n: [[1, 5], [2, 7], [1, 6], [4, 10], [2, 8], [3, 9], [5, 12], [5, 12]][g], d: [2, 1, 2, 2, 2, 1, 1, 1][g], less: g >= 2, mix: g === 4 || g >= 6 }), 21100),
      eksiksayi: lev(['Bir İki Üç', 'Beşe Kadar', 'Ona Kadar', 'Sondaki', 'Geri Sayım', 'İkişer', 'Karışık', 'Usta'], g => ({ trials: 8, steps: [[1], [1], [1], [1], [-1], [2], [1, -1, 2], [2, -1, 3]][g], len: [4, 4, 5, 4, 4, 4, 5, 5][g], lo: [1, 1, 1, 1, 5, 0, 0, 0][g], hi: [3, 3, 7, 7, 10, 4, 10, 10][g], hole: g === 3 ? 'end' : 'mid' }), 21200),
      zartopla: lev(['Zar Noktası', 'İki Zar', 'Altıya Kadar', 'Sekize Kadar', 'Ona Kadar', 'Büyük Zarlar', 'Üç Zar', 'Usta Zarcı'], g => ({ trials: 8, dice: [1, 2, 2, 2, 2, 2, 3, 3][g], max: [6, 3, 4, 5, 6, 6, 3, 4][g], cap: [6, 6, 6, 8, 10, 12, 9, 12][g], k: g < 2 ? 3 : 4 }), 21300),
      sesavci: lev(['İnce Kalın', 'Dikkatli Dinle', 'Aynı mı?', 'Yakın Sesler', 'Hangisi Farklı?', 'Kaç İnce Ses?', 'Uzun Dizi', 'Usta Kulak'], g => ({ trials: 8, mode: ['hl', 'hl', 'same', 'same', 'odd', 'count', 'count', 'odd'][g], gap: g === 2 ? 200 : 60, len: g === 5 ? 4 : 6 }), 21400),
      ugurbocek: lev(['Uğur Böceği', 'Karınca da Var', 'Kalabalık', 'Benzer Böcekler', 'Kırmızılar', 'Çok Böcek', 'Karışık Bahçe', 'Usta Avcı'], g => ({ trials: 7, n: [[1, 3], [1, 4], [2, 5], [2, 5], [2, 6], [3, 7], [3, 7], [4, 8]][g], tot: [6, 9, 12, 12, 14, 16, 18, 20][g], cols: g < 2 ? 5 : 6, rows: g < 2 ? 3 : 4, dis: [['🌸'], ['🐜', '🌸'], ['🐜', '🦋', '🐌'], ['🪲', '🐜', '🕷️'], ['🍓', '🍒', '🌹'], ['🪲', '🍓', '🐜'], ['🪲', '🍒', '🦋', '🐜', '🍓'], ['🪲', '🍓', '🍒', '🌹', '🐜']][g] }), 21500),
      canta: lev(['İki Eşya', 'Üç Eşya', 'Hızlı Bak', 'Dört Eşya', 'Yoktu!', 'Beş Eşya', 'Karışık Soru', 'Usta Hafıza'], g => ({ trials: 7, k: [2, 3, 3, 4, 3, 5, 4, 5][g], flash: [2600, 3000, 1800, 3200, 3000, 3400, 2400, 2400][g], opts: g < 2 ? 3 : 4, not: g >= 4 }), 21600),
      rakam: lev(['İki Rakam', 'Üç Rakam', 'Hızlı Üç', 'Dört Rakam', 'Hızlı Dört', 'Beş Rakam', 'Hızlı Beş', 'Usta Hafıza'], g => ({ trials: 6, len: [2, 3, 3, 4, 4, 5, 5, 6][g], gap: [1100, 1000, 700, 1000, 700, 1000, 700, 800][g] }), 21700),
      noktahaf: lev(['İki Nokta', 'Üç Nokta', 'Dört Kare', 'Büyük Tahta', 'Hızlı Bak', 'Beş Nokta', 'Dört Seçenek', 'Usta Göz'], g => ({ trials: 7, size: g < 3 ? 3 : 4, k: [2, 3, 4, 3, 4, 5, 5, 6][g], flash: [2400, 2400, 2600, 2600, 1500, 2600, 2000, 1500][g], opts: g >= 6 ? 4 : 3 }), 21800),
      gecen: lev(['İlk Geçen', 'Son Geçen', 'İlk mi Son mu', 'Sonra Hangisi', 'Uzun Geçit', 'Hızlı Geçit', 'Karışık', 'Usta Gözlemci'], g => ({ trials: 7, k: [3, 3, 4, 4, 5, 5, 6, 6][g], gap: [1200, 1200, 1000, 1100, 1000, 650, 900, 700][g], modes: [['first'], ['last'], ['first', 'last'], ['after'], ['first', 'last', 'after'], ['after', 'last'], ['first', 'last', 'after'], ['after']][g], opts: g < 3 ? 3 : 4 }), 21900),
      melodi: lev(['İki Nota', 'Üç Nota', 'Yakın Notalar', 'Dört Nota', 'Hızlı Melodi', 'Altı Renk', 'Beş Nota', 'Usta Müzisyen'], g => ({ trials: 6, len: [2, 3, 3, 4, 4, 4, 5, 5][g], notes: [3, 3, 4, 4, 4, 6, 5, 6][g], gap: [700, 650, 650, 600, 400, 600, 550, 450][g] }), 22000),
      simetri: lev(['Kolay Ayna', 'Daha Çok Kare', 'İki Renk', 'Büyük Ayna', 'Üç Renk', 'Dolu Ayna', 'Büyük ve Renkli', 'Usta Ayna'], g => ({ trials: 7, size: g < 3 ? 4 : 6, colors: [1, 1, 2, 1, 3, 2, 3, 3][g], fill: [.35, .5, .45, .35, .45, .55, .45, .5][g] }), 22100),
      dondur: lev(['Dört Kare', 'Döndür Bak', 'Yeni Şekiller', 'İşaretli Kare', 'Dört Seçenek', 'Beş Kare', 'Karışık', 'Usta Döndürücü'], g => ({ trials: 7, shapes: [3, 3, 4, 3, 4, 6, 6, 6][g], mark: g >= 3, opts: g >= 4 ? 4 : 3 }), 22200),
      parcabul: lev(['İkili Kare', 'Meyveler', 'Üçlü Kare', 'Hayvanlar', 'Kaydırmalı', 'Dörtlü Kare', 'Zor Dörtlü', 'Usta Bulmaca'], g => ({ trials: 7, n: [2, 2, 3, 3, 3, 4, 4, 4][g], pool: g % 2 ? 'f' : 'a', shift: g === 4 ? 2 : 1 }), 22300),
      kupsay: lev(['Küçük Kule', 'İki Kule', 'Üç Kule', 'Yüksek Kuleler', 'Dört Kule', 'Çok Küp', 'Büyük Şehir', 'Usta Sayıcı'], g => ({ trials: 7, cols: [[1, 1], [2, 2], [2, 3], [2, 3], [3, 4], [3, 4], [4, 5], [4, 5]][g], h: [4, 3, 3, 5, 3, 4, 4, 5][g], cap: [4, 6, 8, 10, 10, 12, 14, 16][g] }), 22400),
      sekilsay: lev(['Üçgenler', 'Kareler', 'Daireler', 'Karışık', 'Renkli', 'Yıldızlar', 'Kalabalık', 'Usta'], g => ({ trials: 7, kinds: [2, 2, 3, 3, 3, 4, 4, 4][g], n: [[1, 3], [1, 4], [2, 4], [2, 5], [2, 5], [2, 6], [3, 7], [3, 8]][g], tot: [6, 8, 10, 12, 12, 14, 16, 18][g], col: g >= 4, var: g >= 6 }), 22500),
      hangiyol: lev(['İki Yol', 'Bir Köprü', 'Üç Yol', 'İki Köprü', 'Çok Köprü', 'Dört Yol', 'Karışık', 'Usta İzci'], g => ({ trials: 6, lanes: [2, 2, 3, 3, 3, 4, 4, 4][g], rungs: [1, 2, 2, 3, 5, 4, 6, 7][g] }), 22600),
      hece: lev(['Kısa Sözcükler', 'İki Hece', 'Üç Hece', 'Karışık', 'Dört Hece', 'Uzun Sözcükler', 'Hepsi', 'Usta'], g => ({ trials: 7, lo: [1, 1, 2, 1, 2, 3, 1, 1][g], hi: [2, 2, 3, 3, 4, 5, 5, 5][g] }), 22800),
      kafiye: lev(['İlk Uyaklar', 'Dinle Bul', 'Üç Seçenek', 'Sözcüklerle', 'Dört Seçenek', 'Hızlı Uyak', 'Karışık', 'Usta Şair'], g => ({ trials: 7, opts: [2, 2, 3, 3, 4, 3, 4, 4][g], words: g >= 3 }), 22900),
      sonharf: lev(['Kısa Sözcük', 'Ünlü Sesler', 'Üç Seçenek', 'Uzun Sözcük', 'Dört Seçenek', 'Bütün Sesler', 'Karışık', 'Usta'], g => ({ trials: 7, maxLen: [3, 4, 5, 6, 6, 8, 10, 10][g], vowels: g < 3, opts: g < 4 ? 3 : 4 }), 23000),
      duygu: lev(['Mutlu Üzgün', 'Kızgın', 'Şaşkın', 'Dört Duygu', 'Ne Hisseder?', 'Korku', 'Hikâyeler', 'Usta'], g => ({ trials: 7, feels: [2, 3, 4, 4, 4, 5, 6, 6][g], opts: g < 1 ? 2 : g < 3 ? 3 : 4, scen: g >= 4 }), 23100),
      meslek: lev(['Doktor Aşçı', 'Dört Meslek', 'Altı Meslek', 'Ters Soru', 'Sekiz Meslek', 'Karışık', 'Hepsi', 'Usta'], g => ({ trials: 7, jobs: [3, 4, 6, 6, 8, 10, 12, 12][g], opts: g < 2 ? 3 : 4, rev: g >= 3 }), 23200),
      neisi: lev(['Yazı Kesme', 'Evde', 'Banyo', 'Karışık', 'Çok Eşya', 'Hızlı', 'Hepsi', 'Usta'], g => ({ trials: 7, k: [4, 6, 8, 10, 12, 14, 16, 16][g], opts: g < 2 ? 3 : 4, ms: g === 5 || g === 7 ? 4500 : 0 }), 23300),
      uymaz: lev(['Meyve Hayvan', 'Taşıtlar', 'Giysiler', 'Müzik', 'Hava', 'Deniz ve Çiftlik', 'Uçanlar', 'Usta'], g => ({ trials: 7, k: g < 2 ? 3 : 4, cats: [['meyve', 'hayvan'], ['tasit', 'meyve', 'hayvan'], ['giysi', 'meyve', 'tasit'], ['muzik', 'giysi', 'hayvan'], ['hava', 'meyve', 'muzik'], ['deniz', 'ciftlik'], ['ucan', 'tasit', 'hayvan'], ['deniz', 'ciftlik', 'ucan', 'hava']][g] }), 23400),
      konum2: lev(['Üstünde Altında', 'Yanında', 'İçinde', 'Üç Resim', 'Dört Resim', 'Önünde', 'Hepsi', 'Usta'], g => ({ trials: 7, pos: [['ust', 'alt'], ['ust', 'alt', 'yan'], ['ust', 'ic', 'yan'], ['ust', 'alt', 'yan', 'ic'], ['ust', 'alt', 'yan', 'ic'], ['on', 'ust', 'alt', 'yan', 'ic'], ['on', 'ust', 'alt', 'yan', 'ic'], ['on', 'ust', 'alt', 'yan', 'ic']][g], opts: [2, 3, 3, 3, 4, 4, 4, 4][g] }), 23500)
    };
    L8.boyut = lev(['Büyük Hangisi', 'Küçük Hangisi', 'Üçlü', 'Büyük mü Küçük mü', 'Dörtlü', 'Yakın Boylar', 'Beşli', 'Usta Göz'], g => ({ trials: 8, k: [3, 3, 3, 3, 4, 4, 5, 5][g], step: [2.4, 2.4, 1.6, 1.6, 1.2, .8, .8, .55][g], both: g >= 1, small: g === 1 }), 22700);
    const sec8 = names => names.map((n, i) => [i * 5, n]), T8 = arr => Object.fromEntries(arr.map((t, i) => [i * 5, t]));
    const EF8 = 'font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif"';
    const lgQ = (a, b, name) => `<svg viewBox="0 0 40 40" aria-hidden="true"><text x="${b ? 14 : 20}" y="${b ? 26 : 29}" font-size="${b ? 18 : 24}" text-anchor="middle" ${EF8}>${a}</text>${b ? `<text x="30" y="34" font-size="14" text-anchor="middle" ${EF8}>${b}</text>` : ''}</svg><span>${name}</span>`;
    const CM = {
      hizlisay: ['sayi', 'Hızlı Say', 'Hızlı sayma', ['🔵', '⚡'], ['Yeşil bayrağa bas. Noktalar kısa bir süre görünür: kaç tane?', 'Dörde kadar.', 'Beşe kadar.', 'Daha hızlı bak!', 'Altıya kadar.', 'Şimşek gibi!', 'Yediye kadar.', 'Usta sayıcı!']],
      karsilastir: ['sayi', 'Hangisi Çok?', 'Sayı karşılaştırma', ['🍎', '⚖️'], ['Yeşil bayrağa bas. Hangi tarafta daha çok var?', 'Sayılar birbirine yakın, dikkatle say.', 'Bazen <b>daha az</b> olanı soracağım!', 'Büyük gruplar.', 'Dikkat: iri olanlar az, minikler çok olabilir!', 'Çok mu az mı? Dinle!', 'Zor karşılaştırma.', 'Usta gözlemci!']],
      eksiksayi: ['sayi', 'Eksik Sayı', 'Sayı dizisi', ['🚂', '❓'], ['Yeşil bayrağa bas. Trende bir sayı eksik. Hangisi?', 'Beşe kadar.', 'Ona kadar.', 'Bu kez sondaki eksik.', 'Geri sayım: sayılar küçülüyor.', 'İkişer ikişer!', 'Karışık diziler.', 'Usta!']],
      zartopla: ['sayi', 'Zar Topla', 'Toplama', ['🎲', '➕'], ['Yeşil bayrağa bas. Zardaki noktaları say.', 'İki zar: hepsi birden kaç?', 'Altıya kadar.', 'Sekize kadar.', 'Ona kadar.', 'Büyük zarlar.', 'Üç zar!', 'Usta zarcı!']],
      sesavci: ['dikkat', 'Ses Avcısı', 'İşitsel dikkat', ['🎧', '🐭'], ['Yeşil bayrağa bas ve dinle! İnce ses mi (fare), kalın ses mi (ayı)?', 'Dikkatle dinle.', 'İki ses aynı mı, farklı mı?', 'Sesler birbirine yakın!', 'Üç ses: hangisi farklıydı?', 'Kaç kez ince ses duydun?', 'Uzun dizi: say!', 'Usta kulak!']],
      ugurbocek: ['dikkat', 'Uğur Böceği Avı', 'Görsel tarama', ['🐞', '🔍'], ['Yeşil bayrağa bas. Kaç uğur böceği var? Diğerlerini sayma!', 'Karıncalar karıştı.', 'Kalabalık bahçe.', 'Benzer böcekler: dikkat!', 'Kırmızı şeyler kafanı karıştırmasın.', 'Çok böcek.', 'Karışık bahçe.', 'Usta avcı!']],
      canta: ['hafiza', 'Çantayı Hazırla', 'Görsel bellek', ['🎒', '🧸'], ['Yeşil bayrağa bas. Çantaya giren eşyaları aklında tut!', 'Üç eşya.', 'Daha hızlı bak.', 'Dört eşya.', 'Şimdi soru değişebilir: hangisi çantada <b>yoktu</b>?', 'Beş eşya.', 'Karışık sorular.', 'Usta hafıza!']],
      rakam: ['hafiza', 'Rakam Dizisi', 'Sıralı bellek', ['🔢', '🧠'], ['Yeşil bayrağa bas. Rakamlar tek tek gelir. Sırayı aklında tut!', 'Üç rakam.', 'Daha hızlı.', 'Dört rakam.', 'Hızlı dört.', 'Beş rakam!', 'Hızlı beş.', 'Usta hafıza!']],
      noktahaf: ['hafiza', 'Nokta Yeri', 'Konum belleği', ['🟧', '🧠'], ['Yeşil bayrağa bas. Hangi kareler yandı? Aklında tut!', 'Üç kare.', 'Dört kare.', 'Büyük tahta.', 'Hızlı bak.', 'Beş kare.', 'Dört seçenek.', 'Usta göz!']],
      gecen: ['hafiza', 'Hangisi Geçti?', 'Sıra belleği', ['🚶', '🎈'], ['Yeşil bayrağa bas. Eşyalar tek tek geçer. İlk hangisi geçti?', 'En son hangisi geçti?', 'İlk mi son mu? Dinle!', 'Bundan sonra hangisi geçti?', 'Uzun geçit.', 'Hızlı geçit!', 'Karışık sorular.', 'Usta gözlemci!']],
      melodi: ['hafiza', 'Melodi Hafızası', 'İşitsel bellek', ['🎵', '🧠'], ['Yeşil bayrağa bas. Renkli notaları dinle ve izle. Hangi melodiydi?', 'Üç nota.', 'Dört renk.', 'Dört nota.', 'Hızlı melodi!', 'Altı renk.', 'Beş nota.', 'Usta müzisyen!']],
      simetri: ['uzam', 'Ayna Simetrisi', 'Simetri', ['🪞', '🟦'], ['Yeşil bayrağa bas. Mor çizgi bir ayna. Aynada öbür yarısı nasıl görünür?', 'Daha çok kare.', 'İki renk.', 'Büyük ayna.', 'Üç renk.', 'Dolu ayna.', 'Büyük ve renkli.', 'Usta ayna!']],
      dondur: ['uzam', 'Döndür Bak', 'Zihinde döndürme', ['🔄', '🟩'], ['Yeşil bayrağa bas. Şekli kafanda çevir. Hangisi aynı şeklin döndürülmüşü? (Ters çevrilmiş olmaz!)', 'Döndür bak.', 'Yeni şekiller.', 'Koyu kareyi takip et.', 'Dört seçenek.', 'Beş kareli şekiller.', 'Karışık.', 'Usta döndürücü!']],
      parcabul: ['uzam', 'Eksik Parça', 'Mantık bulmacası', ['🧩', '❓'], ['Yeşil bayrağa bas. Her sırada ve her sütunda her resimden bir tane var. Eksik hangisi?', 'Meyveler.', 'Üçlü kare!', 'Hayvanlar.', 'Kaydırmalı desen.', 'Dörtlü kare!', 'Zor dörtlü.', 'Usta bulmacacı!']],
      kupsay: ['uzam', 'Küp Say', 'Uzamsal sayma', ['🧊', '🔢'], ['Yeşil bayrağa bas. Kaç küp var? Kuleleri tek tek say.', 'İki kule.', 'Üç kule.', 'Yüksek kuleler.', 'Dört kule.', 'Çok küp.', 'Büyük şehir.', 'Usta sayıcı!']],
      sekilsay: ['uzam', 'Şekil Say', 'Şekil tanıma', ['🔺', '🟦'], ['Yeşil bayrağa bas. Sorulan şekilden kaç tane var?', 'Kareler.', 'Daireler.', 'Karışık şekiller.', 'Renkler karıştı: şekle bak!', 'Yıldızlar da var.', 'Kalabalık.', 'Usta!']],
      hangiyol: ['uzam', 'Hangi Yol?', 'Görsel takip', ['🪜', '🐱'], ['Yeşil bayrağa bas. Hayvan çizgiden aşağı iner. Köprü görünce köprüden geçer! Nereye varır?', 'Bir köprü.', 'Üç yol.', 'İki köprü.', 'Çok köprü!', 'Dört yol.', 'Karışık.', 'Usta izci!']],
      boyut: ['uzam', 'Büyük Küçük', 'Boyut karşılaştırma', ['🐘', '🐭'], ['Yeşil bayrağa bas. En büyük hangisi?', 'En küçük hangisi?', 'Üçlü.', 'Büyük mü küçük mü? Dinle!', 'Dörtlü.', 'Boylar birbirine yakın!', 'Beşli.', 'Usta göz!']],
      hece: ['soz', 'Hece Say', 'Ses bilgisi', ['👏', '🔤'], ['Yeşil bayrağa bas. Sözcüğü söyle ve her hecede el çırp: ke-di iki hece!', 'İki hece.', 'Üç hece.', 'Karışık.', 'Dört hece.', 'Uzun sözcükler.', 'Hepsi karışık.', 'Usta!']],
      kafiye: ['soz', 'Uyak Bul', 'Ses bilgisi', ['🏰', '🌷'], ['Yeşil bayrağa bas. Sonu aynı sesle biten sözcüğü bul: kale, lale!', 'Dinle, bul.', 'Üç seçenek.', 'Sözcükleri de oku.', 'Dört seçenek.', 'Hızlı uyak.', 'Karışık.', 'Usta şair!']],
      sonharf: ['soz', 'Son Ses', 'Ses bilgisi', ['🔚', '🔤'], ['Yeşil bayrağa bas. Sözcük hangi sesle bitiyor?', 'Ünlü sesler.', 'Üç seçenek.', 'Uzun sözcükler.', 'Dört seçenek.', 'Bütün sesler.', 'Karışık.', 'Usta!']],
      duygu: ['soz', 'Duygular', 'Duygu tanıma', ['😀', '😢'], ['Yeşil bayrağa bas. Hangi yüz mutlu, hangisi üzgün?', 'Kızgın yüz.', 'Şaşkın yüz.', 'Dört duygu.', 'Ne olmuş? Nasıl hisseder?', 'Korku.', 'Hikâyeler.', 'Usta!']],
      meslek: ['soz', 'Meslekler', 'Kavram', ['🧑‍⚕️', '🩺'], ['Yeşil bayrağa bas. Bu eşyayı kim kullanır?', 'Dört meslek.', 'Altı meslek.', 'Şimdi ters soru: kim neyi kullanır?', 'Sekiz meslek.', 'Karışık.', 'Hepsi.', 'Usta!']],
      neisi: ['soz', 'Ne İşe Yarar?', 'Kavram', ['✂️', '🤔'], ['Yeşil bayrağa bas. Dinle: hangisiyle yaparız?', 'Evde.', 'Banyoda.', 'Karışık.', 'Çok eşya.', 'Hızlı ol!', 'Hepsi.', 'Usta!']],
      uymaz: ['soz', 'Hangisi Uymaz?', 'Sınıflama', ['🧐', '🍌'], ['Yeşil bayrağa bas. Üçü aynı gruptan, biri başka. Uymayan hangisi?', 'Taşıtlar.', 'Giysiler.', 'Müzik aletleri.', 'Hava durumu.', 'Deniz mi çiftlik mi?', 'Uçanlar.', 'Usta!']],
      konum2: ['soz', 'Nerede?', 'Konum kavramı', ['📦', '⚽'], ['Yeşil bayrağa bas. Top kutunun üstünde mi, altında mı?', 'Yanında.', 'İçinde.', 'Üç resim.', 'Dört resim.', 'Önünde.', 'Hepsi.', 'Usta!']]
    };
    const CC2 = { sayi: 'g', dikkat: 'b', hafiza: 'p', uzam: 'o', soz: 'y' };
    window.MK8_ADD = window.MK8_ADD || [];
    Object.entries(CM).forEach(([key, [cat, name, skill, e, tips]]) => {
      const names = [...new Set(L8[key].map(l => l[0].replace(/ \d+$/, '')))];
      const nm8 = window.MK8_NAMES(key, L8[key].length); L8[key].forEach((l, i) => { l[0] = nm8[i]; });
      GAME_DEFS[key] = ATTN_DEF(key, L8[key], { sections: sec8(names), tips: T8(tips), logo: lgQ(e[0], e[1], name) });
      window.MK8_ADD.push({ cat, key, name, skill, e, c: CC2[cat] });
    });
  }
