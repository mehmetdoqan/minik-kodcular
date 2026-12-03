  // ======================================================================
  // 13. tur (2-3 Aralık 2026): 49 yeni kodlama oyunu — ortak motor U8 (kurallar SIMS içinde, tools/rules8.js)
  // Bölümler tools/gen8.js ile üretilir (LV8), böcekli kodlar BUG8. Çizim burada, oyun başına küçük bir ayarla.
  // ======================================================================
  {
    const EM8 = (s, cls = '') => `<span class="emo ${cls}">${s}</span>`;
    const EF = 'font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif"';
    const EIC = (e, sz = 24) => `<svg viewBox="0 0 40 40"><text x="20" y="${20 + sz * .38}" font-size="${sz}" text-anchor="middle" ${EF}>${e}</text></svg>`;
    const CIC = e => `<svg viewBox="0 0 40 40"><path d="M20 3 L37 20 L20 37 L3 20 Z" fill="#fff"/><text x="20" y="26" font-size="16" text-anchor="middle" ${EF}>${e}</text></svg>`;
    const DOT = col => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="${col}" stroke="#fff" stroke-width="4"/></svg>`;
    // ---- yeni bloklar
    Object.assign(DEF, {
      kr: { cls: 'looks', icon: DOT('#e8504a'), label: 'Kırmızı koy' },
      mv: { cls: 'looks', icon: DOT('#3a8de6'), label: 'Mavi koy' },
      sr: { cls: 'looks', icon: DOT('#f6c512'), label: 'Sarı koy' },
      fish: { cls: 'looks', icon: EIC('🐟'), label: 'Balık ver' },
      bone: { cls: 'looks', icon: EIC('🦴'), label: 'Kemik ver' }
    });
    const CONDS8 = { ifapple: ['🍎', 'Eğer elma varsa'], iflamp: ['💡', 'Eğer lamba sönükse'], ifcat: ['🐱', 'Eğer kedi varsa'], ifdog: ['🐶', 'Eğer köpek varsa'], iftrash: ['🥫', 'Eğer çöp varsa'], ifhur: ['🚧', 'Eğer önünde engel varsa'], ifsnow: ['❄️', 'Eğer kar varsa'], ifripe: ['🍅', 'Eğer domates kırmızıysa'], ifweed: ['🌿', 'Eğer ot varsa'], ifmail: ['✉️', 'Eğer mektup varsa'] };
    Object.entries(CONDS8).forEach(([t, [e, l]]) => { DEF[t] = { cls: 'control', icon: CIC(e), label: l }; BODY.add(t); COND.add(t); });
    CATS.find(c => c.id === 'looks').blocks.push('kr', 'mv', 'sr', 'fish', 'bone');
    CATS.find(c => c.id === 'control').blocks.push(...Object.keys(CONDS8));
    { const css = Object.keys(CONDS8).map(t => `.rep.${t}{background:#f08a1c}.rep.${t}::after{background:#f08a1c}.rep.${t}.pal{background:var(--c-control)}.rep.${t}.yes{box-shadow:inset 0 -5px 0 rgba(0,0,0,.18),0 0 0 4px #fff,0 0 0 8px #35b878}.rep.${t}.nope{box-shadow:inset 0 -5px 0 rgba(0,0,0,.18),0 0 0 4px #fff,0 0 0 8px #8a97ab}`).join('');
      const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }

    // ---- ortak çizim: oyun ayarı U → SIM_UI
    const COLS8 = { kr: '#e8504a', mv: '#3a8de6', sr: '#f6c512' };
    const BEAD = { r: '#e8504a', b: '#3a8de6', y: '#f6c512', kr: '#e8504a', mv: '#3a8de6', sr: '#f6c512' };
    const beadH = col => `<span class="u8bead" style="--bc:${col}"></span>`;
    const stack = (e, n) => `<span class="u8stack">${Array.from({ length: n }, () => `<i>${e}</i>`).join('')}</span>`;
    const ROBOT_COL = ['#f6c512', '#4aa3ea', '#ef5d8c'];
    function mkUI(key, U) {
      const S8 = SIMS.G[key].sp;
      const tgHtml = (L, S, i) => {
        const q = L.tg[i], done = Object.entries(q.need).every(([t, n]) => (S.tc[i][t] || 0) >= n), tc = S.tc[i];
        if (U.tgHtml) return U.tgHtml(q, tc, done, L);
        const have = Object.entries(tc).filter(([, n]) => n);
        if (have.length) return have.map(([t, n]) => BEAD[t] ? beadH(BEAD[t]) : n > 1 || (q.need[t] || 0) > 1 ? stack((U.stamp || {})[t] || '⭐', n) : EM8((U.stamp || {})[t] || '⭐')).join('');
        return U.hint ? U.hint(q) : '';
      };
      return {
        noun: U.noun,
        build(st, L, S) {
          simEls.it = []; simEls.tg = []; simEls.cv = []; simEls.sk = []; simEls.goal = []; simEls.fog = new Map();
          (L.ex.zone || []).forEach(([c, r]) => tile(st, c, r, 'u8zone'));
          L.water.forEach(kk => { const [c, r] = kk.split(',').map(Number); tile(st, c, r, 'u8w ' + (U.water || '')); });
          L.hole.forEach(kk => { const [c, r] = kk.split(',').map(Number); tile(st, c, r, 'u8w ' + (U.hole || 'lava')); });
          L.belt.forEach((d, kk) => { const [c, r] = kk.split(',').map(Number); tile(st, c, r, 'u8belt', `<i class="u8arr ${d}">➜</i>`); });
          L.cells.forEach(({ p, c, k: kd }) => {
            if (kd === 'rock') spr(st, U.rock && U.rock[c] ? U.rock[c] : EM8((U.em || {})[c] || (U.em || {})['#'] || '🪨'), p[0], p[1], 'u8rock', 5);
            else if (kd === 'path' && U.em && U.em[c]) tile(st, p[0], p[1], 'u8path', EM8(U.em[c]));
          });
          L.deco.forEach(({ p, c }) => spr(st, U.deco ? U.deco(c) : EM8((U.em || {})[c] || '❔'), p[0], p[1], 'u8deco', 3));
          L.items.forEach((it, i) => { simEls.it[i] = spr(st, U.item ? U.item(it, i) : EM8((U.em || {})[it.c] || '⭐'), it.p[0], it.p[1], 'u8it', 3); if (it.who != null) simEls.it[i].style.setProperty('--wc', ROBOT_COL[it.who]), simEls.it[i].classList.add('own'); });
          L.tg.forEach((q, i) => { simEls.tg[i] = tile(st, q.p[0], q.p[1], 'u8tg' + (U.tgCls ? ' ' + U.tgCls : '') + (q.who != null ? ' own' : ''), tgHtml(L, S, i)); if (q.who != null) simEls.tg[i].style.setProperty('--wc', ROBOT_COL[q.who]); });
          L.cov.forEach((p, i) => { simEls.cv[i] = spr(st, S.cv[i] ? '' : EM8((U.em || {})['*'] || '❄️'), p[0], p[1], 'u8cov', 2); });
          L.srcs.forEach(s => spr(st, `${EM8((U.src || {})[s.t] || '📦')}`, s.p[0], s.p[1], 'u8src ' + (U.srcCls || ''), 3));
          L.sinks.forEach((s, j) => { simEls.sk[j] = tile(st, s.p[0], s.p[1], 'u8sink' + (s.who != null ? ' own' : ''), (U.sink ? U.sink(s, 0) : s.n > 1 ? EM8((U.em || {})[s.c] || '🏥') : '<b>?</b>') + (s.n > 1 ? `<b class="u8n">0/${s.n}</b>` : '')); if (s.who != null) simEls.sk[j].style.setProperty('--wc', ROBOT_COL[s.who]); });
          L.goals.forEach((g, i) => { if (g) { simEls.goal[i] = spr(st, EM8((U.goal || [])[i] || (U.em || {}).G || '🏁'), g[0], g[1], 'u8goal', 2); if (L.goals.length > 1 || S8.multi) simEls.goal[i].style.setProperty('--wc', ROBOT_COL[i]), simEls.goal[i].classList.add('own'); } });
          L.fog.forEach(kk => { const [c, r] = kk.split(',').map(Number); simEls.fog.set(kk, spr(st, '<i class="u8cloud"></i>', c, r, 'u8fog', 9)); });
        },
        after(st, L, S) {
          simRobots.forEach((e, i) => { const b = (U.bots || [])[i] || U.bot; if (b) { e.innerHTML = EM8(b); e.classList.add('xemo-bot'); } if (S8.multi) e.style.setProperty('--wc', ROBOT_COL[i]), e.classList.add('u8team'); });
          this.carry(L, S);
        },
        carry(L, S) { if (!S8.carry) return; simRobots.forEach((e, i) => { let c = e.querySelector('.u8carry'); const t = S.cr[i]; if (t === -1) { c && c.remove(); return; } if (!c) { c = document.createElement('span'); c.className = 'u8carry'; e.appendChild(c); } c.innerHTML = (U.carryEm && U.carryEm(t)) || (U.em || {})[t] || (U.src || {})[t] || '📦'; }); },
        ask(L, S) {
          if (U.ask) return U.ask(L, S);
          const l = SIMS.G[key].left(L, S), out = [];
          if (L.items.length && !S8.carry) out.push(`<span class="ask-q">${U.askEm || (U.em || {})[L.items[0].c] || '⭐'} ${L.items.length - l.items} / ${L.items.length}</span>`);
          if (L.tg.filter(q => Object.keys(q.need).length).length) { const n = L.tg.filter(q => Object.keys(q.need).length).length; out.push(`<span class="ask-q">${U.tgEm || '🎯'} ${n - l.tg} / ${n}</span>`); }
          if (L.cov.length) out.push(`<span class="ask-q">${(U.em || {})['*'] || '❄️'} ${L.cov.length - l.cov} / ${L.cov.length}</span>`);
          if (S8.carry && L.sinks.length) { const n = L.sinks.reduce((s, q) => s + q.n, 0); out.push(`<span class="ask-q">${U.askEm || '✅'} ${n - l.sink} / ${n}</span>`); }
          return out.length ? `<span class="ask-lbl">${U.askLbl || 'Görev'}</span>${out.join('')}` : '';
        },
        fx(ev, L, S) {
          let d = 0;
          ev.forEach(e => {
            if (e.t === 'got') { const el = simEls.it[e.i]; if (U.onGot) U.onGot(el); else el.classList.add('u8gone'); burst(...L.items[e.i].p, U.col || '#f6c512', U.gotWord || ''); tone(880, .08, 'triangle', .08); }
            else if (e.t === 'cov') { const el = simEls.cv[e.i]; el.innerHTML = ''; el.classList.add('u8clear'); tone(620 + (e.i % 5) * 40, .05, 'triangle', .05); }
            else if (e.t === 'stamp') {
              if (e.bad) { burst(...e.at, '#e8504a', U.badWord || 'OLMAZ!'); tone(180, .2, 'square', .06); if (e.i != null) simEls.tg[e.i].classList.add('bad'); else tile($('stage'), ...e.at, 'u8tg bad', EM8((U.stamp || {})[e.ty] || '❌')); d = 900; }
              else { const el = simEls.tg[e.i]; el.innerHTML = tgHtml(L, S, e.i); const done = Object.entries(L.tg[e.i].need).every(([t, n]) => (S.tc[e.i][t] || 0) >= n); el.classList.toggle('on', done); retrigger(el, 'u8pop'); if (done) burst(...L.tg[e.i].p, U.col || '#35b878', U.stampWord || ''); tone(done ? 880 : 660, .08, 'triangle', .08); }
            }
            else if (e.t === 'pick') { if (e.i != null) simEls.it[e.i].classList.add('u8gone'); tone(520, .08, 'triangle', .08); }
            else if (e.t === 'drop') { const el = simEls.sk[e.j], s = L.sinks[e.j]; if (e.bad) { burst(...s.p, '#e8504a', 'YANLIŞ!'); tone(180, .2, 'square', .06); el.classList.add('bad'); d = 900; } else { if (s.n === 1) { el.innerHTML = EM8((U.carryEm && U.carryEm(e.ty)) || (U.src || {})[e.ty] || (U.em || {})[e.ty] || '📦'); el.classList.add('on'); } else el.innerHTML = (U.sink ? U.sink(s) : EM8((U.em || {})[s.c] || '🏥')) + `<b class="u8n">${S.sk[e.j]}/${s.n}</b>`; retrigger(el, 'u8pop'); burst(...s.p, '#35b878', ''); tone(760, .1, 'triangle', .08); } }
            else if (e.t === 'fall') { const r = simRobots[e.a || 0]; r.classList.add('u8fall'); burst(...S.ps[e.a || 0], '#3a8de6', U.fallWord || 'ŞAP!'); tone(200, .3, 'sawtooth', .05); d = 1000; }
            else if (e.t === 'crack') tile($('stage'), ...e.at, 'u8crack');
            else if (e.t === 'hop') { retrigger(simRobots[e.a || 0], 'xhop'); tone(520, .08, 'triangle', .08); tone(780, .08, 'triangle', .07, .12); d = 1000; }
            else if (e.t === 'slide') { tone(400, .05, 'sine', .05); d = 1100; }
          });
          S.ps.forEach(p => { const f = simEls.fog.get(p[0] + ',' + p[1]); if (f) { f.remove(); simEls.fog.delete(p[0] + ',' + p[1]); } });
          this.carry(L, S);
          $('ask').innerHTML = this.ask(L, S);
          return d;
        },
        won(L, S) { S.ps.forEach(p => burst(...p, '#35b878', '')); }
      };
    }
    // ---- oyun ayarları (çizim)
    const STAR = '⭐';
    const UI8 = {
      korsan: { floor: 'beach', water: 'sea', em: { X: '❌', G: '⛵', '#': '🌴' }, stamp: { dig: '💰' }, tgEm: '💰', hint: () => EM8('❌'), tgCls: 'plain', stampWord: 'HAZİNE!' },
      piksel: { floor: 'paper', stamp: {}, tgEm: '🎨', hint: q => `<span class="u8hint" style="--bc:${COLS8[Object.keys(q.need)[0]]}"></span>`, badWord: 'YANLIŞ!' },
      catlak: { floor: 'ice', water: 'sea', bot: '🐧', em: { F: '🐟', G: '🛖', '#': '🧊' }, gotWord: 'HAM!' },
      nilufer: { floor: 'grass', water: 'pond', bot: '🐸', em: { F: '🪰', '#': '🪨' }, gotWord: 'HAM!' },
      lav: { floor: 'depo', hole: 'lava', em: { K: '💎', G: '🚪', '#': '🪨' }, gotWord: 'PARILTI!', fallWord: 'SICAK!' },
      bant: { floor: 'depo', em: { S: '⭐', G: '🚪', '#': '📦' } },
      dondurma: { floor: 'kitchen', em: { G: '🍦', '#': '🧊' }, item: it => `<span class="u8ord">${EM8(['🍓', '🍫', '🍋', '🫐'][it.ord - 1])}<b>${it.ord}</b></span>`, askEm: '🍨' },
      kurtar: { floor: 'grass', em: { a: '🐱', b: '🐶', c: '🐰', H: '🏥', '#': '🌳' }, askEm: '🏥', carryEm: t => ({ a: '🐱', b: '🐶', c: '🐰' })[t] },
      cicek: { floor: 'garden', em: { f: '🌷' }, stamp: { put: '🌷' }, tgEm: '🌷', hint: () => '', tgCls: 'hide' },
      boncuk: { floor: 'paper', deco: c => beadH(BEAD[c]), hint: () => '<b>?</b>', tgEm: '📿', tgCls: 'q' },
      fayans: { floor: 'paper', deco: c => `<span class="u8tile" style="--bc:${BEAD[c]}"></span>`, tgHtml: (q, tc, done) => { const t = Object.keys(tc).find(x => tc[x]); return t ? `<span class="u8tile" style="--bc:${BEAD[t]}"></span>` : '<b>?</b>'; }, tgEm: '🟦', tgCls: 'q' },
      kopru: { floor: 'beach', hole: 'sea', em: { s: '🪨', G: '🏝️' }, fallWord: 'ŞAPUR!' },
      kale: { floor: 'grass', deco: c => stack('🧱', +c), stamp: { put: '🧱' }, hint: () => '<b>?</b>', tgEm: '🏰', tgCls: 'q' },
      ydesen: { floor: 'night', em: { f: '⭐' }, stamp: { put: '⭐' }, hint: () => '', tgCls: 'hide', tgEm: '⭐' },
      elmaorn: { floor: 'kitchen', deco: c => `<span class="u8bask">${stack('🍎', +c)}<i>🧺</i></span>`, tgHtml: (q, tc) => `<span class="u8bask">${tc.put ? stack('🍎', tc.put) : '<b>?</b>'}<i>🧺</i></span>`, tgEm: '🧺', tgCls: 'q' },
      hsira: { floor: 'grass', em: { k: '🐱', d: '🐶', t: '🐰' }, src: { k: '🐱', d: '🐶', t: '🐰' }, srcCls: 'pen', carryEm: t => ({ k: '🐱', d: '🐶', t: '🐰' })[t], askEm: '🐾' },
      kar: { floor: 'ice', em: { '*': '❄️', '#': '🌲' } },
      domino: { floor: 'study', stamp: { put: '🁢' }, hint: () => '', tgEm: '🁢' },
      fener: { floor: 'night', em: { '#': '🌳' }, tgHtml: (q, tc, done) => `<span class="u8lamp ${done ? 'on' : ''}">${EM8('🏮')}</span>`, tgCls: 'plain', tgEm: '🏮' },
      tirtil: { floor: 'garden', bot: '🐛', em: { L: '🍃', G: '🪺', '#': '🌼' }, gotWord: 'HAM!' },
      ekim: { floor: 'garden', stamp: { dig: '🕳️', put: '🌱' }, tgHtml: (q, tc) => tc.put ? EM8('🌱') : tc.dig ? EM8('🕳️') : '', tgEm: '🌱' },
      elma: { floor: 'garden', em: { a: '🍎', t: '🌳' }, item: () => `<span class="u8tree">${EM8('🌳')}<i>🍎</i></span>`, deco: () => EM8('🌳'), askEm: '🍎', onGot: el => { const i = el.querySelector('i'); i && i.remove(); retrigger(el, 'wiggle'); } },
      karanlik: { floor: 'night', tgHtml: (q, tc, done) => `<span class="u8lamp ${q.c === 'O' || done ? 'on' : ''}">${EM8('🏮')}</span>`, tgEm: '🏮', tgCls: 'plain' },
      besle: { floor: 'park', tgHtml: (q, tc, done) => EM8(q.c === 'k' ? '🐱' : '🐶') + (done ? `<i class="u8food">${q.c === 'k' ? '🐟' : '🦴'}</i>` : ''), tgEm: '🍽️', tgCls: 'plain' },
      cop2: { floor: 'park', em: { c: '🥫', f: '🌼', '#': '🌳' }, askEm: '🥫' },
      engel: { floor: 'grass', water: 'hur', em: { G: '🏁', '#': '🌳' } },
      karyol: { floor: 'ice', em: { G: '🏠', '#': '🌲' }, tgHtml: (q, tc, done) => done ? '' : EM8('❄️'), tgEm: '❄️', tgCls: 'plain' },
      hasat: { floor: 'garden', em: { r: '🍅', g: '🫑' }, deco: () => `<span class="u8tree">${EM8('🌿', 'u8plant')}<i class="u8green">🍅</i></span>`, item: () => `<span class="u8tree">${EM8('🌿', 'u8plant')}<i>🍅</i></span>`, onGot: el => { const i = el.querySelector('i'); i && i.remove(); retrigger(el, 'wiggle'); }, tgHtml: (q, tc, done) => done ? '' : EM8('🌾'), tgEm: '🌾', askEm: '🍅', tgCls: 'plain' },
      posta2: { floor: 'town', em: { m: '📫', e: '📪', P: '🏤', '#': '🌳' }, askEm: '✉️', onGot: el => { el.innerHTML = EM8('📪'); retrigger(el, 'wiggle'); } },
      ikiari: { floor: 'garden', bots: ['🐝', '🐝'], em: { a: '🌻', b: '🪻', '#': '🌳' }, askEm: '🍯' },
      ucev: { floor: 'town', goal: ['🏠', '🏠', '🏠'], em: { '#': '🌳' } },
      tboya: { floor: 'paper', stamp: { put: '🎨' }, tgHtml: (q, tc, done) => done ? `<span class="u8tile" style="--bc:${ROBOT_COL[q.who]}"></span>` : '', tgEm: '🎨' },
      ttasi: { floor: 'depo', em: { P: '🚚', Q: '🚚', '#': '🛢️' }, src: { a: '📦', b: '🎁' }, carryEm: t => t === 'a' ? '📦' : '🎁', sink: s => EM8('🚚'), askEm: '📦' },
      tkar: { floor: 'ice', em: { '*': '❄️', a: '❄️', b: '❄️', '#': '🌲' } },
      ucmeyve: { floor: 'garden', em: { a: '🍋', b: '🫐', c: '🍓', '#': '🌳' }, askEm: '🧺' },
      fcicek: { floor: 'garden', stamp: { put: '🌷' }, hint: () => '', tgEm: '🌷' },
      fkule: { floor: 'grass', stamp: { put: '🧱' }, hint: q => `<b class="u8need">${q.need.put}</b>`, tgEm: '🏰' },
      fboncuk: { floor: 'paper', hint: q => `<span class="u8hint" style="--bc:${COLS8[Object.keys(q.need)[0]]}"></span>`, tgEm: '📿' },
      fyildiz: { floor: 'night', stamp: { light: '🌟' }, hint: () => EM8('✩', 'u8dim'), tgEm: '🌟' },
      fhasat: { floor: 'garden', em: { a: '🍓', '#': '🌳' }, askEm: '🍓' },
      fkar: { floor: 'ice', em: { '*': '❄️', '#': '🌲' } },
      fkazi: { floor: 'beach', water: 'sea', em: { '#': '🌴' }, stamp: { dig: '💰' }, hint: () => EM8('❌'), tgEm: '💰', tgCls: 'plain' },
      fekim: { floor: 'garden', stamp: { dig: '🕳️', put: '🌱' }, tgHtml: (q, tc) => tc.put ? EM8('🌱') : tc.dig ? EM8('🕳️') : '', tgEm: '🌱' }
    };
    Object.entries(UI8).forEach(([k8, U]) => { if (SIMS.G[k8]) SIM_UI[k8] = mkUI(k8, U); });

    // ---- oyun tanımları (META: ad, beceri, bloklar, ipuçları). LV8 ve BUG8 üreteçten gelir.
    // <LV8>
    const LV8 = {}, BUG8 = {}, NM8 = {};
    // </LV8>
    const M = MOVE;
    // bölüm adları: numaralı grup adları yerine temalı adlar (bölüm başlıkları grup adı olarak kalır)
    Object.keys(LV8).forEach(k => { const nm = window.MK8_NAMES(k, LV8[k].length); LV8[k].forEach((l, i) => { l[0] = nm[i]; }); });
    ['ari', 'parkur', 'kova', 'pist'].forEach(k => { const D = GAME_DEFS[k]; if (!D) return; const nm = window.MK8_NAMES(k, D.simLevels.length); D.simLevels = D.simLevels.map((l, i) => [nm[i], ...l.slice(1)]); });
    [['balon', 'maps'], ['cit', 'simLevels'], ['duvar', 'simLevels']].forEach(([k, f]) => { const D = GAME_DEFS[k]; if (!D || !D[f]) return; const nm = window.MK8_NAMES(k, D[f].length); D[f] = D[f].map((l, i) => i >= 40 ? [nm[i], ...l.slice(1)] : l); });
    window.MK8_LVNAME = (k, i) => { const D = GAME_DEFS[k]; if (!D) return null; if (D.levels && D.levels[i]) return D.levels[i].name; if (D.bugNames && D.bugNames[i]) return D.bugNames[i]; const a = D.simLevels || D.maps || D.danceLevels || D.paintLevels || D.raceMaps || D.detectLevels || D.postMaps; return a && a[i] && typeof a[i][0] === 'string' ? a[i][0] : null; };
    const sec16b = names => names.map((n, i) => [i * 5, n]);
    const tips16b = arr => Object.fromEntries(arr.map((t, i) => [i * 5, t]));
    const lgE = (a, b, name) => `<svg viewBox="0 0 40 40" aria-hidden="true"><text x="${b ? 14 : 20}" y="${b ? 26 : 29}" font-size="${b ? 18 : 24}" text-anchor="middle" ${EF}>${a}</text>${b ? `<text x="30" y="34" font-size="14" text-anchor="middle" ${EF}>${b}</text>` : ''}</svg><span>${name}</span>`;
    const META8 = window.MK8_META = {};
    const def8 = (key, o) => {
      META8[key] = o;
      if (!LV8[o.base || key]) return;
      const base = o.base || key, names = NM8[base] || [];
      GAME_DEFS[key] = Object.assign({ key, storage: key + '-v1', mode: 'sim', sim: base, simLevels: LV8[base], floor: (UI8[base] || {}).floor || 'grass', sections: sec16b(names), tips: tips16b(o.tips), logo: lgE(o.e[0], o.e[1], o.name), blocks: o.blocks, defaultTip: () => o.tip },
        o.nest ? { nest: true } : {}, o.lvBlocks ? { lvBlocks: o.lvBlocks } : {},
        o.base ? { bugs: BUG8[key], bugNames: window.MK8_NAMES(key, LV8[base].length), prefill: true, starsBy: 'fails', storage: key + '-v1' } : {});
    };
    const IFB = (t, from = 10) => i => i < from ? null : t; // şart bloğu belli bölümden sonra
    // Kodlama Macerası
    def8('korsan', { name: 'Korsan Hazinesi', skill: 'Plan, kaz', e: ['🏴‍☠️', '💰'], blocks: ['flag', ...M, 'dig', 'repeat'], tip: 'Bütün X işaretlerini <b>kaz</b>, sonra gemiye dön.', tips: ['X işaretine git ve <b>Kaz</b>! Hazineyi bulunca gemiye dön.', 'X biraz uzakta. Yolu önce gözünle bul.', 'İki hazine var. Hangisine önce gidersin?', 'Palmiyeler yolu kapatır, etrafından dolaş.', 'Üç hazine!', 'Büyük ada: uzun yollarda <b>tekrarla</b> işe yarar.', 'Dar geçitler. Denize düşme!', 'Ormanlık ada.', 'Dört hazine!', 'Kıyı boyunca hazineler.', 'Uzun ada.', 'Gizli koy.', 'Dev ada!', 'Büyük hazine avı.', 'Korsan kaptan sensin!', 'Usta korsan!'] });
    def8('piksel', { name: 'Piksel Boyacı', skill: 'Plan, renk', e: ['🎨', '🟥'], blocks: ['flag', ...M, 'kr', 'mv', 'sr', 'repeat'], tip: 'Resimdeki her kareyi kendi rengiyle boya.', tips: ['Soluk renkli kareleri boya: kareye git, aynı renkteki <b>koy</b> bloğunu kullan.', 'Bir çizgi boya.', 'İki renk!', 'Köşe çiz.', 'Üç renk.', 'Küçük resim.', 'Kare çiz.', 'Uzun çizgiler: tekrarla kullan.', 'Merdiven resim.', 'Çiçek resmi.', 'Kalp resmi.', 'Ev resmi.', 'Büyük resim.', 'Renkli şerit.', 'Usta resim.', 'Piksel ustası!'], nest: true });
    def8('catlak', { name: 'Çatlak Buz', skill: 'İleriyi düşün', e: ['🐧', '🧊'], blocks: ['flag', ...M, 'repeat'], tip: 'Buz çatlıyor: bir kareden bir kez geçebilirsin. Balıkları topla, igloya git.', tips: ['Penguen buzda yürür; çıktığı kare çatlar, oraya bir daha basamaz. Balığı al, igloya git!', 'İki balık.', 'Yolu önce gözünle çiz.', 'Dolambaçlı yol.', 'Üç balık.', 'Geri dönemezsin, dikkat!', 'Kayalı göl.', 'Büyük göl.', 'Dört balık.', 'Uzun yolculuk.', 'Her kareden bir kez!', 'Dar buz.', 'Zor göl.', 'Beş balık.', 'Büyük yolculuk.', 'Usta penguen!'] });
    def8('nilufer', { name: 'Nilüfer Zıplama', skill: 'Plan, zıpla', e: ['🐸', '🪰'], blocks: ['flag', ...M, 'jump', 'repeat'], tip: 'Bütün sinekleri ye. Suyun önünde <b>zıpla</b>: kurbağa son gittiği yöne zıplar.', tips: ['Kurbağa suda yürüyemez! Suya doğru bir adım at, sonra <b>Zıpla</b>: bir su karesinin üstünden atlar.', 'İki sinek.', 'Yukarı aşağı zıpla.', 'Göl büyüyor.', 'Üç sinek.', 'Nilüferden nilüfere.', 'Taşlar yolu kapatır.', 'Uzun göl.', 'Dört sinek.', 'Karışık göl.', 'Zıpla, yürü, zıpla.', 'Büyük göl.', 'Beş sinek.', 'Dev göl.', 'Bataklık.', 'Usta kurbağa!'] });
    def8('lav', { name: 'Lav Mağarası', skill: 'Plan, dikkat', e: ['💎', '🌋'], blocks: ['flag', ...M, 'take', 'repeat'], tip: 'Kristalleri <b>Al</b>, lava basma, çıkışa git.', tips: ['Kırmızı karelerde lav var, basma! Kristali <b>Al</b>, kapıya git.', 'İki kristal.', 'Lav nehri.', 'Dar yol.', 'Üç kristal.', 'Lav gölü.', 'Kayalar.', 'Uzun mağara.', 'Dört kristal.', 'Lav labirenti.', 'Derin mağara.', 'Sıcak yol.', 'Beş kristal.', 'Büyük mağara.', 'Volkan.', 'Usta kaşif!'] });
    def8('bant', { name: 'Yürüyen Bant', skill: 'İleriyi düşün', e: ['🏭', '⭐'], blocks: ['flag', ...M, 'repeat'], tip: 'Banta basınca bant seni oka doğru taşır. Yıldızları topla, kapıya git.', tips: ['Gri bantlar seni ok yönünde taşır. Yıldızı al, kapıya git!', 'Bant seni ileri atar.', 'İki yıldız.', 'Bantlar karşı karşıya.', 'Uzun bant.', 'Üç yıldız.', 'Bant labirenti.', 'Kutular.', 'Dönen bantlar.', 'Dört yıldız.', 'Büyük fabrika.', 'Bantlarla kısayol.', 'Karışık bantlar.', 'Beş yıldız.', 'Dev fabrika.', 'Usta işçi!'] });
    // Sıralama ve Plan
    def8('dondurma', { name: 'Dondurma Kulesi', skill: 'Sıra, plan', e: ['🍦', '🍓'], blocks: ['flag', ...M, 'take', 'repeat'], tip: 'Dondurma toplarını numara sırasıyla <b>Al</b>, sonra külaha götür.', tips: ['Önce 1 numaralı topu <b>Al</b>, sonra 2… Hepsini alınca külaha git!', 'İki top.', 'Sıraya dikkat: yakındaki ilk olmayabilir.', 'Üç top.', 'Buz kalıpları.', 'Uzak toplar.', 'Dört top.', 'Karışık dükkan.', 'Zor sıra.', 'Büyük kule.', 'Uzun yol.', 'Dört top, buzlar.', 'Dev kule.', 'Karışık sipariş.', 'Büyük dükkan.', 'Usta dondurmacı!'] });
    def8('kurtar', { name: 'Kurtarma Ekibi', skill: 'Plan, taşı', e: ['🚑', '🐶'], blocks: ['flag', ...M, 'take', 'drop', 'repeat'], tip: 'Hayvanları tek tek <b>Al</b>, veterinere götür, <b>Bırak</b>.', tips: ['Hayvanı <b>Al</b>, veterinere götür, <b>Bırak</b>! Bir seferde bir hayvan taşıyabilirsin.', 'İki hayvan: git gel.', 'Ağaçlar yolda.', 'Üç hayvan.', 'Uzak hayvanlar.', 'Hangisi önce?', 'Büyük park.', 'Dört hayvan.', 'Dolambaçlı yol.', 'Kalabalık park.', 'Uzun yolculuk.', 'Beş hayvan.', 'Orman.', 'Büyük kurtarma.', 'Zor yol.', 'Usta kurtarıcı!'] });
    // Örüntü
    def8('cicek', { name: 'Çiçek Tarhı', skill: 'Örüntüyü sürdür', e: ['🌷', '❓'], blocks: ['flag', ...M, 'put', 'repeat'], tip: 'Çiçek desenine bak. Sarı bölgede deseni sürdür: doğru karelere <b>Koy</b>.', tips: ['Çiçekler bir dolu bir boş gidiyor. Sarı bölgede deseni sürdür: çiçek gelecek kareye <b>Koy</b>!', 'İki boş, bir dolu.', 'İki dolu, bir boş.', 'Desen karışık: dikkatle bak.', 'Dörtlü desen.', 'İki sıra: her sıranın kendi deseni var.', 'Desen yukarıdan aşağı gidiyor.', 'Uzun desen.', 'İki farklı sıra.', 'İki dik sıra.', 'Beşli desen.', 'Üç sıra.', 'Zor desenler.', 'Dik ve zor.', 'Bahçe dolusu desen.', 'Usta bahçıvan!'] });
    def8('boncuk', { name: 'Boncuk Kolye', skill: 'Renk örüntüsü', e: ['📿', '🔴'], blocks: ['flag', ...M, 'kr', 'mv', 'sr', 'repeat'], tip: 'Boncukların renk sırasını bul, soru işaretli yerlere doğru rengi koy.', tips: ['Kırmızı, mavi, kırmızı, mavi… Soru işaretine hangi renk gelir? O rengin <b>koy</b> bloğunu kullan.', 'Üç renk.', 'İki kırmızı bir mavi.', 'Kolye aşağı iniyor.', 'Uzun kolye.', 'Dörtlü desen.', 'Köşeli kolye.', 'Karışık renkler.', 'İki kolye.', 'Zor desen.', 'Uzun ve zor.', 'Büyük kolye.', 'Beşli desen.', 'İki zor kolye.', 'Dev kolye.', 'Usta kuyumcu!'] });
    def8('fayans', { name: 'Fayans Ustası', skill: '2B örüntü', e: ['🟥', '🟦'], blocks: ['flag', ...M, 'kr', 'mv', 'sr', 'repeat'], tip: 'Fayans deseni nasıl gidiyor? Boş fayanslara doğru rengi koy.', tips: ['Satır satır aynı desen. Soru işaretli fayansa hangi renk gelir?', 'Satranç tahtası!', 'Çizgili duvar.', 'Dikey çizgiler.', 'Üç renk.', 'Büyük duvar.', 'Çapraz desen.', 'Kayan desen.', 'Geniş zemin.', 'Karışık desen.', 'Üç renkli satranç.', 'Büyük zemin.', 'Zor desen.', 'Dev duvar.', 'Saray zemini.', 'Usta fayansçı!'], nest: true });
    def8('kopru', { name: 'Sisli Köprü', skill: 'Örüntüyü sürdür', e: ['🪨', '🌫️'], blocks: ['flag', ...M, 'repeat'], tip: 'Taşların desenine bak. Sisin altında da aynı desen sürüyor!', tips: ['Taşlar bir desenle diziliyor. Sisin altında da aynısı! Deseni sürdür, karşı kıyıya var.', 'Merdiven taşlar.', 'İki ileri bir yukarı.', 'Uzun köprü.', 'Aşağı inen desen.', 'Zikzak.', 'Daha çok sis.', 'Büyük merdiven.', 'Üçlü desen.', 'Sisli nehir.', 'Uzun ve sisli.', 'Karışık desen.', 'Dörtlü desen.', 'Koyu sis.', 'Dev köprü.', 'Usta yolcu!'] });
    def8('kale', { name: 'Kale Duvarı', skill: 'Sayı örüntüsü', e: ['🏰', '🧱'], blocks: ['flag', ...M, 'put', 'repeat'], tip: 'Kulelerin yüksekliği bir desenle gidiyor. Soru işaretli yere kaç tuğla koymalı?', tips: ['Kuleler 1, 2, 1, 2… Soru işaretli yere kaç tuğla gelir? O kadar <b>Koy</b>.', 'Kuleler büyüyor: 1, 2, 3…', 'Alçak yüksek.', 'İki kule boş.', 'Küçülen kuleler.', 'Üçlü desen.', 'Uzun duvar.', 'Dik duvar.', 'Karışık.', 'Büyük kuleler.', 'İki duvar.', 'Zor desen.', 'Dev kuleler.', 'Uzun ve zor.', 'Büyük kale.', 'Usta mimar!'] });
    def8('ydesen', { name: 'Yıldız Deseni', skill: '2B örüntü', e: ['⭐', '🌙'], blocks: ['flag', ...M, 'put', 'repeat'], tip: 'Gökyüzündeki yıldız deseni sarı bölgede de sürüyor. Yıldızları yerine koy.', tips: ['Yıldızlar bir desenle diziliyor. Sarı bölgede deseni sürdür!', 'Çapraz yıldızlar.', 'Satır satır.', 'Kayan desen.', 'Büyük gökyüzü.', 'İki satır desen.', 'Dama yıldızlar.', 'Karışık.', 'Üçlü desen.', 'Geniş gökyüzü.', 'Zor desen.', 'Uzun desen.', 'Yıldız kümesi.', 'Samanyolu.', 'Büyük gece.', 'Usta astronom!'] });
    def8('elmaorn', { name: 'Elma Örüntüsü', skill: 'Sayı örüntüsü', e: ['🍎', '🧺'], blocks: ['flag', ...M, 'put', 'repeat'], tip: 'Sepetlerdeki elma sayıları bir desenle gidiyor. Soru işaretli sepete kaç elma?', tips: ['Sepetlerde 1, 2, 3 elma… Sıradaki sepete kaç elma koymalısın? O kadar <b>Koy</b>.', 'Birer birer artıyor.', 'İki sepet boş.', 'Bir az bir çok.', 'Azalan elmalar.', 'İkişer artıyor.', 'Uzun sıra.', 'Dik sıra.', 'Karışık desen.', 'Üç sepet boş.', 'Zor desen.', 'İki sıra sepet.', 'Büyük sayılar.', 'Uzun ve zor.', 'Büyük pazar.', 'Usta manav!'] });
    def8('hsira', { name: 'Hayvan Sırası', skill: 'Örüntü, taşı', e: ['🐱', '🐶'], blocks: ['flag', ...M, 'take', 'drop', 'repeat'], tip: 'Hayvanlar bir sırayla diziliyor. Ağıldan sıradaki hayvanı <b>Al</b>, soru işaretine <b>Bırak</b>.', tips: ['Kedi, köpek, kedi, köpek… Soru işaretine hangisi gelir? Ağıldan <b>Al</b>, yerine <b>Bırak</b>.', 'Üç hayvan.', 'İki kedi bir köpek.', 'İki yer boş.', 'Uzun sıra.', 'Karışık sıra.', 'Uzak ağıllar.', 'Üç yer boş.', 'Dik sıra.', 'Zor sıra.', 'Büyük çiftlik.', 'Dörtlü desen.', 'Uzun yol.', 'Kalabalık.', 'Büyük çiftlik.', 'Usta çoban!'] });
    // Tekrar
    def8('kar', { name: 'Kar Küreyici', skill: 'İç içe tekrar', e: ['❄️', '🚜'], blocks: ['flag', ...M, 'repeat'], nest: true, tip: 'Bütün karlı karelerin üstünden geç. Sıra sıra gidiyorsan: <b>tekrarla içine tekrarla</b>!', tips: ['Karlı karelerin üstünden geç, kar temizlensin! Aynı hareket tekrar ediyor mu? <b>Tekrarla</b>!', 'Uzun şerit.', 'Yukarı aşağı.', 'Köşe dönüş: iki tekrarla.', 'İki sıra: git, in, gel.', 'Merdiven: sağ, aşağı… tekrarla.', 'Üç sıra: tekrarla içine tekrarla koyabilirsin!', 'Dik sıralar.', 'Dört sıra.', 'İki ayrı yol.', 'Büyük merdiven.', 'Uzun sıralar.', 'Geniş avlu.', 'Çerçeve: dört kenar.', 'Dev avlu!', 'Usta küreyici!'] });
    def8('domino', { name: 'Domino Dizici', skill: 'Tekrar', e: ['🁢', '🁣'], blocks: ['flag', ...M, 'put', 'repeat'], tip: 'Kesik çizgili yerlere domino <b>Koy</b>. Desen tekrar ediyor mu?', tips: ['Kesik çizgili karelere <b>Koy</b> ile domino diz. Git, koy, git, koy… <b>Tekrarla</b>!', 'Arayla dominolar.', 'Uzun sıra.', 'Dik sıra.', 'İkişer arayla.', 'Köşeli sıra.', 'İki sıra.', 'Merdiven.', 'Uzun köşe.', 'Üç sıra.', 'Dolambaç.', 'Büyük merdiven.', 'Çerçeve.', 'Dev sıra.', 'Karışık.', 'Usta dizici!'], nest: true });
    def8('fener', { name: 'Fener Yakıcı', skill: 'Tekrar', e: ['🏮', '🌙'], blocks: ['flag', ...M, 'light', 'repeat'], nest: true, tip: 'Sokaktaki bütün fenerleri <b>Yak</b>. Git, yak, git, yak: <b>tekrarla</b>!', tips: ['Fenerin yanına git, <b>Yak</b>! [git, yak] tekrar ediyor: <b>tekrarla</b>.', 'Fenerler arayla.', 'Dik sokak.', 'Uzun sokak.', 'Köşeyi dön.', 'İki sokak: iç içe tekrarla.', 'Merdiven.', 'Üçer arayla.', 'Üç sokak.', 'Dolambaç.', 'Meydan.', 'Büyük merdiven.', 'Dik sokaklar.', 'Büyük mahalle.', 'Şenlik!', 'Usta fenerci!'] });
    def8('tirtil', { name: 'Aç Tırtıl', skill: 'Tekrar, desen', e: ['🐛', '🍃'], blocks: ['flag', ...M, 'repeat'], tip: 'Bütün yaprakları ye, sonra kozaya git. Deseni bul, <b>tekrarla</b>.', tips: ['Tırtıl yaprağın üstüne gelince yer. Hepsini ye, kozaya git! Deseni bul, <b>tekrarla</b>.', 'Uzun yaprak sırası.', 'Merdiven yapraklar.', 'Dik sıra.', 'İkişer adım.', 'Zikzak.', 'Köşe dönen yol.', 'Çiçekli bahçe.', 'Uzun merdiven.', 'İki desen.', 'Büyük bahçe.', 'Üçlü desen.', 'Dolambaç.', 'Dev bahçe.', 'Karışık.', 'Usta tırtıl!'], nest: true });
    def8('ekim', { name: 'Tohum Ekici', skill: 'Tekrar, iki adım', e: ['🌱', '🕳️'], blocks: ['flag', ...M, 'dig', 'put', 'repeat'], nest: true, tip: 'Her ekim yerinde önce <b>Kaz</b>, sonra <b>Koy</b>. Deseni tekrarla.', tips: ['Ekim yerine git: önce <b>Kaz</b>, sonra <b>Koy</b> ile tohumu ek. [git, kaz, koy] tekrar ediyor!', 'Uzun sıra.', 'Arayla.', 'Dik sıra.', 'İki sıra.', 'Merdiven.', 'Üç sıra: iç içe tekrarla.', 'İkişer arayla.', 'Büyük tarla.', 'Dik sıralar.', 'Köşeli tarla.', 'Geniş tarla.', 'Dört sıra.', 'Dev tarla.', 'Karışık.', 'Usta çiftçi!'] });
    // Şart
    def8('elma', { name: 'Elma Bahçesi', skill: 'Eğer, tekrar', e: ['🍎', '🌳'], blocks: ['flag', ...M, 'take', 'repeat', 'ifapple'], nest: true, tip: 'Her ağaçta elma yok. <b>Eğer elma varsa Al</b> bloğunu tekrarla içine koy!', tips: ['Her ağacın önünden geç. Elma varsa <b>Al</b>. <b>Eğer elma varsa</b> bloğu ağaca bakar: elma varsa içindekini yapar!', 'Uzun sıra: [eğer elma varsa Al, git] tekrar ediyor.', 'Dik sıra.', 'Bahçe boyu.', 'İki sıra: tekrarla, aşağı in, tekrarla.', 'Geniş bahçe.', 'Dik bahçe.', 'Uzun bahçe.', 'Üç sıra.', 'Sütun sütun.', 'Upuzun.', 'Büyük bahçe.', 'Elma ormanı.', 'Dört sütun.', 'Dört sıra.', 'Usta toplayıcı!'] });
    def8('karanlik', { name: 'Karanlık Sokak', skill: 'Eğer, tekrar', e: ['🏮', '🌙'], blocks: ['flag', ...M, 'light', 'repeat', 'iflamp'], nest: true, tip: 'Yalnızca sönük lambaları yak: <b>Eğer lamba sönükse Yak</b>.', tips: ['Sönük lambaları yak, yanan lambaya dokunma! <b>Eğer lamba sönükse</b> bloğu lambaya bakar.', 'Uzun sokak.', 'Yokuş sokak.', 'Sokak boyu.', 'İki sokak.', 'Geniş mahalle.', 'Dik sokaklar.', 'Uzun mahalle.', 'Üç sokak.', 'Sütun sütun.', 'Upuzun.', 'Büyük mahalle.', 'Gece yarısı.', 'Dört sokak.', 'Büyük şehir.', 'Usta lambacı!'] });
    def8('besle', { name: 'Hayvan Besle', skill: 'İki şart', e: ['🐱', '🐶'], blocks: ['flag', ...M, 'fish', 'bone', 'repeat', 'ifcat', 'ifdog'], nest: true, tip: 'Kediye balık, köpeğe kemik! İki <b>eğer</b> bloğunu birlikte kullan.', tips: ['Kedi balık, köpek kemik yer. <b>Eğer kedi varsa Balık ver</b>, <b>Eğer köpek varsa Kemik ver</b>!', 'Uzun sıra: [eğer kedi, eğer köpek, git] tekrar ediyor.', 'Dik sıra.', 'Kalabalık.', 'Upuzun sıra.', 'Dik ve uzun.', 'İki sıra: tekrarla, dön, tekrarla.', 'Bahçe boyu.', 'Geniş bahçe.', 'Sütun sütun.', 'Uzun bahçe.', 'Büyük bahçe.', 'Hayvan çiftliği.', 'Uzun sütunlar.', 'Dev bahçe.', 'Usta bakıcı!'] });
    def8('cop2', { name: 'Çöp Avcısı', skill: 'Eğer, tekrar', e: ['🥫', '🌼'], blocks: ['flag', ...M, 'take', 'repeat', 'iftrash'], nest: true, tip: 'Çöpleri <b>Al</b>, çiçeklere dokunma. <b>Eğer çöp varsa</b>!', tips: ['Parkı temizle: çöp varsa <b>Al</b>. Çiçeğe dokunma! <b>Eğer çöp varsa</b> bloğu yere bakar.', 'Uzun yol.', 'Dik yol.', 'Park boyu.', 'İki sıra.', 'Geniş park.', 'Dik park.', 'Uzun park.', 'Üç sıra.', 'Sütun sütun.', 'Upuzun.', 'Büyük park.', 'Piknik alanı.', 'Dört sütun.', 'Dört sıra.', 'Usta temizlikçi!'] });
    def8('engel', { name: 'Engel Varsa', skill: 'Eğer, zıpla', e: ['🚧', '🏁'], blocks: ['flag', ...M, 'jump', 'repeat', 'ifhur'], nest: true, tip: '<b>Eğer önünde engel varsa Zıpla</b>, sonra ilerle. Bunu tekrarla!', tips: ['Önünde engel varsa <b>Zıpla</b>. [Eğer engel varsa zıpla, sağa git] tekrar ediyor!', 'Uzun yol.', 'Sık engeller.', 'Upuzun yol.', 'İki sıra: dönünce de bak.', 'Geniş parkur.', 'Engel ormanı.', 'Uzun parkur.', 'Üç sıra.', 'Karışık.', 'Upuzun.', 'Büyük parkur.', 'Engel engel.', 'Dört sıra.', 'Maraton.', 'Usta atlet!'] });
    def8('karyol', { name: 'Karlı Yol', skill: 'Eğer, tekrar', e: ['❄️', '🏠'], blocks: ['flag', ...M, 'dig', 'repeat', 'ifsnow'], nest: true, tip: 'Kar varsa <b>Kaz</b>: <b>Eğer kar varsa Kaz</b>. Sonra eve git.', tips: ['Yolda kar var mı? <b>Eğer kar varsa Kaz</b>! Yolu açınca eve git.', 'Uzun yol.', 'Dik yol.', 'Yol boyu.', 'İki sıra.', 'Geniş yol.', 'Dik yollar.', 'Uzun yol.', 'Üç sıra.', 'Sütun sütun.', 'Upuzun.', 'Büyük köy.', 'Tipi.', 'Dört sütun.', 'Dört sıra.', 'Usta küreyici!'] });
    def8('hasat', { name: 'Hasat Zamanı', skill: 'İki şart', e: ['🍅', '🌾'], blocks: ['flag', ...M, 'take', 'dig', 'repeat', 'ifripe', 'ifweed'], nest: true, tip: 'Kırmızı domatesi <b>Al</b>, yabani otu <b>Kaz</b>. Yeşil domatese dokunma!', tips: ['Domates kırmızıysa <b>Al</b>, ot varsa <b>Kaz</b>. İki eğer bloğu birlikte!', 'Uzun sıra.', 'Dik sıra.', 'Tarla boyu.', 'Upuzun sıra.', 'Dik ve uzun.', 'İki sıra: tekrarla, dön, tekrarla.', 'Uzun tarla.', 'Geniş tarla.', 'Sütun sütun.', 'İki uzun sıra.', 'Büyük tarla.', 'Bereketli tarla.', 'Uzun sütunlar.', 'Dev tarla.', 'Usta çiftçi!'] });
    def8('posta2', { name: 'Mektup Var mı?', skill: 'Eğer, tekrar', e: ['📫', '✉️'], blocks: ['flag', ...M, 'take', 'repeat', 'ifmail'], nest: true, tip: 'Bayrağı kalkık kutularda mektup var: <b>Eğer mektup varsa Al</b>. Sonra postaneye git.', tips: ['Mektup varsa <b>Al</b>. Bütün mektupları alınca postaneye git!', 'Uzun sokak.', 'Dik sokak.', 'Sokak boyu.', 'İki sokak.', 'Geniş mahalle.', 'Dik sokaklar.', 'Uzun mahalle.', 'Üç sokak.', 'Sütun sütun.', 'Upuzun.', 'Büyük mahalle.', 'Bayram postası.', 'Dört sütun.', 'Dört sokak.', 'Usta postacı!'] });
    // Olaylar ve Takım
    def8('ikiari', { name: 'İki Arı', skill: 'Takım, paralel kod', e: ['🐝', '🐝'], blocks: ['flag', 'flag2', ...M, 'take', 'repeat'], tip: 'Sarı arının kodu sarı bayrakla, mavi arınınki mavi bayrakla başlar. Her arı kendi çiçeğinden bal alır.', tips: ['İki arı, iki kod! Sarı bayraklı kod sarı arının, mavi bayraklı kod mavi arının. Çerçeve rengi çiçeğin sahibini gösterir.', 'İki çiçek.', 'Sıra sıra: tekrarla.', 'Çalılar.', 'Uzun sıra.', 'Arayla çiçekler.', 'Üç çiçek.', 'Merdiven.', 'Çalılı sıra.', 'Karışık.', 'Uzun merdiven.', 'Beşli sıra.', 'Bahar.', 'Kalabalık.', 'Kovan yolu.', 'Usta arılar!'] });
    def8('ucev', { name: 'Eve Dönüş', skill: 'Takım, paralel kod', e: ['🏠', '🤖'], blocks: ['flag', 'flag2', 'flag3', ...M, 'repeat'], tip: 'Her robot kendi renkli evine gider. Her robotun kendi bayrağı var.', tips: ['Her robot kendi renkteki eve! Sarı, mavi, pembe bayraklarla üç ayrı kod yaz.', 'Ağaçlar.', 'Uzak evler.', 'Üç robot.', 'Karşı karşıya.', 'Kalabalık mahalle.', 'Uzun yollar.', 'Dolambaç.', 'Köşe köşe.', 'Büyük mahalle.', 'Çapraz evler.', 'Ormanlık.', 'Uzak ve dolambaçlı.', 'Labirent.', 'Büyük şehir.', 'Usta takım!'] });
    def8('tboya', { name: 'Takım Boyama', skill: 'Takım, tekrar', e: ['🎨', '🤖'], blocks: ['flag', 'flag2', ...M, 'put', 'repeat'], tip: 'Sarı robot sarı çerçeveli, mavi robot mavi çerçeveli kareleri boyar.', tips: ['Her robot kendi çerçeve rengindeki kareleri <b>Koy</b> ile boyar. İki kod, iki bayrak!', 'İki çizgi.', 'Uzun çizgiler.', 'Dik çizgiler.', 'Köşeler.', 'İki kare.', 'Merdiven.', 'Büyük çizgiler.', 'İki sıra.', 'Çerçeve.', 'Uzun merdiven.', 'Büyük kareler.', 'Karışık.', 'Dev resim.', 'Büyük duvar.', 'Usta boyacılar!'], nest: true });
    def8('ttasi', { name: 'Taşıma Takımı', skill: 'Takım, git gel tekrarı', e: ['📦', '🚚'], blocks: ['flag', 'flag2', ...M, 'take', 'drop', 'repeat'], nest: true, tip: 'Sarı robot kutuları sarı çerçeveli kamyona, mavi robot hediyeleri mavi çerçeveli kamyona taşır. Git gel: <b>tekrarla</b>!', tips: ['Yığından <b>Al</b>, kamyona götür, <b>Bırak</b>. Kamyondaki sayı kaç kutu istediğini söyler. İki robot, iki kod!', 'İki kutu.', 'Uzak kamyon.', 'Variller.', 'Git gel.', 'Üç kutu.', 'Karışık depo.', 'Uzun yol.', 'Git gel tekrarla.', 'Büyük depo.', 'Dört kutu.', 'Dolambaç.', 'Kalabalık depo.', 'Uzun git gel.', 'Dev depo.', 'Usta taşıyıcılar!'] });
    def8('tkar', { name: 'Kar Takımı', skill: 'Takım, tekrar', e: ['❄️', '🤖'], blocks: ['flag', 'flag2', ...M, 'repeat'], nest: true, tip: 'İki robot birlikte bütün karı temizler. İşi paylaşın!', tips: ['İki robot, iki kod. Her robot karın bir bölümünü temizlesin!', 'Uzun şeritler.', 'Dik şeritler.', 'Köşeler.', 'İki sıra.', 'Merdiven.', 'Üç sıra.', 'Dik sıralar.', 'Büyük avlu.', 'İki yol.', 'Büyük merdiven.', 'Uzun sıralar.', 'Geniş avlu.', 'Çerçeve.', 'Dev avlu.', 'Usta takım!'] });
    def8('ucmeyve', { name: 'Üç Arkadaş', skill: 'Takım, paralel kod', e: ['🍓', '🫐'], blocks: ['flag', 'flag2', 'flag3', ...M, 'take', 'repeat'], tip: 'Üç robot, üç kod: her robot kendi meyvesini toplar.', tips: ['Sarı robot limon, mavi robot yaban mersini, pembe robot çilek toplar. Üç bayrak, üç kod!', 'İki meyve.', 'Sıra sıra.', 'Ağaçlar.', 'Uzun sıra.', 'Arayla.', 'Üç meyve.', 'Merdiven.', 'Ağaçlı sıra.', 'Karışık.', 'Uzun merdiven.', 'Dörtlü sıra.', 'Bahar.', 'Kalabalık.', 'Bahçe yolu.', 'Usta toplayıcılar!'] });
    // Fonksiyon
    const FB = ['fdef', 'fcall'];
    def8('fcicek', { name: 'Çiçek Kümesi', skill: 'Fonksiyon', e: ['🌷', '⭐'], blocks: ['flag', ...M, 'put', 'repeat', ...FB], nest: true, tip: 'Aynı çiçek kümesi birkaç yerde. Kümeyi <b>benim bloğum</b> içine bir kez yaz, her kümede çağır.', tips: ['Bütün kümeler aynı! Bir kümeyi <b>benim bloğum</b> içine yaz. Sonra her kümenin köşesine git ve bloğunu çağır.', 'Üç küme: üç çağrı.', 'Kare küme.', 'Dağınık kümeler.', 'Dörtlü sıra.', 'Uzak kümeler.', 'Çalılı bahçe.', 'Kare kümeler.', 'Beşli küme.', 'Dört küme.', 'Büyük kümeler.', 'Beşli sıra.', 'Dik sıra.', 'Bahçe dolusu.', 'Dev kümeler.', 'Usta bahçıvan!'] });
    def8('fkule', { name: 'Kule Bloğu', skill: 'Fonksiyon', e: ['🏰', '⭐'], blocks: ['flag', ...M, 'put', 'repeat', ...FB], nest: true, tip: 'Aynı kule grubu birkaç yerde. Grubu bir kez <b>benim bloğum</b> içine yaz.', tips: ['Her kutudaki sayı kaç tuğla gerektiğini söyler. Aynı kule grubu tekrar ediyor: <b>benim bloğum</b>!', 'Üç grup.', 'Yüksek kuleler.', 'Dağınık.', 'Büyük grup.', 'Uzak gruplar.', 'Ağaçlı.', 'Dört grup.', 'Yüksek ve uzak.', 'Karışık.', 'Büyük kale.', 'Dik sıra.', 'Uzun duvar.', 'Dev kale.', 'Kale şehri.', 'Usta mimar!'] });
    def8('fboncuk', { name: 'Boncuk Bloğu', skill: 'Fonksiyon', e: ['📿', '⭐'], blocks: ['flag', ...M, 'kr', 'mv', 'sr', 'repeat', ...FB], nest: true, tip: 'Aynı renk dizisi birkaç yerde. Diziyi <b>benim bloğum</b> içine yaz.', tips: ['Soluk renkli kareler aynı diziyi tekrar ediyor. Diziyi bir kez <b>benim bloğum</b> içine yaz, her yerde çağır.', 'Üç dizi.', 'Üç renk.', 'Dağınık diziler.', 'Uzun dizi.', 'Dik diziler.', 'Karışık.', 'Dört dizi.', 'Büyük dizi.', 'Uzak diziler.', 'Köşeli dizi.', 'Uzun ve uzak.', 'Kalabalık.', 'Dev dizi.', 'Büyük kolye.', 'Usta kuyumcu!'] });
    def8('fyildiz', { name: 'Takımyıldız', skill: 'Fonksiyon', e: ['🌟', '⭐'], blocks: ['flag', ...M, 'light', 'repeat', ...FB], nest: true, tip: 'Aynı takımyıldız birkaç yerde. Yıldızları yakmayı <b>benim bloğum</b> içine yaz.', tips: ['Soluk yıldızları <b>Yak</b>. Takımyıldızlar birbirinin aynısı: <b>benim bloğum</b>!', 'Üç takımyıldız.', 'Büyük takımyıldız.', 'Dağınık.', 'Kayan yıldızlar.', 'Uzak.', 'Bulutlu gece.', 'Dört takımyıldız.', 'Büyük gece.', 'Karışık.', 'Parlak gece.', 'Dik sıra.', 'Samanyolu.', 'Dev gökyüzü.', 'Büyük gece.', 'Usta astronom!'] });
    def8('fhasat', { name: 'Meyve Bloğu', skill: 'Fonksiyon', e: ['🍓', '⭐'], blocks: ['flag', ...M, 'take', 'repeat', ...FB], nest: true, tip: 'Aynı meyve kümesi birkaç yerde. Toplamayı <b>benim bloğum</b> içine yaz.', tips: ['Çilek kümeleri birbirinin aynısı! Bir kümeyi toplamayı <b>benim bloğum</b> içine yaz.', 'Üç küme.', 'Büyük küme.', 'Dağınık.', 'Dörtlü küme.', 'Uzak kümeler.', 'Ağaçlı bahçe.', 'Dört küme.', 'Beşli küme.', 'Karışık.', 'Büyük kümeler.', 'Dik sıra.', 'Bahçe dolusu.', 'Dev kümeler.', 'Bereket.', 'Usta toplayıcı!'] });
    def8('fkar', { name: 'Kar Bloğu', skill: 'Fonksiyon', e: ['❄️', '⭐'], blocks: ['flag', ...M, 'repeat', ...FB], nest: true, tip: 'Aynı karlı bahçe birkaç yerde. Bir bahçeyi temizlemeyi <b>benim bloğum</b> içine yaz.', tips: ['Karlı bahçeler aynı biçimde! Birini temizlemeyi <b>benim bloğum</b> içine yaz, her bahçede çağır.', 'Üç bahçe.', 'Büyük bahçe.', 'Dağınık.', 'Dörtlü bahçe.', 'Uzak bahçeler.', 'Ormanlık.', 'Dört bahçe.', 'Beşli bahçe.', 'Karışık.', 'Büyük bahçeler.', 'Dik sıra.', 'Köy dolusu.', 'Dev bahçeler.', 'Tipi.', 'Usta küreyici!'] });
    def8('fkazi', { name: 'Kazı Bloğu', skill: 'Fonksiyon', e: ['❌', '⭐'], blocks: ['flag', ...M, 'dig', 'repeat', ...FB], nest: true, tip: 'Her adada aynı X deseni var. Kazmayı <b>benim bloğum</b> içine yaz.', tips: ['Adalardaki X desenleri aynı! Bir deseni kazmayı <b>benim bloğum</b> içine yaz.', 'Üç ada.', 'Büyük desen.', 'Dağınık adalar.', 'Dörtlü desen.', 'Uzak adalar.', 'Palmiyeli.', 'Dört ada.', 'Beşli desen.', 'Karışık.', 'Büyük adalar.', 'Dik sıra.', 'Takımada.', 'Dev desenler.', 'Hazine denizi.', 'Usta kaşif!'] });
    def8('fekim', { name: 'Ekim Bloğu', skill: 'Fonksiyon', e: ['🌱', '⭐'], blocks: ['flag', ...M, 'dig', 'put', 'repeat', ...FB], nest: true, tip: 'Aynı ekim deseni birkaç yerde. Kaz ve koy adımlarını <b>benim bloğum</b> içine yaz.', tips: ['Her yerde önce <b>Kaz</b> sonra <b>Koy</b>. Desenler aynı: <b>benim bloğum</b>!', 'Üç tarla.', 'Büyük desen.', 'Dağınık.', 'Dörtlü desen.', 'Uzak tarlalar.', 'Çalılı.', 'Dört tarla.', 'Beşli desen.', 'Karışık.', 'Büyük tarlalar.', 'Dik sıra.', 'Bereketli.', 'Dev tarlalar.', 'Hasat yolu.', 'Usta çiftçi!'] });
    // Hata Ayıklama (böcekli kodlar; bölümler başka oyundan)
    const HT = n => ['Bu kodda bir <b>böcek</b> var! Önce çalıştır, nerede yanlış gittiğini izle. Sonra düzelt.', 'Tekrar sayısına bak.', 'Bir ok ters dönmüş olabilir.', 'Bir blok kaybolmuş olabilir.', 'Sayıları say.', 'Yönler karışmış.', 'Robotu adım adım izle.', 'Bloklar yer değiştirmiş olabilir.', 'Tekrar sayısı mı, ok mu?', 'Eksik ya da ters.', 'İki böcek olabilir!', 'Sıra karışmış.', 'İki böcek: sayı ve ok.', 'İki böcek: dikkat!', 'Zor böcekler.', `Usta ${n} avcısı!`];
    def8('hkar', { base: 'kar', name: 'Kar Böceği', skill: 'Hata ayıklama', e: ['❄️', '🐞'], blocks: ['flag', ...M, 'repeat'], nest: true, tip: 'Koddaki böceği bul: çalıştır, izle, düzelt.', tips: HT('kar') });
    def8('hcicek', { base: 'cicek', name: 'Çiçek Böceği', skill: 'Hata ayıklama', e: ['🌷', '🐞'], blocks: ['flag', ...M, 'put', 'repeat'], tip: 'Koddaki böceği bul: çalıştır, izle, düzelt.', tips: HT('çiçek') });
    def8('hkorsan', { base: 'korsan', name: 'Hazine Böceği', skill: 'Hata ayıklama', e: ['💰', '🐞'], blocks: ['flag', ...M, 'dig', 'repeat'], tip: 'Koddaki böceği bul: çalıştır, izle, düzelt.', tips: HT('hazine') });
    def8('helma', { base: 'elma', name: 'Elma Böceği', skill: 'Hata ayıklama, eğer', e: ['🍎', '🐞'], blocks: ['flag', ...M, 'take', 'repeat', 'ifapple'], nest: true, tip: 'Koddaki böceği bul: çalıştır, izle, düzelt.', tips: HT('elma') });
    def8('hdomino', { base: 'domino', name: 'Domino Böceği', skill: 'Hata ayıklama', e: ['🁢', '🐞'], blocks: ['flag', ...M, 'put', 'repeat'], nest: true, tip: 'Koddaki böceği bul: çalıştır, izle, düzelt.', tips: HT('domino') });
    def8('hdondurma', { base: 'dondurma', name: 'Dondurma Böceği', skill: 'Hata ayıklama, sıra', e: ['🍦', '🐞'], blocks: ['flag', ...M, 'take', 'repeat'], tip: 'Koddaki böceği bul: çalıştır, izle, düzelt.', tips: HT('dondurma') });
    def8('hnilufer', { base: 'nilufer', name: 'Kurbağa Böceği', skill: 'Hata ayıklama', e: ['🐸', '🐞'], blocks: ['flag', ...M, 'jump', 'repeat'], tip: 'Koddaki böceği bul: çalıştır, izle, düzelt.', tips: HT('kurbağa') });


    // ---- "Nasıl oynanır?" örnekleri: her kodlama oyununun ilk bölümünde blokları tek tek koyup anlatır, sonra çalıştırır.
    // Bölüm sırası değişmez (ilerleme ve raporlar bozulmaz); örnek yıldız vermez, kayda geçmez. Veriler: tools/demo8.json
    // <DEMO8>
    const DEMO8 = {};
    // </DEMO8>
    let demo8 = 0, demoOn8 = false, demoLoad8 = false;
    const w8 = ms => new Promise(r => setTimeout(r, bot() ? Math.min(ms, 30) : ms));
    const plain8 = s => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const say8 = t => { setTip(t); if (!bot() && window.mkSay) window.mkSay(plain8(t)); };
    const seen8 = k => { try { return !!localStorage.getItem('mk-demo8-' + k); } catch (e) { return true; } };
    const mark8 = k => { try { localStorage.setItem('mk-demo8-' + k, '1'); } catch (e) {} };
    const HAT8 = { flag: 'Yeşil bayrak: kod buradan başlar.', flag2: 'Mavi bayrak: ikinci robotun kodu buradan başlar.', flag3: 'Pembe bayrak: üçüncü robotun kodu buradan başlar.', tap0: 'Bu blok robota dokununca kodu başlatır.', tap1: 'Bu blok robota dokununca kodu başlatır.', tap2: 'Bu blok robota dokununca kodu başlatır.', fdef: '<b>Benim bloğum</b>: tekrar eden işi buraya bir kez yazarız.' };
    const lab8 = t => (DEF[t] && DEF[t].label) || t;
    function talk8(x) { // bir bloğun anlatımı
      if (typeof x === 'string') return x === 'fcall' ? '<b>Yıldızlı blok</b> benim bloğumu çalıştırır.' : `<b>${lab8(x)}</b> bloğunu koyuyoruz.`;
      if (x[0] === 'rep') return `<b>Tekrarla ${x[1]} kez</b>: içine koyduğumuz bloklar ${x[1]} kez yapılır.`;
      if (x[0] === 'if') return `<b>${lab8(x[2])}</b>: öyleyse içindekini yapar, değilse geçer.`;
      return '<b>Duvara kadar tekrarla</b>: robot duvara gelene kadar içindekini yapar.';
    }
    const conv8 = p => p.map(x => typeof x === 'string' ? newItem(x) : x[0] === 'rep' ? Object.assign(newItem('repeat'), { n: x[1], body: conv8(x[2]) }) : x[0] === 'if' ? Object.assign(newItem(x[2]), { body: conv8(x[1]) }) : Object.assign(newItem('untilwall'), { body: conv8(x[1]) }));
    function steps8(p) { // programı parça parça büyüten adımlar: [kısmi program, yeni blok]
      const out = [];
      p.forEach((x, i) => {
        const pre = p.slice(0, i);
        if (typeof x === 'string') { out.push([[...pre, x], x]); return; }
        const bi = x[0] === 'rep' ? 2 : 1, body = x[bi], mk = b => { const y = [...x]; y[bi] = b; return y; };
        out.push([[...pre, mk([])], x]);
        steps8(body).forEach(([part, nx]) => out.push([[...pre, mk(part)], nx]));
      });
      return out;
    }
    function show8(progs, hats, fn) {
      scripts = []; lastSid = null;
      progs.forEach((p, i) => { if (p) newScript([newItem(hats[i]), ...conv8(p)], 14 + i * 300, 14); });
      if (fn) newScript([newItem('fdef'), ...conv8(fn)], 14, 330);
      renderScript();
    }
    const glow8 = () => { const all = [...document.querySelectorAll('#canvas [data-id]')]; const max = Math.max(...all.map(e => +e.dataset.id)); const e = all.find(e => +e.dataset.id === max); if (e) { e.classList.add('u8hi'); setTimeout(() => e.classList.remove('u8hi'), 1300); } };
    async function playDemo8() {
      const d = DEMO8[G.key]; if (!d) return;
      const tok = ++demo8, live = () => tok === demo8 && demoOn8;
      demoLoad8 = true; loadLevel(0); demoLoad8 = false; demoOn8 = true; window.mkCur = {};
      document.querySelector('#view-balon .app').classList.add('demo8'); renderLevels();
      say8(`<b>Örnek:</b> ${tipFor(0)}`); await w8(4200); if (!live()) return;
      if (d.bug) {
        say8('Bu kodda bir <b>böcek</b> var. Önce çalıştırıp ne olduğuna bakalım.'); await w8(2800); if (!live()) return;
        run(); for (let t = 0; t < 400 && live() && $('fail').hidden; t++) await w8(100); if (!live()) return;
        await w8(1200); $('fail').hidden = true; buildStage();
        say8('Robot yanlış yere gitti! Şimdi kodu baştan, doğru yazalım.'); await w8(3000); if (!live()) return;
      }
      const progs = d.ps || [d.p], hats = d.hats || ['flag', 'flag2', 'flag3'], cur = progs.map(() => null); let curFn = null;
      for (let i = 0; i < progs.length; i++) {
        cur[i] = []; show8(cur, hats, curFn); glow8();
        say8(progs.length > 1 ? `${i + 1}. robotun kodu. ${HAT8[hats[i]] || ''}` : HAT8[hats[i]] || ''); await w8(2600); if (!live()) return;
        for (const [part, nx] of steps8(progs[i])) { cur[i] = part; show8(cur, hats, curFn); glow8(); say8(talk8(nx)); await w8(typeof nx === 'string' ? 1700 : 3000); if (!live()) return; }
      }
      if (d.fn) {
        curFn = []; show8(cur, hats, curFn); glow8(); say8(HAT8.fdef); await w8(3200); if (!live()) return;
        for (const [part, nx] of steps8(d.fn)) { curFn = part; show8(cur, hats, curFn); glow8(); say8(talk8(nx)); await w8(typeof nx === 'string' ? 1700 : 3000); if (!live()) return; }
      }
      say8(d.tap != null ? 'Şimdi robota dokunalım!' : 'Hazır! Şimdi <b>yeşil bayrağa</b> basıyoruz.'); retrigger($('runBtn'), 'nudge'); await w8(1800); if (!live()) return;
      run(); if (d.tap != null) { await w8(700); if (!live()) return; dokunTap(d.tap); }
      for (let t = 0; t < 900 && live(); t++) { await w8(100); if (!$('fail').hidden) { $('fail').hidden = true; end8(false); return; } }
    }
    function end8(ok) {
      if (!demoOn8) return; demoOn8 = false; mark8(G.key);
      document.querySelector('#view-balon .app').classList.remove('demo8');
      say8(ok === false ? 'Bu örnek bu kez olmadı. Sen dene!' : 'Gördün mü? Şimdi <b>sıra sende</b>!');
      const c = document.createElement('div'); c.className = 'demo-cover end';
      c.innerHTML = `<button class="next" type="button" data-go>Hadi başla</button><button class="tclose" type="button" data-again>Tekrar izle</button>`;
      c.querySelector('[data-go]').addEventListener('click', ev => { ev.stopPropagation(); window.mkHush && window.mkHush(); loadLevel(0); });
      c.querySelector('[data-again]').addEventListener('click', ev => { ev.stopPropagation(); c.remove(); playDemo8(); });
      $('stage').appendChild(c);
    }
    const stop8 = () => { if (!demoOn8) return; demoOn8 = false; demo8++; window.mkHush && window.mkHush(); document.querySelector('#view-balon .app').classList.remove('demo8'); };
    // kazanınca: örnekte yıldız ve kayıt yok, bitiş kapağı gösterilir
    { const win0 = win; win = function (...a) { if (demoOn8) { [523, 659, 784].forEach((f, i) => tone(f, .16, 'triangle', .1, i * .1)); S8burst(); end8(true); return; } return win0.apply(this, a); }; }
    const S8burst = () => { try { simRobots.forEach(e => retrigger(e, 'wiggle')); } catch (e) {} };
    // bölüm yükleme: örnek sürerken başka bölüme geçilirse örnek durur; ilk açılışta örneği öner
    { const load0 = loadLevel; loadLevel = function (i) {
      if (!demoLoad8) stop8(); load0(i);
      if (!demoLoad8 && !bot() && i === 0 && DEMO8[G.key] && !seen8(G.key) && !progress[0]) {
        const c = document.createElement('div'); c.className = 'demo-cover';
        c.innerHTML = `<button class="demo-play" type="button" aria-label="Örneği izle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l12 7-12 7z" fill="#fff"/></svg></button><b>Önce örneği izle</b><button class="tclose" type="button" data-skip>Kendim başlarım</button>`;
        c.querySelector('.demo-play').addEventListener('click', ev => { ev.stopPropagation(); audio(); c.remove(); playDemo8(); });
        c.querySelector('[data-skip]').addEventListener('click', ev => { ev.stopPropagation(); mark8(G.key); c.remove(); });
        $('stage').appendChild(c);
      }
    }; }
    // bölüm listesinin başına numarasız "Örnek" girişi
    { const rl0 = renderLevels; renderLevels = function () {
      rl0();
      if (!DEMO8[G.key]) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'lv u8demo' + (demoOn8 ? ' cur' : '');
      b.innerHTML = `<span class="n">▶</span><span class="t">Örnek: Nasıl oynanır?</span>`;
      b.addEventListener('click', () => { if (!running || demoOn8) { audio(); playDemo8(); } });
      const box = $('lvlList'); box.insertBefore(b, box.firstChild);
    }; }
    window.MK8_DEMO = { play: () => playDemo8(), keys: () => Object.keys(DEMO8), on: () => demoOn8 };

    // ---- menüye ekle (menü betiği okur)
    const CAT8 = { macera: ['korsan', 'piksel', 'catlak', 'nilufer', 'lav', 'bant'], sira: ['dondurma', 'kurtar'], oruntu: ['cicek', 'boncuk', 'fayans', 'kopru', 'kale', 'ydesen', 'elmaorn', 'hsira'], tekrar: ['kar', 'domino', 'tirtil', 'ekim', 'fener'], hata: ['hkar', 'hcicek', 'hkorsan', 'helma', 'hdomino', 'hdondurma', 'hnilufer'], sart: ['elma', 'karanlik', 'besle', 'cop2', 'engel', 'karyol', 'hasat', 'posta2'], olay: ['ikiari', 'ucev', 'tboya', 'ttasi', 'tkar', 'ucmeyve'], fonk: ['fcicek', 'fkule', 'fboncuk', 'fyildiz', 'fhasat', 'fkar', 'fkazi', 'fekim'] };
    const CC = { macera: 'r', sira: 'b', oruntu: 'p', tekrar: 'o', hata: 'r', sart: 'y', olay: 'g', fonk: 'r' };
    window.MK8_ADD = window.MK8_ADD || [];
    Object.entries(CAT8).forEach(([cat, keys]) => keys.forEach(key => { const o = META8[key]; if (GAME_DEFS[key] && o) window.MK8_ADD.push({ cat, key, name: o.name, skill: o.skill, e: o.e, c: CC[cat] }); }));
  }

