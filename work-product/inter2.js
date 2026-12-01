const { chromium } = require('playwright');
const B = 'http://localhost:3201';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, geolocation: { latitude: 34.9879, longitude: 33.9997 }, permissions: ['geolocation'] });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  const go = async (u) => { await p.goto(B + u, { waitUntil: 'load', timeout: 20000 }); await p.waitForTimeout(1500); try { await p.click('.consent .btn-ghost', { timeout: 1000 }); } catch {} };
  const txt = async (s) => { try { return (await p.locator(s).first().innerText()).replace(/\s+/g,' ').slice(0,500);} catch(e){return 'ERR '+e.message.slice(0,60);} };
  await go('/quiz'); try { await p.getByRole('button', { name: 'Sea turtles' }).click(); await p.waitForTimeout(600); console.log('QUIZ:', await txt('main')); } catch (e) { console.log('quiz fail', e.message.slice(0,80)); }
  await go('/places/nissi'); try { await p.getByRole('button', { name: 'From where I am' }).first().click(); await p.waitForTimeout(3500); console.log('DIRECT nissi from AN centre:', await txt('.dbus-out')); } catch (e) { console.log('dfail', e.message.slice(0,80)); }
  await go('/places/cape-greco'); await p.waitForTimeout(3000);
  console.log('SW', await p.evaluate(async () => !!(await navigator.serviceWorker?.getRegistration())));
  await go('/places/nissi'); await go('/beaches'); 
  await ctx.setOffline(true);
  for (const u of ['/places/cape-greco', '/places/nissi', '/pharmacies-on-duty/famagusta', '/weather']) { try { await p.goto(B + u, { timeout: 8000 }); console.log('OFFLINE ' + u + ':', await txt('h1')); } catch (e) { console.log('OFFLINE ' + u + ' fail', e.message.slice(0, 60)); } }
  await ctx.setOffline(false);
  await go('/'); await go('/explore'); await p.waitForTimeout(3000);
  console.log('INSTALL:', await p.evaluate(() => [...document.querySelectorAll('[class*=install],[class*=Install]')].map(e=>e.innerText).join('|') || 'none'), await p.evaluate(()=>Object.keys(localStorage).join(',')));
  // theme toggle and menu
  await go('/'); try { await p.click('.menubtn'); await p.waitForTimeout(400); console.log('MENU:', await txt('#sheet')); } catch(e){console.log('menu fail')}
  // home full text
  await go('/'); console.log('HOMEFULL:', (await p.locator('main').innerText()).replace(/\s+/g,' ').slice(0,3500));
  await b.close();
})();
