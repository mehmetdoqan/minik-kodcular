// "Nasıl oynanır?" örnekleri için ilk bölüm çözümleri → tools/demo8.json
// 13. tur oyunları: tools/lv8 çözümleri. Eski oyunlar: tarayıcıda bulunan çözümler (sıkıştırılmış) + elle yazılanlar.
const fs = require('fs'), C = require('./core8.js');
const out = {};
const lv = __dirname + '/lv8';
for (const f of fs.readdirSync(lv)) {
  const key = f.slice(0, -5), J = JSON.parse(fs.readFileSync(lv + '/' + f));
  if (J.bugs) { const B = JSON.parse(fs.readFileSync(`${lv}/${J.base}.json`)); out[key] = Object.assign({ bug: true }, B.sols[0]); }
  else out[key] = J.sols[0];
}
// eski oyunlar: düz hareket çözümleri (ilk bölüm), hedef blok sayısına sıkıştırılır
const RAW = { itme: 'right', tren: 'left,up,left', cop: 'left,up,take', parca: 'up,take,down,down,drop', futbol: 'right,down,down', uzay: 'left,down,down,down', kacis: 'down,take,up,right,right', buz: 'right', isin: 'left,right', fare: 'down,down,down,down', lamba: 'up,light', cit: 'up,up,up,up,right,right,right', ari: 'right,take,right,take,right,take', parkur: 'right,right,jump,right,jump', kova: 'left,take,right,right,drop,left,left,take,right,right,drop', pist: 'down,down,right,right,right,up,up,left,left', sis: 'up,up,up,left', ayna: 'right,right', bcit: 'up,up,up,up,right,right,right' };
for (const [k, s] of Object.entries(RAW)) { const c = C.compress(s.split(','), true); out[k] = Object.assign({ p: c.prog }, k.startsWith('b') && k !== 'buz' ? { bug: true } : {}); }
// elle: şart, fonksiyon, bekleme, takım, ayrı motorlu oyunlar
const T = (p, o = {}) => Object.assign({ p }, o);
Object.assign(out, {
  trafik: T(['down', ['if', ['down', 'down'], 'ifgreen'], ['if', ['right', 'down', 'down', 'left'], 'ifred']]),
  btrafik: T(['down', ['if', ['down', 'down'], 'ifgreen'], ['if', ['right', 'down', 'down', 'left'], 'ifred']], { bug: true }),
  bahce: T([['rep', 4, ['right', ['if', ['water'], 'ifdry']]]]),
  duvar: T([['uw', ['left']], ['uw', ['down']]]),
  dokun: T([['rep', 3, ['left']]], { hats: ['tap0'], tap: 0 }),
  ikimiz: { ps: [['left', 'left', 'left'], ['up']] },
  ftarif: T(['fcall', ['rep', 6, ['right']], 'fcall'], { fn: [['rep', 2, ['take']], 'put'] }),
  fcit: T(['fcall'], { fn: ['right', 'up', 'left', ['rep', 2, ['up']], ['rep', 2, ['right']], 'up', 'left'] }),
  flamba: T(['fcall', 'up', 'right', 'right', 'fcall'], { fn: ['light', 'right', 'down', 'light'] }),
  labirent: T(['right', 'right']),
  postaci: T(['down', 'take', ['rep', 4, ['down']], 'drop']),
  dans: T(['jump', 'right']),
  muzik: T(['n0', 'n2']),
  balon: T(['right', 'pop']),
  hata: T(['right', 'right'], { bug: true }),
  yaris: { ps: [['left', 'up'], ['left']] },
  renk: { ps: [['right', 'down'], ['down', 'right']] },
  ressam: T([['rep', 2, ['right']]]),
  kurbaga: T(['wait', 'up', 'up', 'left'])
});
fs.writeFileSync(__dirname + '/demo8.json', JSON.stringify(out));
console.log(Object.keys(out).length, 'örnek');
