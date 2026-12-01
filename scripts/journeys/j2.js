const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone();
  await page.go('/destinations/paphos?utm_source=facebook'); await page.step('2-1-paphos-landing');
  await page.scrollTo(844); await page.step('2-2-paphos-scroll1');
  await page.scrollTo(844*3); await page.step('2-3-paphos-scroll3');
  // try search for compare
  await page.go('/search?q=paphos%20or%20protaras'); await page.step('2-4-search-compare');
  console.log('SEARCH:', (await page.txt('main')).slice(0,800));
  // try the menu
  await page.go('/destinations/paphos');
  await page.click('header button[aria-label*="enu" i], header .menu-btn, header button:last-child').catch(e=>console.log('menu fail', e.message));
  await page.step('2-5-menu');
  console.log('MENU:', (await page.txt('body')).slice(0,1200));
  await page.go('/destinations/protaras'); await page.step('2-6-protaras');
  console.log((await page.txt('main')).slice(0,900));
  await done();
})();
