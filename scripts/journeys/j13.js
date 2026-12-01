const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone({ geo: [34.8751, 33.6249] });
  await page.go('/'); 
  const box = page.locator('main input, main textarea').first();
  await box.click(); await page.step('13-1-home-ask-focus');
  await box.fill("Just landed at Larnaca with 2 kids, no car. How do we get to our hotel in Protaras tonight?");
  await page.step('13-2-typed');
  await box.press('Enter'); await page.waitForTimeout(4000); await page.step('13-3-sheet-answer');
  console.log((await page.txt('body')).slice(0,1500));
  // use where I am
  const here = page.getByText(/where I am/i).first(); if (await here.count()) { await here.click().catch(()=>{}); await page.waitForTimeout(1500); await page.step('13-4-use-where-i-am'); }
  await done();
})();
