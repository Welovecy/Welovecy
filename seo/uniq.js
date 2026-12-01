const fs=require('fs');const P=JSON.parse(fs.readFileSync('crawl.json'));
const groups={'listing restaurant (cy, not stay)':[], 'listing hotel':[], 'listing beach':[], 'listing pharmacy':[], 'listing petrol (osm)':[], 'hotels-near':[], 'eat-drink area/cuisine':[], 'distances route':[], 'place page':[], 'guide':[], 'weather month':[], 'essentials area/kind':[]};
for(const [p,o] of Object.entries(P)){ if(o.skipped||o.status!==200)continue; const t=o.title||'';
 if(p.startsWith('/listing/cy-')) (/hotel|apartment|villa|stay|rooms|camping/i.test(t)?groups['listing hotel']:groups['listing restaurant (cy, not stay)']).push(p);
 else if(p.startsWith('/listing/bea-'))groups['listing beach'].push(p); else if(p.startsWith('/listing/pha-'))groups['listing pharmacy'].push(p); else if(p.startsWith('/listing/osm-'))groups['listing petrol (osm)'].push(p);
 else if(/^\/hotels-near\/./.test(p))groups['hotels-near'].push(p); else if(/^\/eat-drink\/[^/]+\/[^/]+$/.test(p))groups['eat-drink area/cuisine'].push(p);
 else if(/^\/distances\/./.test(p))groups['distances route'].push(p); else if(/^\/places\/[^/]+$/.test(p))groups['place page'].push(p); else if(/^\/guides\/./.test(p))groups['guide'].push(p); else if(/^\/weather\/./.test(p))groups['weather month'].push(p); else if(/^\/essentials\/[^/]+\/[^/]+$/.test(p))groups['essentials area/kind'].push(p);}
function txt(h){const b=(h.split(/<main[^>]*>/)[1]||h.split('<body')[1]||'').split('</main>')[0];return b.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').toLowerCase().trim()}
(async()=>{const out={};
for(const [g,L] of Object.entries(groups)){const s=L.sort(()=>Math.random()-.5).slice(0,40); const docs=[];
 for(const p of s){const h=await (await fetch('http://localhost:3206'+p)).text(); const w=txt(h).split(' '); const sh=new Set(); for(let i=0;i+4<w.length;i++)sh.add(w.slice(i,i+5).join(' ')); docs.push({p,sh,words:w.length})}
 const df={}; for(const d of docs)for(const x of d.sh)df[x]=(df[x]||0)+1;
 const thr=Math.max(2,Math.ceil(docs.length*0.3)); const uniq=docs.map(d=>{let u=0;for(const x of d.sh)if(df[x]<thr)u++;return {p:d.p,words:d.words,uniqShare:u/d.sh.size,uniqWords:Math.round(u)}});
 const med=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
 out[g]={n:L.length,sampled:docs.length,medianMainWords:med(uniq.map(x=>x.words)),medianUniqueShare:+med(uniq.map(x=>x.uniqShare)).toFixed(2),medianUniqueShingles:med(uniq.map(x=>x.uniqWords)),ex:uniq.slice(0,2)}; console.log(g,JSON.stringify(out[g]))}
fs.writeFileSync('uniq.json',JSON.stringify(out,null,1))})();
