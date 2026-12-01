const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone({ geo: [34.7539, 32.4061] });
  await page.go('/winter'); await page.step('9-1-winter');
  console.log('H', await page.height()); console.log((await page.txt('main')).slice(0,3500));
  console.log(await page.$$eval('main a', as => as.map(a=>a.innerText.trim().split('\n')[0].slice(0,30)+'→'+a.getAttribute('href')).slice(0,70).join(' | ')));
  await page.scrollTo(900); await page.step('9-2-winter-s1');
  await page.scrollTo(2600); await page.step('9-3-winter-s3');
  await done();
})();
