const pages = ["/","/beaches","/destinations/paphos","/guides/cyprus-buses-for-visitors","/places/makronissos","/updates/snow-on-troodos-first-of-the-season","/listing/bea-00977","/petrol","/quiz","/saved","/eat-drink/paphos","/eat-drink/paphos/seafood","/stay/ayia-napa","/weather","/weather/may","/pharmacies-on-duty/paphos","/explore/events","/christmas-markets","/hotels-near/nissi-beach","/essentials/paphos/pharmacy","/listing/cy-00011","/listing/cy-00011/around","/places/makronissos/around","/distances","/things","/winter","/buses","/explore/festivals","/must-see","/destinations/protaras"];
(async()=>{
 const out=[];
 for (const p of pages){
  const r = await fetch("http://localhost:3207"+p); const h = await r.text();
  const g=(re)=>{const m=h.match(re);return m?m[1]:""};
  out.push({p, status:r.status, title:g(/<title>([^<]*)<\/title>/), ogt:g(/property="og:title" content="([^"]*)"/), ogd:g(/property="og:description" content="([^"]*)"/).slice(0,90), ogi:g(/property="og:image" content="([^"]*)"/), tw:g(/name="twitter:card" content="([^"]*)"/), canon:g(/rel="canonical" href="([^"]*)"/)});
 }
 console.log(JSON.stringify(out,null,1));
})();
