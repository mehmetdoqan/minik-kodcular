    // ---- 13. tur: bölüm adları. Her oyuna temasına uygun, birbirinden farklı "sıfat + yer" adları (tohumlu, her açılışta aynı).
    window.MK8_NAMES = window.MK8_NAMES || (() => {
      const ADJ = ['Küçük', 'Büyük', 'Uzun', 'Neşeli', 'Sakin', 'Gizli', 'Renkli', 'Sihirli', 'Mutlu', 'Parlak', 'Tatlı', 'Minik', 'Sevimli', 'Şirin', 'Yeni', 'Eski', 'Sessiz', 'Kocaman', 'Güneşli', 'Rüzgârlı', 'Bulutlu', 'Yıldızlı', 'Gökkuşağı', 'Altın', 'Gümüş', 'Yeşil', 'Mavi', 'Mor', 'Pembe', 'Turuncu'];
      const T = {
        bahce: ['Bahçe', 'Çiçeklik', 'Fidanlık', 'Tarla', 'Çayır', 'Yamaç', 'Patika', 'Bostan', 'Sera', 'Koru', 'Bağ', 'Tepe', 'Vadi', 'Göl Kenarı', 'Kuyu Başı', 'Bahar'],
        kar: ['Tepe', 'Vadi', 'Köy', 'Patika', 'Orman', 'Meydan', 'Avlu', 'Yamaç', 'Kulübe', 'Göl', 'Kızak Yolu', 'Dağ Evi', 'Çamlık', 'Buzul', 'Ova', 'Sokak'],
        deniz: ['Koy', 'Ada', 'Kıyı', 'Liman', 'Kumsal', 'Lagün', 'Resif', 'İskele', 'Burun', 'Körfez', 'Mağara', 'Fener', 'Kayalık', 'Takımada', 'Dalga', 'Plaj'],
        gece: ['Gökyüzü', 'Sokak', 'Meydan', 'Kasaba', 'Tepe', 'Bulvar', 'Liman', 'Park', 'Köprü', 'Çarşı', 'Mahalle', 'Kule', 'Rıhtım', 'Gölet', 'Patika', 'Gece'],
        sehir: ['Mahalle', 'Sokak', 'Cadde', 'Meydan', 'Çarşı', 'Park', 'Durak', 'Köprü', 'Bulvar', 'Pazar', 'Kasaba', 'Avlu', 'Okul Yolu', 'Köşe', 'Kale', 'Kule'],
        mutfak: ['Dükkan', 'Tezgah', 'Mutfak', 'Pastane', 'Fırın', 'Kafe', 'Pazar', 'Kiler', 'Masa', 'Sepet', 'Raf', 'Vitrin', 'Sofra', 'Manav', 'Bahçe', 'Şenlik'],
        fabrika: ['Atölye', 'Depo', 'Fabrika', 'Hangar', 'Salon', 'Koridor', 'Rampa', 'Kat', 'Ambar', 'Liman', 'Garaj', 'Bant', 'Tezgah', 'Oda', 'Avlu', 'Yükleme'],
        maden: ['Mağara', 'Tünel', 'Oyuk', 'Galeri', 'Geçit', 'Kuyu', 'Volkan', 'Maden', 'Dehliz', 'Krater', 'Kaya', 'Yarık', 'Oda', 'Salon', 'Labirent', 'Derinlik'],
        sanat: ['Tuval', 'Pano', 'Duvar', 'Kâğıt', 'Çerçeve', 'Desen', 'Kolye', 'Mozaik', 'Halı', 'Kilim', 'Atölye', 'Sergi', 'Resim', 'Albüm', 'Defter', 'Vitray'],
        ciftlik: ['Çiftlik', 'Ahır', 'Ağıl', 'Kümes', 'Çayır', 'Ambar', 'Mera', 'Bahçe', 'Tarla', 'Köy', 'Yayla', 'Dere', 'Harman', 'Değirmen', 'Çit', 'Bostan'],
        doga: ['Göl', 'Bataklık', 'Dere', 'Gölet', 'Koru', 'Orman', 'Çayır', 'Vadi', 'Sazlık', 'Pınar', 'Şelale', 'Kıyı', 'Ada', 'Çalılık', 'Yaprak', 'Nilüfer'],
        spor: ['Pist', 'Parkur', 'Saha', 'Stadyum', 'Arena', 'Kulvar', 'Yol', 'Yokuş', 'Tepe', 'Park', 'Yarış', 'Tur', 'Antrenman', 'Final', 'Kupa', 'Maraton'],
        dusun: ['Tur', 'Bulmaca', 'Oyun', 'Gezi', 'Macera', 'Görev', 'Yolculuk', 'Keşif', 'Şenlik', 'Yarışma', 'Gösteri', 'Deneme', 'Soru', 'Bilmece', 'Kutu', 'Sandık']
      };
      const TH = { korsan: 'deniz', piksel: 'sanat', catlak: 'kar', nilufer: 'doga', lav: 'maden', bant: 'fabrika', dondurma: 'mutfak', kurtar: 'doga', cicek: 'bahce', boncuk: 'sanat', fayans: 'sanat', kopru: 'deniz', kale: 'sehir', ydesen: 'gece', elmaorn: 'mutfak', hsira: 'ciftlik', kar: 'kar', domino: 'sehir', tirtil: 'bahce', ekim: 'bahce', fener: 'gece', elma: 'bahce', karanlik: 'gece', besle: 'ciftlik', cop2: 'sehir', engel: 'spor', karyol: 'kar', hasat: 'ciftlik', posta2: 'sehir', ikiari: 'bahce', ucev: 'sehir', tboya: 'sanat', ttasi: 'fabrika', tkar: 'kar', ucmeyve: 'bahce', fcicek: 'bahce', fkule: 'sehir', fboncuk: 'sanat', fyildiz: 'gece', fhasat: 'bahce', fkar: 'kar', fkazi: 'deniz', fekim: 'ciftlik', hkar: 'kar', hcicek: 'bahce', hkorsan: 'deniz', helma: 'bahce', hdomino: 'sehir', hdondurma: 'mutfak', hnilufer: 'doga', ari: 'bahce', parkur: 'spor', kova: 'bahce', pist: 'spor', balon: 'sehir', cit: 'ciftlik', duvar: 'maden' };
      const cache = {};
      return (key, n) => {
        if (cache[key] && cache[key].length >= n) return cache[key];
        let s = 7; for (const ch of key) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
        const R = () => { s = (s * 1103515245 + 12345) >>> 0; return (s >>> 8) / 16777216; };
        const nouns = T[TH[key] || 'dusun'], adj = ADJ.filter(a => !nouns.includes(a));
        const sh = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
        const ns = sh(nouns), as = sh(adj), out = [], used = new Set();
        for (let i = 0; out.length < n && i < 4000; i++) { const nm = as[(i * 7 + Math.floor(i / ns.length)) % as.length] + ' ' + ns[i % ns.length]; if (!used.has(nm)) { used.add(nm); out.push(nm); } }
        return (cache[key] = out);
      };
    })();
