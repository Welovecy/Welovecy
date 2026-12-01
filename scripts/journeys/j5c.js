const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone({ geo: [35.0125, 34.0580] });
  await page.go('/');
  await page.locator('nav >> text=Around you').last().click(); await page.waitForLoadState('networkidle'); await page.waitForTimeout(800);
  await page.step('5-7-around-tab'); console.log('URL', page.url()); console.log((await page.txt('main')).slice(0,800));
  const inp = page.locator('main input').first(); await inp.fill('Capo Bay'); await page.waitForTimeout(1200); await page.step('5-8-around-type');
  await page.locator('main').getByText('Capo Bay', { exact: true }).first().click(); await page.waitForLoadState('networkidle'); await page.waitForTimeout(1200);
  await page.step('5-9-around-capobay'); console.log('URL2', page.url(), 'H', await page.height()); console.log((await page.txt('main')).slice(0,3000));
  await page.scrollTo(844); await page.step('5-10-around-capobay-s1');
  await page.scrollTo(1800); await page.step('5-11-around-capobay-s2');
  await page.go('/'); await page.scrollTo(0); await page.step('5-12-home-after-base');
  const t = await page.txt('main'); const i=t.indexOf('Staying'); console.log('HOME AFTER BASE', t.slice(i-200,i+700));
  await done();
})();
