// SEO crawl of local build. Usage: node crawl.js <port> <outjson>
const fs=require('fs');
const PORT=process.argv[2]||3206, OUT=process.argv[3];
const base=`http://localhost:${PORT}`;
const sitemap=fs.readFileSync('/home/claude/research/sitemap_paths.txt','utf8').split('\n').filter(Boolean);
const inSitemap=new Set(sitemap);
const pages={}; const depth={'/':0}; const queue=['/'];
const sampleCap={stop:25,around:40}; const sampleCount={stop:0,around:0};
const dec=s=>s.replace(/&amp;/g,'&').replace(/&#x27;|&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
function kind(p){if(p.startsWith('/buses/stop/'))return 'stop'; if(/\/around$/.test(p)&&p!=='/around')return 'around'; return null}
function meta(html,re){const m=html.match(re);return m?dec(m[1]):null}
async function get(p){
  const t0=Date.now(); const r=await fetch(base+p,{redirect:'manual'}); const html=r.status===200?await r.text():''; const ms=Date.now()-t0;
  const head=html.split('</head>')[0];
  const o={status:r.status,ms,bytes:html.length,loc:r.headers.get('location')};
  o.title=meta(head,/<title>([^<]*)<\/title>/);
  o.desc=meta(head,/<meta name="description" content="([^"]*)"/);
  o.canon=meta(head,/<link rel="canonical" href="([^"]*)"/);
  o.robots=meta(head,/<meta name="robots" content="([^"]*)"/);
  o.ogImage=meta(head,/<meta property="og:image" content="([^"]*)"/);
  o.ogTitle=meta(head,/<meta property="og:title" content="([^"]*)"/);
  o.hreflang=(head.match(/hreflang="[^"]*"/g)||[]).length;
  o.lang=meta(html,/<html[^>]*lang="([^"]*)"/);
  o.h1=(html.match(/<h1[\s>]/g)||[]).length;
  o.h1text=meta(html,/<h1[^>]*>([\s\S]*?)<\/h1>/); if(o.h1text)o.h1text=o.h1text.replace(/<[^>]+>/g,'').trim();
  o.h2=(html.match(/<h2[\s>]/g)||[]).length;
  o.ld=[...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>{try{return JSON.parse(m[1])}catch(e){return {_err:String(e)}}});
  const body=html.split('<body')[1]||'';
  const text=body.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
  o.words=text.trim().split(' ').length;
  o.textSample=text.slice(0,0);
  const links=new Set();
  for(const m of body.matchAll(/href="(\/[^"#?]*)/g)){let l=dec(m[1]); if(l.length>1)l=l.replace(/\/$/,''); if(l.startsWith('/api/')||l.startsWith('/_next')||/\.(png|jpg|webp|svg|xml|json|ics|ico|txt|html)$/.test(l))continue; links.add(l)}
  o.links=[...links];
  o.imgs=(html.match(/<img /g)||[]).length; o.imgNoAlt=(html.match(/<img (?![^>]*alt=)[^>]*>/g)||[]).length;
  o.crumbs=/BreadcrumbList/.test(html);
  return o;
}
async function run(){
  for(const p of sitemap) if(!(p in depth)){depth[p]=null; queue.push(p)}
  let i=0; const seen=new Set(queue);
  async function worker(){
    while(i<queue.length){const p=queue[i++];
      const k=kind(p); if(k&&!inSitemap.has(p)){ if(sampleCount[k]>=sampleCap[k]){pages[p]={skipped:true};continue} sampleCount[k]++ }
      try{const o=await get(p); pages[p]=o; for(const l of o.links){ if(!seen.has(l)){seen.add(l);queue.push(l)} }}catch(e){pages[p]={err:String(e)}}
      if(i%300===0)console.error(i,queue.length)}
  }
  await Promise.all(Array.from({length:8},worker));
  // BFS depth from home over link graph
  const d={'/':0}; const q=['/'];
  while(q.length){const p=q.shift(); const o=pages[p]; if(!o||!o.links)continue; for(const l of o.links){ if(!(l in d)){d[l]=d[p]+1;q.push(l)} }}
  for(const p in pages){pages[p].depth=d[p]??null; pages[p].inSitemap=inSitemap.has(p)}
  fs.writeFileSync(OUT,JSON.stringify(pages));
  console.error('done',Object.keys(pages).length);
}
run();
