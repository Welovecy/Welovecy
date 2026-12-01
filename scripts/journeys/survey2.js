const { phone } = require('./h.js');
const paths = process.argv.slice(2);
(async () => {
  const { page, done } = await phone({ geo: [34.7539, 32.4061] });
  let n=0;
  for (const p of paths) {
    await page.go(p); n++;
    const h = await page.height();
    await page.screenshot({ path: '/home/claude/research/shots/journeys/s-' + p.replace(/[\/?=&]/g,'_') + '.png' });
    const t = (await page.txt('main')).replace(/\n/g,' ¦ ');
    const nl = await page.$$eval('main a[href^="/"]', as => new Set(as.map(a=>a.getAttribute('href'))).size);
    console.log(`\n== ${p} screens=${(h/844).toFixed(1)} internalLinks=${nl}\n${t.slice(0,700)}`);
  }
  await done();
})();
