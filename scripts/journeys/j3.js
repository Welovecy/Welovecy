const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone();
  await page.go('/stay'); await page.step('2-7-stay-index');
  await page.go('/explore'); await page.step('2-8-explore');
  await page.go('/guides/cyprus-with-kids'); await page.step('3-1-kids-guide');
  const t = await page.txt('main'); console.log('H', await page.height()); console.log(t.slice(0,3500));
  console.log(await page.$$eval('main a', as => as.map(a=>a.innerText.trim().slice(0,30)+'→'+a.getAttribute('href')).join(' | ')));
  await page.scrollTo(1700); await page.step('3-2-kids-guide-mid');
  await page.go('/beaches'); await page.step('3-3-beaches');
  console.log('BEACHES', (await page.txt('main')).slice(0,1500));
  await page.go('/things/family'); await page.step('3-4-things-family');
  console.log('FAMILY', (await page.txt('main')).slice(0,1500));
  await done();
})();
