// Builds the site into dist/: the home page (src/index.html), projects/ and projects/<slug>/,
// posts/ and posts/<slug>/ (from content/posts.json), the /about/ redirect, rss.xml, sitemap.xml and robots.txt.
// Shared look for the inner pages: src/site.css and src/site.js. Run: node scripts/build-pages.cjs
const fs=require('fs'),path=require('path');
const HERE=__dirname,ROOT=path.join(HERE,'..'),SRC=path.join(ROOT,'src'),DIST=path.join(ROOT,'dist'),SITE='https://misaque.dev',HOME=fs.readFileSync(path.join(SRC,'index.html'),'utf8');
const IMG_DIR=path.join(ROOT,'content','originals'); // the full-size illustrations, not published
// The write-ups of the smaller projects: about, how, decision, code and limits, as HTML (the code is plain text)
const NOTES_ON=JSON.parse(fs.readFileSync(path.join(ROOT,'content','projects.json'),'utf8'));
// A fingerprint of each shared file in its URL (?v=), so a deploy that changes it never meets a stale cached copy
const SHARED={'site.css':path.join(SRC,'site.css'),'site.js':path.join(SRC,'site.js'),'scenery.css':path.join(SRC,'scenery.css'),'scenery.js':path.join(SRC,'scenery.js'),'project-demos.js':path.join(SRC,'project-demos.js'),'ca-engine.js':path.join(SRC,'ca-engine.js'),'ca-playground.js':path.join(SRC,'ca-playground.js'),'ca-playground.json':path.join(ROOT,'content','ca-playground.json')};
const VER=Object.fromEntries(Object.entries(SHARED).map(([f,src])=>[f,require('crypto').createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0,10)]));
const GH='https://github.com/binaryCoder-101/';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

// Newest first: the order of the home page's index, then the smaller builds
const P=[
 {slug:'contextanvil',name:'ContextAnvil',badge:'Now',year:2026,tags:'llm backend',repo:GH+'contextanvil',
  line:'Fits LLM context into a hard token budget and reports every cut.',short:'Python · tiktoken · LiteLLM'},
 {slug:'neurograd',name:'NeuroGrad',badge:'Live demo',year:2026,updated:'Dec 2026',lang:'Python',tags:'ml',repo:GH+'NeuroGrad',demo:'https://neurograd.netlify.app/',
  line:'An autograd engine built from scratch, with a playground that runs it in your browser.',short:'Python · NumPy · Pyodide',
  about:['A lightweight scalar-valued autograd engine and neural network library, built from scratch in Python.','The live demo runs it in your browser.'],
  stack:['Python','NumPy','Jupyter','Autograd','Neural networks'],img:'(2)NeuroGrad.png'},
 {slug:'inquira',name:'Inquira',year:2026,updated:'Oct 2026',lang:'Python',tags:'llm',repo:GH+'Inquira',
  line:'A terminal Q&A assistant where every answer comes back in one validated shape.',short:'LangChain · Pydantic · Rich',
  about:['A lightweight AI-powered Q&A app built with LangChain, with structured responses, confidence scoring, error handling and LangSmith observability.'],
  stack:['Python','LangChain','Pydantic','LangSmith','OpenAI API'],img:'(1)Inquira.png'},
 {slug:'cinexplore-ai',name:'CineXplore AI',year:2026,updated:'Aug 2026',lang:'Python',tags:'llm backend',repo:GH+'rag-search-engine',
  line:'Movie search that fuses keyword and meaning-based results into one ranking.',short:'BM25 · Embeddings',
  stack:['Python','BM25','sentence-transformers','NumPy','NLTK','OpenRouter'],img:'(4)rag-search-engine.png'},
 {slug:'aetherx',name:'AetherX',year:2026,updated:'Sep 2026',lang:'Python',tags:'backend web',repo:GH+'AetherX',
  line:'A microblogging app: one FastAPI service for both the JSON API and the pages.',short:'FastAPI · SQLAlchemy',
  stack:['Python','FastAPI','SQLAlchemy','Pydantic','Jinja2','SQLite'],img:'(3)AetherX.png'},
 {slug:'agentic-ai-coding-assistant',name:'Coding agent',year:2026,updated:'May 2026',lang:'Python',tags:'llm cli',repo:GH+'agentic-ai-coding-assistant',
  line:'A CLI coding assistant built on the Gemini API.',short:'Python · Gemini API',
  stack:['Python','Gemini API','AI agents','CLI'],img:'(5)agentic ai coding assistant.png'},
 {slug:'blog-aggregator-ts',name:'Blog aggregator',year:2026,updated:'Feb 2026',lang:'TypeScript',tags:'backend cli',repo:GH+'blog-aggregator-ts',
  line:'A command-line blog aggregator in TypeScript.',short:'TypeScript · Node.js',
  stack:['TypeScript','Node.js','PostgreSQL','Drizzle ORM','CLI'],img:'(6)Blog aggregator ts.png'},
 {slug:'pokedexcli-ts',name:'Pokédex CLI',year:2025,updated:'Nov 2025',lang:'TypeScript',tags:'cli',repo:GH+'pokedexcli-ts',
  line:'A Pokédex in the terminal, backed by a REST API.',short:'TypeScript · REST API',
  stack:['TypeScript','Node.js','PokéAPI','Vitest','CLI'],img:'(7)Pokedex.png'},
 {slug:'heart-disease-prediction-system',name:'Heart disease prediction',year:2025,updated:'Jul 2025',lang:'Python',tags:'ml web',repo:GH+'btech-final-year-project',
  line:'Estimates heart disease risk from medical parameters, across several ML models.',short:'Python · ML',
  stack:['Python','scikit-learn','pandas','Flask','Jupyter'],img:'(8)btech final year project.png'},
 {slug:'number-guessing-game-javascript',name:'Number guessing game',year:2025,updated:'Mar 2025',lang:'JavaScript',tags:'web',repo:GH+'Number-Guessing-Game-JavaScript',
  line:'A small number guessing game in the browser.',short:'JavaScript · CSS',
  credit:'The Complete JavaScript Course by Jonas Schmedtmann',
  stack:['JavaScript','HTML','CSS'],img:'(9)Number guessing game.png'},
 {slug:'mini-shell',name:'Mini shell',year:2025,updated:'Feb 2025',lang:'Go',tags:'cli',repo:GH+'mini_shell',
  line:'A basic clone of the Linux terminal, written in Go.',short:'Go · CLI',
  stack:['Go','CLI','Shell'],img:'(10)Minishell.png'},
 {slug:'python-bookbot',name:'Bookbot',year:2025,updated:'Feb 2025',lang:'Python',tags:'cli',repo:GH+'python-bookbot',
  line:'Parses a book and prints a report on it.',short:'Python · CLI',
  stack:['Python','CLI'],img:'(11)bookbot.png'},
];
const KIND={llm:'AI & LLMs',ml:'Machine learning',backend:'Backend',cli:'CLI tool',web:'Web'};
const num=i=>String(i+1).padStart(2,'0'),TOTAL=String(P.length).padStart(2,'0');
const coverOf=p=>`images/projects/${p.slug}/cover.webp`; // made from the PNG by scripts/make-covers.py
const pngSize=f=>{const b=fs.readFileSync(path.join(IMG_DIR,f));return[b.readUInt32BE(16),b.readUInt32BE(20)]};

// Pieces taken from the home page so the mark and links stay in one place
const mark=HOME.match(/<a class="mark"[\s\S]*?<\/a>/)[0];
const elsewhere=HOME.match(/<nav class="foot-col" aria-labelledby="foot-else">[\s\S]*?<\/nav>/)[0];
const follow=HOME.match(/<nav class="foot-col" aria-labelledby="foot-follow">[\s\S]*?<\/nav>/)[0];

// The picture X, WhatsApp, LinkedIn and others show with a link: the project's own, or the night ridge
const SHARE_ALT=HOME.match(/og:image:alt" content="([^"]*)"/)[1];
function page({title,desc,root,url,sec,seed,tag,main,progress,type='website',scripts=[],css='',scene,share='home',shareAlt=SHARE_ALT,noindex=false,head=''}){
 const cur=s=>sec===s?' aria-current="page"':'';
 return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${SITE}${url}">`}
<meta property="og:site_name" content="Misaq"><meta property="og:type" content="${type}"><meta property="og:url" content="${SITE}${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/images/share/${share}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(shareAlt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:creator" content="@BinaryCoder101">${head}
<link rel="icon" href="${root}favicon.ico?v=2" sizes="32x32"><link rel="icon" href="${root}favicon.svg?v=2" type="image/svg+xml"><link rel="apple-touch-icon" sizes="180x180" href="${root}favicon-180.png?v=2">
<script>document.documentElement.classList.add('js');try{if(localStorage.getItem('misaq-theme')==='light')document.documentElement.classList.add('light')}catch{}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&family=IBM+Plex+Mono:wght@400;500;700&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<link rel="alternate" type="application/rss+xml" title="Misaq's writing" href="${root}rss.xml">
<link rel="stylesheet" href="${root}site.css?v=${VER['site.css']}">${scene?`\n<link rel="stylesheet" href="${root}scenery.css?v=${VER['scenery.css']}">`:''}${css?`\n<style>\n${css}</style>`:''}
</head>
<body>
${scene?`<div id="backdrop" aria-hidden="true" data-scene="${esc(JSON.stringify(scene))}"><canvas id="sky"></canvas><div id="lms"></div><canvas id="scene"></canvas></div>\n`:''}<header class="top-bar" id="top-bar"><div class="wrap top">
 ${mark.replace('href="#about"',`href="${root}"`).replace('Misaq, back to top','Misaq, home')}
 <nav id="site-nav" aria-label="Main"><a href="${root}#about">About</a><a href="${root}projects/"${cur('work')}>Work</a><a href="${root}posts/"${cur('writing')}>Writing</a><a href="${root}#contact">Contact</a></nav>
 <div class="actions"><button class="theme" id="theme" type="button" aria-label="Switch to light theme">◐</button><button class="menu" id="menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="site-nav"><i aria-hidden="true"></i></button></div>
</div>${progress?'<div class="read-progress" aria-hidden="true"><i></i></div>':''}</header>
<div class="p-ridge ridge" data-seed="${seed}" aria-hidden="true"><svg></svg><div class="ridge-mist"></div><span class="ridge-tag">${tag}</span></div>
${main}
<footer class="wrap site-foot">
 <div class="foot-grid">
  <nav class="foot-col" aria-labelledby="foot-site"><h2 id="foot-site">Site</h2><ul><li><a href="${root}#about">About</a></li><li><a href="${root}projects/">Projects</a></li><li><a href="${root}posts/">Writing</a></li><li><a href="${root}#contact">Contact</a></li></ul></nav>
  ${elsewhere}
  ${follow.replace('href="rss.xml"',`href="${root}rss.xml"`).replace('href="sitemap.xml"',`href="${root}sitemap.xml"`)}
 </div>
 <div class="foot-bar"><span>© 2026 Misaq · @BinaryCoder101</span><a href="#top">Back to top ↑</a></div>
</footer>
<script src="${root}site.js?v=${VER['site.js']}"></script>${scene?`\n<script src="${root}scenery.js?v=${VER['scenery.js']}"></script>`:''}${scripts.map(f=>`\n<script src="${root}${f}?v=${VER[f]}"></script>`).join('')}
</body>
</html>
`;
}

const ext=(href,label,cls='btn')=>`<a class="${cls}" href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
function prevNext(i){
 const a=P[i-1],b=P[i+1];
 return `<nav class="p-next" aria-label="More projects">${a?`<a class="prev" href="../${a.slug}/"><span class="mono">← Previous · ${num(i-1)}</span><span class="t">${esc(a.name)}</span></a>`:''}${b?`<a class="next" href="../${b.slug}/"><span class="mono">Next · ${num(i+1)} →</span><span class="t">${esc(b.name)}</span></a>`:''}</nav>`;
}

const cover=p=>{const [w,h]=pngSize(p.img);return `<figure class="shot"><img src="../../${coverOf(p)}" alt="${esc(p.name)}, project illustration" width="${w}" height="${h}" fetchpriority="high" decoding="async"></figure>`};
// What stands at the top of a project page in place of a picture (src/project-demos.css and .js)
const DEMO_CSS=fs.readFileSync(path.join(SRC,'project-demos.css'),'utf8').replace(/\r\n/g,'\n');
const demo=(cls,label,cap,btn,body)=>`<figure class="piece ${cls}" aria-label="${label}">
  <figcaption class="piece-bar"><span>${cap}</span>${btn?`<button class="piece-btn" type="button">${btn}</button>`:''}</figcaption>
  ${body}
 </figure>`;
const REC=JSON.parse(fs.readFileSync(path.join(ROOT,'content','project-demos.json'),'utf8')); // recorded from the projects
const DEMOS={
 'number-guessing-game-javascript':()=>demo('gm','The guessing game, playable','Play it here, by the original’s rules','New number',
  `<div class="gm-top"><div class="gm-face" aria-hidden="true">?</div><p class="gm-say" aria-live="polite" style="margin:0"><b>Pick a number.</b><span>It’s somewhere from 1 to 20.<noscript> The game needs JavaScript.</noscript></span></p><dl class="gm-score"><div><dt>Score</dt><dd class="score">20</dd></div><div><dt>Best</dt><dd class="best">0</dd></div></dl></div>
  <div class="gm-nums" role="toolbar" aria-label="Pick a number from 1 to 20">${Array.from({length:20},(_,i)=>`<button type="button">${i+1}</button>`).join('')}</div>
  <div class="gm-range" style="--lo:1;--hi:20" aria-hidden="true"><i></i></div>`),
 // A real session, recorded from the repository's main.go: a line that starts with "$ " was typed, the rest is output
 'mini-shell':()=>{
  const lines=fs.readFileSync(path.join(ROOT,'content','mini-shell-session.txt'),'utf8').trim().split(/\r?\n/);
  const way=(h,d,list)=>`<div><h2>${h}</h2><p>${d}</p><ul>${list.map(c=>`<li class="${lines.some(l=>l.split(' ')[0]==='$'&&l.split(' ')[1]===c)?'ran':''}">${c}</li>`).join('')}</ul></div>`;
  return demo('sh','A recorded session in the shell','A real session, recorded','Replay',
  `<div class="sh-grid"><div class="sh-term">${lines.map(l=>l.startsWith('$ ')?`<p class="cmd">${esc(l.slice(2))}</p>`:`<p class="out">${esc(l)}</p>`).join('')}</div>
  <div class="sh-ways">${way('Built in','The shell does it itself.',['cd','pwd','echo','type','exit'])}${way('Found on the PATH','Started as a program of its own.',['ls','wc'])}${way('Not found','Nothing by that name, so it says so.',['summit'])}</div></div>`)},
 // Example scores, already scaled to 0–1. src/project-demos.js merges them the project's two ways: weighted_search with its alpha, and rrf_search. This is alpha 0.5
 'cinexplore-ai':()=>{
  const key={'The Da Vinci Code':1,'The Imitation Game':.82,'Source Code':.74,'The Secret Garden':.56,'Enigma':.32},mean={'Enigma':1,'The Imitation Game':.9,'A Beautiful Mind':.84,'The Da Vinci Code':.58,'Windtalkers':.52};
  const all=[...new Set([...Object.keys(key),...Object.keys(mean)])],sum=f=>((key[f]||0)+(mean[f]||0))/2,order=[...all].sort((a,b)=>sum(b)-sum(a)),f3=n=>n.toFixed(3);
  const list=l=>`<ol>${Object.entries(l).map(([f,s],i)=>`<li data-film="${esc(f)}" data-score="${s}"${order.indexOf(f)>4?' class="out"':''}><i>${i+1}</i><span>${esc(f)}</span><b>${s.toFixed(2)}</b></li>`).join('')}</ol>`;
  return demo('cx','Two rankings merged into one','Example scores, the project’s real formulas','Replay',
  `<p class="cx-ask">“breaking a secret code”</p>
  <div class="cx-set"><div class="cx-how" role="group" aria-label="How to merge"><button type="button" data-how="score" aria-pressed="true">By score</button><button type="button" data-how="place" aria-pressed="false">By place</button></div>
   <label class="cx-mix"><span class="k">Keywords <b>50%</b></span><input type="range" min="0" max="1" step="0.05" value="0.5" aria-label="Alpha: the share of the keyword score" aria-valuetext="50% keywords, 50% meaning"><span class="m"><b>50%</b> Meaning</span></label></div>
  <div class="cx-map"><section class="key"><h2>Keywords</h2><p>The words you typed</p>${list(key)}</section><section class="mean"><h2>Meaning</h2><p>What you meant</p>${list(mean)}</section>
  <section class="both"><h2>Merged <code class="cx-cmd">weighted-search</code></h2><p class="cx-sum">alpha 0.50</p><ol>${order.map((f,r)=>`<li data-film="${esc(f)}" class="${r?r>4?'gone':'':'top'}" style="--p:${r}"><i>${r+1}</i><span>${esc(f)}<small>${[[key,'k'],[mean,'m']].map(([l,c])=>l[f]?`<span class="${c}">${f3(l[f]/2)}</span>`:'').filter(Boolean).join(' + ')}</small></span><b>${f3(sum(f))}</b></li>`).join('')}</ol></section><svg aria-hidden="true"></svg></div>
  <p class="cx-note" aria-live="polite"><b>${esc(order[0])} comes first.</b> It tops neither list, but it’s strong on both.</p>`)},
 // Bookbot's report on Frankenstein. The script counts whatever the visitor types the same way
 'python-bookbot':()=>{
  const {words,letters}=REC['python-bookbot'],n=x=>x.toLocaleString('en-US');
  return demo('bk','Bookbot’s letter report, live','Counted the way the bot does it','Back to the book',
  `<div class="bk-top"><p class="bk-say" aria-live="polite"><b>${n(words)} words</b><span>In <em>Frankenstein</em>, “${letters[0][0]}” comes first, found ${n(letters[0][1])} times.</span></p>
   <label class="bk-in"><span>Count something else</span><textarea rows="3" maxlength="20000" placeholder="Type or paste a few lines" spellcheck="false"></textarea></label></div>
  <ol class="bk-bars" aria-label="Letters, most common first">${letters.map(([c,k],i)=>`<li data-c="${c}" data-n="${k}" style="--p:${i};--h:${(k/letters[0][1]).toFixed(4)}"><i></i><b>${c}</b><span class="sr-only">${k} times</span></li>`).join('')}</ol>`)},
 // Real base experience from PokéAPI; the throw is commandCatch's own rule
 'pokedexcli-ts':()=>{
  const {area,pokemon}=REC['pokedexcli-ts'],max=Math.max(...pokemon.map(p=>p[2]));
  return demo('pk','Throw a Pokéball, with the project’s odds',`explore ${area}`,'Start again',
  `<div class="pk-top"><p class="pk-say" aria-live="polite"><b>Pick one to catch.</b><span>The ball has to land on 40 or below.<noscript> Throwing needs JavaScript.</noscript></span></p><p class="pk-got"><b>0</b> of ${pokemon.length} caught</p></div>
  <ol class="pk-rows">${pokemon.map(([name,type,xp])=>`<li><button type="button" data-name="${name}" data-xp="${xp}"><span class="pk-n">${name}<small>${type}</small></span><span class="pk-bar"><span style="--w:${(xp/max).toFixed(4)};--z:${Math.min(1,41/xp).toFixed(4)}"><i></i><em></em></span></span><span class="pk-o">${Math.round(Math.min(1,41/xp)*100)}%<small>base ${xp}</small></span></button></li>`).join('')}</ol>`)},
 // Small versions of the notebook's five models, on two values so they fit on a map. src/project-demos.js draws the areas
 'heart-disease-prediction-system':()=>{
  const {_,...d}=JSON.parse(fs.readFileSync(path.join(ROOT,'content','heart-disease-maps.json'),'utf8')),now=m=>m.sets[m.at],n=d.people.length,one=now(d.models[0]);
  const x=a=>((a-27)/52*100).toFixed(2),y=h=>((205-h)/137*100).toFixed(2),press=i=>`type="button" aria-pressed="${!i}"`;
  return demo('hr','How five models split the same people','A smaller version of the notebook’s models: age and heart rate only','',
  `<div class="hr-grid"><div class="hr-side"><p class="hr-h">Where do they draw the line?</p><div class="hr-pick" role="group" aria-label="Choose a model">${d.models.map((m,i)=>`<button ${press(i)}><span>${m.name}</span><b>${now(m).right}</b></button>`).join('')}</div>
  <p class="hr-say" aria-live="polite">One straight line. Anyone below it counts as heart disease. Right for ${one.right} of ${n} people.<noscript> Drawing it needs JavaScript.</noscript></p>
  <div class="hr-set" hidden><div class="hr-kern"><p id="hr-kn">Change the kernel</p><div role="group" aria-labelledby="hr-kn">${d.models[1].sets.map((s,i)=>`<button ${press(i)}>${s.v}</button>`).join('')}</div></div><div class="hr-num"><label for="hr-k">Setting</label><input id="hr-k" type="range" min="0" max="4" value="0"></div><button class="piece-btn hr-who" type="button">Show one person</button></div></div>
  <div class="hr-main"><div class="hr-key"><span><i class="ill"></i>Heart disease</span><span><i class="well"></i>No heart disease</span><span><i class="ring"></i>On the wrong side</span><span class="hr-sq" hidden><i class="sq"></i>Record it copies (some overlap)</span></div>
  <div class="hr-map"><canvas></canvas><svg aria-hidden="true"></svg><p class="hr-yn">Highest heart rate reached</p>${d.people.map(([a,h,t],i)=>`<i class="${t?'ill':'well'} ${one.ok[i]==='1'?'ok':'off'}" style="left:${x(a)}%;top:${y(h)}%"></i>`).join('')}<div class="hr-y">${[200,175,150,125,100,75].map(v=>`<span style="top:${y(v)}%">${v}</span>`).join('')}</div><div class="hr-x">${[30,40,50,60,70].map(v=>`<span style="left:${x(v)}%">${v}</span>`).join('')}</div><p class="hr-xn">Age</p></div></div></div>
  <script type="application/json" class="hr-data">${JSON.stringify(d)}</script>`)},
 // The project's four tools, run for real in its calculator folder. The model is the only part missing
 'agentic-ai-coding-assistant':()=>{
  const calls=REC['agentic-ai-coding-assistant'],arg=a=>a.map(x=>JSON.stringify(x)).join(', '),out=c=>c.args[0].startsWith('../');
  const file=(f,cls='')=>`<li data-f="${f}"${cls&&` class="${cls}"`}>${f.replace('../','')}</li>`,hit=calls[0].args[0];
  return demo('ag','Ask for a tool the way the model does','The agent’s real tools and answers. You play the model','',
  `<div class="ag-grid"><div class="ag-calls" role="group" aria-label="Choose a tool call">${calls.map((c,i)=>`<button type="button" aria-pressed="${!i}" data-f="${c.args[0]}"><span>${c.tool}</span><small>${esc(arg(c.args))}</small></button>`).join('')}</div>
  <div class="ag-side"><div class="ag-out"><p>The agent’s own files</p><ul>${['../main.py','../config.py','../prompts.py'].map(f=>file(f)).join('')}</ul></div><div class="ag-in now" data-f="${hit}"><p>calculator/ <span>the folder it may use</span></p><ul>${['main.py','tests.py','lorem.txt','pkg/','notes.txt'].map(f=>file(f,f==='notes.txt'?'new':'')).join('')}</ul></div>
  <div class="ag-back" aria-live="polite"><p>What the model gets back</p>${calls.map((c,i)=>`<pre tabindex="0"${i?' hidden':''}${out(c)?' class="no"':''}>${esc(c.out)}</pre>`).join('')}</div></div></div>`)},
 // The same three addresses, asked for by a browser and by a script
 'aetherx':()=>{
  const cases=REC.aetherx,label={1:'A post',99:'A missing post',abc:'A bad address'},day=d=>new Date(d+'Z').toLocaleDateString('en-US',{month:'long',day:'2-digit',year:'numeric',timeZone:'UTC'});
  const status=(n)=>`<b class="${n<300?'ok':'no'}">${n}</b>`;
  const json=j=>{const s=j.author?{...j,date_posted:j.date_posted.slice(0,19)+'…',author:{id:j.author.id,username:j.author.username,'…':0}}:j;return esc(JSON.stringify(s,null,2)).replace(/,\n\s*&quot;…&quot;: 0/,',\n    …').replace(/,\n\s*"…": 0/,',\n    …')};
  return demo('ae','One address, two kinds of answer','Real answers from the running app','',
  `<div class="ae-top"><div class="ae-pick" role="group" aria-label="Choose an address">${cases.map((c,i)=>`<button type="button" aria-pressed="${!i}">${label[c.id]}</button>`).join('')}</div></div>
  <div class="ae-two" aria-live="polite">${cases.map((c,i)=>`<div class="ae-case"${i?' hidden':''}><section><h2>A person opens</h2><p class="ae-url"><code>/posts/${c.id}</code>${status(c.page)}</p><div class="ae-page">${c.json.author?`<p class="ae-by"><i aria-hidden="true">m</i>${esc(c.json.author.username)}<small>${day(c.json.date_posted)}</small></p>`:''}<h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div></section>
  <section><h2>A script asks for</h2><p class="ae-url"><code>/api/posts/${c.id}</code>${status(c.api)}</p><pre tabindex="0">${json(c.json)}</pre></section></div>`).join('')}</div>`)},
 // A real session, recorded the same way as the shell's. The numbers are the commands each part of the drawing appears with
 'blog-aggregator-ts':()=>{
  const lines=fs.readFileSync(path.join(ROOT,'content','blog-aggregator-session.txt'),'utf8').trim().split(/\r?\n/);
  const node=(x,y,s,on,c)=>`<g class="${c} on" data-on="${on}"><rect x="${x}" y="${y}" width="118" height="44" rx="10"/><text x="${x+59}" y="${y+27}">${s}</text></g>`;
  const link=(y1,y2,on,c='')=>`<path class="on ${c}" data-on="${on}" d="M130 ${y1}C190 ${y1} 190 ${y2} 250 ${y2}" pathLength="1"/>`;
  return demo('sh fd','A recorded session with the blog aggregator','A real session on a throwaway database, output shortened','Replay',
  `<div class="sh-grid"><div class="sh-term">${lines.map(l=>l.startsWith('$ ')?`<p class="cmd">${esc(l.slice(2))}</p>`:`<p class="out">${esc(l)}</p>`).join('')}</div>
  <div class="fd-side"><div class="fd-heads" aria-hidden="true"><span>Users</span><span>Follows</span><span>Feeds</span></div><svg viewBox="0 0 380 200" role="img" aria-label="Ana follows Field notes and Night sky. Ben follows Night sky.">${link(44,44,2)}${link(44,156,3)}${link(156,156,5,'twice')}${node(12,22,'ana',1,'u')}${node(12,134,'ben',4,'u')}${node(250,22,'Field notes',2,'f')}${node(250,134,'Night sky',3,'f')}</svg>
  <p class="fd-say on" data-on="6"><b>Once is enough.</b> Ben already follows Night sky, so the database refuses the second one.</p></div></div>`)},
};

// A standard project page
const steps=l=>`<ol class="steps">${l.map(([t,d])=>`<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>`;
function projectMain(p,i){
 const kind=KIND[p.tags.split(' ')[0]],n=NOTES_ON[p.slug];
 const links=p.demo?ext(p.demo,'Open the live demo','btn primary')+ext(p.repo,'Source on GitHub'):ext(p.repo,'Source on GitHub','btn primary');
 const dd=[
  ['Language',esc(p.lang)],
  ['Built with',`<ul class="chips">${p.stack.map(s=>`<li class="chip">${esc(s)}</li>`).join('')}</ul>`],
  ['Last updated',`${esc(p.updated)} <span class="mono">· on GitHub</span>`],
  ...(p.credit?[['Credit',esc(p.credit)]]:[]),
  ['Links',[p.demo&&`<a href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>`,`<a href="${p.repo}" target="_blank" rel="noopener">Repository ↗</a>`].filter(Boolean).join(' &nbsp;·&nbsp; ')]
 ];
 return `<main id="main" class="wrap">
 <header class="p-hero">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">← All projects</a></nav>
  <p class="eyebrow c-violet">Project ${num(i)} · ${esc(kind)} · ${p.year}</p>
  <h1>${esc(p.name)}<span class="period">.</span></h1>
  <p class="lede">${esc(p.line)}</p>
  <div class="links">${links}</div>
 </header>
 ${DEMOS[p.slug]?DEMOS[p.slug]():cover(p)}
 <div class="p-body">
  <section class="prose reveal" aria-labelledby="about-h"><h2 class="label" id="about-h">About</h2>
   ${n.about.map(t=>`<p>${t}</p>`).join('\n   ')}
   <h2 class="label">How it works</h2>
   ${steps(n.how)}${n.ways?`
   <h2 class="label">${n.ways[0]}</h2>
   ${steps(n.ways[1])}`:''}
   <h2 class="label">One decision</h2>
   <h3>${n.decision[0]}</h3><p>${n.decision[1]}</p>
   <figure class="code"><figcaption class="bar"><span>${esc(n.code.file)}</span><span>${esc(n.code.note)}</span></figcaption><pre tabindex="0"><code>${esc(n.code.text)}</code></pre></figure>
   <h2 class="label">Where it stops</h2>
   <p>${n.limits}</p>
   <p class="aside">The rest of the code is <a href="${p.repo}" target="_blank" rel="noopener">on GitHub ↗</a></p>
  </section>
  <aside class="route-card reveal" aria-label="Project facts"><div class="log-head"><span>Route card</span><span>${num(i)} / ${TOTAL}</span></div>
   <dl>${dd.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
  </aside>
 </div>
 ${prevNext(i)}
</main>`;
}

// ContextAnvil: the flagship, with the allocator, the pipeline, the guarantees, the full stack and the route
const MILESTONES=[['M0','Scaffold'],['M1','Tokenizers & inputs'],['M2','Allocator & report'],['M3','Benchmarks'],['M4','Model scorers'],['M5','Caching & speed'],['M6','Integrations'],['M7','Tracing'],['M8','Demo API'],['M9','Demo web'],['M10','Deploy & release'],['M11','Docs & launch']];
const DONE=4,ELEV=[.9,.84,.75,.7,.61,.56,.48,.42,.34,.26,.17,.05];
const LAYERS=[
 {name:'Core library',why:'what pip install gets you',state:'use',chips:['Python 3.11–3.13','Pydantic v2','tiktoken','NumPy','PyYAML','Hugging Face tokenizers (extra)']},
 {name:'Tests & tooling',why:'how the guarantees are checked',state:'use',chips:['pytest','Hypothesis','pytest-benchmark','Ruff','Pyright (strict)','uv','pre-commit','GitHub Actions']},
 {name:'Routing',why:'optional, off by default',state:'use',chips:['Keyword rules','sentence-transformers (extra)','Transformers + PyTorch (extra)']},
 {name:'Benchmarks',why:'numbers, not claims',state:'use',chips:['BFCL tool calls','HotpotQA','Generated chats','LiteLLM','diskcache','PyArrow','Matplotlib']},
 {name:'Model scorers',why:'meaning, not just shared words',state:'next',chips:['sentence-transformers','Cross-encoder reranker','ONNX Runtime','LLMLingua-2','LLM summaries']},
 {name:'Optional extras',why:'caching, tracing, integrations',state:'plan',chips:['Disk cache','Redis','OpenTelemetry','LiteLLM','LangGraph']},
 {name:'Demo API',why:'the playground’s backend',state:'plan',chips:['FastAPI','uvicorn','Server-sent events','slowapi','Upstash Redis','DuckDB','Docker']},
 {name:'Demo web',why:'the playground itself',state:'plan',chips:['Next.js','TypeScript (strict)','Tailwind CSS','shadcn/ui','Motion','Recharts','TanStack Query','Zod','Vitest','Playwright']},
 {name:'Shipping',why:'releases, docs and hosting',state:'plan',chips:['PyPI trusted publishing','MkDocs Material','GitHub Pages','Vercel','Hugging Face Spaces','GHCR']},
];
const STATE={use:'In use',next:'Next up',plan:'Planned'};
function routeSvg(){
 const pt=i=>[(i+.5)*100,ELEV[i]*170],line=(a,b)=>ELEV.slice(a,b+1).map((_,k)=>{const[x,y]=pt(a+k);return`${k?'L':'M'}${x} ${y}`}).join('');
 return `<svg viewBox="0 0 1200 170" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="route-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent);stop-opacity:.13"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:0"/></linearGradient></defs>`+
  `<path class="area" d="${line(0,11)}L1150 170L50 170Z"/><path class="todo" d="${line(DONE,11)}"/><path class="done" d="${line(0,DONE)}"/></svg>`;
}
// The benchmark chart: numbers from the repo's own report (scripts/ca-playground/bench.cjs), drawn at 2,000 tokens and redrawn by src/ca-playground.js for the other budgets
const CAB=JSON.parse(fs.readFileSync(path.join(HERE,'..','content','ca-bench.json'),'utf8'));
const CAB_WAYS=[['contextanvil','ContextAnvil'],['full','Send everything'],['topk','Top-k by keywords'],['truncate','Truncate']];
const CAB_TESTS=[['tools','Tool selection','Pick the right tool and arguments, out of 10 to 200.','BFCL · 400 questions'],['docs','Documents','Answers that need two paragraphs, hidden among 20 to 100.','HotpotQA · 300 questions'],['chat','Long chats','Recall a fact from early in a 20 to 60 turn chat.','generated · 300 questions'],['mixed','Mixed requests','Needs a tool, a document, the chat, or nothing at all.','generated · 80 questions']];
const cabTest=([k,name,what,src])=>`<li class="cab-test" data-cab="${k}"><div class="k"><span>${name}</span><span>${src}</span></div><p>${what}</p>
    <ul>${CAB_WAYS.map(([w,label])=>{const d=CAB.suites[k][w],one=w==='full',r=one?d.right:d.right[0],t=one?d.tokens:d.tokens[0],f=one?d.failed:d.failed?.[0];return `<li data-way="${w}"${w==='contextanvil'?' class="us"':''}><span class="w">${label}</span><span class="bar" aria-hidden="true"><i style="width:${r}%"></i></span><b>${r}%${f?'*':''}</b><span class="t">${t.toLocaleString('en-US')} tokens</span></li>`}).join('')}</ul></li>`;
function caMain(){
 const p=P[0];
 return `<main id="main">
<section class="wrap p-hero ca-hero ng-hero has-topo" aria-labelledby="ca-title">
 <svg class="topo" data-seed="21" data-x="0.8" data-y="0.45" data-alt="2410" aria-hidden="true"></svg>
 <div>
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">← All projects</a></nav>
  <p class="eyebrow c-violet">Project 01 · Python library · 2026</p>
  <h1 id="ca-title">ContextAnvil<span class="period">.</span></h1>
  <p class="lede">A token-budgeted context assembler for LLM apps. When the system prompt, chat history, retrieved docs and tool schemas don’t all fit, it decides what goes in: <strong>ranked, compressed or dropped, never over the limit</strong>, with a report for every cut.</p>
  <div class="links"><a class="btn primary" href="#playground">Try the playground ↓</a>${ext(p.repo,'Source on GitHub')}<a class="btn" href="#results">Benchmarks ↓</a><a class="btn" href="#how">How it works ↓</a></div>
  <p class="status"><i aria-hidden="true"></i><span>Building v0.1 · <b>${DONE} of ${MILESTONES.length}</b> milestones done · <a href="#route">see the route</a></span></p>
 </div>
</section>

<section class="wrap proof" aria-label="Benchmark summary">
 <ul>
  <li><b>40–83%</b><span>fewer tokens than sending everything</span></li>
  <li><b>4 of 4</b><span>tests where it matches or beats sending everything</span></li>
  <li><b>0</b><span>prompts over the limit</span></li>
 </ul>
 <p>About 1,080 questions at a 2,000-token budget, answered by gpt-4o-mini in one run. On documents, a simpler method scored 2 points higher. <a class="ul" href="#results">See the full results ↓</a></p>
</section>

<section class="wrap cap" id="playground" aria-labelledby="cap-title" data-src="../../ca-playground.json?v=${VER['ca-playground.json']}">
 <div class="sec-head reveal"><h2 id="cap-title">The playground: <em>every decision, step by step.</em></h2>
  <p>This is the real allocator, ported line for line to JavaScript and checked against the library: <strong>the same decisions in all 1,136 test builds</strong>. The scores, token counts and cheaper versions come from running ContextAnvil itself on <span id="cap-src">the repo’s own example</span>.</p></div>
 <figure class="cap-box reveal" aria-labelledby="cap-title">
  <div class="cap-bar">
   <div class="scen" role="group" aria-label="Scenario"><button type="button" data-cap-scen="support" aria-pressed="true">Support bot</button><button type="button" data-cap-scen="travel" aria-pressed="false">Many-tools agent</button></div>
   <div class="scen" role="group" aria-label="Method"><button type="button" data-cap-mode="ca" aria-pressed="true">ContextAnvil</button><button type="button" data-cap-mode="trunc" aria-pressed="false">Plain truncation</button></div>
  </div>
  <label class="slider cap-slider"><span>Budget</span><input type="range" id="cap-budget" min="300" max="4000" step="10" value="1200"><output id="cap-budget-out" class="mono" for="cap-budget">1,200</output><small class="mono">tokens · <span id="cap-reserve">300</span> kept back for the answer</small></label>
  <div class="cap-meter" id="cap-meter" aria-hidden="true"></div>
  <ul class="cap-legend mono" id="cap-legend"></ul>
  <div class="cap-opts">
   <label class="chk"><input type="checkbox" id="cap-limits" checked> Section limits <small class="mono">min and max tokens per section, as in the example</small></label>
   <label class="chk" id="cap-sum-label"><input type="checkbox" id="cap-sum" checked> Summarize older turns <i class="tag plan">planned · M4</i></label>
   <div class="scen" role="group" aria-label="Ordering"><button type="button" data-cap-order="cache_friendly" aria-pressed="true">Cache-friendly</button><button type="button" data-cap-order="relevance" aria-pressed="false">Relevance</button></div>
  </div>
  <div class="cap-stages" role="group" aria-label="Pipeline stage">
   <button type="button" class="cap-step" id="cap-prev" aria-label="Previous stage">←</button>
   <ol>${['Normalize','Count','Score','Variants','Allocate','Order'].map((n,i)=>`<li><button type="button" data-cap-stage="${i}" aria-pressed="${i===5}"><span class="mono">${i+1}</span>${n}</button></li>`).join('')}</ol>
   <button type="button" class="cap-step" id="cap-next" aria-label="Next stage">→</button>
  </div>
  <p class="cap-note" id="cap-note" aria-live="polite">Loading the playground…</p>
  <div class="cap-cmp" id="cap-cmp" hidden></div>
  <div class="cap-body">
   <div class="cap-left">
    <div class="cap-filters" role="group" aria-label="Show"><button type="button" data-cap-filter="all" aria-pressed="true">All <b></b></button><button type="button" data-cap-filter="kept" aria-pressed="false">Kept <b></b></button><button type="button" data-cap-filter="compressed" aria-pressed="false">Compressed <b></b></button><button type="button" data-cap-filter="dropped" aria-pressed="false">Dropped <b></b></button><span class="mono cap-cols"><span class="st2">tokens</span><span class="st3">score</span><span class="st4">versions</span><span class="st5">decision</span></span></div>
    <div class="cap-table" id="cap-table"></div>
   </div>
   <div class="cap-right" id="cap-right">
    <div class="cap-tabs" role="tablist" aria-label="Details"><button type="button" role="tab" data-cap-tab="item" aria-selected="true">Item</button><button type="button" role="tab" data-cap-tab="prompt" aria-selected="false">Prompt</button><button type="button" role="tab" data-cap-tab="report" aria-selected="false">Report</button></div>
    <div class="cap-panel" id="cap-p-item"></div>
    <div class="cap-panel" id="cap-p-prompt" hidden></div>
    <div class="cap-panel" id="cap-p-report" hidden><div class="scen" role="group" aria-label="Report format"><button type="button" data-cap-rep="text" aria-pressed="true">summary()</button><button type="button" data-cap-rep="json" aria-pressed="false">to_json()</button></div><pre class="cap-rep" id="cap-rep-out"></pre></div>
   </div>
  </div>
  <figcaption class="mono"><span>Simulates the v0.1 design: ${DONE} of ${MILESTONES.length} milestones are built, and the older-turn summarizer arrives in M4. <a href="#route">See the route</a></span><a href="${P[0].repo}" target="_blank" rel="noopener">Source on GitHub ↗</a></figcaption>
 </figure>
</section>

<section class="wrap p-sec" id="problem" aria-labelledby="problem-h">
 <div class="sec-head reveal"><h2 id="problem-h">Too much context, <em>one hard limit.</em></h2>
  <p>An LLM app gathers more context than a model will take. Most apps then truncate, which cuts whatever happens to come last: often the one document or tool that mattered. ContextAnvil treats it as a <strong>budgeting problem</strong>. Every piece gets a usefulness score and a few cheaper versions, and the assembler picks the best mix that fits.</p></div>
 <ul class="cards c4">
  <li class="card reveal"><div class="k"><span>System prompt</span><span>pinned</span></div><h3>What’s required goes in.</h3><p>Pinned text is never dropped, and if it alone doesn’t fit, the build says so. A modular prompt can also have optional parts, which compete for space like the rest.</p></li>
  <li class="card reveal"><div class="k"><span>Chat history</span><span>recency</span></div><h3>Recent turns stay whole.</h3><p>Older turns move as one group: kept, summarized or dropped together. Tool calls stay paired with their results.</p></li>
  <li class="card reveal"><div class="k"><span>Retrieved docs</span><span>relevance</span></div><h3>Ranked, then trimmed.</h3><p>Scored against the query. Weaker documents are truncated head-and-tail or left out.</p></li>
  <li class="card reveal"><div class="k"><span>Tool schemas</span><span>retrieval</span></div><h3>Only the tools it needs.</h3><p>The relevant tools make it in, minified when space is tight: names, types and required fields kept.</p></li>
 </ul>
</section>

<section class="wrap p-sec" id="how" aria-labelledby="how-h">
 <div class="sec-head reveal"><h2 id="how-h">Six steps, <em>one budget.</em></h2>
  <p><code>build()</code> runs the same pipeline every time, and each stage is swappable: scorers, compressors and the ordering policy are all config. What comes back is the messages to send, the tools to send, and a report on every decision. An optional <strong>routing</strong> step, off by default, can give a small question a smaller prompt.</p></div>
 <div class="how">
  <ol class="cards stages">
   <li class="card reveal"><div class="k"><span>01</span><span>normalize</span></div><h3>Everything becomes an item.</h3><p>System prompt, chat, docs, tools and the query, in whatever shape they arrive.</p></li>
   <li class="card reveal"><div class="k"><span>02</span><span>count</span></div><h3>Exact token counts.</h3><p>The model’s own tokenizer, with per-message overhead. Unknown models get a cautious estimate and a warning.</p></li>
   <li class="card reveal"><div class="k"><span>03</span><span>score</span></div><h3>How useful is each piece?</h3><p>Recency for history, keyword overlap for docs, similarity for tools. Every score lands in [0, 1].</p></li>
   <li class="card reveal"><div class="k"><span>04</span><span>variants</span></div><h3>Cheaper versions.</h3><p>Full, truncated, minified, summarized or dropped, each with a token cost and a utility factor.</p></li>
   <li class="card reveal"><div class="k"><span>05</span><span>allocate</span></div><h3>The best mix that fits.</h3><p>A greedy multiple-choice knapsack: one variant per item, best utility per token first, within every section’s limits.</p></li>
   <li class="card reveal"><div class="k"><span>06</span><span>order</span></div><h3>Arranged to be read.</h3><p>A stable, cache-friendly order, with the strongest docs at the start and end of the docs block.</p></li>
  </ol>
  <figure class="code reveal"><figcaption class="bar"><span>quickstart.py</span><span>public API</span></figcaption><pre><code><span class="kw">from</span> contextanvil <span class="kw">import</span> Assembler, Budget, SectionLimit

asm = Assembler(
    model=<span class="st">"gpt-4o-mini"</span>,
    budget=Budget(
        total=<span class="nu">8000</span>,            <span class="cm"># max prompt tokens</span>
        reserve_output=<span class="nu">1000</span>,   <span class="cm"># room for the answer</span>
        sections={<span class="st">"tools"</span>: SectionLimit(max=<span class="nu">2000</span>)},
    ),
)

result = asm.build(
    query=question,
    system=system_prompt,
    history=messages,          <span class="cm"># OpenAI-format chat</span>
    docs=retrieved_chunks,
    tools=tool_schemas,
)

result.messages          <span class="cm"># ready to send</span>
result.tools             <span class="cm"># just the tools it needs</span>
result.report.summary()  <span class="cm"># every cut, and why</span></code></pre></figure>
 </div>
</section>

<section class="wrap p-sec" id="guarantees" aria-labelledby="g-h">
 <div class="sec-head reveal"><h2 id="g-h">What the tests <em>hold it to.</em></h2>
  <p>Each of these is a test that fails the build in CI, on Python 3.11, 3.12 and 3.13.</p></div>
 <ul class="cards c4">
  <li class="card reveal"><div class="k"><span>Budget</span><span>property tests</span></div><h3>Never over the limit.</h3><p>Hypothesis throws random items, scores and budgets at it: 100 examples per property in CI, 1,000 in the thorough run. The prompt always fits, or <code>BudgetInfeasibleError</code> says the pinned items alone can’t.</p></li>
  <li class="card reveal"><div class="k"><span>Pinned</span><span>property tests</span></div><h3>What’s pinned stays in.</h3><p>Required system text and the query are never dropped. Grouped items, like a tool call and its result, share one decision.</p></li>
  <li class="card reveal"><div class="k"><span>Determinism</span><span>property tests</span></div><h3>Same input, same prompt.</h3><p>Ties break by score, then by id, so a rebuild gives identical messages. Prompt caches stay warm and diffs stay readable.</p></li>
  <li class="card reveal"><div class="k"><span>Speed</span><span>perf tests</span></div><h3>Fast enough to ignore.</h3><p>Allocating 200 items stays under 5 ms. A full build with 50 docs, 80 tools and 40 messages stays under 30 ms.</p></li>
 </ul>
</section>

<section class="wrap p-sec" id="results" aria-labelledby="res-h">
 <div class="sec-head reveal"><h2 id="res-h">Measured, <em>not promised.</em></h2>
  <p>About 1,080 questions with known answers, each packed four ways and answered by the same model. At a 2,000-token budget ContextAnvil <strong>matches or beats sending everything on all four tests, with 40 to 83% fewer tokens</strong>. On documents, a much simpler method comes out slightly ahead. <a class="ul" href="../../posts/the-average-hid-100-failed-calls/">How the benchmark works</a></p></div>
 <figure class="cap-box cab reveal" id="cab" aria-labelledby="res-h">
  <div class="cap-bar"><span class="label" id="cab-l">Right answers, by prompt budget</span>
   <div class="scen" role="group" aria-label="Prompt budget in tokens">${CAB.budgets.map((b,i)=>`<button type="button" data-cab-b="${i}" aria-pressed="${!i}">${b.toLocaleString('en-US')}</button>`).join('')}</div></div>
  <ul class="cab-tests">
   ${CAB_TESTS.map(cabTest).join('\n   ')}
  </ul>
  <p class="cab-note" id="cab-note" aria-live="polite">* Failed on all 100 questions with 200 tools, because OpenAI accepts at most 128 per request, so this score covers the other 300. On those same 300, ContextAnvil scores 95% with 1,267 tokens.</p>
  <figcaption class="mono"><span>One run of one small model, ${CAB.model}, on Dec 23, 2026. Differences of 1 to 3 points can be luck.</span><a href="${P[0].repo}/blob/main/benchmarks/results/REPORT.md" target="_blank" rel="noopener">Full report on GitHub ↗</a></figcaption>
  <script type="application/json" id="cab-data">${JSON.stringify(CAB)}</script>
 </figure>
 <ul class="cards c3 cab-found">
  <li class="card reveal"><div class="k"><span>Finding</span><span>documents</span></div><h3>More text made it worse.</h3><p>Sending everything always included the answer, yet the model got 53% right. ContextAnvil’s prompts held it 97% of the time and got 61%, with 77% fewer tokens.</p></li>
  <li class="card reveal"><div class="k"><span>Finding</span><span>where it loses</span></div><h3>Order matters too.</h3><p>Top-k edges ahead on documents, 63% to 61%. Paragraph order explains most of it: ContextAnvil puts the best ones at the start and end. The same paragraphs, best first, score 64%, and that order is planned for M4.</p></li>
  <li class="card reveal"><div class="k"><span>Finding</span><span>budget</span></div><h3>The limit held.</h3><p>No prompt in the run went over budget, by its own count or OpenAI’s. For text the two counts match exactly. For tools it counts high, which is safe but leaves some room unused.</p></li>
 </ul>
</section>

<section class="wrap p-sec" id="stack" aria-labelledby="stack-h">
 <div class="sec-head reveal"><h2 id="stack-h">The full <em>stack.</em></h2>
  <p>Layer by layer: what’s in use today, what’s next, and what the rest of the route adds. <strong>In use</strong> means built and tested; dashed chips are planned.</p></div>
 <ul class="layers">
  ${LAYERS.map(l=>`<li class="reveal${l.state==='plan'?' planned':''}"><div><h3>${esc(l.name)}</h3><span class="why">${esc(l.why)}</span></div><ul class="chips">${l.chips.map(c=>`<li class="chip">${esc(c)}</li>`).join('')}</ul><span class="state ${l.state}">${STATE[l.state]}</span></li>`).join('\n  ')}
 </ul>
 <figure class="arch reveal" aria-labelledby="arch-h">
  <figcaption><span class="label" id="arch-h" style="margin:0">The live demo, as planned</span><span class="state plan">Planned · M8–M10</span></figcaption>
  <div class="flow">
   <div class="node"><b>Next.js app</b><span>on Vercel</span><span>playground · benchmarks · how it works</span></div>
   <div class="arrow" aria-hidden="true"></div>
   <div class="node"><b>FastAPI demo API</b><span>Docker on Hugging Face Spaces</span><span>/assemble · /answers · live answers over SSE</span></div>
   <div class="arrow" aria-hidden="true"></div>
   <div class="node"><b>Behind the API</b><ul><li>contextanvil, from PyPI</li><li>4 scenarios in YAML</li><li>Precomputed answers</li><li>LiteLLM → a small model</li><li>Upstash Redis: rate limits</li><li>A daily spend cap</li></ul></div>
  </div>
 </figure>
</section>

<section class="wrap p-sec" id="route" aria-labelledby="route-h">
 <div class="sec-head reveal"><h2 id="route-h">The route <em>to v0.1.</em></h2>
  <p>Twelve milestones, each with acceptance criteria and a stop for review. The first four are done and model-based scorers are in progress. <strong>Never cut:</strong> the property tests, the benchmarks, and the playground’s core interaction.</p></div>
 <div class="route reveal">
  ${routeSvg()}
  <ol>
   ${MILESTONES.map(([m,n],i)=>`<li class="${i<DONE?'done':i===DONE?'now':''}${i===MILESTONES.length-1?' summit':''}" style="--y:${ELEV[i]}"><span class="pt" aria-hidden="true">${i===DONE?'<span class="tag"><i></i>In progress</span>':''}</span><span class="m">${m}</span><span class="nm">${esc(n)}</span><span class="sr-only">${i<DONE?'(done)':i===DONE?'(in progress)':'(planned)'}</span></li>`).join('\n   ')}
  </ol>
 </div>
</section>

<section class="wrap p-sec" id="decisions" aria-labelledby="dec-h">
 <div class="sec-head reveal"><h2 id="dec-h">Design <em>decisions.</em></h2>
  <p>The calls that shaped the library, and why I made them.</p></div>
 <ul class="decisions">
  <li class="reveal"><h3>Greedy, checked against exact.</h3><p>The allocator is greedy: best utility per token first. An exact solver stays in the test suite to measure the gap, and greedy has to reach 85% of optimal on small inputs. If it ever doesn’t, the gap gets reported, not hidden.</p></li>
  <li class="reveal"><h3>Fail soft, and say so.</h3><p>Every model-based scorer gets a timeout, 2 seconds by default. On a timeout or an error it falls back to a lighter scorer and adds a warning to the report. The caller never gets an exception from a scorer.</p></li>
  <li class="reveal"><h3>Order for the cache, and the reader.</h3><p>System prompt, then tools sorted by name, then history and docs: a stable prefix keeps provider prompt caches warm. Inside the docs block the best documents go first and last, so they don’t get lost in the middle.</p></li>
  <li class="reveal"><h3>A report you can read.</h3><p>Every build returns a JSON report: a decision and a reason for every item, tokens before and after, per-section totals and stage timings. The demo renders it as-is.</p></li>
 </ul>
 <ul class="nots reveal"><li class="label">Not in scope</li><li>Retrieval: the app finds documents</li><li>Running tools</li><li>A hosted service</li><li>Training models</li></ul>
</section>

<div class="wrap">${prevNext(0)}</div>
</main>`;
}

// NeuroGrad: a backprop stepper, the playground, two engines, how it runs, benchmarks, tests, releases.
// Facts and numbers come from the NeuroGrad repo: README, CHANGELOG, bench/results/results.csv (v1.0.0, Dec 2026).
const NG_BENCH={ // one-thread training step, median µs; params 47 → 1,055,747 (h = 4, 16, 64, 256, 1024)
 params:[47,371,4547,67331,1055747],hidden:[4,16,64,256,1024],
 batches:{
  1:{tensor:[139.4,141.4,153.8,365.7,4472.4],torch:[158.5,164.0,171.3,287.1,1363.0],scalar:[199.8,1417.8,71499.8,840896.5,null]},
  32:{tensor:[149.9,169.2,235.6,750.1,9136.4],torch:[171.9,186.1,224.4,493.2,5101.8],scalar:[5210.1,181738.7,2942703.4,null,null]},
  256:{tensor:[209.5,321.1,673.9,3811.2,35901.9],torch:[205.1,244.0,424.0,2343.7,28188.9],scalar:[212802.7,2021186.1,null,null,null]},
 }};
const NG_SERIES=[['tensor','NeuroGrad tensor'],['torch','PyTorch'],['scalar','NeuroGrad scalar']];
const usFmt=v=>v==null?'–':v<1000?`${Math.round(v)} µs`:v<1e6?`${(v/1000).toFixed(v<1e4?2:1)} ms`:`${(v/1e6).toFixed(2)} s`;
const NG_RELEASES=[
 ['1.0.0','Dec 7, 2026','Benchmarks against PyTorch, with a write-up of every number. README recordings, this changelog and an MIT license. A fix for Training mode at half-width windows.'],
 ['0.4.0','Dec 7, 2026','The gradient health panel, the “break it” presets with one-click fixes, and the optimizer race.'],
 ['0.3.0','Dec 7, 2026','The NumPy tensor engine, tensor networks with Xavier and He initialization, diagnostics, and Training mode.'],
 ['0.2.0','Dec 6, 2026','The playground: Expression mode, the safe formula parser, and the backward-pass tracer.'],
 ['0.1.0','Dec 6, 2026','The scalar engine, MLPs, losses, SGD and Adam, seeded datasets, and tests against PyTorch.'],
];
function ngMain(){
 const p=P[1],gh=p.repo,raw='../../images/projects/neurograd/';
 const gif=(f,alt,cap)=>`<figure class="reel-item reveal"><div class="reel-shot"><img src="${raw}${f}.gif" alt="${esc(alt)}" width="960" height="600" loading="lazy" decoding="async"></div><figcaption>${cap}</figcaption></figure>`;
 const b=NG_BENCH,rows=Object.entries(b.batches).flatMap(([bt,s])=>b.params.map((pp,i)=>`<tr><td>${bt}</td><td>${pp.toLocaleString('en-US')}</td><td>${b.hidden[i]}</td>${NG_SERIES.map(([k])=>`<td>${usFmt(s[k][i])}</td>`).join('')}</tr>`)).join('');
 return `<main id="main">
<section class="wrap p-hero ca-hero ng-hero has-topo" aria-labelledby="ng-title">
 <svg class="topo" data-seed="34" data-x="0.78" data-y="0.5" data-alt="2380" aria-hidden="true"></svg>
 <div>
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">← All projects</a></nav>
  <p class="eyebrow c-violet">Project 02 · Machine learning · 2026</p>
  <h1 id="ng-title">NeuroGrad<span class="period">.</span></h1>
  <p class="lede">An autograd engine and neural network library, written from scratch in Python, with a playground that runs the real engine in your browser. <strong>Watch backpropagation happen, one node at a time.</strong></p>
  <div class="links">${ext(p.demo,'Open the playground','btn primary')}${ext(gh,'Source on GitHub')}</div>
  <p class="status"><i aria-hidden="true"></i><span><b>v1.0.0</b> · Dec 2026 · MIT · <a href="#tests">checked against PyTorch to 1e-9</a></span></p>
 </div>
 <figure class="demo ng-demo reveal" id="ng-demo" aria-labelledby="ng-demo-title">
  <div class="demo-head"><span class="live"><i></i>Try it</span><span class="mono">a sketch of Expression mode</span></div>
  <div class="ng-top"><p class="demo-title" id="ng-demo-title">Step backward through the graph.</p>
  <div class="scen" role="group" aria-label="Example"><button type="button" data-ng="neuron" aria-pressed="true">One neuron</button><button type="button" data-ng="reuse" aria-pressed="false">A value used twice</button></div></div>
  <div class="ng-body">
  <div class="ng-left"><p class="ng-expr mono" id="ng-expr"></p>
  <div class="ng-graph" id="ng-graph"></div></div>
  <div class="ng-side">
  <div class="ng-controls">
   <button type="button" class="ng-btn" id="ng-back" aria-label="Step back">←</button>
   <button type="button" class="ng-btn primary" id="ng-next">Step →</button>
   <button type="button" class="ng-btn" id="ng-play" aria-label="Play">▶</button>
   <button type="button" class="ng-btn" id="ng-reset" aria-label="Start over">↺</button>
   <span class="mono" id="ng-count"></span>
  </div>
  <div class="ng-step" id="ng-step" aria-live="polite"></div>
  <figcaption class="mono"><span>Keys: ← → and Space</span><a href="${p.demo}" target="_blank" rel="noopener">The real one runs the Python engine ↗</a></figcaption>
  </div>
  </div>
 </figure>
</section>

<section class="wrap p-sec" id="playground" aria-labelledby="pg-h">
 <div class="sec-head reveal"><h2 id="pg-h">A playground, <em>not a slideshow.</em></h2>
  <p>Everything on screen is computed by the Python package itself, compiled to WebAssembly with Pyodide and running in your browser. <strong>It’s the same package you can pip install</strong>, not a JavaScript copy of it.</p></div>
 <ul class="cards c4">
  <li class="card reveal"><div class="k"><span>Expression mode</span><span>scalar engine</span></div><h3>See the chain rule.</h3><p>Type a formula and get its graph. Step back through it and every gradient fills in with its arithmetic, flagged when it accumulates. Six worked examples, from one neuron to attention.</p></li>
  <li class="card reveal"><div class="k"><span>Training mode</span><span>tensor engine</span></div><h3>Watch it learn.</h3><p>Train a small network on spirals, moons, circles or XOR. The decision boundary redraws as it learns. Dataset, layers, activation, initialization, loss and optimizer are all settings.</p></li>
  <li class="card reveal"><div class="k"><span>Gradient health</span><span>diagnostics</span></div><h3>Break it, then fix it.</h3><p>Each layer’s gradient norm on a log scale, with dead and saturated units. Presets cause exploding or vanishing gradients and dead ReLUs. Each warning comes with a one-click fix.</p></li>
  <li class="card reveal"><div class="k"><span>Optimizer race</span><span>side by side</span></div><h3>SGD, Momentum, Adam.</h3><p>Three copies of one network, same weights, same data. At the suggested learning rates Adam reaches 95% accuracy in about 140 steps, Momentum in about 200, SGD in about 600.</p></li>
 </ul>
 <div class="reel">
  ${gif('expression-backward','Stepping through the backward pass of a single neuron: each step highlights one node and shows the chain-rule arithmetic that fills in its gradient','<b>Expression mode.</b> One neuron, one node per step.')}
  ${gif('training-spiral','Training on the 3-class spiral: the decision boundary forms over the first hundred steps while the loss falls and accuracy climbs past 95%','<b>Training mode.</b> The 3-class spiral, past 95% in seconds.')}
  ${gif('fix-exploding','The Exploding gradients preset: a warning card appears, one giant training step kills every ReLU, and the suggested fix gets training to 95%','<b>Gradient health.</b> Exploding gradients, then the fix.')}
 </div>
</section>

<section class="wrap p-sec" id="engines" aria-labelledby="eng-h">
 <div class="sec-head reveal"><h2 id="eng-h">Two engines, <em>two jobs.</em></h2>
  <p>The scalar engine makes one node per number, which is what makes its graph worth looking at. The tensor engine works on whole NumPy arrays and is fast enough to train live in the browser. <strong>The optimizers are written once and work with both.</strong></p></div>
 <div class="how">
  <ul class="cards stages">
   <li class="card reveal"><div class="k"><span>Value</span><span>pure Python</span></div><h3>One node per number.</h3><p><code>+ - * / **</code>, <code>tanh</code>, <code>exp</code>, <code>log</code>, <code>relu</code>, <code>sigmoid</code>. The backward pass is iterative, so very deep graphs don’t hit Python’s recursion limit. Standard library only.</p></li>
   <li class="card reveal"><div class="k"><span>Tensor</span><span>NumPy</span></div><h3>Whole arrays at once.</h3><p>Broadcasting, <code>@</code>, reductions over axes, indexing, <code>softmax</code> and <code>cross_entropy</code> via log-sum-exp, stable for logits in the thousands.</p></li>
   <li class="card reveal"><div class="k"><span>Networks</span><span>both engines</span></div><h3>Layers and MLPs.</h3><p><code>Linear</code>, <code>Sequential</code> and a seeded <code>MLP</code>, with PyTorch-default, Xavier and He initialization, plus two deliberately broken ones for showing failures.</p></li>
   <li class="card reveal"><div class="k"><span>Training</span><span>both engines</span></div><h3>Optimizers and checks.</h3><p>SGD with momentum, Adam and AdamW, gradient clipping, and diagnostics: per-layer gradient norms, dead and saturated units, and warnings.</p></li>
  </ul>
  <figure class="code reveal"><figcaption class="bar"><span>quickstart.py</span><span>pip install git+…/NeuroGrad</span></figcaption><pre><code><span class="kw">from</span> neurograd <span class="kw">import</span> Value

a, b = Value(<span class="nu">2.0</span>), Value(<span class="nu">3.0</span>)
c = a * b + a      <span class="cm"># a is used twice</span>
c.backward()
a.grad             <span class="cm"># 4.0  (b + 1)</span>
b.grad             <span class="cm"># 2.0  (a)</span>

<span class="kw">from</span> neurograd.tensor <span class="kw">import</span> Tensor
<span class="kw">from</span> neurograd.tensor <span class="kw">import</span> functional <span class="kw">as</span> F

<span class="cm"># scores for 3 candidate tokens; token 0 is right</span>
logits = Tensor([[<span class="nu">2.0</span>, <span class="nu">1.0</span>, <span class="nu">0.1</span>]], requires_grad=<span class="kw">True</span>)
loss = F.cross_entropy(logits, [<span class="nu">0</span>])
loss.backward()
loss.item()        <span class="cm"># 0.417</span>
logits.grad        <span class="cm"># [[-0.341  0.242  0.099]]</span>
                   <span class="cm"># = probability − target</span></code></pre></figure>
 </div>
 <p class="ng-note reveal">Not on PyPI: a different package called <code>neurograd</code> lives there, so install from GitHub with <code>pip install git+https://github.com/binaryCoder-101/NeuroGrad.git</code>.</p>
</section>

<section class="wrap p-sec" id="how" aria-labelledby="how-h">
 <div class="sec-head reveal"><h2 id="how-h">The whole app is <em>static files.</em></h2>
  <p>The page installs the <code>neurograd</code> wheel into Pyodide inside a web worker. <strong>All the math is in Python</strong>: one module takes JSON in and gives JSON back, and the interface only draws what it receives. Nothing you type leaves your browser.</p></div>
 <figure class="arch reveal" aria-labelledby="ng-arch-h">
  <figcaption><span class="label" id="ng-arch-h" style="margin:0">Inside the browser tab</span><span class="mono">Static files on Netlify · no backend, no database</span></figcaption>
  <div class="flow">
   <div class="node"><b>Svelte interface</b><span>graph view · decision boundary</span><span>loss curves · controls</span></div>
   <div class="arrow" aria-hidden="true"></div>
   <div class="node"><b>JSON</b><span>neurograd.web_api</span><span>the only entry point the UI calls</span></div>
   <div class="arrow" aria-hidden="true"></div>
   <div class="node"><b>Web worker</b><ul><li>Pyodide: Python in WASM</li><li>The neurograd wheel</li><li>NumPy, on first use</li><li>The same code as pip</li></ul></div>
  </div>
 </figure>
 <ul class="cards c4 ng-gap">
  <li class="card reveal"><div class="k"><span>Safety</span><span>parser</span></div><h3>Parsed, never run.</h3><p>Formulas go through Python’s <code>ast</code> against an allow-list: numbers, names, five operators, five functions. Anything else is rejected with its line and column. <code>eval</code> is never used.</p></li>
  <li class="card reveal"><div class="k"><span>Stepping</span><span>tracer</span></div><h3>Backprop as data.</h3><p>The tracer records every step: the local derivative, its formula, each gradient before and after. That’s what lets the interface step backward as well as forward.</p></li>
  <li class="card reveal"><div class="k"><span>Start-up</span><span>lazy NumPy</span></div><h3>Only what’s needed.</h3><p>The scalar engine uses only the standard library, so Expression mode starts without NumPy. A test checks that importing the web API never pulls it in.</p></li>
  <li class="card reveal"><div class="k"><span>Training</span><span>~30 ms batches</span></div><h3>Never blocks the page.</h3><p>The interface asks the worker for a batch of steps sized to take about 30 ms, then redraws the boundary between batches.</p></li>
 </ul>
</section>

<section class="wrap p-sec" id="bench" aria-labelledby="bench-h">
 <div class="sec-head reveal"><h2 id="bench-h">Where the time <em>goes.</em></h2>
  <p>One training step of a <code>2 → h → h → 3</code> tanh network, timed against PyTorch on one CPU thread in <code>float64</code>, median of 30 runs. Every engine starts from the same weights, and the losses must match to <code>1e-9</code> before anything is timed.</p></div>
 <figure class="bench reveal" id="ng-bench" aria-labelledby="bench-cap">
  <div class="bench-bar">
   <div class="scen" role="group" aria-label="Batch size"><button type="button" data-batch="1" aria-pressed="false">Batch 1</button><button type="button" data-batch="32" aria-pressed="true">Batch 32</button><button type="button" data-batch="256" aria-pressed="false">Batch 256</button></div>
   <ul class="bench-legend">${NG_SERIES.map(([k,n])=>`<li><i class="sw ${k}"></i>${n}</li>`).join('')}</ul>
  </div>
  <div class="bench-plot"><svg id="ng-bench-svg" role="img" aria-labelledby="bench-cap"></svg><div class="bench-tip" id="ng-bench-tip" hidden></div></div>
  <figcaption class="mono" id="bench-cap">Time per training step, log scale, against model size (parameters, log scale). Lower is faster. Intel i7-13700HX, Python 3.10, NumPy 2.2, PyTorch 2.14 CPU.</figcaption>
  <details class="bench-table"><summary>Show the numbers</summary>
   <div class="tbl"><table><thead><tr><th>Batch</th><th>Parameters</th><th>h</th>${NG_SERIES.map(([,n])=>`<th>${n}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
  </details>
  <script type="application/json" id="ng-bench-data">${JSON.stringify(NG_BENCH)}</script>
 </figure>
 <ul class="cards c3">
  <li class="card reveal"><div class="k"><span>47 parameters</span><span>batch 1</span></div><h3>139 µs against 158 µs.</h3><p>On a tiny network the tensor engine edges out PyTorch. The arithmetic takes under a microsecond; the rest is the fixed cost of each operation, and NeuroGrad’s bookkeeping is lighter.</p></li>
  <li class="card reveal"><div class="k"><span>1M parameters</span><span>batch 1</span></div><h3>PyTorch, 3.3× faster.</h3><p>Once arrays are big, PyTorch pulls ahead through memory handling, updating weights in place, rather than faster math. Its matrix multiply is no faster than NumPy’s on one thread.</p></li>
  <li class="card reveal"><div class="k"><span>Scalar engine</span><span>garbage collector</span></div><h3>Over 80% in the GC.</h3><p>One Python object per number is fine for 47 parameters and thousands of times slower for large ones. On big graphs most of that time went to Python’s garbage collector.</p></li>
 </ul>
 <p class="ng-note reveal">Every number, the fairness rules and what it has to do with how LLMs generate text: <a href="${gh}/blob/main/docs/bench/README.md" target="_blank" rel="noopener">“Where the time goes in a tiny network” ↗</a></p>
</section>

<section class="wrap p-sec" id="tests" aria-labelledby="tests-h">
 <div class="sec-head reveal"><h2 id="tests-h">Checked against <em>PyTorch.</em></h2>
  <p>Every operation, loss and optimizer in both engines matches PyTorch in <code>float64</code> to within <code>1e-9</code>, and the operations are also checked against finite differences. CI runs the Python tests, lint, and the web type-check and build on every push.</p></div>
 <ul class="cards c4">
  <li class="card reveal"><div class="k"><span>Operations</span><span>value + gradient</span></div><h3>No gradient can hide.</h3><p>Each tensor output element is weighted differently, so a misrouted gradient shows up. Broadcasting is tested across shape pairs in both orders, and the scalar engine on a 5,000-step chain.</p></li>
  <li class="card reveal"><div class="k"><span>Optimizers</span><span>vs torch.optim</span></div><h3>Ten steps, same result.</h3><p>SGD, momentum, Adam and AdamW match <code>torch.optim</code> after 10 steps, on floats, NumPy arrays and a small network. So do gradient clipping and every loss.</p></li>
  <li class="card reveal"><div class="k"><span>Playground</span><span>promises</span></div><h3>The fixes really fix.</h3><p>Every “break it” preset triggers its warning, and its one-click fix clears it, on more than one seed. In the default race Adam beats Momentum, and Momentum beats SGD.</p></li>
  <li class="card reveal"><div class="k"><span>Interface</span><span>JSON API</span></div><h3>Tested like the browser.</h3><p>Training is driven through the same JSON calls the page makes. The formula parser is fed unsafe and malformed input, and the tracer is checked against <code>backward()</code>.</p></li>
 </ul>
</section>

<section class="wrap p-sec" id="releases" aria-labelledby="rel-h">
 <div class="sec-head reveal"><h2 id="rel-h">Release <em>notes.</em></h2>
  <p>From a scalar engine to a tested, benchmarked 1.0. The full changelog is <a class="ul" href="${gh}/blob/main/CHANGELOG.md" target="_blank" rel="noopener">on GitHub ↗</a></p></div>
 <ol class="releases">
  ${NG_RELEASES.map(([v,d,t],i)=>`<li class="reveal${i?'':' latest'}"><span class="v">v${v}</span><span class="d mono">${d}</span><p>${esc(t)}</p></li>`).join('\n  ')}
 </ol>
</section>

<section class="wrap p-sec" id="scope" aria-labelledby="scope-h">
 <div class="sec-head reveal"><h2 id="scope-h">Scope and <em>credit.</em></h2>
  <p>A small engine you can read end to end, and honest about where the big frameworks win.</p></div>
 <ul class="decisions">
  <li class="reveal"><h3>Not a framework.</h3><p>No GPU, no transformers, no <code>float32</code>. The benchmarks say plainly where PyTorch is faster, and why.</p></li>
  <li class="reveal"><h3>Built on micrograd.</h3><p>I built it while working through Andrej Karpathy’s <a class="ul" href="https://karpathy.ai/zero-to-hero.html" target="_blank" rel="noopener">Neural Networks: Zero to Hero</a>, on the design of his <a class="ul" href="https://github.com/karpathy/micrograd" target="_blank" rel="noopener">micrograd</a>. The tensor engine, tests, formula parser, backward-pass tracer and playground are new work on top of that foundation.</p></li>
 </ul>
 <ul class="nots reveal"><li class="label">Not in scope</li><li>GPUs</li><li>Transformers</li><li>float32</li><li>A server: nothing leaves your browser</li></ul>
</section>

<div class="wrap">${prevNext(1)}</div>
</main>`;
}

// Inquira: one answer shape, how a question flows, the terminal app, failures, and limits.
// Facts come from the Inquira repo: README, main.py, tui.py, pyproject.toml (v0.1.0, Oct 2026).
const IQ_VIDEO='https://youtu.be/Nw1y7b9PL40';
function iqMain(){
 const p=P[2],gh=p.repo,img='../../images/projects/inquira/';
 return `<main id="main">
<section class="wrap p-hero ca-hero has-topo" aria-labelledby="iq-title">
 <svg class="topo" data-seed="61" data-x="0.8" data-y="0.45" data-alt="2240" aria-hidden="true"></svg>
 <div>
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">← All projects</a></nav>
  <p class="eyebrow c-violet">Project 03 · AI &amp; LLMs · 2026</p>
  <h1 id="iq-title">Inquira<span class="period">.</span></h1>
  <p class="lede">A question-answering assistant for the terminal, built on LangChain. <strong>Every answer comes back in the same validated shape</strong>: the answer, a confidence level, the reasoning, follow-up questions, and whether it needs sources.</p>
  <div class="links">${ext(IQ_VIDEO,'Watch the demo','btn primary')}${ext(gh,'Source on GitHub')}</div>
  <p class="status"><i aria-hidden="true"></i><span><b>v0.1.0</b> · Oct 2026 · OpenAI and Anthropic · <a href="#shape">see the schema</a></span></p>
 </div>
 <figure class="demo iq-demo reveal" id="iq-demo" aria-labelledby="iq-demo-title">
  <div class="demo-head"><span class="live"><i></i>Try it</span><span class="mono">the README’s example answer</span></div>
  <p class="demo-title" id="iq-demo-title">One answer, two ways to read it.</p>
  <div class="iq-bar">
   <div class="scen" role="group" aria-label="Case"><button type="button" data-iq-case="ok" aria-pressed="true">Answer</button><button type="button" data-iq-case="fail" aria-pressed="false">The call fails</button></div>
   <div class="scen" role="group" aria-label="Output"><button type="button" data-iq-view="text" aria-pressed="true">Text</button><button type="button" data-iq-view="json" aria-pressed="false">/json</button></div>
  </div>
  <div class="term" id="iq-term" aria-live="polite"></div>
  <figcaption class="mono"><span id="iq-note"></span></figcaption>
 </figure>
</section>

<section class="wrap p-sec" id="shape" aria-labelledby="shape-h">
 <div class="sec-head reveal"><h2 id="shape-h">Every answer has <em>the same shape.</em></h2>
  <p>The model isn’t asked for free text. LangChain’s <code>with_structured_output</code> binds it to a Pydantic model, so each reply is parsed and validated into a <code>QAResponse</code>. <strong>The terminal view, the JSON view and the error path all use that one object.</strong></p></div>
 <div class="how">
  <ul class="cards stages">
   <li class="card reveal"><div class="k"><span>answer</span><span>str</span></div><h3>The answer itself.</h3><p>Short and direct. The system prompt asks for accurate, concise answers.</p></li>
   <li class="card reveal"><div class="k"><span>confidence</span><span>str</span></div><h3>High, medium or low.</h3><p>The prompt tells the model to say <code>low</code> when it’s unsure. The terminal shows it as a green, yellow or red badge.</p></li>
   <li class="card reveal"><div class="k"><span>reasoning</span><span>str</span></div><h3>Why it said that.</h3><p>A line of justification under every answer, so you can judge it rather than just trust it.</p></li>
   <li class="card reveal"><div class="k"><span>follow_up_questions</span><span>list[str]</span></div><h3>Where to go next.</h3><p>Related questions to ask, listed under the answer. Empty by default.</p></li>
   <li class="card reveal"><div class="k"><span>sources_needed</span><span>bool</span></div><h3>Check this elsewhere?</h3><p>The model flags answers that need outside sources or citations. Inquira doesn’t fetch any; it tells you.</p></li>
  </ul>
  <figure class="code reveal"><figcaption class="bar"><span>main.py</span><span>the chain</span></figcaption><pre><code><span class="kw">class</span> QAResponse(BaseModel):
    answer: str
    confidence: str          <span class="cm"># high, medium, low</span>
    reasoning: str
    follow_up_questions: List[str] = []
    sources_needed: bool = <span class="kw">False</span>

<span class="cm"># OpenAI or Anthropic, chosen at runtime</span>
llm = ChatOpenAI(model=<span class="st">"gpt-4o-mini"</span>, temperature=<span class="nu">0.3</span>)

model = llm.with_structured_output(QAResponse)
chain = prompt | model

<span class="kw">@traceable</span>(name=<span class="st">"ask_question"</span>)
<span class="kw">def</span> ask(self, question):
    <span class="kw">return</span> self.chain.invoke({<span class="st">"question"</span>: question})</code></pre></figure>
 </div>
</section>

<section class="wrap p-sec" id="how" aria-labelledby="how-h">
 <div class="sec-head reveal"><h2 id="how-h">From question <em>to answer.</em></h2>
  <p>Six steps, the same whether the question comes from the interactive prompt, a command-line argument or a batch. <strong>Switching provider, model or temperature mid-session rebuilds the chain</strong>, so the next question uses the new settings.</p></div>
 <ol class="cards c3 iq-steps">
  <li class="card reveal"><div class="k"><span>01</span><span>input</span></div><h3>A question.</h3><p>Typed at the <code>Ask Inquira ❯</code> prompt, passed as an argument, or several at once with <code>-b</code>.</p></li>
  <li class="card reveal"><div class="k"><span>02</span><span>settings</span></div><h3>Provider and model.</h3><p>Command-line flags first, then slash commands, then <code>.env</code> defaults: OpenAI <code>gpt-4o-mini</code> at temperature 0.3.</p></li>
  <li class="card reveal"><div class="k"><span>03</span><span>LangChain</span></div><h3>Prompt, then model.</h3><p>A system prompt with five rules and the question go to the chosen chat model. Batches run in parallel with <code>chain.batch</code>.</p></li>
  <li class="card reveal"><div class="k"><span>04</span><span>Pydantic</span></div><h3>Validated.</h3><p>The reply is parsed into a <code>QAResponse</code>. If the call fails, a fallback answer in the same shape takes its place.</p></li>
  <li class="card reveal"><div class="k"><span>05</span><span>LangSmith</span></div><h3>Traced.</h3><p>With a LangSmith key set, every question, batch and demo run is logged to the <code>Inquira</code> project for debugging.</p></li>
  <li class="card reveal"><div class="k"><span>06</span><span>Rich</span></div><h3>Shown.</h3><p>A question panel and an answer card with the confidence badge, or the raw object as highlighted JSON.</p></li>
 </ol>
</section>

<section class="wrap p-sec" id="terminal" aria-labelledby="term-h">
 <div class="sec-head reveal"><h2 id="term-h">A terminal app <em>that’s nice to use.</em></h2>
  <p>The interface is built with Rich: a gradient logo, the session’s settings at a glance, styled answer cards, and spinners while the model thinks. <strong>Every setting can be changed without leaving the session.</strong></p></div>
 <div class="iq-shots">
  <figure class="reel-item reveal"><div class="reel-shot"><img src="${img}inquira-banner.png" alt="Inquira starting up in a terminal: a gradient INQUIRA logo, the provider, model, temperature and LangSmith status, and the list of slash commands" width="1024" height="591" loading="lazy" decoding="async"></div><figcaption><b>Starting a session.</b> Settings, tracing status and commands up front.</figcaption></figure>
  <figure class="reel-item reveal"><div class="reel-shot"><img src="${img}inquira-menu.png" alt="Inquira's quick actions menu: eight numbered actions such as switching provider or model, with arrow-key selection" width="1024" height="496" loading="lazy" decoding="async"></div><figcaption><b>The actions menu.</b> Press Enter on an empty line, then pick with the arrow keys.</figcaption></figure>
 </div>
 <ul class="cards c4 ng-gap">
  <li class="card reveal"><div class="k"><span>Commands</span><span>slash</span></div><h3>Change anything live.</h3><p><code>/provider</code>, <code>/model</code>, <code>/temp</code>, <code>/json</code> and <code>/info</code>. Without an argument, each opens a picker.</p></li>
  <li class="card reveal"><div class="k"><span>Menu</span><span>keyboard</span></div><h3>No typing needed.</h3><p>Arrow keys or <code>j</code>/<code>k</code> to move, number keys to jump, Enter to choose, Esc to back out.</p></li>
  <li class="card reveal"><div class="k"><span>History</span><span>readline</span></div><h3>Your past questions.</h3><p>Up and down arrows browse earlier questions, Tab completes from them, and history is kept between sessions.</p></li>
  <li class="card reveal"><div class="k"><span>Scripts</span><span>flags</span></div><h3>Or skip the session.</h3><p>Ask one question from the command line, run a batch, or add <code>--json</code> to get output a script can read.</p></li>
 </ul>
 <figure class="code iq-cmds reveal"><figcaption class="bar"><span>terminal</span><span>uv run main.py</span></figcaption><pre><code><span class="cm"># interactive session (the default)</span>
uv run main.py

<span class="cm"># one question, any provider and model</span>
uv run main.py -p anthropic <span class="st">"What is LangChain?"</span>

<span class="cm"># several questions in parallel, as JSON</span>
uv run main.py -b <span class="st">"What is Docker?"</span> <span class="st">"What is Kubernetes?"</span> --json

<span class="cm"># the built-in demos: qa, batch, error, or all</span>
uv run main.py --demo</code></pre></figure>
</section>

<section class="wrap p-sec" id="scope" aria-labelledby="scope-h">
 <div class="sec-head reveal"><h2 id="scope-h">Failures and <em>limits.</em></h2>
  <p>A small project for learning structured output, providers and tracing in LangChain, and honest about what it doesn’t do.</p></div>
 <ul class="decisions">
  <li class="reveal"><h3>Failures keep the shape.</h3><p>If the model call raises, <code>ask</code> returns a <code>QAResponse</code> anyway: a polite answer, <code>low</code> confidence, and the error in <code>reasoning</code>. In a batch, every question gets that fallback. Nothing downstream needs a special case, and the error is still visible.</p></li>
  <li class="reveal"><h3>Confidence is self-reported.</h3><p>The confidence level is the model’s own judgement, guided by the prompt. It’s a useful hint, not a measured probability, and the reasoning line is there so you can check it.</p></li>
  <li class="reveal"><h3>It flags sources; it doesn’t fetch them.</h3><p>There’s no retrieval. <code>sources_needed</code> tells you when an answer should be checked against real sources. Retrieval is what <a class="ul" href="../cinexplore-ai/">CineXplore AI</a> is about.</p></li>
  <li class="reveal"><h3>Each question stands alone.</h3><p>No conversation memory: every question is answered on its own, which keeps each LangSmith trace small and easy to read.</p></li>
 </ul>
 <ul class="nots reveal"><li class="label">Not in scope</li><li>Retrieval</li><li>Chat memory</li><li>A web interface</li><li>Calibrated confidence</li></ul>
</section>

<div class="wrap">${prevNext(2)}</div>
</main>`;
}

// All projects
function indexMain(){
 return `<main id="main" class="wrap">
 <header class="p-hero">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">← Home</a></nav>
  <p class="eyebrow c-violet">Projects · ${P.length}</p>
  <h1>Things I’ve built<span class="period">.</span></h1>
  <p class="lede">Libraries, apps and small tools, newest first. <strong>ContextAnvil</strong> is the one I’m building now; the rest are earlier builds, big and small.</p>
 </header>
 <div class="filters">
  <div class="seg" role="group" aria-label="Show projects of one kind"><button type="button" data-f="all" aria-pressed="true">All</button>${Object.entries(KIND).map(([k,v])=>`<button type="button" data-f="${k}" aria-pressed="false">${esc(v==='CLI tool'?'CLI tools':v)}</button>`).join('')}</div>
  <div class="find"><span class="mono" id="count" aria-live="polite">${P.length} projects</span><input id="q" type="search" placeholder="Search  /" aria-label="Search projects" autocomplete="off"></div>
 </div>
 <ol class="index" id="all">
  ${P.map((p,i)=>`<li class="reveal" data-tags="${p.tags}"><a href="${p.slug}/"><span class="n">${num(i)}</span><span class="t">${esc(p.name)}${p.badge?`<span class="badge">${p.badge}</span>`:''}</span><span class="d">${esc(p.line)}</span><span class="s">${esc(p.short)}</span><span class="y">${p.year}</span></a></li>`).join('\n  ')}
 </ol>
 <p class="empty" id="empty" hidden>Nothing matches. Try another word, or show all kinds.</p>
</main>`;
}

// ---------- Scenery: which landmarks stand behind each page, and where (the options are explained in src/scenery.js) ----------
// A shorter project page has one landmark, which comes up beside the write-up; neighbouring projects never share one
const oneLandmark=(show,seed)=>({strength:.8,light:.46,seed,camps:[{at:'.p-body',leg:1.1,phone:true,show:[show]}]});
const note=(first,second,seed)=>({strength:.5,seed,margins:'.toc,.post-body',camps:[{at:'.post-grid',leg:.5,show:[first]},{at:'.post-foot',leg:1.3,show:[second]}]});
const SCENES={
 projects:{strength:.7,light:.45,seed:40,camps:[{at:'#all',leg:.6,show:['pines']},{at:'.site-foot',leg:1,show:['lake']}]},
 contextanvil:{strength:.8,light:.46,seed:11,camps:[{at:'#playground',leg:.6,show:['gondola']},{at:'#problem',leg:1.1,show:['pines']},{at:'#guarantees',leg:1.1,show:['lake']},{at:'#route',leg:1.1,show:['crag']}]},
 neurograd:{strength:.8,light:.44,seed:23,camps:[{at:'#playground',leg:.9,show:['trailhead']},{at:'#engines',leg:1.1,phone:true,show:['towers']},{at:'#bench',leg:1.1,phone:true,show:['bridge']},{at:'#releases',leg:1.1,show:['lake:flip']}]},
 inquira:{strength:.8,light:.44,seed:37,camps:[{at:'#shape',leg:.8,show:['crag:flip']},{at:'#terminal',leg:1.1,phone:true,show:['gondola:flip']},{at:'#scope',leg:1.1,phone:true,show:['bridge']}]},
 'cinexplore-ai':oneLandmark('lake',51),
 aetherx:oneLandmark('towers',52),
 'agentic-ai-coding-assistant':oneLandmark('bridge',53),
 'blog-aggregator-ts':oneLandmark('pines',54),
 'pokedexcli-ts':oneLandmark('trailhead',55),
 'heart-disease-prediction-system':oneLandmark('crag',56),
 'number-guessing-game-javascript':oneLandmark('gondola',57),
 'mini-shell':oneLandmark('lake:flip',58),
 'python-bookbot':oneLandmark('pines:flip',59),
 writing:{strength:.7,light:.45,seed:65,camps:[{at:'#notes',leg:.6,show:['crag']},{at:'.site-foot',leg:1,show:['trailhead']}]},
 'tf-idf':note('crag:flip','pines',71),
 'agent-loop':note('pines:flip','crag',72),
 'inverted-index':note('lake','pines',73),
 'your-prompt-fits':note('gondola','lake:flip',74),
 'the-rarest-word-wins':note('pines','bridge:flip',79),
 'the-average-hid-100-failed-calls':note('bridge:flip','towers',78),
 'a-token-is-not-four-letters':note('trailhead','lake',77),
 tokens:note('towers','crag',75),
 'byte-pair-encoding':note('bridge','pines',76)
};
for(const d of ['projects','posts','about'])fs.rmSync(path.join(DIST,d),{recursive:true,force:true});
// Every image link carries a fingerprint of the file, so browsers can keep images for a month and still get a new one at once
const imgVer=(html,dir)=>html.replace(/src="((?:\.\.\/)*images\/[^"?]+)"/g,(m,u)=>`src="${u}?v=${require('crypto').createHash('sha1').update(fs.readFileSync(path.join(dir,decodeURIComponent(u)))).digest('hex').slice(0,10)}"`);
// Share pictures need full addresses, with the same fingerprint, so apps fetch a new one when it changes
const shareVer=html=>html.replace(/(og:image" content=")(https:\/\/[^/]+\/)([^"?]+)"/,(m,a,site,f)=>`${a}${site}${f}?v=${require('crypto').createHash('sha1').update(fs.readFileSync(path.join(DIST,f))).digest('hex').slice(0,10)}"`);
const write=(rel,html)=>{const f=path.join(DIST,rel);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,rel.endsWith('.html')?shareVer(imgVer(html,path.dirname(f))):html)};
write('projects/index.html',page({title:'Projects · Misaq',url:'/projects/',sec:'work',desc:'Everything Misaq has built: LLM tooling, backend services, machine learning and small CLI tools.',root:'../',seed:91,scene:SCENES.projects,tag:`All projects · <b>${P.length}</b>`,main:indexMain()}));
P.forEach((p,i)=>write(`projects/${p.slug}/index.html`,page({title:`${p.name} · Misaq`,desc:p.line,share:p.slug,shareAlt:`${p.name}, project illustration`,root:'../../',url:`/projects/${p.slug}/`,sec:'work',seed:301+i*17,scene:SCENES[p.slug],tag:`Project · <b>${num(i)} / ${TOTAL}</b>`,main:({contextanvil:caMain,neurograd:ngMain,inquira:iqMain}[p.slug]||(()=>projectMain(p,i)))(),css:DEMOS[p.slug]?DEMO_CSS:'',scripts:p.slug==='contextanvil'?['ca-engine.js','ca-playground.js']:DEMOS[p.slug]?['project-demos.js']:[]})));


// ---------- Writing: posts/ and posts/<slug>/, from content/posts.json ----------
const POSTS=JSON.parse(fs.readFileSync(path.join(HERE,'..','content','posts.json'),'utf8')).sort((a,b)=>b.date.localeCompare(a.date));
// display titles in sentence case, as on the home page
const TITLE={'tf-idf':'TF-IDF: Why rare words matter in search','agent-loop':'The agent loop: how AI agents get things done','inverted-index':'Inverted indexes: how search finds documents fast'};
const RELATED={'tf-idf':'cinexplore-ai','inverted-index':'cinexplore-ai','agent-loop':'agentic-ai-coding-assistant','your-prompt-fits':'contextanvil','a-token-is-not-four-letters':'contextanvil','the-average-hid-100-failed-calls':'contextanvil','the-rarest-word-wins':'contextanvil',tokens:'contextanvil','byte-pair-encoding':'contextanvil'};
const titleOf=p=>TITLE[p.slug]||p.title;
// Two kinds of writing, each with its own numbers: full articles ("kind": "article" in posts.json) and short notes (everything else)
const isArticle=p=>p.kind==='article',ARTICLES=POSTS.filter(isArticle),NOTES=POSTS.filter(p=>!isArticle(p));
const two=n=>String(n).padStart(2,'0'),kindOf=p=>isArticle(p)?'Article':'Note',sameKind=p=>isArticle(p)?ARTICLES:NOTES;
const noOf=p=>two(sameKind(p).length-sameKind(p).indexOf(p)),nameOf=p=>`${kindOf(p)} ${noOf(p)}`;
const count=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const day=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const readTime=p=>Math.max(1,Math.ceil(p.blocks.filter(([,v])=>typeof v==='string'||Array.isArray(v)).map(([,v])=>Array.isArray(v)?v.join(' '):v).join(' ').split(/\s+/).length/200));
const anchor=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// Text with links written as [words](address)
const prose=t=>esc(t).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,w,u)=>`<a href="${u}"${/^https?:/.test(u)?' target="_blank" rel="noopener"':''}>${w}</a>`);
// Diagrams, drawn in HTML so they follow the theme and reflow on phones
const caption=v=>v.strong||v.note?`<figcaption>${v.strong?`<b>${esc(v.strong)}</b> `:''}${esc(v.note||'')}</figcaption>`:'';
// fit: a row of parts sized by their tokens, with the limit drawn between what stays and what is cut
function fitFig(v){
 const seg=(cls)=>([t,n])=>`<span class="seg${cls}${n<16?' sm':''}" style="--n:${n}">${esc(t)}</span>`,names=a=>a.map(([t])=>t).join(', ');
 return `<figure class="fig fit"><p class="fig-label">${esc(v.label)}</p><div class="fit-bar" role="img" aria-label="${esc(`Kept: ${names(v.keep)}. Cut: ${names(v.cut)}.`)}">${v.keep.map(seg('')).join('')}<span class="lim"><b>${esc(v.limit)}</b></span>${v.cut.map(seg(' cut')).join('')}</div>${caption(v)}</figure>`;
}
// bars: two counts for each row, and, when there is something to say, the difference or a verdict. A count of null is a run that failed
function barsFig(v){
 const max=Math.max(...v.rows.flatMap(r=>[r[1],r[2]])),num=n=>n===null?v.failed:n+(v.unit||''),bar=(cls,n)=>`<span class="bar ${cls}${n===null?' miss':''}" style="--w:${n===null?.3:(n/max).toFixed(3)}"><i></i><b>${esc(num(n))}</b></span>`;
 return `<figure class="fig bars"><p class="fig-label key"><span class="a">${esc(v.a)}</span><span class="b">${esc(v.b)}</span></p>${v.rows.map(([t,a,b,d])=>`<div class="bars-row" role="img" aria-label="${esc(`${t}: ${v.a} ${num(a)}, ${v.b} ${num(b)}${d?`, ${d}`:''}`)}"><span class="bars-name">${esc(t)}</span><span class="bars-pair">${bar('a',a)}${bar('b',b)}</span>${d?`<span class="bars-diff${/^\+|too low/.test(d)?' over':''}">${esc(d.replace('-','−'))}</span>`:''}</div>`).join('')}${caption(v)}</figure>`;
}
// range: one bar for each row. The solid part is the low end, the dashed part runs to the high end
function rangeFig(v){
 const max=Math.max(...v.rows.flatMap(r=>r.slice(1))),w=n=>`style="--w:${(n/max).toFixed(3)}"`,num=n=>v.unit+n.toFixed(2);
 return `<figure class="fig range">${v.rows.map(([t,lo,hi],i)=>{const say=num(lo)+(hi?` to ${num(hi)}`:'');return `<div class="range-row" role="img" aria-label="${esc(`${t}: ${say}`)}"><span class="bars-name">${esc(t)}</span><span class="bar${i===v.rows.length-1?' b':''}" ${w(hi||lo)}><i>${hi?`<s style="width:${(lo/hi*100).toFixed(1)}%"></s>`:''}</i><b>${esc(say)}</b></span></div>`}).join('')}${caption(v)}</figure>`;
}
// columns: one bar for each number in a row. Each column has its own scale; "best" is the bar to look at, "apart" a row that isn't part of the climb
function columnsFig(v){
 const cols=v.rows[0].length-1,num=(n,c)=>n.toFixed(v.digits?.[c]||0),max=[...Array(cols).keys()].map(c=>Math.max(...v.rows.map(r=>r[c+1])));
 return `<figure class="fig columns" style="--cols:${cols}${cols===1?';--name:178px':''}">${v.heads?`<p class="fig-label col-heads" aria-hidden="true">${v.heads.map(h=>`<span>${esc(h)}</span>`).join('')}</p>`:''}${v.rows.map(([t,...ns])=>`<div class="col-row${t===v.apart?' apart':''}" role="img" aria-label="${esc(`${t}: ${ns.map((n,c)=>(v.heads?v.heads[c]+' ':'')+num(n,c)).join(', ')}`)}"><span class="bars-name">${esc(t)}</span>${ns.map((n,c)=>`<span class="bar${v.best[0]===t&&v.best[1]===c?' b':''}" style="--w:${(n/max[c]).toFixed(3)}">${n?'<i></i>':''}<b>${num(n,c)}</b></span>`).join('')}</div>`).join('')}${caption(v)}</figure>`;
}
// ranking: a question, then the pages it finds, best first, with the word that matched marked
function rankingFig(v){
 const mark=t=>esc(t).replace(new RegExp(`\\b${v.word}\\b`),m=>`<mark>${m}</mark>`);
 return `<figure class="fig ranking"><p class="rk-q">${mark(v.query)}</p><ol>${v.rows.map(([name,text,score],i)=>`<li${i?'':' class="top"'}><b>${esc(name)}</b><span>${mark(text)}</span><span class="rk-s">${esc(score)}</span></li>`).join('')}</ol>${caption(v)}</figure>`;
}
// chat: one row for each message, one block for each token: what was typed, then the format around it
function chatFig(v){
 return `<figure class="fig chat"><p class="fig-label key"><span class="b">${esc(v.a)}</span><span class="a">${esc(v.b)}</span></p>${v.rows.map(([t,a,b])=>`<div class="chat-row" role="img" aria-label="${esc(`${t}: ${a} typed, ${b} hidden`)}"><span class="bars-name">${esc(t)}</span><span class="cells">${'<i class="t"></i>'.repeat(a)}${'<i></i>'.repeat(b)}<b>${a+b}</b></span></div>`).join('')}${caption(v)}</figure>`;
}
// pieces: rows of text cut into pieces. A part is "text" or [text, new|old|op, number]
function piecesFig(v){
 const part=p=>{const [t,k='',n]=Array.isArray(p)?p:[p];return k==='op'?`<span class="op">${esc(t)}</span>`:`<span class="pc"><span class="${k}">${esc(t)}</span>${n?`<small>${n}</small>`:''}</span>`};
 const say=r=>`${r.label}: ${r.parts.map(p=>Array.isArray(p)?p[0]+(p[2]?` (${p[2]})`:''):p).join(' ')}${r.end?`, ${r.end}`:''}`;
 return `<figure class="fig pieces${v.stacked?' stacked':''}">${v.rows.map(r=>`<div class="pc-row" role="img" aria-label="${esc(say(r))}"><span class="pc-name">${esc(r.label)}</span><span class="pc-parts">${r.parts.map(part).join('')}</span>${r.end?`<span class="pc-end">${esc(r.end)}</span>`:''}</div>`).join('')}${v.key?`<p class="fig-label key">${v.key.map(([k,t])=>`<span class="${k}">${esc(t)}</span>`).join('')}</p>`:''}${caption(v)}</figure>`;
}
function block([type,v]){
 if(type==='fit')return fitFig(v);
 if(type==='bars')return barsFig(v);
 if(type==='range')return rangeFig(v);
 if(type==='columns')return columnsFig(v);
 if(type==='ranking')return rankingFig(v);
 if(type==='chat')return chatFig(v);
 if(type==='pieces')return piecesFig(v);
 if(type==='ul')return `<ul>${v.map(t=>`<li>${prose(t)}</li>`).join('')}</ul>`;
 if(type==='h2')return `<h2 id="${anchor(v)}">${esc(v)}</h2>`;
 if(type==='code')return `<pre><code>${esc(v)}</code></pre>`;
 if(type==='quote')return `<blockquote><p>${esc(v)}</p></blockquote>`;
 if(type==='ol')return `<ol>${v.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`;
 return `<p>${prose(v)}</p>`;
}
function postMain(p,i){
 const heads=p.blocks.filter(b=>b[0]==='h2').map(b=>b[1]),rel=P.find(x=>x.slug===RELATED[p.slug]);
 const a=POSTS[i-1],b=POSTS[i+1];
 return `<main id="main" class="wrap">
 <article class="post" aria-labelledby="post-title">
  <header class="post-head">
   <nav class="crumbs" aria-label="Breadcrumb"><a href="../">← All writings</a></nav>
   <p class="eyebrow ${isArticle(p)?'c-gold':'c-rose'}">${nameOf(p)} · <time datetime="${p.date}">${day(p.date)}</time> · ${readTime(p)} min read</p>
   <h1 id="post-title">${esc(titleOf(p))}</h1>
   <p class="lede">${esc(p.excerpt)}</p>
   <ul class="chips" aria-label="Topics">${p.tags.map(t=>`<li class="chip">${esc(t)}</li>`).join('')}</ul>
  </header>
  <div class="post-grid">
   <nav class="toc" aria-label="On this page"><p class="label">On this page</p><ol>${heads.map(h=>`<li><a href="#${anchor(h)}">${esc(h)}</a></li>`).join('')}</ol></nav>
   <div class="post-body">
    ${p.blocks.map(block).join('\n    ')}
    <footer class="post-foot">
     <div class="src"><p>${isArticle(p)?'This article was first published on X':'This note started as a post on X'}, where the conversation around it lives.</p><div class="links"><a class="btn" href="${esc(p.source)}" target="_blank" rel="noopener">Read the original on X ↗</a><a class="btn" href="../../rss.xml">RSS feed</a></div></div>
     ${rel?`<a class="related" href="../../projects/${rel.slug}/"><span class="label">Related project</span><span class="t">${esc(rel.name)}</span><span class="d">${esc(rel.line)}</span></a>`:''}
    </footer>
   </div>
  </div>
 </article>
 <nav class="p-next" aria-label="More writing">${a?`<a class="prev" href="../${a.slug}/"><span class="mono">← Newer · ${nameOf(a)}</span><span class="t">${esc(titleOf(a))}</span></a>`:''}${b?`<a class="next" href="../${b.slug}/"><span class="mono">Older · ${nameOf(b)} →</span><span class="t">${esc(titleOf(b))}</span></a>`:''}</nav>
</main>`;
}
// ---------- Article cards, for the home page and the writing page (styles in src/articles.css) ----------
const ART_CSS=fs.readFileSync(path.join(SRC,'articles.css'),'utf8').replace(/\r\n/g,'\n');
// Covers are drawn from the article's own example, all 458 wide
// keep and cut: the prompt as a page of text, torn at its limit. Each part is a run of the line, sized by its tokens; what is cut is on the strip below
function tornArt(c){
 const X=34,W=390,PAD=24,ROW=23,BAR=12,U=(W-2*PAD)/c.columns,shade=[.62,.3,.46,.3,.62];
 const line=(k,n,y,attr)=>`<rect x="${(X+PAD+k*U).toFixed(1)}" y="${y}" width="${(n*U-5).toFixed(1)}" height="${BAR}" rx="3"${attr}/>`;
 let at=0,out='';
 c.keep.forEach((n,i)=>{for(let left=n;left>0;){const k=at%c.columns,m=Math.min(left,c.columns-k);out+=line(k,m,PAD+Math.floor(at/c.columns)*ROW,` opacity="${shade[i%shade.length]}"`);at+=m;left-=m}});
 const edge=PAD+Math.ceil(at/c.columns)*ROW+6,teeth=[0,9,2,11,4,8,0,12,3,9,1,10,4,11,2,8,0,10,3,9,1],step=W/(teeth.length-1),low=c.cut.length*ROW+PAD+10;
 const tear=(y,back)=>{const p=teeth.map((d,i)=>`${(X+i*step).toFixed(1)} ${y+d}`);return (back?p.reverse():p).join('L')};
 const page=`M${X} ${edge}V10a10 10 0 0 1 10-10H${X+W-10}a10 10 0 0 1 10 10V${edge}L${tear(edge,true)}z`;
 const strip=`M${tear(edge+9)}V${edge+9+low}H${X}z`;
 return `<svg viewBox="0 0 458 ${edge+low+22}"><path class="page" d="${page}"/>${out}<g class="strip"><path d="${strip}"/>${c.cut.map((n,i)=>line(0,n,edge+30+i*ROW,'')).join('')}</g></svg>`;
}
// chat: four messages from the middle of the chat as bubbles, the user's on the right, sized by the tokens typed. The format around each one
// (who is speaking, the end marker) is a stack of violet tokens tucked behind the bubble; on hover it opens out, one block for each token
function chatArt(c){
 const TOK=48,CHIP=24,STEP=29,HIGH=46,ROW=60,PEEK=9,some=c.chat.slice(2,6);
 const rows=some.map(([who,typed,hidden],r)=>{
  const me=who==='user',w=typed*TOK+8,before=hidden-1,y=r*ROW,x=me?458-STEP-w:before*STEP,[bl,br]=me?[14,3]:[3,14];
  // [where a token ends up, where it waits behind the bubble]
  const chips=[...[...Array(before).keys()].map(i=>[x-(before-i)*STEP,x-(before-i)*PEEK]),[x+w+STEP-CHIP,x+w+PEEK-CHIP]];
  const line=(dy,share)=>`<rect class="line" x="${x+16}" y="${y+dy}" width="${((w-32)*share).toFixed(1)}" height="6" rx="3"/>`;
  return `<g style="--d:${r*90}ms">${chips.map(([to,from])=>`<rect class="hid" style="--in:${from-to}px" x="${to}" y="${y+4}" width="${CHIP}" height="${HIGH-8}" rx="5"/>`).join('')}<path class="said${me?' me':''}" d="M${x+14} ${y}h${w-28}a14 14 0 0 1 14 14v${HIGH-14-br}a${br} ${br} 0 0 1 -${br} ${br}h-${w-bl-br}a${bl} ${bl} 0 0 1 -${bl} -${bl}v-${HIGH-14-bl}a14 14 0 0 1 14 -14z"/>${typed>1?line(13,1)+line(27,.6):line(20,1)}</g>`;
 });
 return `<svg viewBox="0 0 458 ${some.length*ROW-ROW+HIGH}">${rows.join('')}</svg>`;
}
// scores: one bar for each test, an empty slot for one that failed (null), and the average drawn across them.
// The line starts at the average that skips the failure; on hover it falls to the one that counts it
function averageArt(c){
 const HI=230,W=94,step=(458-W)/(c.scores.length-1),y=n=>HI*(1-n/100),fall=y(c.scores.reduce((a,n)=>a+(n||0),0)/c.scores.length)-y(c.average);
 return `<svg viewBox="0 0 458 ${HI+2}"><defs><linearGradient id="glacier" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${HI}"><stop class="ice-1"/><stop class="ice-2" offset=".5"/><stop class="ice-3" offset="1"/></linearGradient></defs>${c.scores.map((n,i)=>{const x=i*step,m=x+W/2;return n===null?`<g class="gone"><rect x="${x+1}" y="${y(c.average-3).toFixed(1)}" width="${W-2}" height="${(HI-y(c.average-3)).toFixed(1)}" rx="6"/><path d="M${m-15} ${HI*.6-15}l30 30m0-30l-30 30"/></g>`:`<rect class="ok" x="${x.toFixed(1)}" y="${y(n).toFixed(1)}" width="${W}" height="${(HI-y(n)).toFixed(1)}" rx="6"/>`}).join('')}<path class="base" d="M0 ${HI}H458"/><path class="mean" style="--fall:${fall.toFixed(1)}px" d="M-10 ${y(c.average).toFixed(1)}H468"/></svg>`;
}
// scale: a common word many times against a rare one once. By count the many are heavier; on hover the scale weighs them as BM25 does, and tips to the rare one
function scaleArt(c){
 const [[many,n],[rare]]=c.scale,MID=229,ARM=146,TOP=38,DROP=92,W=50,B=25;
 const word=(x,y,w,h,t,cls)=>`<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><text x="${x+w/2}" y="${y+h/2+4}">${esc(t)}</text></g>`;
 const pan=(x,cls,load)=>`<g class="pan ${cls}"><path class="cord" d="M${x} ${TOP}L${x-78} ${TOP+DROP}M${x} ${TOP}L${x+78} ${TOP+DROP}"/>${load}<path class="dish" d="M${x-84} ${TOP+DROP}H${x+84}q-14 17 -40 17H${x-44}q-26 0 -40 -17z"/></g>`;
 const L=MID-ARM,R=MID+ARM,low=Math.ceil(n/2),pile=[...Array(n).keys()].map(i=>{const up=i>=low,k=up?n-low:low,j=up?i-low:i;return word(L-(k*(W+3)-3)/2+j*(W+3),TOP+DROP-(up?2:1)*(B+2),W,B,many,'many')}).join('');
 return `<svg viewBox="0 0 458 222"><defs><linearGradient id="alpenglow" x1="0" y1="0" x2="1" y2="1"><stop class="glow-1"/><stop class="glow-2" offset="1"/></linearGradient></defs><path class="stand" d="M${MID} ${TOP}V206M${MID-52} 214q52 -20 104 0z"/>${pan(L,'left',pile)}${pan(R,'right',word(R-31,TOP+DROP-34,62,32,rare,'rare'))}<path class="beam" d="M${L} ${TOP}H${R}"/><circle class="pin" cx="${MID}" cy="${TOP}" r="7"/></svg>`;
}
const coverArt=c=>`<span class="art-cover" aria-hidden="true"><span class="art-cap">${c.top.map(t=>`<span>${esc(t)}</span>`).join('')}</span>${c.scale?scaleArt(c):c.chat?chatArt(c):c.scores?averageArt(c):tornArt(c)}<span class="art-cap lost">${esc(c.bottom)}</span></span>`;
// The series as a small climb, one stop for each part, with the flag on the last
function seriesTrail(s){
 const X=i=>+(4+i*136/(s.of-1)).toFixed(1),Y=i=>+(42-28*Math.pow(i/(s.of-1),1.25)-(i%2?3:0)).toFixed(1),pts=[...Array(s.of).keys()],e=s.of-1;
 return `<span class="art-series"><svg viewBox="0 0 148 46" aria-hidden="true"><path d="M${pts.map(i=>`${X(i)} ${Y(i)}`).join('L')}"/><path class="pole" d="M${X(e)} ${Y(e)}v-14"/><path class="flag" d="M${X(e)} ${Y(e)-14}l9 3.5l-9 3.5z"/>${pts.map(i=>`<circle cx="${X(i)}" cy="${Y(i)}" r="3.4"${i<s.part?' class="done"':''}/>`).join('')}</svg><span><b>${esc(s.name)} · ${s.part} of ${s.of}</b>${s.next?`Next: ${esc(s.next)}`:''}</span></span>`;
}
// The newest article gets the large card with its series; earlier ones get a slim card each.
const articleCards=(base,list=ARTICLES)=>`<ul class="arts" data-kind="Article">
  ${list.map((p,i)=>`<li class="reveal"><a class="art${i?' slim':''}" href="${base}${p.slug}/"><span class="art-text"><span class="art-meta"><b>${nameOf(p)}</b> · <time datetime="${p.date}">${day(p.date)}</time> · ${readTime(p)} min read</span><span class="ttl">${esc(titleOf(p))}</span><span class="ex">${esc(p.excerpt)}</span>${i?'':`${p.series?seriesTrail(p.series):''}<span class="art-go">Read the article<i aria-hidden="true">→</i></span>`}</span>${p.cover?coverArt(p.cover):''}</a></li>`).join('\n  ')}
  </ul>`;
// ---------- The home page's writing: the newest few of each kind, the "Latest writing" tile, and everything for its search ----------
const HOME_ARTICLES=2,HOME_NOTES=3;
// A row's labels: two tags, leaving out any the title already says
const rowTags=p=>p.tags.filter(t=>!titleOf(p).includes(t)).slice(0,2).map(esc).join(' · ');
const homeNotes=()=>`<ul class="posts">
  ${NOTES.slice(0,HOME_NOTES).map(p=>`<li class="reveal"><a href="posts/${p.slug}/"><span class="mono">${day(p.date)}</span><span class="ttl">${esc(titleOf(p))}<span class="ex">${esc(p.excerpt)}</span></span><span class="mono tags">${rowTags(p)}</span></a></li>`).join('\n  ')}
 </ul>`;
const latestTile=()=>{const p=POSTS[0];return `<a class="tile reveal" href="posts/${p.slug}/">
  <span class="mono c-rose">Latest writing</span>
  <h3>${esc(titleOf(p))}</h3>
  <span class="mono">${day(p.date).replace(/, \d+$/,'')} · ${readTime(p)} min</span>
 </a>`};
const searchList=()=>JSON.stringify(POSTS.map(p=>({label:titleOf(p),hint:kindOf(p),href:`posts/${p.slug}/`,keys:[p.excerpt,...p.tags].join(' ')}))).replace(/</g,'\\u003c');
// Every marker has to be in src/index.html, so nothing can go missing from the home page unnoticed
const fill=(html,parts)=>parts.reduce((s,[mark,text])=>{if(s.split(mark).length!==2)throw new Error(`src/index.html should have "${mark}" once`);return s.replace(mark,()=>text)},html);
function postsIndex(){
 const group=(id,title,line,list,cards)=>list.length?`<section class="posts-group" aria-labelledby="${id}">
  <header class="posts-h reveal"><h2 id="${id}">${title}</h2><p>${line}</p></header>
  ${cards||`<ul class="posts">
  ${list.map(p=>`<li class="reveal"><a href="${p.slug}/"><span class="mono"><time datetime="${p.date}">${day(p.date)}</time><span class="rt">${nameOf(p)} · ${readTime(p)} min</span></span><span class="ttl">${esc(titleOf(p))}<span class="ex">${esc(p.excerpt)}</span></span><span class="mono tags">${p.tags.map(esc).join(' · ')}</span></a></li>`).join('\n  ')}
  </ul>`}
 </section>`:'';
 return `<main id="main" class="wrap">
 <header class="p-hero">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">← Home</a></nav>
  <p class="eyebrow c-rose">Writing · ${count(ARTICLES.length,'article')}, ${count(NOTES.length,'note')}</p>
  <h1>What I’ve been learning<span class="period">.</span></h1>
  <p class="lede">Articles and short notes on LLMs, search and AI agents: ideas I keep running into while building. Each one started on X.</p>
  <div class="links"><a class="btn" href="../rss.xml">RSS feed</a><a class="btn" href="https://x.com/BinaryCoder101" target="_blank" rel="noopener">Follow on X ↗</a></div>
 </header>
 ${group('articles','Articles','Longer pieces that work through one problem.',ARTICLES,articleCards(''))}
 ${group('notes','Notes','Short explanations of a single idea.',NOTES)}
 <p class="posts-note reveal">New writing shows up in the <a href="../rss.xml">RSS feed</a>.</p>
</main>`;
}
write('posts/index.html',page({title:'Writing · Misaq',desc:'Articles and short notes on LLMs, search and AI agents.',root:'../',url:'/posts/',sec:'writing',seed:83,css:ART_CSS,scene:SCENES.writing,tag:`All writings · <b>${POSTS.length}</b>`,main:postsIndex()}));
// Each piece has its own share picture, made by scripts/make-share.py; a new one uses the home picture until that has run
const shareOf=p=>fs.existsSync(path.join(DIST,'images','share','posts',p.slug+'.jpg'))?{share:`posts/${p.slug}`,shareAlt:`${titleOf(p)} ${p.excerpt}`}:{};
const articleHead=p=>{
 const url=`${SITE}/posts/${p.slug}/`,ld={'@context':'https://schema.org','@type':'BlogPosting',headline:titleOf(p),description:p.excerpt,datePublished:p.date,dateModified:p.date,url,mainEntityOfPage:url,image:`${SITE}/images/share/${shareOf(p).share||'home'}.jpg`,keywords:p.tags.join(', '),inLanguage:'en',
  author:{'@type':'Person',name:'Syed Misaqueuddin Ahmed',alternateName:'Misaq',url:SITE+'/'},...(p.series?{isPartOf:{'@type':'CreativeWorkSeries',name:p.series.name},position:p.series.part}:{})};
 return `\n<meta property="article:published_time" content="${p.date}"><meta property="article:author" content="${SITE}/">${p.tags.map(t=>`<meta property="article:tag" content="${esc(t)}">`).join('')}\n<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>`;
};
POSTS.forEach((p,i)=>write(`posts/${p.slug}/index.html`,page({...shareOf(p),head:articleHead(p),title:`${titleOf(p)} · Misaq`,desc:p.excerpt,root:'../../',url:`/posts/${p.slug}/`,type:'article',sec:'writing',progress:true,seed:701+i*13,scene:SCENES[p.slug],tag:`${kindOf(p)} · <b>${noOf(p)} / ${two(sameKind(p).length)}</b>`,main:postMain(p,i)})));

// ---------- Home, shared files, the old /about/ address, feeds ----------
// The home page's progress tile shows the same milestone count as the ContextAnvil page
const NEXT=MILESTONES[DONE]?MILESTONES[DONE][1].toLowerCase():'release';
// ---------- The drawings beside the three picked projects on the home page (styles and motion in src/project-art.css) ----------
const PROJECT_ART_CSS=fs.readFileSync(path.join(SRC,'project-art.css'),'utf8').replace(/\r\n/g,'\n');
const projectArt={
 contextanvil(){
  // The bar is the prompt, one tick for a handful of tokens: each section's count before and after. Before, they run past the limit.
  // --x is how far a tick or word moves to close the gaps left by the ones that go
  const LIM=250,STEP=3.3,r=n=>+n.toFixed(1),parts=[['system',8,8],['tools',18,11],['history',22,15],['docs',25,22],['query',6,6]];
  let a=24,b=24,n=0;
  const bar=parts.map(([k,was,now])=>{let kept=0;const ticks=[...Array(was).keys()].map(i=>{const stays=Math.floor((i+1)*now/was)>Math.floor(i*now/was),x=a+i*STEP,to=b+kept*STEP;if(stays)kept++;
    return `<rect class="tok${stays?'':' out'}" x="${r(x)}" y="25" width="2.1" height="16" rx="1" style="--x:${r((stays?to:x-6)-x)};--d:${(n++*.006).toFixed(2)}s"/>`}).join('');
   a+=was*STEP+3;b+=now*STEP+3;return `<g style="--k:var(--s-${k})">${ticks}</g>`}).join('');
  // The rows are single pieces of it: words on the left, their cost on the right. Compressed ones lose every other word, and one is dropped
  const words=[[22,30,14,26],[18,34,12,24,16,28],[26,14,30,20,12,32],[30,18,24,36],[20,28,16,30]];
  const rows=[['system',12],['tools',12,5],['history',12,6],['docs',12],['docs',12,0]].map(([k,cost,left=cost],i)=>{const y=58+i*25,cut=left<cost,drop=!left;let x=50,to=50;
   const text=words[i].map((w,j)=>{const stays=!cut||drop||j%2===0,s=`<rect class="word${stays?'':' out'}" x="${x}" y="${y+7.6}" width="${w}" height="3.8" rx="1.9" style="--x:${stays?to-x:-8}"/>`;x+=w+5;if(stays)to+=w+5;return s}).join('');
   const meter=[...Array(cost).keys()].map(j=>`<rect class="cost${j<left?'':' out'}" x="${r(240+j*3.9)}" y="${y+6}" width="1.7" height="7" rx=".85"/>`).join('');
   return `<g class="${drop?'drop':cut?'hit':''}" style="--k:var(--s-${k});--d:${(.35+i*.11).toFixed(2)}s"><rect class="row" x="24" y="${y}" width="272" height="19" rx="6"/><rect class="edge" x="24" y="${y}" width="272" height="19" rx="6"/><circle class="tag" cx="36.5" cy="${y+9.5}" r="2.7"/>${text}<g class="aura">${meter}</g>${meter}${drop?`<path class="cut" pathLength="1" d="M46 ${y+9.5}H168"/>`:''}</g>`}).join('');
  return `<span class="th th-ca" aria-hidden="true"><svg viewBox="0 0 320 200"><defs><filter id="ca-aura" filterUnits="userSpaceOnUse" x="0" y="0" width="320" height="200" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="2.1"/></filter><pattern id="ca-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.3" height="5"/></pattern><linearGradient id="ca-row"><stop class="r1" offset="0"/><stop class="r2" offset="1"/></linearGradient><linearGradient id="ca-edge"><stop class="i2" offset="0"/><stop class="i1" offset=".55"/><stop class="i2" offset="1" stop-opacity=".25"/></linearGradient><linearGradient id="ca-soft" x2="0" y2="1"><stop class="fl" offset="0" stop-opacity="0"/><stop class="fl" offset=".5"/><stop class="fl" offset="1" stop-opacity="0"/></linearGradient><clipPath id="ca-rows">${rows.match(/<rect class="row"[^>]*>/g).join('')}</clipPath></defs><g class="aura">${bar}</g>${bar}<rect class="over" x="${LIM}" y="21" width="49" height="24" rx="4"/><path class="lim" d="M${LIM} 17V49"/><circle class="knob" cx="${LIM}" cy="15" r="2.2"/>${rows}<g clip-path="url(#ca-rows)"><rect class="sweep" x="24" y="0" width="272" height="56"/></g></svg></span>`;
 },
 neurograd(){
  // Five layers, every node joined to every node of the next. The wires are drawn once and reused: at rest, lit by the values going
  // forward, and coloured by the gradients coming back, where a few strong ones (hi) stand out. --d is when the wave reaches a node
  const X=[28,94,160,226,292],N=[6,9,9,7,3],R=[4.6,4.6,4.6,4.6,6.2],GO=.95,BACK=1.05,s=n=>n.toFixed(2)+'s';
  const y=(l,i)=>+(100+(i-(N[l]-1)/2)*(N[l]>7?20:N[l]>3?22:34)).toFixed(1),noise=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
  const lo=[],mid=[],hi=[];
  X.slice(1).forEach((x,l)=>{for(let i=0;i<N[l];i++)for(let j=0;j<N[l+1];j++){const g=noise(l*211+i*17+j*3+1),dy=+(y(l+1,j)-y(l,i)).toFixed(1);(g>.88?hi:g>.6?mid:lo).push(`M${X[l]} ${y(l,i)}c26 0 40 ${dy} 66 ${dy}`)}});
  const nodes=X.flatMap((x,l)=>[...Array(N[l]).keys()].map(i=>{const c=`cx="${x}" cy="${y(l,i)}"`,f=(x-X[0])/(X[4]-X[0]),v=l===4?[.25,1,.4][i]:.35+.65*noise(l*31+i*7+5);
   return `<g style="--d:${s(f*GO)};--b:${s(BACK+(1-f)*GO)};--v:${v.toFixed(2)}"><circle class="halo" ${c} r="${(R[l]*2.7).toFixed(1)}"/><circle class="node" ${c} r="${R[l]}"/><circle class="lit" ${c} r="${R[l]}"/><circle class="ring" ${c} r="${R[l]+1.7}"/></g>`})).join('');
  const across=(id,...stops)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="28" y1="0" x2="292" y2="0">${stops.map((k,i)=>`<stop class="${k}" offset="${i/(stops.length-1)}"/>`).join('')}</linearGradient>`;
  return `<span class="th th-ng" aria-hidden="true"><svg viewBox="0 0 320 200"><defs><path id="ng-lo" d="${lo.join('')}"/><path id="ng-mid" d="${mid.join('')}"/><path id="ng-hi" d="${hi.join('')}"/><g id="ng-all"><use href="#ng-lo"/><use href="#ng-mid"/><use href="#ng-hi"/></g>${across('ng-ice','i1','i2','i3')}${across('ng-glow','g2','g1')}<linearGradient id="ng-soft"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><radialGradient id="ng-halo"><stop class="i2" offset="0" stop-opacity=".55"/><stop class="i2" offset="1" stop-opacity="0"/></radialGradient><clipPath id="ng-go"><rect class="wipe go" width="320" height="200"/></clipPath><clipPath id="ng-back"><rect class="wipe back" width="320" height="200"/></clipPath><mask id="ng-wave" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="200"><rect class="wave go" x="-80" width="80" height="200" fill="url(#ng-soft)"/></mask><mask id="ng-wave-back" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="200"><rect class="wave back" x="320" width="80" height="200" fill="url(#ng-soft)"/></mask></defs><use class="wire" href="#ng-all"/><g clip-path="url(#ng-go)"><use class="fw" href="#ng-all"/></g><g clip-path="url(#ng-back)"><use class="bw faint" href="#ng-mid"/><use class="bw" href="#ng-hi"/></g><g mask="url(#ng-wave)"><use class="flash" href="#ng-all"/></g><g mask="url(#ng-wave-back)"><use class="flash warm" href="#ng-all"/></g>${nodes}</svg></span>`;
 },
 inquira(){
  // The same words twice: at rest, five loose lines of text; on hover they move over to sit beside the names of QAResponse's fields.
  // Words past the end of a field (--x runs out at 270) fade. Confidence turns into the badge the terminal shows
  const rows=[['answer',[26,14,34,18,22,40,16,30],270],['confidence',[30,20,12,36,24,18,34],0],['reasoning',[16,36,20,28,12,32,24,38],258],['follow_up_questions',[34,18,24,14,30,22],244],['sources_needed',[22,28,16,26],176]],r=n=>+n.toFixed(2);
  const lines=rows.map(([k,words,end],i)=>{const y=74+i*25,d=.05+i*.09;let x=24;
   const text=words.map((w,j)=>{const stays=x+126+w<=end,s=`<rect class="word k${Math.min(3,(x-24)/29|0)}${stays?'':' out'}" x="${x}" y="${y-2.1}" width="${w}" height="4.2" rx="2.1" style="--d:${r(d+j*.03)}s"/>`;x+=w+5;return s}).join('');
   return `<g style="--d:${r(d+.12)}s">${i?`<path class="hair" d="M24 ${y-12.5}H296"/>`:''}<text class="key" x="24" y="${y+3.4}">${k}</text><g class="aura">${text}</g>${text}${i===1?`<g class="conf"><rect x="150" y="${y-7}" width="43" height="14" rx="7"/><circle cx="159" cy="${y}" r="2"/><text x="165" y="${y+3}">high</text></g>`:''}<g style="--d:${r(.62+i*.1)}s"><circle class="ring" pathLength="1" cx="288" cy="${y}" r="6.6" transform="rotate(-90 288 ${y})"/><path class="tick" pathLength="1" d="M285.1 ${y+.2}l2.1 2.1l3.9-4.3"/></g></g>`}).join('');
  return `<span class="th th-iq" aria-hidden="true"><svg viewBox="0 0 320 200"><defs><filter id="iq-aura" filterUnits="userSpaceOnUse" x="0" y="0" width="320" height="200" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="2.1"/></filter><linearGradient id="iq-rule" gradientUnits="userSpaceOnUse" x1="24" y1="0" x2="296" y2="0"><stop class="i1" offset="0"/><stop class="i2" offset=".5"/><stop class="i3" offset="1" stop-opacity=".1"/></linearGradient></defs><text class="ps" x="24" y="35">❯</text><text class="ask" x="40" y="35">why do LLMs hallucinate?</text><rect class="caret" x="215.5" y="25.5" width="6.4" height="12" rx="1"/><path class="rule" d="M24 50H296"/><path class="rule lit" pathLength="1" d="M24 50H296"/>${lines}</svg></span>`;
 }
};
write('index.html',fill(HOME,[['/* project-art-css */',PROJECT_ART_CSS.trim()],...Object.entries(projectArt).map(([k,draw])=>[`<!-- art:${k} -->`,draw()]),['/* article-cards-css */',ART_CSS.trim()],['<!-- article-cards -->',articleCards('posts/',ARTICLES.slice(0,HOME_ARTICLES))],['<!-- latest-notes -->',homeNotes()],['<!-- latest-writing -->',latestTile()],['/* all-writings */[]',searchList()]]).replace(/(<a class="tile now[\s\S]*?<\/a>)/,t=>t
 .replace(/aria-label="\d+ of \d+ milestones done"/,`aria-label="${DONE} of ${MILESTONES.length} milestones done"`)
 .replace(/style="width:[\d.]+%"/,`style="width:${Math.round(DONE/MILESTONES.length*100)}%"`)
 .replace(/<span class="big">\d+<\/span> of \d+ milestones · next: [^<]*/,`<span class="big">${DONE}</span> of ${MILESTONES.length} milestones · next: ${esc(NEXT)}`))
 .replace(/(href|src)="(scenery\.(?:css|js))"/g,(m,attr,f)=>`${attr}="${f}?v=${VER[f]}"`));
for(const[f,src]of Object.entries(SHARED))fs.copyFileSync(src,path.join(DIST,f));
// How long browsers may keep files (Cloudflare Pages reads _headers): a month for the fingerprinted ones, a week for the icons. Pages are always checked for a newer version
const keep=(glob,days)=>`${glob}\n  Cache-Control: public, max-age=${days*86400}\n`;
write('_headers',[...Object.keys(SHARED).map(f=>keep('/'+f,30)),keep('/images/*',30),keep('/icons/*',7)].join(''));
// Two pages nobody links to: one for a wrong address (Cloudflare Pages serves 404.html, at any depth, so its links start from the root) and one after the contact form
const small=(eyebrow,h1,lede,links)=>`<main id="main" class="wrap">
 <header class="p-hero small-page">
  <p class="eyebrow c-gold">${eyebrow}</p>
  <h1>${h1}<span class="period">.</span></h1>
  <p class="lede">${lede}</p>
  <div class="links">${links}</div>
 </header>
</main>`;
write('404.html',page({title:'Page not found · Misaq',desc:'There is nothing at this address.',root:'/',url:'/404',noindex:true,seed:404,scene:{strength:.8,light:.45,seed:44,camps:[{at:'#main',leg:0,phone:true,show:['bridge']}]},tag:'Off the trail · <b>404</b>',
 main:small('404 · off the trail','No trail here','This page moved, or never existed. The marked routes are below.','<a class="btn primary" href="/">Back to the trailhead</a><a class="btn" href="/projects/">Projects</a><a class="btn" href="/posts/">Writing</a>')}));
write('thanks/index.html',page({title:'Message sent · Misaq',desc:'Thanks for writing.',root:'../',url:'/thanks/',noindex:true,seed:352,scene:{strength:.8,light:.45,seed:35,camps:[{at:'#main',leg:0,phone:true,show:['trailhead']}]},tag:'Summit log · <b>signed</b>',
 main:small('Summit log','Thanks, it’s in the log','Your message is on its way to me. I read every one and reply by email.','<a class="btn primary" href="../">Back home</a><a class="btn" href="../posts/">Read something</a>')}));
write('about/index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>About · Misaq</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}/#about"><meta http-equiv="refresh" content="0; url=../#about"></head>
<body><p>About moved to the <a href="../#about">home page</a>.</p></body></html>
`);
const xml=s=>String(s).replace(/[<>&'"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]));
const rfc=d=>new Date(d+'T12:00:00Z').toUTCString();
// The whole post, for feed readers. They drop the site's styles, so a diagram becomes a list of what it shows; links become full addresses
const plain=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const feedBlock=b=>{
 const h=block(b);if(!h.startsWith('<figure'))return h;
 const rows=[...h.matchAll(/role="img" aria-label="([^"]*)"/g)].map(m=>m[1]),cap=h.match(/<figcaption>([\s\S]*?)<\/figcaption>/);
 if(!rows.length){const q=h.match(/<p class="rk-q">([\s\S]*?)<\/p>/);if(q)rows.push(plain(q[1]));rows.push(...[...h.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(m=>plain(m[1].replace(/<\/b>/,':</b>'))))}
 return `<ul>${rows.map(r=>`<li>${r}</li>`).join('')}</ul>${cap?`<p><em>${plain(cap[1])}</em></p>`:''}`;
};
const feedHtml=p=>p.blocks.map(feedBlock).join('\n').replace(/href="([^"]+)"/g,(m,u)=>`href="${new URL(u,`${SITE}/posts/${p.slug}/`)}"`).replace(/ (?:id|target|rel)="[^"]*"/g,'').replace(/]]>/g,']]]]><![CDATA[>');
write('rss.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Misaq · Writing</title>
    <link>${SITE}/posts/</link>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml"/>
    <description>Articles and short notes on LLMs, search and AI agents.</description>
    <language>en</language>
    <lastBuildDate>${rfc(POSTS[0].date)}</lastBuildDate>
${POSTS.map(p=>`    <item>
      <title>${xml(titleOf(p))}</title>
      <link>${SITE}/posts/${p.slug}/</link>
      <guid isPermaLink="true">${SITE}/posts/${p.slug}/</guid>
      <pubDate>${rfc(p.date)}</pubDate>
${p.tags.map(t=>`      <category>${xml(t)}</category>`).join('\n')}
      <description>${xml(p.excerpt)}</description>
      <content:encoded><![CDATA[${feedHtml(p)}]]></content:encoded>
    </item>`).join('\n')}
  </channel>
</rss>
`);
// lastmod: a project's last update month, a post's date; the hub pages take the newest of theirs
const month={Jan:'01',Feb:'02',Mar:'03',Apr:'04',May:'05',Jun:'06',Jul:'07',Aug:'08',Sep:'09',Oct:'10',Nov:'11',Dec:'12'};
const projDate=p=>{const [m,y]=String(p.updated).split(' ');return month[m]&&y?`${y}-${month[m]}-01`:null};
const newest=a=>a.filter(Boolean).sort().pop();
const urls=[['/',newest([...P.map(projDate),...POSTS.map(p=>p.date)])],['/projects/',newest(P.map(projDate))],['/posts/',POSTS[0].date],
 ...P.map(p=>[`/projects/${p.slug}/`,projDate(p)]),...POSTS.map(p=>[`/posts/${p.slug}/`,p.date])];
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u,d])=>`  <url><loc>${SITE}${u}</loc>${d?`<lastmod>${d}</lastmod>`:''}</url>`).join('\n')}
</urlset>
`);
write('robots.txt',`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built the home page, ${P.length+1} project pages, ${POSTS.length+1} writing pages, the 404 and thanks pages, /about/ redirect, rss.xml, sitemap.xml and robots.txt.`);
