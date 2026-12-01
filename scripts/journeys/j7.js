const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone({ geo: [35.0345, 33.9824] });
  await page.go('/'); 
  await page.getByText('Where am I?').first().click(); await page.waitForTimeout(2500);
  await page.getByText("YOU'RE IN", {exact:false}).first().scrollIntoViewIfNeeded().catch(()=>{}); await page.evaluate(()=>scrollBy(0,-100));
  await page.step('7-1-whereami-lidl');
  const t = await page.txt('main'); const i = t.toUpperCase().indexOf("YOU'RE IN"); console.log(t.slice(i, i+600));
  // go to buses to look for buses to Ayia Napa
  await page.go('/buses'); await page.waitForTimeout(2500); await page.step('7-2-buses');
  console.log('BUSES', (await page.txt('main')).slice(0,2200));
  await page.go('/places/nissi'); 
  const b = page.getByText('From where I am').first(); await b.scrollIntoViewIfNeeded(); await b.click().catch(()=>{}); await page.waitForTimeout(3000);
  await page.evaluate(()=>scrollBy(0,-150)); await page.step('7-3-nissi-direct');
  const t2 = await page.txt('main'); const j = t2.indexOf('Direct buses'); console.log('NISSI', t2.slice(j, j+900));
  await done();
})();
