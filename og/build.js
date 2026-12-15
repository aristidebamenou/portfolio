// Régénère les images de partage à partir de og-fr.html et og-en.html : node og/build.js (Playwright requis)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });
  for (const [src, out] of [['og-fr.html', 'og-image.png'], ['og-en.html', 'og-image-en.png']]) {
    await p.goto('file://' + path.join(__dirname, src), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(__dirname, '..', out) });
    console.log(out);
  }
  await b.close();
})();
