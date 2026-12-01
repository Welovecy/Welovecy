const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone({ geo: [34.6786, 33.0413] });
  await page.go('/'); await page.getByText('Explore').last().click(); await page.waitForLoadState('networkidle');
  await page.step('8-1-explore');
  await page.go('/explore/events?when=weekend'); await page.waitForTimeout(800); await page.step('8-2-events-weekend');
  console.log('H', await page.height()); console.log((await page.txt('main')).slice(0,3000));
  await page.scrollTo(900); await page.step('8-3-events-scroll');
  const ev = page.locator('main a[href*="/explore/events/"], main a[href*="event"]').first(); console.log('evlink', await ev.getAttribute('href').catch(()=>null));
  await done();
})();
