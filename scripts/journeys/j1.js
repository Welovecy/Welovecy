const { phone } = require('./h.js');
(async () => {
  const { page, done } = await phone();
  await page.go('/weather/march'); await page.step('1-1-weather-march-landing');
  console.log((await page.txt('main')).slice(0,3000));
  const h = await page.height(); console.log('H', h);
  await page.scrollTo(844); await page.step('1-2-weather-march-scroll1');
  await page.scrollTo(h-1700); await page.step('1-3-weather-march-end');
  console.log(await page.$$eval('main a', as => as.map(a=>a.innerText.trim().slice(0,40)+'→'+a.getAttribute('href')).join(' | ')));
  await page.go('/know-before-you-go'); await page.step('1-4-kbyg');
  const t = await page.txt('main'); console.log('KBYG H', await page.height()); 
  const i = t.indexOf('suit'); console.log(t.slice(0,1500)); console.log('...AREAS:', t.slice(Math.max(0,i-500), i+2500));
  await done();
})();
