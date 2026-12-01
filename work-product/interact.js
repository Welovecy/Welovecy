const { chromium } = require('playwright');
const B = 'http://localhost:3201';
const S = '/home/claude/research/shots/product/';
const log = (...a) => console.log(...a);
(async () => {
  const b = await chromium.launch();
  // Ayia Napa centre near the monastery
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, geolocation: { latitude: 34.9879, longitude: 33.9997 }, permissions: ['geolocation'] });
  const p = await ctx.newPage();
  const go = async (u) => { await p.goto(B + u, { waitUntil: 'networkidle' }); try { await p.click('.consent .btn-ghost', { timeout: 1200 }); } catch {} await p.waitForTimeout(400); };
  const txt = async (sel) => { try { return (await p.locator(sel).first().innerText({ timeout: 4000 })).replace(/\s+/g, ' ').slice(0, 500); } catch (e) { return 'ERR ' + e.message.slice(0, 80); } };

  // 1. Where am I
  await go('/');
  try { await p.click('.here-ask', { timeout: 3000 }); await p.waitForTimeout(3000); log('WHERE AM I:', await txt('.here')); await p.locator('.here').screenshot({ path: S + 'feat_whereami.png' }); } catch (e) { log('WHERE AM I fail', e.message.slice(0, 100)); }
  log('HOME NowTiles:', await txt('.home-below'));
  // 2. Buses near me
  await go('/buses');
  log('BUSES top:', await txt('main'));
  try { await p.getByRole('button', { name: 'Near me' }).first().click(); await p.waitForTimeout(3000); log('BUSES near me:', await txt('main')); await p.screenshot({ path: S + 'feat_busesnear.png' }); } catch (e) { log('busnear fail', e.message.slice(0, 100)); }
  // 3. Direct buses from where I am to Cape Greco
  await go('/places/cape-greco');
  try { await p.getByRole('button', { name: 'From where I am' }).first().click(); await p.waitForTimeout(3500); log('DIRECT:', await txt('.dbus-out')); await p.screenshot({ path: S + 'feat_direct.png' }); } catch (e) { log('direct fail', e.message.slice(0, 100)); }
  // 4. Staying here -> base
  await go('/listing/cy-01276');
  try { await p.getByRole('button', { name: "I'm staying here" }).first().click(); await p.waitForTimeout(800); log('STAY set:', await txt('main')); } catch (e) { log('stay fail', e.message.slice(0, 100)); }
  await go('/places/cape-greco');
  log('PLACE with base:', await txt('main'));
  await go('/');
  log('HOME with base:', await txt('main'));
  await p.screenshot({ path: S + 'feat_home_base.png', fullPage: false });
  // 5. Save
  await go('/places/nissi');
  try { await p.getByRole('button', { name: 'Save' }).first().click(); await p.waitForTimeout(500); } catch (e) { log('save fail', e.message) }
  await go('/listing/bea-00966'); try { await p.getByRole('button', { name: 'Save' }).first().click(); } catch {}
  await go('/saved'); log('SAVED:', await txt('main')); await p.screenshot({ path: S + 'feat_saved.png', fullPage: true });
  // 6. Search
  for (const q of ['nissi', 'pharmacy', 'bus', 'larnaca airport', 'meze', 'kids rain']) {
    await go('/search');
    try { const i = p.locator('input[type=search], input').first(); await i.fill(q); await p.waitForTimeout(1500); log('SEARCH ' + q + ':', await txt('main')); } catch (e) { log('search fail', e.message.slice(0, 80)); }
  }
  await p.screenshot({ path: S + 'feat_search.png' });
  // 7. Aphrodite open
  await go('/');
  try { const i = p.locator('.home-ask textarea, .home-ask input, main textarea, main input').first(); await i.fill('Where can I eat near Nissi beach?'); await i.press('Enter'); await p.waitForTimeout(4000); log('APHRODITE:', await txt('[role=dialog], .ask-sheet, .sheet-glass')); await p.screenshot({ path: S + 'feat_aphrodite.png' }); } catch (e) { log('aph fail', e.message.slice(0, 100)); }
  // 8. Petrol near me
  await go('/petrol'); try { await p.getByRole('button', { name: 'Stations near me' }).click(); await p.waitForTimeout(2500); log('PETROL:', await txt('main')); } catch (e) { log('petrol fail', e.message.slice(0, 80)); }
  // 9. Pharmacies sort by distance
  await go('/pharmacies-on-duty/famagusta'); try { await p.getByRole('button', { name: 'Sort by distance from me' }).click(); await p.waitForTimeout(1500); log('PHARM:', await txt('main')); } catch (e) { log('pharm fail', e.message.slice(0, 80)); }
  // 10. Events this weekend + ics
  await go('/explore/events'); try { await p.getByRole('button', { name: 'This weekend' }).click(); await p.waitForTimeout(800); log('EVENTS weekend:', await txt('main')); } catch (e) { log('ev fail', e.message) }
  const ics = await p.evaluate(() => [...document.querySelectorAll('a[href^="/api/ics"]')].map(a => a.getAttribute('href')).slice(0, 2));
  log('ICS links', ics);
  if (ics[0]) { const r = await p.request.get(B + ics[0]); log('ICS', r.status(), (await r.text()).slice(0, 300)); }
  // 11. OG
  const og = await p.request.get(B + '/api/og?path=/places/cape-greco'); log('OG', og.status(), og.headers()['content-type']);
  await go('/places/cape-greco'); log('og:image', await p.evaluate(() => document.querySelector('meta[property="og:image"]')?.content));
  // 12. Stop page next buses
  await go('/buses/stop/bus-6-3916'); await p.waitForTimeout(1500); log('STOP:', await txt('main'));
  // 13. Quiz answer
  await go('/quiz'); try { await p.getByRole('button', { name: 'Sea turtles' }).click(); await p.waitForTimeout(600); log('QUIZ:', await txt('main')); } catch (e) { log('quiz fail') }
  // 14. offline
  await go('/places/cape-greco'); await p.waitForTimeout(2000);
  const sw = await p.evaluate(async () => { const r = await navigator.serviceWorker?.getRegistration(); return !!r; });
  log('SW registered', sw);
  await ctx.setOffline(true);
  for (const u of ['/places/cape-greco', '/places/nissi', '/pharmacies-on-duty/famagusta', '/beaches']) { try { await p.goto(B + u, { timeout: 8000 }); log('OFFLINE ' + u + ':', (await txt('h1'))); } catch (e) { log('OFFLINE ' + u + ' fail', e.message.slice(0, 60)); } }
  await ctx.setOffline(false);
  // 15. second visit install prompt
  await go('/'); await go('/explore'); await p.waitForTimeout(2500); log('INSTALL:', await p.evaluate(() => document.querySelector('[class*=install]')?.innerText || 'none'), await p.evaluate(()=>JSON.stringify(localStorage)));
  await b.close();
})();
