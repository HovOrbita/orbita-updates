// Собирает папку www мобильного приложения из запутанной сборки программы (/tmp/prot2).
const fs = require('fs'), path = require('path');
const src = process.argv[2] || '/tmp/prot2', out = path.join(__dirname, 'www');
fs.rmSync(out, { recursive: true, force: true });
const cp = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
const walk = (d, rel = '') => { for (const f of fs.readdirSync(path.join(d, rel))) { const r = path.join(rel, f); if (fs.statSync(path.join(d, r)).isDirectory()) walk(d, r); else cp(path.join(d, r), path.join(out, r)); } };
walk(path.join(src, 'src'));
// не нужно в приложении: окно распознавания речи, заставка компьютера, тестовые картинки
for (const f of ['voice-engine.html', 'voice-engine.js', 'splash.html', 'splash.js', 's12.png', 's13.png']) fs.rmSync(path.join(out, f), { force: true });
for (const f of ['phone.css', 'standalone.js', 'icon.png']) cp(path.join(src, 'phone', f), path.join(out, 'phone', f));
let h = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
// Capacitor на Android встраивает свой мостик прямо в страницу — строгая политика CSP компьютерной версии его бы заблокировала
h = h.replace(/\s*<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
h = h.replace('<meta charset="utf-8">', `<meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
  <meta name="theme-color" content="#0b0f17">
  <script src="phone/standalone.js"></script>`);
h = h.replace('<link rel="stylesheet" href="styles.css">', '<link rel="stylesheet" href="styles.css">\n  <link rel="stylesheet" href="phone/phone.css">');
fs.writeFileSync(path.join(out, 'index.html'), h);
console.log('www готов:', fs.readdirSync(out).length, 'элементов');
