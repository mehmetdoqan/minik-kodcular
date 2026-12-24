  // ---------- 13. tur raporu: özet, ilerleme, öneriler (çocuk raporu ve öğretmen/yönetici öğrenci raporu bunu kullanır) ----------
  const TOT8 = {};
  const totalOf = k => { if (k in TOT8) return TOT8[k]; let n = 0; try { n = window.gridGame.games().includes(k) ? window.gridGame.total(k) : 0; } catch (e) { n = 0; } if (!n) { try { n = window.cardGame && window.cardGame.total ? window.cardGame.total(k) || 0 : 0; } catch (e) { n = 0; } } return (TOT8[k] = n || 0); };
  const LVN = (g, l) => (window.MK8_LVNAME && window.MK8_LVNAME(g, l)) || '';
  // Kategoriye göre evde / sınıfta yapılabilecek kısa etkinlik önerileri
  const CAT_TIP8 = {
    sira: 'Günlük işleri sıraya koymak: "Önce çorap, sonra ayakkabı." Masaya resimli kartlar dizip sırasını birlikte konuşun.',
    macera: 'Yolu önce parmakla göstermesini isteyin, sonra kodu yazsın. Planı yüksek sesle anlatmak çok işe yarar.',
    oruntu: 'Boncuk, lego ya da renkli kaşıklarla "kırmızı, mavi, kırmızı, ..." dizileri kurun; sıradakini o bulsun.',
    tekrar: 'Merdiven çıkarken basamak sayın, el çırpma ritimlerini tekrarlayın: "Aynı şeyi kaç kez yaptık?"',
    hata: 'Bilerek küçük bir hata yapın ("Ayakkabıyı çoraptan önce giydim!") ve onun bulmasını isteyin.',
    sart: '"Eğer yağmur yağarsa şemsiye alırız" gibi eğer-ise cümleleri kurun; o da kendi kuralını uydursun.',
    olay: 'İki kişilik oyunlar oynayın: siz bir işi, o başka bir işi aynı anda yapsın, sonra sonucu birleştirin.',
    fonk: 'Bir dans adımına isim verin ("zıp zıp hareketi") ve oyun içinde adıyla çağırın.',
    sayi: 'Oyuncakları sayın, iki grubu karşılaştırın, zar oyunları oynayın.',
    dikkat: 'Kısa "bul bakalım" oyunları: odadaki kırmızı şeyleri bulma, "Simon der" oyunu.',
    hafiza: 'Çantaya ne koyduğunuzu sayın, sonra birini saklayıp neyin eksildiğini sorun.',
    uzam: 'Yapboz, lego ve ayna oyunları; şekilleri döndürüp "aynı mı?" diye sorun.',
    soz: 'Sözcüklerle oynayın: hece çırpma, uyaklı sözcük bulma, duyguları resimlerden okuma.',
    masa: 'Masada pul, kalem ve bardaklarla kısa dikkat oyunlarını birlikte tekrarlayın.'
  };
  function catStats(R) {
    return CATS.map(c => {
      const x = R.cat[c.id], tr = c.games.map(k => R.attn[k]).filter(Boolean), tn = tr.reduce((s, a) => s + a.n, 0), tok = tr.reduce((s, a) => s + a.ok, 0);
      const tot = c.games.reduce((s, k) => s + totalOf(k), 0), done = x ? x.done : 0;
      const succ = x && x.win + x.fail ? x.win / (x.win + x.fail) : null, stars = x && x.done ? x.stars / x.done : null, first = x && x.done ? x.first / x.done : null, acc = tn ? tok / tn : null;
      // değerlendirme: yeterli veri yoksa 'az'; bölüm başarısı ile deneme doğruluğu birlikte
      const n = (x ? x.win + x.fail : 0) + tn / 6;
      let st = 'yok';
      if (x || tn) {
        if (n < 4) st = 'az';
        else {
          // bölüm oyunları: başarı oranı ağır basar, ilk denemede bitirme ve yıldız yardımcı; dikkat/düşünme: doğru cevap oranı
          const lvSc = x && x.win + x.fail ? succ * .6 + (first || 0) * .2 + (stars || 0) / 3 * .2 : null;
          const w1 = x ? x.win + x.fail : 0, w2 = tn / 6, m = lvSc != null && acc != null ? (lvSc * w1 + acc * w2) / (w1 + w2) : lvSc != null ? lvSc : acc;
          st = m >= .72 ? 'iyi' : m < .5 ? 'calis' : 'orta';
        }
      }
      return { c, x, succ, stars, first, acc, tn, tot, done, prog: tot ? done / tot : 0, st };
    });
  }
  function suggest(R, cs) {
    const out = [], played = new Set(Object.values(R.lv).map(L => L.g).concat(Object.keys(R.attn)));
    const pickIn = (c, why) => {
      const ks = c.games.filter(k => GAMES.some(g => g.key === k));
      const half = ks.filter(k => played.has(k) && Object.values(R.lv).some(L => L.g === k && !L.win));
      const fresh = ks.filter(k => !played.has(k));
      const k = (why === 'calis' ? half[0] || fresh[0] : fresh[0] || half[0]) || ks[0];
      if (k && !out.some(o => o.k === k)) out.push({ k, c, why });
    };
    cs.filter(s => s.st === 'calis').forEach(s => pickIn(s.c, 'calis'));
    cs.filter(s => s.st === 'orta' || s.st === 'az').sort((a, b) => a.prog - b.prog).slice(0, 2).forEach(s => pickIn(s.c, 'devam'));
    cs.filter(s => s.st === 'yok').slice(0, 2).forEach(s => pickIn(s.c, 'yeni'));
    cs.filter(s => s.st === 'iyi').sort((a, b) => a.prog - b.prog).slice(0, 1).forEach(s => pickIn(s.c, 'iyi'));
    return out.slice(0, 5);
  }
  function reportBody(log, R, ac) { // ac: öneri kartları oyunu açsın (tabletteki etkin çocuk)
    let h = '';
    const wins = log.filter(e => e.e === 'win').length, fails = log.filter(e => e.e === 'fail').length;
    const dayList = Object.keys(R.days), cs = catStats(R);
    h += `<div class="rtiles"><div><b>${R.minutes}</b><span>dakika</span></div><div><b>${dayList.length}</b><span>gün</span></div><div><b>${Object.values(R.lv).filter(L => L.win).length}</b><span>bölüm bitti</span></div><div><b>${pct(wins / (wins + fails))}</b><span>başarılı deneme</span></div></div>`;
    // ---- özet
    const nm = arr => arr.map(s => `${s.c.emo} ${s.c.name}`).join(', ');
    const iyi = cs.filter(s => s.st === 'iyi'), calis = cs.filter(s => s.st === 'calis'), orta = cs.filter(s => s.st === 'orta'), yok = cs.filter(s => s.st === 'yok');
    h += `<h4>Özet</h4><div class="r8sum">`;
    if (iyi.length) h += `<p><b class="up">Güçlü yanları:</b> ${nm(iyi)}.</p>`;
    if (orta.length) h += `<p><b>Gelişiyor:</b> ${nm(orta)}.</p>`;
    if (calis.length) h += `<p><b class="down">Biraz daha çalışmalı:</b> ${calis.map(s => `${s.c.emo} ${s.c.name} (${s.succ != null ? 'başarılı deneme ' + pct(s.succ) : 'doğru cevap ' + pct(s.acc)})`).join('; ')}.</p>`;
    if (yok.length) h += `<p><b>Henüz denemedi:</b> ${yok.length > 4 ? yok.length + ' kategori (' + nm(yok.slice(0, 3)) + '…)' : nm(yok)}.</p>`;
    if (!iyi.length && !calis.length && !orta.length) h += `<p>Değerlendirme için biraz daha oynaması gerekiyor. Birkaç kategoride 3-4 bölüm bitirince güçlü yanları burada görünür.</p>`;
    h += `</div>`;
    if (calis.length) h += `<div class="r8tips">${calis.slice(0, 3).map(s => `<p><b>${s.c.emo} ${s.c.name}:</b> ${CAT_TIP8[s.c.id] || ''}</p>`).join('')}</div>`;
    const sg = suggest(R, cs);
    if (sg.length) {
      const WHY = { calis: 'Zorlandığı alan: kısa ve sık tekrar iyi gelir', devam: 'Az oynandı, devam edelim', yeni: 'Henüz denenmedi', iyi: 'İyi gidiyor, bir adım ileri' };
      h += `<h4>Sıradaki önerilen oyunlar</h4><div class="r8sg">${sg.map(o => `<${ac ? `button type="button" data-oyun="${o.k}"` : 'span'} class="r8chip" style="--cc:${o.c.c}"><b>${o.c.emo} ${esc(NAME(o.k))}${ac ? ' ▶' : ''}</b><small>${WHY[o.why]}</small></${ac ? 'button' : 'span'}>`).join('')}</div>`;
    }
    // ---- kategori tablosu
    h += `<h4>Becerilere göre</h4><table class="rtab"><tr><th>Kategori</th><th>İlerleme</th><th>Biten bölüm</th><th>Ort. yıldız</th><th>İlk denemede</th><th>Başarı</th><th>Durum</th></tr>`;
    const ST = { iyi: '<span class="up">güçlü</span>', orta: 'gelişiyor', calis: '<span class="down">çalışmalı</span>', az: '<span class="dim">az veri</span>', yok: '' };
    cs.forEach(s => {
      const { c, x } = s;
      if (!x && !s.tn) { h += `<tr class="dim"><td>${c.emo} ${c.name}</td><td colspan="6">henüz oynanmadı</td></tr>`; return; }
      const succ = s.succ != null ? s.succ : s.acc;
      h += `<tr><td>${c.emo} ${c.name}</td><td>${bar(s.prog, c.c)} ${s.tot ? pct(s.prog) : '–'}</td><td>${s.done}${s.tot ? ' / ' + s.tot : ''}</td><td>${s.stars != null ? s.stars.toFixed(1) + ' ⭐' : '–'}</td><td>${s.first != null ? pct(s.first) : '–'}</td><td>${succ != null ? bar(succ, c.c) + ' ' + pct(succ) : '–'}</td><td>${ST[s.st]}</td></tr>`;
    });
    h += `</table><p class="rnote">İlerleme: kategorideki bütün bölümlerden kaçının bittiği. Başarı: denemelerin ne kadarının bölümü bitirdiği (dikkat ve düşünme oyunlarında doğru cevap oranı).</p>`;
    // ---- dikkat ve düşünme oyunları
    const at = Object.entries(R.attn).sort((a, b) => CATS.findIndex(c => c.id === CAT_OF[a[0]]) - CATS.findIndex(c => c.id === CAT_OF[b[0]]));
    h += `<h4>Dikkat ve düşünme oyunları</h4>`;
    if (!at.length) h += `<p class="rnote">Dikkat ve düşünme oyunları henüz oynanmadı.</p>`;
    else {
      h += `<table class="rtab"><tr><th>Oyun</th><th>Deneme</th><th>Doğruluk</th><th>Tepki süresi</th><th>Gelişme</th><th>Yanlış dokunuş</th><th>Kaçırma</th></tr>`;
      at.forEach(([g, a]) => {
        const avg = a.rt.length ? a.rt.reduce((s, v) => s + v, 0) / a.rt.length : 0;
        const k = Math.min(15, Math.floor(a.rt.length / 2)), first = a.rt.slice(0, k), lastR = a.rt.slice(-k);
        const m = arr => arr.reduce((s, v) => s + v, 0) / arr.length;
        const trend = k >= 3 ? (m(lastR) - m(first)) / m(first) : null;
        const cc = CATS.find(c => c.id === CAT_OF[g]);
        h += `<tr><td>${cc ? cc.emo + ' ' : ''}${NAME(g)}</td><td>${a.n}</td><td>${bar(a.ok / a.n, 'var(--c-green)')} ${pct(a.ok / a.n)}</td><td>${avg ? (avg / 1000).toFixed(2) + ' sn' : '–'}</td><td>${trend === null ? '<span class="dim">az veri</span>' : trend < -0.05 ? `<span class="up">▲ %${Math.round(-trend * 100)} hızlandı</span>` : trend > 0.05 ? `<span class="down">▼ %${Math.round(trend * 100)} yavaşladı</span>` : 'aynı'}</td><td>${a.fa}</td><td>${a.miss}</td></tr>`;
      });
      h += `</table><p class="rnote">Tepki süresi: uyarı ya da soru ekrana geldikten dokunuşa kadar geçen süre. Gelişme: ilk ve son denemelerin karşılaştırması. Yanlış dokunuş, yapılmaması gerekirken yapılan dokunuşlardır (dürtüsellik); kaçırma, yapılması gerekirken yapılmayanlardır (dalgınlık).</p>`;
    }
    h += `<h4>En çok zorlandığı bölümler</h4>`;
    h += R.hard.length ? `<table class="rtab"><tr><th>Oyun</th><th>Bölüm</th><th>Olmadı</th><th>Sonuç</th></tr>${R.hard.map(L => `<tr><td>${NAME(L.g)}</td><td>${L.l + 1}${LVN(L.g, L.l) ? ' · ' + esc(LVN(L.g, L.l)) : ''}</td><td>${L.fail}</td><td>${L.win ? '⭐'.repeat(L.stars) + ' bitti' : '<span class="down">henüz bitmedi</span>'}</td></tr>`).join('')}</table>` : '<p class="rnote">Zorlandığı bir bölüm görünmüyor.</p>';
    const recent = dayList.slice(-7);
    h += `<h4>Son günler</h4><div class="rdays">${recent.map(d => `<div><span class="rcol" style="height:${Math.min(100, R.days[d] * 4)}%"></span><small>${d.slice(0, 5)}</small><b>${R.days[d]}</b></div>`).join('')}</div><p class="rnote">Sütun: o gün yapılan deneme sayısı.</p>`;
    return h;
  }
