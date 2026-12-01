const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone({ geo: [35.0125, 34.0580] });
  await page.go('/listing/cy-00561/around');
  await page.getByText("I'm staying here").first().click(); await page.waitForTimeout(1000); await page.step('5-13-staying-here-tapped');
  await page.go('/'); await page.waitForTimeout(1500); await page.step('5-14-home-with-base');
  const t = await page.txt('main'); console.log(t.slice(0,1800));
  await page.go('/beaches'); await page.step('5-15-beaches-with-base'); console.log('BEACHES', (await page.txt('main')).slice(0,700));
  await page.go('/eat-drink/protaras'); await page.step('5-16-eat-with-base'); console.log('EAT', (await page.txt('main')).slice(0,500));
  await page.go('/pharmacies-on-duty'); await page.step('5-17-pharm-with-base'); console.log('PHARM', (await page.txt('main')).slice(0,900));
  await done();
})();
