    // ===== Tekrar oyunları (2 Aralık, 12. tur) =====
    // ---- Bal Arısı: F çiçek, # çalı. Al: çiçekten bal al. Bütün çiçeklerden bal alınca biter.
    G.ari = {
      parse([name, rows, par]) { const L = { name, par, rows, rock: rockSet(rows), fl: [], pin: null }; grid(rows, (ch, c, r) => { if (ch === 'R') L.pin = [c, r]; if (ch === 'F') L.fl.push([c, r]); }); return L; },
      init: L => ({ p: [...L.pin], got: 0 }),
      robots: (L, S) => [S.p],
      act(L, S, a, t) {
        if (t === 'take') { const i = L.fl.findIndex((f, i) => eq(f, S.p) && !(S.got >> i & 1)); if (i < 0) return [{ t: 'no', a: 0 }]; S.got |= 1 << i; return [{ t: 'honey', i }]; }
        const d = D[t]; if (!d) return [{ t: 'no', a: 0 }];
        const n = add(S.p, d); if (!inb(...n) || L.rock.has(k(n))) return [{ t: 'bump', a: 0, d }];
        S.p = n; return [{ t: 'move', a: 0 }];
      },
      done: (L, S) => S.got === (1 << L.fl.length) - 1,
      fail: (L, S) => { const n = L.fl.length - L.fl.filter((f, i) => S.got >> i & 1).length; return `${n} çiçekten bal alınmadı. Çiçeğin üstünde <b>Al</b> bloğunu kullan.`; },
      key: S => k(S.p) + '|' + S.got
    };
    // ---- Engelli Parkur: H engel (yürüyerek geçilmez), G bayrak, # kaya (üstünden atlanmaz). Zıpla: son gidilen yönde, önündeki engelin üstünden atlar (engel yoksa zıplamaz).
    G.parkur = {
      parse([name, rows, par]) { const L = { name, par, rows, rock: rockSet(rows), hur: new Set(), goal: null, pin: null }; grid(rows, (ch, c, r) => { if (ch === 'R') L.pin = [c, r]; if (ch === 'G') L.goal = [c, r]; if (ch === 'H') L.hur.add(k([c, r])); }); return L; },
      init: L => ({ p: [...L.pin], f: 'right' }),
      robots: (L, S) => [S.p],
      act(L, S, a, t) {
        const blocked = q => !inb(...q) || L.rock.has(k(q)) || L.hur.has(k(q));
        if (t === 'jump') { const d = D[S.f], m = add(S.p, d), n = add(m, d); if (!inb(...m) || !L.hur.has(k(m))) return [{ t: 'no', a: 0, word: 'Engel yok!' }]; if (blocked(n)) return [{ t: 'bump', a: 0, d }]; S.p = n; return [{ t: 'hop', a: 0 }]; }
        const d = D[t]; if (!d) return [{ t: 'no', a: 0 }];
        const n = add(S.p, d); S.f = t; if (blocked(n)) return [{ t: 'bump', a: 0, d }];
        S.p = n; return [{ t: 'move', a: 0 }];
      },
      done: (L, S) => eq(S.p, L.goal),
      fail: () => 'Bayrağa ulaşamadın. Engelin önünde <b>Zıpla</b>!',
      key: S => k(S.p) + '|' + S.f
    };
    // ---- Su Taşıyıcı: W kuyu, 1-5 fidan (kaç kova istediği), # taş. Kuyuda Al = kova doldur (bir kova), fidanda Bırak = sula.
    G.kova = {
      parse([name, rows, par]) { const L = { name, par, rows, rock: rockSet(rows), well: null, pl: [], pin: null }; grid(rows, (ch, c, r) => { if (ch === 'R') L.pin = [c, r]; if (ch === 'W') L.well = [c, r]; if ('12345'.includes(ch)) L.pl.push({ p: [c, r], need: +ch }); }); return L; },
      init: L => ({ p: [...L.pin], carry: 0, got: L.pl.map(() => 0) }),
      robots: (L, S) => [S.p],
      act(L, S, a, t) {
        if (t === 'take') { if (S.carry || !eq(S.p, L.well)) return [{ t: 'no', a: 0 }]; S.carry = 1; return [{ t: 'fill' }]; }
        if (t === 'drop') { const i = L.pl.findIndex(q => eq(q.p, S.p)); if (!S.carry || i < 0 || S.got[i] >= L.pl[i].need) return [{ t: 'no', a: 0, word: i > -1 && S.got[i] >= L.pl[i].need ? 'Doydu!' : '' }]; S.carry = 0; S.got[i]++; return [{ t: 'pour', i }]; }
        const d = D[t]; if (!d) return [{ t: 'no', a: 0 }];
        const n = add(S.p, d); if (!inb(...n) || L.rock.has(k(n))) return [{ t: 'bump', a: 0, d }];
        S.p = n; return [{ t: 'move', a: 0 }];
      },
      done: (L, S) => L.pl.every((q, i) => S.got[i] >= q.need),
      fail: (L, S) => { const n = L.pl.reduce((s, q, i) => s + q.need - S.got[i], 0); return `${n} kova su eksik. Kuyuda <b>Al</b>, fidanda <b>Bırak</b>.`; },
      key: S => k(S.p) + '|' + S.carry + '|' + S.got.join(',')
    };
    // ---- Yarış Pisti: F bitiş, C kontrol bayrağı, # çim. Tur: C'lerin hepsinden geçip F'ye gelince sayılır. laps tur gerekir.
    G.yaris2 = {
      parse([name, rows, par, laps]) { const L = { name, par, rows, rock: rockSet(rows), fin: null, cps: [], pin: null, laps: laps || 2 }; grid(rows, (ch, c, r) => { if (ch === 'R') L.pin = [c, r]; if (ch === 'F') L.fin = [c, r]; if (ch === 'C') L.cps.push([c, r]); }); return L; },
      init: L => ({ p: [...L.pin], seen: 0, laps: 0 }),
      robots: (L, S) => [S.p],
      act(L, S, a, t) {
        const d = D[t]; if (!d) return [{ t: 'no', a: 0 }];
        const n = add(S.p, d); if (!inb(...n) || L.rock.has(k(n))) return [{ t: 'bump', a: 0, d }];
        S.p = n; const ev = [{ t: 'move', a: 0 }];
        const ci = L.cps.findIndex(q => eq(q, n)); if (ci > -1 && !(S.seen >> ci & 1)) { S.seen |= 1 << ci; ev.push({ t: 'cp', i: ci }); }
        if (eq(n, L.fin) && S.seen === (1 << L.cps.length) - 1) { S.laps++; S.seen = 0; ev.push({ t: 'lap', n: S.laps }); }
        return ev;
      },
      done: (L, S) => S.laps >= L.laps,
      fail: (L, S) => `${S.laps} tur tamamlandı, ${L.laps} tur gerekiyor. <b>Tekrarla</b> ile turları say!`,
      key: S => k(S.p) + '|' + S.seen + '|' + S.laps
    };
