const fs = require('fs');
const path = require('path');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read = file => fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
const projects = JSON.parse(read('content/projects.json')).sort((a,b)=>b.stargazers_count-a.stargazers_count);
const posts = JSON.parse(read('content/posts.json')).sort((a,b)=>b.date.localeCompare(a.date));
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const safeUrl = value => {try {const u=new URL(value);return ['https:','http:'].includes(u.protocol)?esc(u.href):''}catch{return ''}};
const write = (file,html) => {fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html)};
fs.rmSync('dist/projects',{recursive:true,force:true});
let home = read('content/home.html').replace('href="style.css"','href="/style.css"').replace('<script src="app.js"></script>','<script src="/skills.js"></script><script src="/routes.js"></script><script src="/app.js"></script>').replace('<main>','<main id="main-content">').replace('href="#about">Skip','href="#main-content">Skip').replace('href="#about" aria-label="Misaq home"','href="/" aria-label="Misaq home"');
const nav = active => `<nav aria-label="Main navigation">${[['about','About'],['projects','Projects'],['posts','Posts']].map(([p,label])=>`<a href="/${p}/"${active===p?' class="active" aria-current="page"':''}>${label}</a>`).join('')}</nav>`;
home=home.replace(/<nav[\s\S]*?<\/nav>/,nav('about'));
home=home.replace('<script src="/app.js"></script>','<script src="/activity.js"></script><script src="/app.js"></script>');
home=home.replace('href="#about">Back to top','href="#main-content">Back to top');
const profileDescription='Syed Misaqueuddin Ahmed (Misaq), known as BinaryCoder101 — developer focused on backend engineering, Python, TypeScript, Go, and applied AI. Explore projects and technical writing.';
const profileData={'@context':'https://schema.org','@type':'Person',name:'Syed Misaqueuddin Ahmed',alternateName:['Misaq','BinaryCoder101'],description:profileDescription,sameAs:['https://github.com/binaryCoder-101/','https://in.linkedin.com/in/syedmisaqueuddinahmed','https://x.com/BinaryCoder101','https://www.instagram.com/binarycoder101']};
home=home.replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(profileDescription)}">`).replace('</head>',`<meta name="author" content="Syed Misaqueuddin Ahmed"><meta property="og:site_name" content="Syed Misaqueuddin Ahmed"><meta property="og:type" content="website"><meta property="og:title" content="Syed Misaqueuddin Ahmed"><meta property="og:description" content="${esc(profileDescription)}"><meta name="twitter:card" content="summary"><meta name="twitter:creator" content="@BinaryCoder101"><meta name="twitter:title" content="Syed Misaqueuddin Ahmed"><meta name="twitter:description" content="${esc(profileDescription)}"><script type="application/ld+json">${JSON.stringify(profileData)}</script></head>`);
const before = home.slice(0,home.indexOf('<main'));
const after = home.slice(home.indexOf('</main>')+7).replace('<span>Made with curiosity <span class="spark">✳</span></span>','<span class="footer-links"><a href="/about/">About</a><a href="/projects/">Projects</a><a href="/posts/">Posts</a></span>');
function page(title,active,body){const tabTitle=['About','Projects','Posts'].includes(title)?'Syed Misaqueuddin Ahmed':`${title} · Syed Misaqueuddin Ahmed`;return before.replace(/<title>.*?<\/title>/,`<title>${esc(tabTitle)}</title>`).replace(/<nav[\s\S]*?<\/nav>/,nav(active))+`<main id="main-content">${body}</main>`+after}
const tech = p => [...new Set([p.language,...(p.topics||[])])].filter(Boolean);
const projectImages = {
  'Inquira': '(1)Inquira.png',
  'NeuroGrad': '(2)NeuroGrad.png',
  'AetherX': '(3)AetherX.png',
  'CineXplore AI': '(4)rag-search-engine.png',
  'agentic-ai-coding-assistant': '(5)agentic ai coding assistant.png',
  'blog-aggregator-ts': '(6)Blog aggregator ts.png',
  'pokedexcli-ts': '(7)Pokedex.png',
  'Heart Disease Prediction System': '(8)btech final year project.png',
  'Number-Guessing-Game-JavaScript': '(9)Number guessing game.png',
  'mini_shell': '(10)Minishell.png',
  'python-bookbot': '(11)bookbot.png'
};
function projectImage(p){const filename=projectImages[p.name];if(!filename)throw Error(`Missing image mapping for ${p.name}`);if(!fs.existsSync(path.join('dist/images/Portfolio Project Images',filename)))throw Error(`Missing project image: ${filename}`);return `/images/Portfolio%20Project%20Images/${encodeURIComponent(filename)}`}
function card(p,index){const url=`/projects/${slug(p.name)}/`;return `<article class="project-card tint-${index%4}" data-search="${esc([p.name,p.description,...tech(p)].join(' ').toLowerCase())}"><a class="project-cover" href="${url}" aria-label="Read about ${esc(p.name)}"><img src="${projectImage(p)}" alt="${esc(p.name.replace(/[_-]/g,' '))} project screenshot" width="1683" height="935" loading="lazy" decoding="async"></a><h3><a href="${url}">${esc(p.name.replace(/[_-]/g,' '))}</a></h3><div class="tags">${esc(tech(p).join(' / ')||'Open source')}</div><p>${esc(p.description||'An open-source project. Explore the repository for code and documentation.')}</p><div class="card-links"><a href="${safeUrl(p.html_url)}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">↗</span> Repo URL</a></div></article>`}
const emptyPosts = '<div class="empty-posts"><span class="writing-icon">↳</span><div><h3>A space for what I learn.</h3><p>Notes on backend systems, AI, and building software.<br>No posts published yet. Check back soon.</p></div><span class="soon">COMING SOON</span></div>';
const readTime = p => Math.max(1, Math.ceil(p.blocks.map(([,value])=>Array.isArray(value)?value.join(' '):value).join(' ').split(/\s+/).length/200));
const postMeta = p => `<p class="post-meta"><time datetime="${esc(p.date)}">${new Date(p.date+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})}</time><span aria-hidden="true"> · </span>${readTime(p)} min read</p>`;
const postTags = p => `<div class="post-topics">${p.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`;
const renderBlock = ([type,value]) => type==='code' ? `<pre><code>${esc(value)}</code></pre>` : type==='quote' ? `<blockquote><p>${esc(value)}</p></blockquote>` : type==='ol' ? `<ol>${value.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>` : `<${type==='h2'?'h2':'p'}>${esc(value)}</${type==='h2'?'h2':'p'}>`;
const postCard = p=>`<article class="post-card">${postMeta(p)}<h3><a href="/posts/${slug(p.slug||p.title)}/">${esc(p.title)} <span aria-hidden="true">↗</span></a></h3><p>${esc(p.excerpt)}</p>${postTags(p)}</article>`;
home=home.replace(/<section id="projects">[\s\S]*?<\/section>/,`<section id="projects"><div class="section-heading"><h2>Featured Projects</h2><a href="/projects/">All projects →</a></div><div class="project-grid">${projects.slice(0,4).map(card).join('')}</div></section>`);
home=home.replace(/<section id="posts">[\s\S]*?<\/section>/,`<section id="posts"><div class="section-heading"><h2>Most recent posts</h2><a href="/posts/">All posts →</a></div>${posts.length?posts.slice(0,4).map(postCard).join(''):emptyPosts}</section>`);
write('dist/index.html',home.slice(0,home.indexOf('</main>')+7)+after);
// About is the complete portfolio overview, including the lower project/post sections.
const overview=home.slice(home.indexOf('<main id="main-content">')+'<main id="main-content">'.length,home.indexOf('</main>'));
write('dist/about/index.html',page('About','about',overview));
write('dist/projects/index.html',page('Projects','projects',`<div class="page-heading"><div><span class="eyebrow">CODE, EXPERIMENTS & OPEN SOURCE</span><h1>All Projects</h1></div><label class="search"><span class="sr-only">Search projects</span><input type="search" id="listing-search" placeholder="Search projects…" aria-controls="listing"></label></div><p class="page-description">A collection of things I've built and explored. From backend systems to applied AI.</p><p class="result-count" aria-live="polite" id="result-count">${projects.length} projects</p><div id="listing" class="project-grid">${projects.map(card).join('')}</div><p id="no-results" hidden>No projects match your search. Try a different name or technology.</p>`));
write('dist/posts/index.html',page('Posts','posts',`<div class="page-heading"><div><span class="eyebrow">NOTES & IDEAS</span><h1>All Posts</h1></div></div><p class="page-description">Notes on backend engineering, applied AI, and the ideas behind the tools I use.</p><div class="post-list">${posts.length?posts.map(postCard).join(''):emptyPosts}</div>`));
for(const [i,p] of projects.entries()){write(`dist/projects/${slug(p.name)}/index.html`,page(p.name,'projects',`<a class="back-link" href="/projects/">← Back to projects</a><article class="project-detail tint-${i%4}"><div class="page-heading"><div><span class="eyebrow">PROJECT</span><h1>${esc(p.name.replace(/[_-]/g,' '))}</h1></div></div><img class="detail-image" src="${projectImage(p)}" alt="${esc(p.name.replace(/[_-]/g,' '))} project screenshot" width="1683" height="935" decoding="async"><p class="detail-description">${esc(p.description||'An open-source project. Explore the code and documentation in the repository.')}</p><div class="detail-tech">${tech(p).map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="detail-actions"><a href="${safeUrl(p.html_url)}" target="_blank" rel="noopener noreferrer">View repository ↗</a></div><div class="detail-note"><h2>Explore the project</h2><p>The source code, setup instructions, and latest development are available in the GitHub repository.</p></div></article>`))}
for(const p of posts){
 const related=posts.filter(other=>other!==p&&other.tags.some(t=>p.tags.includes(t)));
 write(`dist/posts/${slug(p.slug||p.title)}/index.html`,page(p.title,'posts',`<a class="back-link" href="/posts/">← Back to posts</a><article class="article-body"><header>${postMeta(p)}<h1>${esc(p.title)}</h1>${postTags(p)}</header>${p.blocks.map(renderBlock).join('')}<footer class="article-source"><a href="${safeUrl(p.source)}" target="_blank" rel="noopener noreferrer">Originally published on X ↗</a></footer></article>${related.length?`<aside class="related-posts"><h2>Keep reading</h2>${related.map(postCard).join('')}</aside>`:''}`));
}
console.log(`Built homepage, About, Projects, Posts, ${projects.length} project pages, and ${posts.length} article pages.`);
const routeFiles=['dist/index.html','dist/about/index.html','dist/projects/index.html','dist/posts/index.html',...projects.map(p=>`dist/projects/${slug(p.name)}/index.html`),...posts.map(p=>`dist/posts/${slug(p.slug||p.title)}/index.html`)];
const routes={};
for(const file of routeFiles){const html=read(file);const route=file.replace(/^dist/,'').replace(/index\.html$/,'');routes[route]={title:html.match(/<title>(.*?)<\/title>/)[1],active:html.match(/<a href="([^"]+)" class="active"/)[1],html:html.split('<main id="main-content">')[1].split('</main>')[0]}}
write('dist/routes.js','window.PORTFOLIO_PAGES='+JSON.stringify(routes)+';');
