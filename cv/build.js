// Régénère les CV en PDF à partir de cv-fr.html et cv-en.html : node cv/build.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [src, out] of [['cv-fr.html', 'cv-aristide-bamenou.pdf'], ['cv-en.html', 'cv-aristide-bamenou-en.pdf']]) {
    await p.goto('file://' + path.join(__dirname, src), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: path.join(__dirname, '..', out), format: 'A4', printBackground: true, preferCSSPageSize: true });
    const over = await p.evaluate(() => document.querySelector('.page').scrollHeight > document.querySelector('.page').clientHeight + 1);
    console.log(out, over ? 'DÉBORDE de la page A4' : 'tient sur une page');
  }
  await b.close();
})();
