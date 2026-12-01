const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone();
  await page.go('/beaches');
  await page.getByRole('button', { name: /^Protaras$/ }).first().click().catch(e=>console.log('area fail',e.message));
  await page.getByRole('button', { name: /Kids/ }).first().click().catch(e=>console.log('kids fail',e.message));
  await page.waitForTimeout(600); await page.step('3-5-beaches-protaras-kids');
  const t = await page.txt('main'); const i=t.indexOf('Every beach'); console.log(t.slice(i, i+700));
  await page.go('/listing/bea-00987'); // Geroskipou? check name
  await page.go('/places/fig-tree-bay'); await page.step('3-6-figtree-place');
  console.log('H', await page.height()); const t2=await page.txt('main'); console.log(t2.slice(0,3500));
  console.log(await page.$$eval('main a', as => as.map(a=>a.innerText.trim().slice(0,30)+'→'+a.getAttribute('href')).join(' | ')));
  await done();
})();
