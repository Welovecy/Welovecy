const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone();
  await page.go('/updates/snow-on-troodos-first-of-the-season?utm_source=facebook&utm_medium=group'); await page.step('12-1-update-snow-landing');
  const h = await page.height(); console.log('H', h); console.log((await page.txt('main')).slice(0,3000));
  console.log(await page.$$eval('main a', as => as.map(a=>a.innerText.trim().split('\n')[0].slice(0,35)+'→'+a.getAttribute('href')).join(' | ')));
  await page.scrollTo(844); await page.step('12-2-update-s1');
  await page.scrollTo(h-1700); await page.step('12-3-update-end');
  await page.go('/updates/yellow-warning-thunderstorms-1-december'); await page.step('12-4-update-warning'); console.log('WARN', (await page.txt('main')).slice(0,1500));
  await done();
})();
