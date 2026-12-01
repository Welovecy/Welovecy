const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone();
  await page.go('/'); await page.getByText('Explore').last().click(); await page.waitForLoadState('networkidle'); 
  await page.go('/things/villages'); await page.step('10-1-villages'); console.log('VILL H', await page.height(), (await page.txt('main')).slice(0,1500));
  await page.go('/stories'); await page.step('10-2-stories'); console.log('STORIES', (await page.txt('main')).slice(0,1000));
  await page.go('/must-see'); await page.step('10-3-mustsee'); 
  await page.go('/search'); const inp = page.locator('main input').first(); await inp.fill('hidden'); await page.waitForTimeout(1200); await page.step('10-4-search-hidden'); console.log('HIDDEN', (await page.txt('main')).slice(0,600));
  await inp.fill('quiet'); await page.waitForTimeout(1200); console.log('QUIET', (await page.txt('main')).slice(0,300));
  await page.go('/things/nature'); await page.step('10-5-nature'); console.log('NATURE', (await page.txt('main')).slice(0,1200));
  await page.go('/saved'); await page.step('10-6-saved'); console.log('SAVED', (await page.txt('main')).slice(0,600));
  await done();
})();
