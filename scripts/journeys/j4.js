const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone();
  await page.go('/eat-drink/ayianapa'); await page.step('4-1-eatdrink-napa');
  await page.getByText('Fish and seafood').first().click(); await page.waitForLoadState('networkidle'); await page.step('4-2-seafood-list');
  console.log((await page.txt('main')).slice(0,1500));
  await page.scrollTo(900); await page.step('4-3-seafood-scroll');
  const first = page.locator('main a[href^="/listing/"]').first(); const href= await first.getAttribute('href'); console.log('first', href);
  await first.click(); await page.waitForLoadState('networkidle'); await page.step('4-4-restaurant-listing');
  console.log('H', await page.height(), (await page.txt('main')).slice(0,2500));
  await page.go('/search'); 
  const inp = page.locator('input[type=search], input').first(); await inp.fill('sunset'); await page.waitForTimeout(1200); await page.step('4-5-search-sunset');
  console.log('SUNSET', (await page.txt('main')).slice(0,800));
  await inp.fill('romantic'); await page.waitForTimeout(1200); console.log('ROMANTIC', (await page.txt('main')).slice(0,500));
  await inp.fill('boat trip'); await page.waitForTimeout(1200); await page.step('4-6-search-boat'); console.log('BOAT', (await page.txt('main')).slice(0,700));
  await page.go('/partners/cy-cruises'); await page.step('4-7-partner-cycruises'); console.log('PARTNER', (await page.txt('main')).slice(0,900));
  await done();
})();
