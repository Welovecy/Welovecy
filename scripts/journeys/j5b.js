const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone({ geo: [35.0125, 34.0580] });
  await page.go('/');
  await page.getByText('Where am I?').first().click(); await page.waitForTimeout(2500);
  await page.getByText("What's around here").first().click(); await page.waitForLoadState('networkidle'); await page.waitForTimeout(1500);
  await page.step('5-4-around-here'); console.log('URL', page.url(), 'H', await page.height());
  console.log((await page.txt('main')).slice(0,3000));
  await page.scrollTo(844); await page.step('5-5-around-scroll1');
  await page.scrollTo(1700); await page.step('5-6-around-scroll2');
  await done();
})();
