// Builds the site into dist/: the home page (src/index.html), projects/ and projects/<slug>/,
// posts/ and posts/<slug>/ (from content/posts.json), the /about/ redirect, rss.xml, sitemap.xml and robots.txt.
// Shared look for the inner pages: src/site.css and src/site.js. Run: node scripts/build-pages.cjs
const fs=require('fs'),path=require('path');
const HERE=__dirname,ROOT=path.join(HERE,'..'),SRC=path.join(ROOT,'src'),DIST=path.join(ROOT,'dist'),SITE='https://misaque.dev',HOME=fs.readFileSync(path.join(SRC,'index.html'),'utf8');
const IMG_DIR=path.join(DIST,'images','Portfolio Project Images');
const GH='https://github.com/binaryCoder-101/';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

// Newest first: the order of the home page's index, then the smaller builds
const P=[
 {slug:'contextanvil',name:'ContextAnvil',badge:'Now',year:2026,tags:'llm backend',repo:GH+'contextanvil',
  line:'Fits LLM context into a hard token budget and reports every cut.',short:'Python · tiktoken · LiteLLM'},
 {slug:'neurograd',name:'NeuroGrad',badge:'Live demo',year:2026,updated:'Oct 2026',lang:'Python',tags:'ml',repo:GH+'NeuroGrad',demo:'https://neurograd.netlify.app/',
  line:'A scalar autograd engine and neural net library, built from scratch.',short:'Python · NumPy',
  about:['A lightweight scalar-valued autograd engine and neural network library, built from scratch in Python.','The live demo runs it in your browser.'],
  stack:['Python','NumPy','Jupyter','Autograd','Neural networks'],img:'(2)NeuroGrad.png'},
 {slug:'inquira',name:'Inquira',year:2026,updated:'Oct 2026',lang:'Python',tags:'llm',repo:GH+'Inquira',
  line:'Q&A with structured answers, confidence scores and LangSmith tracing.',short:'LangChain · Pydantic',
  about:['A lightweight AI-powered Q&A app built with LangChain, with structured responses, confidence scoring, error handling and LangSmith observability.'],
  stack:['Python','LangChain','Pydantic','LangSmith','OpenAI API'],img:'(1)Inquira.png'},
 {slug:'cinexplore-ai',name:'CineXplore AI',year:2026,updated:'Aug 2026',lang:'Python',tags:'llm backend',repo:GH+'rag-search-engine',
  line:'RAG search microservice for movie streaming catalogues.',short:'RAG · Vector search',
  about:['A RAG-based search engine microservice for movie streaming platforms.'],
  stack:['Python','RAG','LangChain','Vector search'],img:'(4)rag-search-engine.png'},
 {slug:'aetherx',name:'AetherX',year:2026,updated:'Sep 2026',lang:'Python',tags:'backend web',repo:GH+'AetherX',
  line:'Microblogging platform with JWT auth, profiles and image uploads.',short:'FastAPI · JWT',
  about:['A microblogging platform built with FastAPI: JWT authentication, user profiles, post management, image uploads and a clean HTML frontend.'],
  stack:['Python','FastAPI','JWT','HTML'],img:'(3)AetherX.png'},
 {slug:'agentic-ai-coding-assistant',name:'Coding agent',year:2026,updated:'May 2026',lang:'Python',tags:'llm cli',repo:GH+'agentic-ai-coding-assistant',
  line:'A CLI coding assistant built on the Gemini API.',short:'Python · Gemini API',
  about:['A command-line AI coding assistant built on the Gemini API.'],
  stack:['Python','Gemini API','AI agents','CLI'],img:'(5)agentic ai coding assistant.png'},
 {slug:'blog-aggregator-ts',name:'Blog aggregator',year:2026,updated:'Feb 2026',lang:'TypeScript',tags:'backend cli',repo:GH+'blog-aggregator-ts',
  line:'A command-line blog aggregator in TypeScript.',short:'TypeScript · Node.js',
  about:['A command-line blog aggregator, written in TypeScript on Node.js.'],
  stack:['TypeScript','Node.js','HTTP APIs','CLI'],img:'(6)Blog aggregator ts.png'},
 {slug:'pokedexcli-ts',name:'Pokédex CLI',year:2025,updated:'Nov 2025',lang:'TypeScript',tags:'cli',repo:GH+'pokedexcli-ts',
  line:'A Pokédex in the terminal, backed by a REST API.',short:'TypeScript · REST API',
  about:['A Pokédex you use from the terminal, written in TypeScript on Node.js and backed by a REST API.'],
  stack:['TypeScript','Node.js','REST API','CLI'],img:'(7)Pokedex.png'},
 {slug:'heart-disease-prediction-system',name:'Heart disease prediction',year:2025,updated:'Jul 2025',lang:'Python',tags:'ml web',repo:GH+'btech-final-year-project',
  line:'Estimates heart disease risk from medical parameters, across several ML models.',short:'Python · ML',
  about:['A web app that predicts the likelihood of heart disease from a patient’s medical parameters. Several machine learning algorithms are trained and evaluated to build the predictive models.'],
  stack:['Python','Machine learning','Jupyter'],img:'(8)btech final year project.png'},
 {slug:'number-guessing-game-javascript',name:'Number guessing game',year:2025,updated:'Mar 2025',lang:'JavaScript',tags:'web',repo:GH+'Number-Guessing-Game-JavaScript',
  line:'A small number guessing game in the browser.',short:'JavaScript · CSS',
  about:['A simple number guessing game in JavaScript.'],credit:'The Complete JavaScript Course by Jonas Schmedtmann',
  stack:['JavaScript','HTML','CSS'],img:'(9)Number guessing game.png'},
 {slug:'mini-shell',name:'Mini shell',year:2025,updated:'Feb 2025',lang:'Go',tags:'cli',repo:GH+'mini_shell',
  line:'A basic clone of the Linux terminal, written in Go.',short:'Go · CLI',
  about:['A basic clone of the Linux terminal, written in Go.'],
  stack:['Go','CLI','Shell'],img:'(10)Minishell.png'},
 {slug:'python-bookbot',name:'Bookbot',year:2025,updated:'Feb 2025',lang:'Python',tags:'cli',repo:GH+'python-bookbot',
  line:'Parses a book and prints a report on it.',short:'Python · CLI',
  about:['A small command-line bookbot: give it a book and it parses the text and generates a report.'],
  stack:['Python','CLI'],img:'(11)bookbot.png'},
];
const KIND={llm:'AI & LLMs',ml:'Machine learning',backend:'Backend',cli:'CLI tool',web:'Web'};
const num=i=>String(i+1).padStart(2,'0'),TOTAL=String(P.length).padStart(2,'0');
const pngSize=f=>{const b=fs.readFileSync(path.join(IMG_DIR,f));return[b.readUInt32BE(16),b.readUInt32BE(20)]};

// Pieces taken from the home page so the mark and links stay in one place
const mark=HOME.match(/<a class="mark"[\s\S]*?<\/a>/)[0];
const elsewhere=HOME.match(/<nav class="foot-col" aria-labelledby="foot-else">[\s\S]*?<\/nav>/)[0];
const follow=HOME.match(/<nav class="foot-col" aria-labelledby="foot-follow">[\s\S]*?<\/nav>/)[0];

function page({title,desc,root,url,sec,seed,tag,main,progress,type='website'}){
 const cur=s=>sec===s?' aria-current="page"':'';
 return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">
<meta property="og:site_name" content="Misaq"><meta property="og:type" content="${type}"><meta property="og:url" content="${SITE}${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta name="twitter:card" content="summary"><meta name="twitter:creator" content="@BinaryCoder101">
<link rel="icon" href="${root}favicon.ico?v=2" sizes="32x32"><link rel="icon" href="${root}favicon.svg?v=2" type="image/svg+xml"><link rel="apple-touch-icon" sizes="180x180" href="${root}favicon-180.png?v=2">
<script>document.documentElement.classList.add('js');try{if(localStorage.getItem('misaq-theme')==='light')document.documentElement.classList.add('light')}catch{}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&family=IBM+Plex+Mono:wght@400;500;700&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<link rel="alternate" type="application/rss+xml" title="Misaq's writing" href="${root}rss.xml">
<link rel="stylesheet" href="${root}site.css">
</head>
<body>
<header class="top-bar" id="top-bar"><div class="wrap top">
 ${mark.replace('href="#about"',`href="${root}"`).replace('Misaq, back to top','Misaq, home')}
 <nav aria-label="Main"><a href="${root}#about">About</a><a href="${root}projects/"${cur('work')}>Work</a><a href="${root}posts/"${cur('writing')}>Writing</a><a href="${root}#contact">Contact</a></nav>
 <div class="actions"><button class="theme" id="theme" type="button" aria-label="Switch to light theme">◐</button></div>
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
<script src="${root}site.js"></script>
</body>
</html>
`;
}

const ext=(href,label,cls='btn')=>`<a class="${cls}" href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
function prevNext(i){
 const a=P[i-1],b=P[i+1];
 return `<nav class="p-next" aria-label="More projects">${a?`<a class="prev" href="../${a.slug}/"><span class="mono">← Previous · ${num(i-1)}</span><span class="t">${esc(a.name)}</span></a>`:''}${b?`<a class="next" href="../${b.slug}/"><span class="mono">Next · ${num(i+1)} →</span><span class="t">${esc(b.name)}</span></a>`:''}</nav>`;
}

// A standard project page
function projectMain(p,i){
 const [w,h]=pngSize(p.img),kind=KIND[p.tags.split(' ')[0]];
 const links=p.demo?ext(p.demo,'Open the live demo','btn primary')+ext(p.repo,'Source on GitHub'):ext(p.repo,'Source on GitHub','btn primary');
 const dd=[
  ['Language',esc(p.lang)],
  ['Built with',`<ul class="chips">${p.stack.map(s=>`<li class="chip">${esc(s)}</li>`).join('')}</ul>`],
  ['Last updated',`${esc(p.updated)} <span class="mono">· on GitHub</span>`],
  ...(p.credit?[['Credit',esc(p.credit)]]:[]),
  ['Links',[p.demo&&`<a href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>`,`<a href="${p.repo}" target="_blank" rel="noopener">Repository ↗</a>`].filter(Boolean).join(' &nbsp;·&nbsp; ')]
 ];
 return `<main id="main" class="wrap">
 <header class="p-hero reveal">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">← All projects</a></nav>
  <p class="eyebrow">Project ${num(i)} · ${esc(kind)} · ${p.year}</p>
  <h1>${esc(p.name)}<span class="period">.</span></h1>
  <p class="lede">${esc(p.line)}</p>
  <div class="links">${links}</div>
 </header>
 <figure class="shot reveal"><img src="../../images/Portfolio%20Project%20Images/${encodeURIComponent(p.img).replace(/%2F/g,'/')}" alt="${esc(p.name)}, project illustration" width="${w}" height="${h}" decoding="async"></figure>
 <div class="p-body">
  <section class="prose reveal" aria-labelledby="about-h"><h2 class="label" id="about-h">About</h2>
   ${p.about.map(t=>`<p>${esc(t)}</p>`).join('\n   ')}
   <p class="aside">Setup steps and the rest of the details are in the <a href="${p.repo}#readme" target="_blank" rel="noopener">README on GitHub ↗</a></p>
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
const DONE=3,ELEV=[.9,.84,.75,.7,.61,.56,.48,.42,.34,.26,.17,.05];
const LAYERS=[
 {name:'Core library',why:'what pip install gets you',state:'use',chips:['Python 3.11–3.13','Pydantic v2','tiktoken','NumPy','PyYAML','Hugging Face tokenizers (extra)']},
 {name:'Tests & tooling',why:'how the guarantees are checked',state:'use',chips:['pytest','Hypothesis','pytest-benchmark','Ruff','Pyright (strict)','uv','pre-commit','GitHub Actions']},
 {name:'Benchmarks',why:'numbers, not claims',state:'next',chips:['BFCL tool calls','HotpotQA','Synthetic long chats','LLM response cache','Parquet results','Charts']},
 {name:'Optional extras',why:'smarter scoring and compression',state:'plan',chips:['sentence-transformers','Cross-encoder reranker','ONNX Runtime','LLMLingua-2','LiteLLM','diskcache','Redis','OpenTelemetry','LangGraph']},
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
function caMain(){
 const p=P[0];
 return `<main id="main">
<section class="wrap p-hero ca-hero has-topo" aria-labelledby="ca-title">
 <svg class="topo" data-seed="21" data-x="0.8" data-y="0.45" data-alt="2410" aria-hidden="true"></svg>
 <div class="reveal">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">← All projects</a></nav>
  <p class="eyebrow">Project 01 · Python library · 2026</p>
  <h1 id="ca-title">ContextAnvil<span class="period">.</span></h1>
  <p class="lede">A token-budgeted context assembler for LLM apps. When the system prompt, chat history, retrieved docs and tool schemas don’t all fit, it decides what goes in: <strong>ranked, compressed or dropped, never over the limit</strong>, with a report for every cut.</p>
  <div class="links">${ext(p.repo,'Source on GitHub','btn primary')}<a class="btn" href="#how">How it works ↓</a></div>
  <p class="status"><i aria-hidden="true"></i><span>Building v0.1 · <b>${DONE} of ${MILESTONES.length}</b> milestones done · <a href="#route">see the route</a></span></p>
 </div>
 <figure class="demo reveal" aria-labelledby="demo-title">
  <div class="demo-head"><span class="live"><i></i>Try it</span><span class="mono">allocator simulation · sample data</span></div>
  <p class="demo-title" id="demo-title">Drag the budget. Watch what the model gets.</p>
  <div class="scen" role="group" aria-label="Sample scenario"><button type="button" data-scen="support" aria-pressed="true">Support bot</button><button type="button" data-scen="tools" aria-pressed="false">Many-tools agent</button></div>
  <label class="slider"><span>Budget</span><input type="range" id="budget" min="600" max="7000" step="100" value="3000"><output id="budget-out" class="mono" for="budget">3,000</output></label>
  <p class="delta mono" id="demo-delta" aria-live="polite"></p>
  <div class="meter" id="meter" aria-hidden="true"></div>
  <ul class="items" id="items"></ul>
  <figcaption class="mono"><span id="demo-sum"></span><span id="demo-counts"></span></figcaption>
 </figure>
</section>

<section class="wrap p-sec" id="problem" aria-labelledby="problem-h">
 <div class="sec-head reveal"><h2 id="problem-h">Too much context, <em>one hard limit.</em></h2>
  <p>An LLM app gathers more context than a model will take. Most apps then truncate, which cuts whatever happens to come last: often the one document or tool that mattered. ContextAnvil treats it as a <strong>budgeting problem</strong>. Every piece gets a usefulness score and a few cheaper versions, and the assembler picks the best mix that fits.</p></div>
 <ul class="cards c4">
  <li class="card reveal"><div class="k"><span>System prompt</span><span>pinned</span></div><h3>Always sent.</h3><p>Pinned items are never dropped. If they alone don’t fit, the build says so instead of guessing.</p></li>
  <li class="card reveal"><div class="k"><span>Chat history</span><span>recency</span></div><h3>Recent turns stay whole.</h3><p>Older turns move as one group: kept, summarized or dropped together. Tool calls stay paired with their results.</p></li>
  <li class="card reveal"><div class="k"><span>Retrieved docs</span><span>relevance</span></div><h3>Ranked, then trimmed.</h3><p>Scored against the query. Weaker documents are truncated head-and-tail or left out.</p></li>
  <li class="card reveal"><div class="k"><span>Tool schemas</span><span>retrieval</span></div><h3>Only the tools it needs.</h3><p>The relevant tools make it in, minified when space is tight: names, types and required fields kept.</p></li>
 </ul>
</section>

<section class="wrap p-sec" id="how" aria-labelledby="how-h">
 <div class="sec-head reveal"><h2 id="how-h">Six steps, <em>one budget.</em></h2>
  <p><code>build()</code> runs the same pipeline every time, and each stage is swappable: scorers, compressors and the ordering policy are all config. What comes back is the messages to send, the tools to send, and a report on every decision.</p></div>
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
  <li class="card reveal"><div class="k"><span>Budget</span><span>property tests</span></div><h3>Never over the limit.</h3><p>Hypothesis throws random items, scores and budgets at it, 500+ examples per property. The prompt always fits, or <code>BudgetInfeasibleError</code> says the pinned items alone can’t.</p></li>
  <li class="card reveal"><div class="k"><span>Pinned</span><span>property tests</span></div><h3>What’s pinned stays in.</h3><p>The system prompt and the query are never dropped. Grouped items, like a tool call and its result, share one decision.</p></li>
  <li class="card reveal"><div class="k"><span>Determinism</span><span>property tests</span></div><h3>Same input, same prompt.</h3><p>Ties break by score, then by id, so a rebuild gives identical messages. Prompt caches stay warm and diffs stay readable.</p></li>
  <li class="card reveal"><div class="k"><span>Speed</span><span>perf tests</span></div><h3>Fast enough to ignore.</h3><p>Allocating 200 items stays under 5 ms. A full build with 50 docs, 80 tools and 40 messages stays under 30 ms.</p></li>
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
  <p>Twelve milestones, each with acceptance criteria and a stop for review. The first three are done and the benchmark harness is next. <strong>Never cut:</strong> the property tests, the benchmarks, and the playground’s core interaction.</p></div>
 <div class="route reveal">
  ${routeSvg()}
  <ol>
   ${MILESTONES.map(([m,n],i)=>`<li class="${i<DONE?'done':i===DONE?'now':''}${i===MILESTONES.length-1?' summit':''}" style="--y:${ELEV[i]}"><span class="pt" aria-hidden="true"></span><span class="m">${m}</span><span class="nm">${esc(n)}</span><span class="sr-only">${i<DONE?'(done)':i===DONE?'(in progress)':'(planned)'}</span></li>`).join('\n   ')}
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

// All projects
function indexMain(){
 return `<main id="main" class="wrap">
 <header class="p-hero reveal">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">← Home</a></nav>
  <p class="eyebrow">Projects · ${P.length}</p>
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

for(const d of ['projects','posts','about'])fs.rmSync(path.join(DIST,d),{recursive:true,force:true});
const write=(rel,html)=>{const f=path.join(DIST,rel);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html)};
write('projects/index.html',page({title:'Projects · Misaq',url:'/projects/',sec:'work',desc:'Everything Misaq has built: LLM tooling, backend services, machine learning and small CLI tools.',root:'../',seed:91,tag:`All projects · <b>${P.length}</b>`,main:indexMain()}));
P.forEach((p,i)=>write(`projects/${p.slug}/index.html`,page({title:`${p.name} · Misaq`,desc:p.line,root:'../../',url:`/projects/${p.slug}/`,sec:'work',seed:301+i*17,tag:`Project · <b>${num(i)} / ${TOTAL}</b>`,main:i?projectMain(p,i):caMain()})));


// ---------- Writing: posts/ and posts/<slug>/, from content/posts.json ----------
const POSTS=JSON.parse(fs.readFileSync(path.join(HERE,'..','content','posts.json'),'utf8')).sort((a,b)=>b.date.localeCompare(a.date));
// display titles in sentence case, as on the home page
const TITLE={'tf-idf':'TF-IDF: Why rare words matter in search','agent-loop':'The agent loop: how AI agents get things done','inverted-index':'Inverted indexes: how search finds documents fast'};
const RELATED={'tf-idf':'cinexplore-ai','inverted-index':'cinexplore-ai','agent-loop':'agentic-ai-coding-assistant'};
const titleOf=p=>TITLE[p.slug]||p.title;
const noteNo=i=>String(POSTS.length-i).padStart(2,'0'),NOTES=String(POSTS.length).padStart(2,'0');
const day=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const readTime=p=>Math.max(1,Math.ceil(p.blocks.map(([,v])=>Array.isArray(v)?v.join(' '):v).join(' ').split(/\s+/).length/200));
const anchor=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function block([type,v]){
 if(type==='h2')return `<h2 id="${anchor(v)}">${esc(v)}</h2>`;
 if(type==='code')return `<pre><code>${esc(v)}</code></pre>`;
 if(type==='quote')return `<blockquote><p>${esc(v)}</p></blockquote>`;
 if(type==='ol')return `<ol>${v.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`;
 return `<p>${esc(v)}</p>`;
}
function postMain(p,i){
 const heads=p.blocks.filter(b=>b[0]==='h2').map(b=>b[1]),rel=P.find(x=>x.slug===RELATED[p.slug]);
 const a=POSTS[i-1],b=POSTS[i+1];
 return `<main id="main" class="wrap">
 <article class="post" aria-labelledby="post-title">
  <header class="post-head reveal">
   <nav class="crumbs" aria-label="Breadcrumb"><a href="../">← All writing</a></nav>
   <p class="eyebrow">Note ${noteNo(i)} · <time datetime="${p.date}">${day(p.date)}</time> · ${readTime(p)} min read</p>
   <h1 id="post-title">${esc(titleOf(p))}</h1>
   <p class="lede">${esc(p.excerpt)}</p>
   <ul class="chips" aria-label="Topics">${p.tags.map(t=>`<li class="chip">${esc(t)}</li>`).join('')}</ul>
  </header>
  <div class="post-grid">
   <nav class="toc" aria-label="On this page"><p class="label">On this page</p><ol>${heads.map(h=>`<li><a href="#${anchor(h)}">${esc(h)}</a></li>`).join('')}</ol></nav>
   <div class="post-body">
    ${p.blocks.map(block).join('\n    ')}
    <footer class="post-foot">
     <div class="src"><p>This note started as a post on X, where the conversation around it lives.</p><div class="links"><a class="btn" href="${esc(p.source)}" target="_blank" rel="noopener">Read the original on X ↗</a><a class="btn" href="../../rss.xml">RSS feed</a></div></div>
     ${rel?`<a class="related" href="../../projects/${rel.slug}/"><span class="label">Related project</span><span class="t">${esc(rel.name)}</span><span class="d">${esc(rel.line)}</span></a>`:''}
    </footer>
   </div>
  </div>
 </article>
 <nav class="p-next" aria-label="More writing">${a?`<a class="prev" href="../${a.slug}/"><span class="mono">← Newer · Note ${noteNo(i-1)}</span><span class="t">${esc(titleOf(a))}</span></a>`:''}${b?`<a class="next" href="../${b.slug}/"><span class="mono">Older · Note ${noteNo(i+1)} →</span><span class="t">${esc(titleOf(b))}</span></a>`:''}</nav>
</main>`;
}
function postsIndex(){
 return `<main id="main" class="wrap">
 <header class="p-hero reveal">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">← Home</a></nav>
  <p class="eyebrow">Writing · ${POSTS.length} notes</p>
  <h1>What I’ve been learning<span class="period">.</span></h1>
  <p class="lede">Short notes on search, retrieval and AI agents: ideas I keep running into while building. Each one started as a post on X.</p>
  <div class="links"><a class="btn" href="../rss.xml">RSS feed</a><a class="btn" href="https://x.com/BinaryCoder101" target="_blank" rel="noopener">Follow on X ↗</a></div>
 </header>
 <ul class="posts">
  ${POSTS.map((p,i)=>`<li class="reveal"><a href="${p.slug}/"><span class="mono"><time datetime="${p.date}">${day(p.date)}</time><span class="rt">Note ${noteNo(i)} · ${readTime(p)} min</span></span><span class="ttl">${esc(titleOf(p))}<span class="ex">${esc(p.excerpt)}</span></span><span class="mono tags">${p.tags.map(esc).join(' · ')}</span></a></li>`).join('\n  ')}
 </ul>
 <p class="posts-note reveal">New notes show up in the <a href="../rss.xml">RSS feed</a>.</p>
</main>`;
}
write('posts/index.html',page({title:'Writing · Misaq',desc:'Short notes on search, retrieval and AI agents.',root:'../',url:'/posts/',sec:'writing',seed:83,tag:`All notes · <b>${POSTS.length}</b>`,main:postsIndex()}));
POSTS.forEach((p,i)=>write(`posts/${p.slug}/index.html`,page({title:`${titleOf(p)} · Misaq`,desc:p.excerpt,root:'../../',url:`/posts/${p.slug}/`,type:'article',sec:'writing',progress:true,seed:701+i*13,tag:`Note · <b>${noteNo(i)} / ${NOTES}</b>`,main:postMain(p,i)})));

// ---------- Home, shared files, the old /about/ address, feeds ----------
write('index.html',HOME);
for(const f of ['site.css','site.js'])fs.copyFileSync(path.join(SRC,f),path.join(DIST,f));
write('about/index.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>About · Misaq</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}/#about"><meta http-equiv="refresh" content="0; url=../#about"></head>
<body><p>About moved to the <a href="../#about">home page</a>.</p></body></html>
`);
const xml=s=>String(s).replace(/[<>&'"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]));
const rfc=d=>new Date(d+'T12:00:00Z').toUTCString();
write('rss.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Misaq · Writing</title>
    <link>${SITE}/posts/</link>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml"/>
    <description>Short notes on search, retrieval and AI agents.</description>
    <language>en</language>
    <lastBuildDate>${rfc(POSTS[0].date)}</lastBuildDate>
${POSTS.map(p=>`    <item>
      <title>${xml(titleOf(p))}</title>
      <link>${SITE}/posts/${p.slug}/</link>
      <guid isPermaLink="true">${SITE}/posts/${p.slug}/</guid>
      <pubDate>${rfc(p.date)}</pubDate>
${p.tags.map(t=>`      <category>${xml(t)}</category>`).join('\n')}
      <description>${xml(p.excerpt)}</description>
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
console.log(`Built the home page, ${P.length+1} project pages, ${POSTS.length+1} writing pages, /about/ redirect, rss.xml, sitemap.xml and robots.txt.`);
