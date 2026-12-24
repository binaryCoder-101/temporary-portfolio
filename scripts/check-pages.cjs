// Checks the built site in dist/: one main heading per page, every local link, image and script resolves,
// in-page anchors exist, and the feeds are in place. Run after: node scripts/build-pages.cjs
const fs=require('fs'),path=require('path'),assert=require('assert');
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const pages=walk('dist').filter(p=>p.endsWith('.html'));
let links=0;
for(const file of pages){
 const html=fs.readFileSync(file,'utf8');
 if(!/http-equiv="refresh"/.test(html))assert.equal((html.match(/<h1[ >]/g)||[]).length,1,file+' needs one main heading');
 assert(!/preview-flag|Design preview|\.\.\/dist\//.test(html),file+' still has preview-only markup');
 for(const m of html.matchAll(/(?:href|src)="([^"]*)"/g)){
  const raw=m[1];if(/^(?:[a-z]+:|\/\/|data:)/i.test(raw)||raw.includes('${'))continue;
  const [u,hash]=raw.split('#');
  if(!u){if(hash&&hash!=='top')assert(html.includes(`id="${hash}"`),`${file}: no #${hash} on the page`);continue}
  let dest=u.startsWith('/')?path.join('dist',decodeURIComponent(u.split('?')[0])):path.join(path.dirname(file),decodeURIComponent(u.split('?')[0]));
  if(u.endsWith('/'))dest=path.join(dest,'index.html');
  assert(fs.existsSync(dest),`${file}: missing ${dest}`);links++;
 }
}
for(const f of ['site.css','site.js','rss.xml','sitemap.xml','robots.txt','404.html','favicon.ico','favicon.svg','_headers'])assert(fs.existsSync(path.join('dist',f)),'missing dist/'+f);
// Every page needs a picture for shared links
for(const [,loc] of fs.readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>https:\/\/misaque\.dev\/([^<]*)<\/loc>/g)){
 const img=fs.readFileSync(path.join('dist',loc,'index.html'),'utf8').match(/og:image" content="https:\/\/misaque\.dev\/([^"?]+)\?v=[0-9a-f]{10}"/);
 assert(img&&fs.existsSync(path.join('dist',img[1])),`/${loc}: no share picture`);
}
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
for(const loc of sitemap.matchAll(/<loc>https:\/\/misaque\.dev(\/[^<]*)<\/loc>/g))assert(fs.existsSync(path.join('dist',loc[1],'index.html')),'sitemap lists a missing page: '+loc[1]);
console.log(`Verified headings, ${links} local links and assets, anchors and feeds across ${pages.length} pages.`);
