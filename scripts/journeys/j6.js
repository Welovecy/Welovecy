const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone({ geo: [34.7539, 32.4061] });
  await page.go('/places/aphrodite-rock'); await page.step('6-1-aphrodite-rock');
  const t = await page.txt('main'); console.log('H', await page.height()); console.log(t.slice(0,1800));
  const b = page.getByText('From where I am').first();
  await b.scrollIntoViewIfNeeded(); await page.evaluate(()=>scrollBy(0,-200)); await page.step('6-2-direct-buses-btn');
  await b.click().catch(e=>console.log('click fail', e.message)); await page.waitForTimeout(3000); await page.step('6-3-direct-buses-result');
  const t2 = await page.txt('main'); const i = t2.indexOf('Direct buses'); console.log('DIRECT', t2.slice(i, i+1200));
  await page.go('/guides/aphrodites-rock'); await page.step('6-4-guide-aphrodites-rock');
  const t3 = await page.txt('main'); const j = t3.indexOf('bus'); console.log('GUIDE', t3.slice(0,1800));
  await done();
})();
