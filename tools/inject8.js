// 13. tur parçalarını index.html'e yerleştirir (işaretler arasına; tekrar çalıştırılabilir).
// node tools/inject8.js
const fs = require('fs'), P = __dirname + '/../index.html';
let s = fs.readFileSync(P, 'utf8');
const put = (tag, at, text, before = true) => {
  const a = `/*<${tag}>*/`, b = `/*</${tag}>*/`;
  if (s.includes(a)) { const i = s.indexOf(a), j = s.indexOf(b) + b.length; s = s.slice(0, i) + a + '\n' + text + '\n' + b + s.slice(j); return; }
  const i = s.indexOf(at); if (i < 0) throw new Error('yer yok: ' + tag);
  s = before ? s.slice(0, i) + a + '\n' + text + '\n' + b + '\n' + s.slice(i) : s.slice(0, i + at.length) + '\n' + a + '\n' + text + '\n' + b + s.slice(i + at.length);
};
// 1) kurallar: SIMS içinde, return'den önce
put('rules8', '    return { G, D, W, H, MIRROR };', fs.readFileSync(__dirname + '/rules8.js', 'utf8'));
// 2) çizim + oyun tanımları + veriler: gridGame'den önce
const dir = __dirname + '/lv8'; const LV = {}, BUG = {}, NM = {};
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) { const key = f.slice(0, -5), J = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8')); if (J.bugs) BUG[key] = J.bugs; else { LV[key] = J.levels; NM[key] = J.names; } }
let ui = fs.readFileSync(__dirname + '/ui8.js', 'utf8');
ui = ui.replace(/\/\/ <LV8>[\s\S]*?\/\/ <\/LV8>/, `// <LV8>\n    const LV8 = ${JSON.stringify(LV)};\n    const BUG8 = ${JSON.stringify(BUG)};\n    const NM8 = ${JSON.stringify(NM)};\n    // </LV8>`);
ui = ui.replace(/\/\/ <DEMO8>[\s\S]*?\/\/ <\/DEMO8>/, `// <DEMO8>\n    const DEMO8 = ${fs.readFileSync(__dirname + '/demo8.json', 'utf8')};\n    // </DEMO8>`);
put('ui8', '  window.gridGame = {', ui);
put('cog8', '  // ======================================================================\n  // 11. tur kodlama oyunlarının çizimi', fs.readFileSync(__dirname + '/names8.js', 'utf8') + fs.readFileSync(__dirname + '/cog8.js', 'utf8'));
// 3) çok robotlu oyunlarda bayraklar robotlara gider
s = s.replace("const a = L.sim === 'ikimiz' ? FLAG_ACTOR[r[0].type]", "const a = (L.sim === 'ikimiz' || g.multi) ? FLAG_ACTOR[r[0].type]");
// 4) menü: oyunlar, adlar, kategoriler, yollar
const EFm = "font-family='Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif'";
put('menu8', "\n  const NAMES = {", `  (window.MK8_ADD || []).forEach(o => { if (!GAMES.some(g => g.key === o.key)) GAMES.push({ name: o.name, skill: o.skill, c: C[o.c], href: '#' + o.key, key: o.key, icon: \`<text x='${'$'}{o.e[1] ? 44 : 60}' y='${'$'}{o.e[1] ? 70 : 80}' font-size='${'$'}{o.e[1] ? 48 : 60}' text-anchor='middle' ${EFm}>${'$'}{o.e[0]}</text>${'$'}{o.e[1] ? \`<text x='88' y='102' font-size='32' text-anchor='middle' ${EFm}>${'$'}{o.e[1]}</text>\` : ''}\` }); });`);
put('names8', "  window.MK_CATS = CATS; window.MK_GAMES = GAMES;", `  (window.MK8_ADD || []).forEach(o => { NAMES[o.key] = o.name; const c = CATS.find(x => x.id === o.cat); if (c && !c.games.includes(o.key)) c.games.push(o.key); });`);
put('routes8', "    const CARDS = {", `    (window.MK8_ADD || []).forEach(o => { ROUTES[o.key] = o.key; });`);
// 4b) rapor: eski reportBody yerine report8.js
if (!s.includes('/*<report8>*/')) { const a = s.indexOf('  function reportBody(log, R) {'), b = s.indexOf("  $m('rpTabs').addEventListener('click'"); if (a < 0 || b < a) throw new Error('rapor yok'); s = s.slice(0, a) + '/*<report8>*/\n/*</report8>*/\n' + s.slice(b); }
put('report8', '', fs.readFileSync(__dirname + '/report8.js', 'utf8'));
// 5) CSS
put('css8', '</style>', fs.readFileSync(__dirname + '/ui8.css', 'utf8'));
fs.writeFileSync(P, s);
console.log('tamam', Object.keys(LV).length, 'oyun verisi,', Object.keys(BUG).length, 'böcek seti,', (s.length / 1024 | 0) + ' KB');
