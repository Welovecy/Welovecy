const { phone } = require('./h.js');
(async () => {
  const { page, ctx, done } = await phone({ geo: [35.0345, 33.9824] });
  await page.go('/listing/cy-00561/around');
  await page.getByText("I'm staying here").first().click(); await page.waitForTimeout(800);
  await page.go('/');
  await page.getByText('Where am I?').first().click(); await page.waitForTimeout(2500);
  await page.getByText("YOU'RE IN", {exact:false}).first().scrollIntoViewIfNeeded().catch(()=>{}); await page.evaluate(()=>scrollBy(0,-100));
  await page.step('7-4-whereami-lidl-with-base');
  const t = await page.txt('main'); const i = t.toUpperCase().indexOf("YOU'RE IN"); console.log(t.slice(i, i+400));
  await page.go('/buses'); await page.getByRole('button',{name:/Near me/}).first().click().catch(e=>console.log(e.message)); await page.waitForTimeout(3000);
  await page.step('7-5-buses-near-me'); const t2=await page.txt('main'); console.log('NEAR', t2.slice(0,1500));
  await page.go('/listing/cy-00561'); await page.step('7-6-capobay-listing'); console.log('LISTING', (await page.txt('main')).slice(0,1500));
  await done();
})();
