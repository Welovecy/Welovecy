const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone();
  await page.go('/hotels-near/fig-tree-bay'); await page.step('11-1-hotels-near-figtree');
  console.log('H', await page.height()); console.log((await page.txt('main')).slice(0,1800));
  await page.scrollTo(900); await page.step('11-2-hotels-near-s1');
  const a = page.locator('main a[href^="/listing/cy-"]').first(); const href = await a.getAttribute('href'); console.log('first', href);
  await page.go(href); await page.step('11-3-hotel-listing'); console.log('LIST H', await page.height(), (await page.txt('main')).slice(0,1500));
  console.log(await page.$$eval('main a', as => as.map(a=>a.innerText.trim().split('\n')[0].slice(0,30)+'→'+a.getAttribute('href')).slice(0,30).join(' | ')));
  await done();
})();
