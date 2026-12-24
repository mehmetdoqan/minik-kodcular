    // ===== 13. tur (2-3 Aralık): ortak kural motoru U8. Her yeni oyun bir ayar (spec) ile tanımlanır. =====
    // Harita: R robot (A/B/C çoklu robot), # engel, . boş; diğer harfler spec.ch ile anlam kazanır.
    // Türler: rock engel, water su (yürünmez, zıplanır), hole çukur/lav (düşülür), path yol, goal hedef (who),
    // item eşya (Al ile ya da auto: üstüne basınca), tg iş yeri (need: {eylem: kaç kez}), cov üstünden geçilecek kare,
    // src kaynak (t türü; Al = bir tane al), sink teslim yeri (t ister; need: 'all' | 'own'), belt yürüyen bant, deco süs.
    // ex (bölüm ek verisi): need {kare: {eylem: n}}, slot {kare: tür}.
    const U8 = sp => {
      const ch = sp.ch || {};
      const own = (o, a) => o.who == null || o.who === a;
      const g = {
        sp, multi: !!sp.multi,
        parse([name, rows, par, ex]) {
          const L = { name, par, rows, ex: ex || {}, rock: new Set(), water: new Set(), hole: new Set(), fog: new Set(), pins: [], goals: [], items: [], tg: [], cov: [], srcs: [], sinks: [], belt: new Map(), deco: [], cells: [] };
          grid(rows, (c0, c, r) => {
            const p = [c, r], kk = k(p), pi = 'RABC'.indexOf(c0);
            if (pi > -1) { L.pins[Math.max(0, pi - 1)] = p; return; }
            if (c0 === '#') { L.rock.add(kk); L.cells.push({ p, c: c0, k: 'rock' }); return; }
            let d = ch[c0]; if (!d) return; if (typeof d === 'string') d = { k: d };
            if (d.fog) L.fog.add(kk);
            L.cells.push({ p, c: c0, k: d.k });
            if (d.k === 'rock') L.rock.add(kk);
            else if (d.k === 'water') L.water.add(kk);
            else if (d.k === 'hole') L.hole.add(kk);
            else if (d.k === 'goal') L.goals[d.who || 0] = p;
            else if (d.k === 'item') L.items.push({ p, c: c0, who: d.who, t: d.t != null ? d.t : c0, ord: d.ord });
            else if (d.k === 'tg') L.tg.push({ p, c: c0, who: d.who, need: (L.ex.need && L.ex.need[kk]) || d.need || {} });
            else if (d.k === 'cov') L.cov.push(p);
            else if (d.k === 'src') L.srcs.push({ p, t: d.t });
            else if (d.k === 'sink') L.sinks.push({ p, c: c0, who: d.who, t: L.ex.slot && L.ex.slot[kk] != null ? L.ex.slot[kk] : d.t, need: d.need });
            else if (d.k === 'belt') L.belt.set(kk, d.d);
            else if (d.k === 'deco') L.deco.push({ p, c: c0 });
          });
          L.sinks.forEach(s => { s.n = L.ex.cap && L.ex.cap[k(s.p)] ? L.ex.cap[k(s.p)] : s.need === 'all' ? L.items.length : s.need === 'own' ? L.items.filter(it => it.who === s.who).length : 1; });
          return L;
        },
        init: L => {
          const S = { ps: L.pins.map(p => [...p]), f: L.pins.map(() => 'right'), got: L.items.map(() => 0), tc: L.tg.map(() => ({})), cv: L.cov.map(q => +L.pins.some(p => eq(p, q))), cr: L.pins.map(() => -1), sk: L.sinks.map(() => 0), brk: [], dead: 0 };
          return S;
        },
        robots: (L, S) => S.ps,
        free: (L, S, q) => inb(...q) && !L.rock.has(k(q)) && !L.water.has(k(q)) && !S.brk.includes(k(q)),
        hereC(L, S, c, a = 0) { // robotun karesinde iş bekleyen bir şey var mı (harfi c)?
          const p = S.ps[a];
          return L.items.some((it, i) => !S.got[i] && it.c === c && eq(it.p, p)) || L.tg.some((q, i) => q.c === c && eq(q.p, p) && Object.entries(q.need).some(([t, n]) => (S.tc[i][t] || 0) < n));
        },
        aheadIs(L, S, set, a = 0) { const n = add(S.ps[a], D[S.f[a]]); return inb(...n) && L[set].has(k(n)); },
        cond(L, S, type) { const f = sp.cond && sp.cond[type]; return !!(f && f(L, S, g)); },
        arrive(L, S, a, ev) {
          let n = S.ps[a];
          for (let i = 0; i < 8 && L.belt.has(k(n)); i++) { const m = add(n, D[L.belt.get(k(n))]); if (!g.free(L, S, m)) break; S.ps[a] = n = m; ev.push({ t: 'slide', a, to: [...m] }); }
          if (L.hole.has(k(n))) { S.dead = 'hole'; ev.push({ t: 'fall', a }); return; }
          L.cov.forEach((q, i) => { if (!S.cv[i] && eq(q, n)) { S.cv[i] = 1; ev.push({ t: 'cov', i, a }); } });
          if (sp.auto) L.items.forEach((it, i) => { if (!S.got[i] && eq(it.p, n) && own(it, a)) { S.got[i] = 1; ev.push({ t: 'got', i, a }); } });
        },
        act(L, S, a, t) {
          const p = S.ps[a], no = w => [{ t: 'no', a, word: w || '' }];
          if (D[t]) {
            const d = D[t], n = add(p, d); S.f[a] = t;
            if (!g.free(L, S, n)) return [{ t: 'bump', a, d }];
            const ev = [{ t: 'move', a }];
            if (sp.crumble) { S.brk.push(k(p)); ev.push({ t: 'crack', at: [...p] }); }
            S.ps[a] = n; g.arrive(L, S, a, ev); return ev;
          }
          if (t === 'jump' && sp.jump) {
            const d = D[S.f[a]], m = add(p, d), n = add(m, d);
            if (!inb(...m) || !(L.water.has(k(m)) || L.hole.has(k(m)))) return no(sp.noJump || 'Su yok!');
            if (!g.free(L, S, n)) return [{ t: 'bump', a, d }];
            const ev = [{ t: 'hop', a }]; if (sp.crumble) { S.brk.push(k(p)); ev.push({ t: 'crack', at: [...p] }); }
            S.ps[a] = n; g.arrive(L, S, a, ev); return ev;
          }
          if (t === 'take') {
            if (sp.carry) {
              if (S.cr[a] !== -1) return no('Elin dolu!');
              const s = L.srcs.find(q => eq(q.p, p)); if (s) { S.cr[a] = s.t; return [{ t: 'pick', a, ty: s.t }]; }
              const i = L.items.findIndex((it, i) => !S.got[i] && eq(it.p, p) && own(it, a)); if (i < 0) return no();
              S.got[i] = 1; S.cr[a] = L.items[i].t; return [{ t: 'pick', a, i, ty: L.items[i].t }];
            }
            const i = L.items.findIndex((it, i) => !S.got[i] && eq(it.p, p) && own(it, a)); if (i < 0) return no();
            if (sp.ordered) { const nx = Math.min(...L.items.filter((it, j) => !S.got[j]).map(it => it.ord)); if (L.items[i].ord !== nx) return no('Sırası değil!'); }
            S.got[i] = 1; return [{ t: 'got', i, a }];
          }
          if (t === 'drop' && sp.carry) {
            if (S.cr[a] === -1) return no('Elin boş!');
            const j = L.sinks.findIndex(s => eq(s.p, p) && own(s, a)); if (j < 0) return no();
            const s = L.sinks[j]; if (S.sk[j] >= s.n) return no('Dolu!');
            const ty = S.cr[a]; S.cr[a] = -1;
            if (s.t != null && s.t !== ty) { S.dead = 'wrong'; return [{ t: 'drop', a, j, ty, bad: 1 }]; }
            S.sk[j]++; return [{ t: 'drop', a, j, ty }];
          }
          if (sp.stamps && sp.stamps.includes(t)) {
            const i = L.tg.findIndex(q => eq(q.p, p) && own(q, a));
            if (i < 0) { if (sp.soft) return no(); S.dead = 'stamp'; return [{ t: 'stamp', a, ty: t, at: [...p], bad: 1 }]; }
            const q = L.tg[i], need = q.need[t] || 0, have = S.tc[i][t] || 0;
            if (sp.seq) { const si = sp.seq.indexOf(t); if (si > 0 && sp.seq.slice(0, si).some(u => (S.tc[i][u] || 0) < (q.need[u] || 0))) return no(sp.seqWord || 'Önce kaz!'); }
            if (have >= need) { S.dead = 'stamp'; return [{ t: 'stamp', a, i, ty: t, at: [...p], bad: 1 }]; }
            S.tc[i][t] = have + 1; return [{ t: 'stamp', a, i, ty: t, at: [...p] }];
          }
          return no();
        },
        left(L, S) {
          return {
            items: L.items.filter((it, i) => !S.got[i]).length,
            tg: L.tg.filter((q, i) => Object.entries(q.need).some(([t, n]) => (S.tc[i][t] || 0) < n)).length,
            cov: S.cv.filter(x => !x).length,
            sink: L.sinks.reduce((s, q, j) => s + Math.max(0, q.n - S.sk[j]), 0),
            carry: sp.carry ? S.cr.filter(x => x !== -1).length : 0,
            goal: L.goals.filter((q, i) => q && !eq(S.ps[i], q)).length
          };
        },
        done(L, S) { if (S.dead) return false; const l = g.left(L, S); return !l.items && !l.tg && !l.cov && !l.sink && !l.carry && !l.goal; },
        dead: S => !!S.dead,
        fail(L, S) {
          const M = sp.msg || {};
          if (S.dead) return M[S.dead] || { hole: 'Robot düştü!', wrong: 'Yanlış yere bıraktın.', stamp: 'Yanlış yere ya da fazla koydun.' }[S.dead];
          const l = g.left(L, S);
          if (l.items) return M.items ? M.items(l.items) : `${l.items} eşya kaldı.`;
          if (l.tg) return M.tg ? M.tg(l.tg) : `${l.tg} yer kaldı.`;
          if (l.cov) return M.cov ? M.cov(l.cov) : `${l.cov} kare kaldı.`;
          if (l.sink || l.carry) return M.sink ? M.sink(l.sink || l.carry) : `${l.sink || l.carry} teslim eksik.`;
          return M.goal || 'Robot hedefe varmadı.';
        },
        key: S => JSON.stringify([S.ps, sp.jump ? S.f : 0, S.got, S.tc, S.cv, S.cr, S.sk, sp.crumble ? S.brk : 0])
      };
      return g;
    };
    const H8 = (c) => (L, S, g) => g.hereC(L, S, c);
    const S8 = {
      // Kodlama Macerası
      korsan: { ch: { '~': 'water', X: { k: 'tg', need: { dig: 1 } }, G: 'goal' }, stamps: ['dig'], soft: 1, msg: { tg: n => `${n} X işareti kazılmadı. X'in üstünde <b>Kaz</b>!`, goal: 'Hazineleri bulunca gemiye dön.' } },
      piksel: { ch: { r: { k: 'tg', need: { kr: 1 } }, b: { k: 'tg', need: { mv: 1 } }, y: { k: 'tg', need: { sr: 1 } } }, stamps: ['kr', 'mv', 'sr'], msg: { tg: n => `${n} kare boyanmadı.`, stamp: 'Yanlış renk ya da yanlış kare! Resme iyi bak.' } },
      catlak: { ch: { '~': 'water', F: 'item', G: 'goal' }, auto: 1, crumble: 1, msg: { items: n => `${n} balık kaldı. Buz çatlıyor: aynı kareden iki kez geçemezsin.`, goal: 'Balıkları alınca iglo evine git.' } },
      nilufer: { ch: { '~': 'water', F: 'item' }, auto: 1, jump: 1, noJump: 'Su yok!', msg: { items: n => `${n} sinek kaldı. Suyun önünde <b>Zıpla</b>!` } },
      lav: { ch: { '~': 'hole', K: 'item', G: 'goal' }, msg: { hole: 'Lava bastın! Lavın etrafından dolaş.', items: n => `${n} kristal kaldı. Kristalin üstünde <b>Al</b>.`, goal: 'Kristalleri alınca çıkışa git.' } },
      bant: { ch: { '>': { k: 'belt', d: 'right' }, '<': { k: 'belt', d: 'left' }, '^': { k: 'belt', d: 'up' }, v: { k: 'belt', d: 'down' }, S: 'item', G: 'goal' }, auto: 1, msg: { items: n => `${n} yıldız kaldı. Bantlar seni taşır!`, goal: 'Yıldızları alınca çıkışa git.' } },
      // Sıralama ve Plan
      dondurma: { ch: { 1: { k: 'item', ord: 1 }, 2: { k: 'item', ord: 2 }, 3: { k: 'item', ord: 3 }, 4: { k: 'item', ord: 4 }, G: 'goal' }, ordered: 1, msg: { items: n => `${n} top dondurma kaldı. Sıraya bak: önce 1, sonra 2…`, goal: 'Dondurmayı külaha götür.' } },
      kurtar: { carry: 1, ch: { a: 'item', b: 'item', c: 'item', H: { k: 'sink', need: 'all' } }, msg: { items: n => `${n} hayvan bekliyor. <b>Al</b>, veterinere götür, <b>Bırak</b>.`, sink: n => `${n} hayvan veterinere ulaşmadı.` } },
      // Örüntü
      cicek: { ch: { f: 'deco', o: { k: 'tg', need: { put: 1 } } }, stamps: ['put'], msg: { tg: n => `${n} çiçek eksik. Deseni devam ettir.`, stamp: 'O kareye çiçek gelmez! Desene iyi bak.' } },
      boncuk: { ch: { r: 'deco', b: 'deco', y: 'deco', x: 'tg' }, stamps: ['kr', 'mv', 'sr'], msg: { tg: n => `${n} boncuk eksik.`, stamp: 'Yanlış renk! Boncukların sırasına bak.' } },
      fayans: { ch: { r: 'deco', b: 'deco', y: 'deco', x: 'tg' }, stamps: ['kr', 'mv', 'sr'], msg: { tg: n => `${n} fayans boş kaldı.`, stamp: 'Yanlış renk! Fayans desenine bak.' } },
      kopru: { ch: { '~': 'hole', s: 'path', w: { k: 'hole', fog: 1 }, t: { k: 'path', fog: 1 }, G: 'goal' }, msg: { hole: 'Suya düştün! Taşların desenine bak: sis altında da aynı devam ediyor.', goal: 'Karşı kıyıya varmadın.' } },
      kale: { ch: { 1: 'deco', 2: 'deco', 3: 'deco', 4: 'deco', 5: 'deco', x: 'tg' }, stamps: ['put'], msg: { tg: n => `${n} kule eksik ya da kısa.`, stamp: 'Bu kule fazla yüksek oldu! Desene bak.' } },
      ydesen: { ch: { f: 'deco', o: { k: 'tg', need: { put: 1 } } }, stamps: ['put'], msg: { tg: n => `${n} yıldız eksik.`, stamp: 'Oraya yıldız gelmez! Desene iyi bak.' } },
      elmaorn: { ch: { 1: 'deco', 2: 'deco', 3: 'deco', 4: 'deco', 5: 'deco', 6: 'deco', x: 'tg' }, stamps: ['put'], msg: { tg: n => `${n} sepette elma eksik.`, stamp: 'Bu sepete fazla elma koydun! Sayılara bak.' } },
      hsira: { carry: 1, ch: { K: { k: 'src', t: 'k' }, D: { k: 'src', t: 'd' }, T: { k: 'src', t: 't' }, k: 'deco', d: 'deco', t: 'deco', x: 'sink' }, msg: { sink: n => `${n} yer boş kaldı.`, wrong: 'Yanlış hayvan! Sıradaki hangisi?' } },
      // Tekrar
      kar: { ch: { '*': 'cov' }, msg: { cov: n => `${n} karlı kare kaldı.` } },
      domino: { ch: { o: { k: 'tg', need: { put: 1 } } }, stamps: ['put'], soft: 1, msg: { tg: n => `${n} domino eksik.`, stamp: 'Orada zaten domino var!' } },
      fener: { ch: { o: { k: 'tg', need: { light: 1 } } }, stamps: ['light'], soft: 1, msg: { tg: n => `${n} fener sönük kaldı.`, stamp: 'O fener zaten yanıyor!' } },
      tirtil: { ch: { L: 'item', G: 'goal' }, auto: 1, msg: { items: n => `${n} yaprak kaldı.`, goal: 'Yaprakları yiyince kozaya git.' } },
      ekim: { ch: { o: { k: 'tg', need: { dig: 1, put: 1 } } }, stamps: ['dig', 'put'], seq: ['dig', 'put'], soft: 1, msg: { tg: n => `${n} tohum ekilmedi. Önce <b>Kaz</b>, sonra <b>Koy</b>.`, stamp: 'Orayı zaten ektin!' } },
      // Şart Blokları
      elma: { ch: { a: 'item', t: 'deco' }, cond: { ifapple: H8('a') }, msg: { items: n => `${n} elma kaldı.` } },
      karanlik: { ch: { o: { k: 'tg', need: { light: 1 } }, O: { k: 'tg', need: {} } }, stamps: ['light'], soft: 1, cond: { iflamp: H8('o') }, msg: { tg: n => `${n} lamba sönük kaldı.`, stamp: 'O lamba zaten yanıyordu! Yalnızca sönük lambaları yak.' } },
      besle: { ch: { k: { k: 'tg', need: { fish: 1 } }, d: { k: 'tg', need: { bone: 1 } } }, stamps: ['fish', 'bone'], soft: 1, cond: { ifcat: H8('k'), ifdog: H8('d') }, msg: { tg: n => `${n} hayvan aç kaldı.`, stamp: 'Yanlış yemek! Kedi balık, köpek kemik yer.' } },
      cop2: { ch: { c: 'item', f: 'deco' }, cond: { iftrash: H8('c') }, msg: { items: n => `${n} çöp kaldı.` } },
      engel: { ch: { H: 'water', G: 'goal' }, jump: 1, noJump: 'Engel yok!', cond: { ifhur: (L, S, g) => g.aheadIs(L, S, 'water') }, msg: { goal: 'Bayrağa ulaşamadın. Önünde engel varsa <b>zıpla</b>!' } },
      karyol: { ch: { s: { k: 'tg', need: { dig: 1 } }, G: 'goal' }, stamps: ['dig'], soft: 1, cond: { ifsnow: H8('s') }, msg: { tg: n => `${n} karlı kare kaldı.`, goal: 'Yolu açınca eve git.' } },
      hasat: { ch: { r: 'item', g: 'deco', w: { k: 'tg', need: { dig: 1 } } }, stamps: ['dig'], soft: 1, cond: { ifripe: H8('r'), ifweed: H8('w') }, msg: { items: n => `${n} kırmızı domates kaldı.`, tg: n => `${n} yabani ot kaldı.` } },
      posta2: { ch: { m: 'item', e: 'deco', P: 'goal' }, cond: { ifmail: H8('m') }, msg: { items: n => `${n} mektup kaldı.`, goal: 'Mektupları postaneye götür.' } },
      // Olaylar ve Takım (her robotun kendi bayrağı)
      ikiari: { multi: 1, ch: { a: { k: 'item', who: 0 }, b: { k: 'item', who: 1 } }, msg: { items: n => `${n} çiçek kaldı. Her arı kendi renginden bal alır.` } },
      ucev: { multi: 1, ch: { x: { k: 'goal', who: 0 }, y: { k: 'goal', who: 1 }, z: { k: 'goal', who: 2 } }, msg: { goal: 'Her robot kendi renkli evine gitmeli.' } },
      tboya: { multi: 1, ch: { a: { k: 'tg', who: 0, need: { put: 1 } }, b: { k: 'tg', who: 1, need: { put: 1 } } }, stamps: ['put'], soft: 1, msg: { tg: n => `${n} kare boyanmadı. Her robot kendi rengini boyar.`, stamp: 'Orası zaten boyalı!' } },
      ttasi: { multi: 1, carry: 1, ch: { a: { k: 'src', t: 'a' }, b: { k: 'src', t: 'b' }, P: { k: 'sink', who: 0, t: 'a' }, Q: { k: 'sink', who: 1, t: 'b' } }, msg: { sink: n => `${n} kutu eksik. Yığından <b>Al</b>, kamyona <b>Bırak</b>.`, wrong: 'Bu kutu o kamyona gitmez!' } },
      tkar: { multi: 1, ch: { '*': 'cov', a: { k: 'cov', who: 0 }, b: { k: 'cov', who: 1 } }, msg: { cov: n => `${n} karlı kare kaldı. İki robot birlikte temizler.` } },
      ucmeyve: { multi: 1, ch: { a: { k: 'item', who: 0 }, b: { k: 'item', who: 1 }, c: { k: 'item', who: 2 } }, msg: { items: n => `${n} meyve kaldı. Her robot kendi meyvesini toplar.` } },
      // Fonksiyon
      fcicek: { ch: { o: { k: 'tg', need: { put: 1 } } }, stamps: ['put'], soft: 1, msg: { tg: n => `${n} çiçek eksik.`, stamp: 'Orada zaten çiçek var!' } },
      fkule: { ch: { o: 'tg' }, stamps: ['put'], soft: 1, msg: { tg: n => `${n} kule eksik.`, stamp: 'Kule fazla yüksek oldu!' } },
      fboncuk: { ch: { r: { k: 'tg', need: { kr: 1 } }, b: { k: 'tg', need: { mv: 1 } }, y: { k: 'tg', need: { sr: 1 } } }, stamps: ['kr', 'mv', 'sr'], msg: { tg: n => `${n} boncuk eksik.`, stamp: 'Yanlış renk ya da yanlış yer!' } },
      fyildiz: { ch: { o: { k: 'tg', need: { light: 1 } } }, stamps: ['light'], soft: 1, msg: { tg: n => `${n} yıldız yanmadı.`, stamp: 'O yıldız zaten yanıyor!' } },
      fhasat: { ch: { a: 'item' }, msg: { items: n => `${n} meyve kaldı.` } },
      fkar: { ch: { '*': 'cov' }, msg: { cov: n => `${n} karlı kare kaldı.` } },
      fkazi: { ch: { '~': 'water', X: { k: 'tg', need: { dig: 1 } } }, stamps: ['dig'], soft: 1, msg: { tg: n => `${n} X işareti kazılmadı.` } },
      fekim: { ch: { o: { k: 'tg', need: { dig: 1, put: 1 } } }, stamps: ['dig', 'put'], seq: ['dig', 'put'], soft: 1, msg: { tg: n => `${n} tohum ekilmedi. Önce <b>Kaz</b>, sonra <b>Koy</b>.`, stamp: 'Orayı zaten ektin!' } }
    };
    Object.keys(S8).forEach(key => { G[key] = U8(S8[key]); });
    G.__mk = U8;
