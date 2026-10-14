const fs=require('fs'),path=require('path'),assert=require('assert');
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)])}
const pages=walk('dist').filter(p=>p.endsWith('.html'));
for(const file of pages){const html=fs.readFileSync(file,'utf8');assert.equal((html.match(/<h1[ >]/g)||[]).length,1,file+' needs one main heading');for(const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)[^\"]*"/g)){const urlPath=decodeURIComponent(match[1]);let dest=path.join('dist',urlPath);if(urlPath.endsWith('/'))dest=path.join(dest,'index.html');assert(fs.existsSync(dest),`${file}: missing ${dest}`)}}
assert(fs.readFileSync('dist/projects/index.html','utf8').includes('listing-search'));
assert(!fs.readFileSync('dist/index.html','utf8').includes('href="#projects"'));
console.log(`Verified headings and local links/assets across ${pages.length} pages.`);
