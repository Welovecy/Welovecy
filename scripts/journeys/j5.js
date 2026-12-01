const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone({ geo: [35.0125, 34.0580] });
  await page.go('/'); await page.step('5-1-home');
  await page.getByText('Where am I?').first().click(); await page.waitForTimeout(2500); await page.step('5-2-whereami');
  console.log('URL', page.url()); 
  const card = await page.locator('main').innerText(); const i = card.indexOf('Where am I'); console.log(card.slice(i, i+1500));
  await page.mouse.wheel(0, 500); await page.waitForTimeout(500); await page.step('5-3-whereami-scroll');
  await done();
})();
