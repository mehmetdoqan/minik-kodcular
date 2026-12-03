    // ===== 11. tur kodlama oyunları (kurallar; üreteç de aynı kodu kullanır) =====
    // ---- Robot Futbolcu: O top, G kale, # kaya. Robot topa yürüyünce top o yöne engele kadar kayar; kaleye girince durur.
    G.futbol = {
      parse([name, rows, par]) { const L = { name, par, rows, rock: rockSet(rows), balls: [], goals: [], pin: null }; grid(rows, (ch, c, r) => { if (ch === 'R') L.pin = [c, r]; if (ch === 'O') L.balls.push([c, r]); if (ch === 'G') L.goals.push([c, r]); }); L.goalSet = new Set(L.goals.map(k)); return L; },
      init: L => ({ p: [...L.pin], balls: L.balls.map(b => [...b]), in: L.balls.map(() => 0) }),
      robots: (L, S) => [S.p],
      act(L, S, a, t) {
        const d = D[t]; if (!d) return [{ t: 'no', a: 0 }];
        const n = add(S.p, d), blocked = q => !inb(...q) || L.rock.has(k(q)) || (L.goalSet.has(k(q)) && false);
        if (!inb(...n) || L.rock.has(k(n)) || L.goalSet.has(k(n))) return [{ t: 'bump', a: 0, d }];
        const bi = S.balls.findIndex((b, i) => !S.in[i] && eq(b, n));
        if (bi < 0) { S.p = n; return [{ t: 'move', a: 0 }]; }
        let q = n, path = [];
        for (; ;) { const m = add(q, d); if (!inb(...m) || L.rock.has(k(m)) || eq(m, S.p) || S.balls.some((b, i) => i !== bi && !S.in[i] && eq(b, m))) break; q = m; path.push(m); if (L.goalSet.has(k(m))) break; }
        if (!path.length) return [{ t: 'bump', a: 0, d }, { t: 'stuck', i: bi }];
        S.balls[bi] = q; const gol = L.goalSet.has(k(q)); if (gol) S.in[bi] = 1;
        return [{ t: 'kick', a: 0, d }, { t: 'roll', i: bi, n: path.length, gol }];
      },
      done: (L, S) => S.in.every(Boolean),
      fail: (L, S) => { const n = S.in.filter(x => !x).length; return n > 1 ? `${n} top kaleye girmedi.` : 'Top kaleye girmedi. Topa hangi yönden vurmalısın?'; },
      key: S => k(S.p) + '|' + S.balls.map(k).join(';')
    };
    // ---- Uzay Gemisi: * yıldız, A göktaşı (çarpınca biter), # gezegen (engel)
    G.uzay = {
      parse([name, rows, par]) { const L = { name, par, rows, rock: rockSet(rows), stars: [], ast: new Set(), pin: null }; grid(rows, (ch, c, r) => { if (ch === 'R') L.pin = [c, r]; if (ch === '*') L.stars.push([c, r]); if (ch === 'A') L.ast.add(k([c, r])); }); return L; },
      init: L => ({ p: [...L.pin], got: 0, dead: false }),
      robots: (L, S) => [S.p],
      act(L, S, a, t) {
        const d = D[t]; if (!d) return [{ t: 'no', a: 0 }];
        const n = add(S.p, d); if (!inb(...n) || L.rock.has(k(n))) return [{ t: 'bump', a: 0, d }];
        S.p = n; const ev = [{ t: 'move', a: 0 }];
        if (L.ast.has(k(n))) { S.dead = true; ev.push({ t: 'crash' }); return ev; }
        const si = L.stars.findIndex((s, i) => eq(s, n) && !(S.got >> i & 1)); if (si > -1) { S.got |= 1 << si; ev.push({ t: 'star', i: si }); }
        return ev;
      },
      done: (L, S) => !S.dead && S.got === (1 << L.stars.length) - 1,
      dead: S => !!S.dead,
      fail: (L, S) => S.dead ? 'Göktaşına çarptın! Etrafından dolaş.' : `${L.stars.length - [...Array(L.stars.length).keys()].filter(i => S.got >> i & 1).length} yıldız kaldı.`,
      key: S => k(S.p) + '|' + S.got
    };
    // ---- Kaçış Odası: a/b anahtar (kırmızı/mavi), A/B kapı, E çıkış. Al ile anahtar alınır; anahtarla kapıya yürüyünce kapı açılır.
    G.kacis = {
      parse([name, rows, par]) { const L = { name, par, rows, rock: rockSet(rows), keys: [], doors: [], exit: null, pin: null }; grid(rows, (ch, c, r) => { if (ch === 'R') L.pin = [c, r]; if (ch === 'E') L.exit = [c, r]; const ki = 'ab'.indexOf(ch); if (ki > -1) L.keys.push({ p: [c, r], c: ki }); const di = 'AB'.indexOf(ch); if (di > -1) L.doors.push({ p: [c, r], c: di }); }); return L; },
      init: L => ({ p: [...L.pin], has: 0, open: 0, took: 0 }),
      robots: (L, S) => [S.p],
      act(L, S, a, t) {
        const d = D[t];
        if (t === 'take') { const ki = L.keys.findIndex((q, i) => eq(q.p, S.p) && !(S.took >> i & 1)); if (ki < 0) return [{ t: 'no', a: 0 }]; S.took |= 1 << ki; S.has |= 1 << L.keys[ki].c; return [{ t: 'key', i: ki }]; }
        if (!d) return [{ t: 'no', a: 0 }];
        const n = add(S.p, d); if (!inb(...n) || L.rock.has(k(n))) return [{ t: 'bump', a: 0, d }];
        const di = L.doors.findIndex((q, i) => eq(q.p, n) && !(S.open >> i & 1));
        if (di > -1) { if (!(S.has >> L.doors[di].c & 1)) return [{ t: 'bump', a: 0, d }, { t: 'locked', i: di }]; S.open |= 1 << di; S.p = n; return [{ t: 'move', a: 0 }, { t: 'open', i: di }]; }
        S.p = n; return [{ t: 'move', a: 0 }];
      },
      done: (L, S) => eq(S.p, L.exit),
      fail: (L, S) => S.took ? 'Çıkışa ulaşamadın.' : L.keys.length ? 'Kapı kilitli! Önce anahtarın üstüne git ve <b>Al</b>.' : 'Çıkışa ulaşamadın.',
      key: S => k(S.p) + '|' + S.took + '|' + S.open
    };
    // ---- Buz Pateni: penguen kayar; # kaya, s kar (kar üstünde durur), F balık (varınca durur)
    G.buz = {
      parse([name, rows, par]) { const L = { name, par, rows, rock: rockSet(rows), snow: new Set(), fish: null, pin: null }; grid(rows, (ch, c, r) => { if (ch === 'R') L.pin = [c, r]; if (ch === 's') L.snow.add(k([c, r])); if (ch === 'F') L.fish = [c, r]; }); return L; },
      init: L => ({ p: [...L.pin] }),
      robots: (L, S) => [S.p],
      act(L, S, a, t) {
        const d = D[t]; if (!d) return [{ t: 'no', a: 0 }];
        let q = S.p, n = 0;
        for (; ;) { const m = add(q, d); if (!inb(...m) || L.rock.has(k(m))) break; q = m; n++; if (L.snow.has(k(m)) || eq(m, L.fish)) break; }
        if (!n) return [{ t: 'bump', a: 0, d }];
        S.p = q; return [{ t: 'slide', a: 0, n }];
      },
      done: (L, S) => eq(S.p, L.fish),
      fail: () => 'Penguen balığa ulaşamadı. Nerede duracağını düşün: kaya ve kar onu durdurur.',
      key: S => k(S.p)
    };
    // ---- Işınlanma: 1/2/3 portal çiftleri (aynı rakam), G yıldız. Portala giren eşinden çıkar.
    G.isin = {
      parse([name, rows, par]) { const L = { name, par, rows, rock: rockSet(rows), port: {}, goal: null, pin: null }; const tmp = {}; grid(rows, (ch, c, r) => { if (ch === 'R') L.pin = [c, r]; if (ch === 'G') L.goal = [c, r]; if ('123'.includes(ch)) (tmp[ch] = tmp[ch] || []).push([c, r]); }); Object.entries(tmp).forEach(([ch, [a, b]]) => { L.port[k(a)] = { to: b, ch }; L.port[k(b)] = { to: a, ch }; }); return L; },
      init: L => ({ p: [...L.pin] }),
      robots: (L, S) => [S.p],
      act(L, S, a, t) {
        const d = D[t]; if (!d) return [{ t: 'no', a: 0 }];
        const n = add(S.p, d); if (!inb(...n) || L.rock.has(k(n))) return [{ t: 'bump', a: 0, d }];
        const pt = L.port[k(n)];
        if (pt) { S.p = [...pt.to]; return [{ t: 'move', a: 0, via: n }, { t: 'warp', from: n, to: pt.to, ch: pt.ch }]; }
        S.p = n; return [{ t: 'move', a: 0 }];
      },
      done: (L, S) => eq(S.p, L.goal),
      fail: () => 'Robot yıldıza ulaşamadı. Portallar seni nereye götürüyor?',
      key: S => k(S.p)
    };
    // ---- Sessiz Fare: C kedi devriyesi (yatay ya da dikey, gidip gelir), P peynir. Kediyle aynı kareye gelmek ya da yer değiştirmek = yakalandın.
    G.fare = {
      parse([name, rows, par, cats]) { const L = { name, par, rows, rock: rockSet(rows), cheese: null, pin: null, cats: cats || [] }; grid(rows, (ch, c, r) => { if (ch === 'R') L.pin = [c, r]; if (ch === 'P') L.cheese = [c, r]; }); return L; },
      catAt(cat, t) { const [path] = [cat.path]; const n = path.length, per = 2 * (n - 1), m = t % per, i = m < n ? m : per - m; return path[i]; },
      init: L => ({ p: [...L.pin], t: 0, dead: false }),
      robots: (L, S) => [S.p],
      act(L, S, a, t) {
        const d = D[t], ev = [], old = [...S.p];
        if (t === 'wait') ev.push({ t: 'wait' });
        else if (!d) return [{ t: 'no', a: 0 }];
        else { const n = add(S.p, d); if (!inb(...n) || L.rock.has(k(n))) ev.push({ t: 'bump', a: 0, d }); else { S.p = n; ev.push({ t: 'move', a: 0 }); } }
        const t0 = S.t; S.t++;
        for (const cat of L.cats) { const c0 = G.fare.catAt(cat, t0), c1 = G.fare.catAt(cat, S.t); if (eq(c1, S.p) || (eq(c0, S.p) && eq(c1, old))) { S.dead = true; ev.push({ t: 'caught' }); break; } }
        ev.push({ t: 'tick' }); return ev;
      },
      done: (L, S) => !S.dead && eq(S.p, L.cheese),
      dead: S => !!S.dead,
      fail: (L, S) => S.dead ? 'Kedi seni yakaladı! Kedi geçene kadar <b>Bekle</b>.' : 'Fare peynire ulaşamadı.',
      key: S => k(S.p) + '|' + S.t
    };
