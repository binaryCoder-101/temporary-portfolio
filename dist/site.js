// Project pages: theme, header, reveal-on-scroll, the ridge skyline, contour lines,
// the ContextAnvil allocator and the all-projects filters. Each part runs only where its markup exists.
(()=>{
const root=document.documentElement,$=s=>document.querySelector(s),fmt=n=>Math.round(n).toLocaleString('en-US');

// Theme: same stored choice as the home page
const themeBtn=$('#theme');
function setTheme(light){root.classList.toggle('light',light);themeBtn.setAttribute('aria-label',light?'Switch to dark theme':'Switch to light theme');try{localStorage.setItem('misaq-theme',light?'light':'dark')}catch{}}
setTheme(root.classList.contains('light'));
themeBtn.addEventListener('click',()=>setTheme(!root.classList.contains('light')));

// Header: frosted once the page scrolls
const bar=$('#top-bar'),onScroll=()=>bar.classList.toggle('scrolled',scrollY>8);
addEventListener('scroll',onScroll,{passive:true});onScroll();

// Sections ease in as they arrive
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.05,rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.reveal').forEach((el,i)=>{el.style.transitionDelay=(i%4)*40+'ms';io.observe(el)});

const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function noise(r,n,scale,oct){
 const out=new Float32Array(n);let amp=1,freq=1/scale,norm=0;
 for(let o=0;o<oct;o++){const pts=Math.ceil(n*freq)+2,v=Array.from({length:pts},()=>r()*2-1);
  for(let x=0;x<n;x++){const f=x*freq,i=Math.floor(f),t=f-i,s=t*t*(3-2*t);out[x]+=(v[i]*(1-s)+v[i+1]*s)*amp}
  norm+=amp;amp*=.5;freq*=2}
 for(let x=0;x<n;x++)out[x]/=norm;return out;
}
const f1=n=>n.toFixed(1);

// The skyline: three seeded ridgelines with pines, a rim of light and this project's flag
const ridge=$('.p-ridge');
function drawRidge(){
 if(!ridge)return;
 const W=root.clientWidth,H=ridge.clientHeight,r=rng(+ridge.dataset.seed),s=Math.min(1,H/150);
 const L=[{n:noise(r,W+1,280,5),base:.5,amp:.7,v:'far'},{n:noise(r,W+1,190,5),base:.66,amp:.5,v:'mid'},{n:noise(r,W+1,130,5),base:.82,amp:.34,v:'near'}],grove=noise(r,W+1,90,2);
 const ly=(l,x)=>Math.max(6,H*l.base-l.n[x]*H*l.amp),ny=x=>ly(L[2],x);
 // the flag stands on the near ridge's highest point in the right part of the page, clear of the title
 const pad=Math.max(0,(W-1120)/2)+(W<=900?20:32),a=Math.round(W<=600?W*.5:pad+(W-2*pad)*.6),b=Math.round(W<=600?W*.72:pad+(W-2*pad)*.78);
 let fx=a,top=ny(a);for(let q=a;q<=b;q+=2)if(ny(q)<top){top=ny(q);fx=q}
 const tag=ridge.querySelector('.ridge-tag'),tw=tag.offsetWidth||140,flip=fx+14*s+tw>W-12;
 let paths='',defs='',rim='';
 L.forEach((l,i)=>{let d=`M0 ${H}`;for(let x=0;x<=W;x+=4)d+=`L${x} ${f1(ly(l,x))}`;d+=`L${W} ${H}Z`;
  if(i===2){let x=0;while(x<W){const xi=Math.round(x),clear=flip?(x>fx-tw-24&&x<fx+8):(x>fx-8&&x<fx+tw+24),on=grove[xi]>.1&&!clear;
    if(on){const h=(6+r()*10)*s,y=ny(xi)+h*.2,w=h*.46;d+=`M${f1(x)} ${f1(y-h)}l${f1(-w/2)} ${f1(h)}h${f1(w)}Z`}x+=on?(3+r()*6)*s:8}
   for(let x=0;x<=W;x+=4)rim+=`${x?'L':'M'}${x} ${f1(ny(x))}`}
  const t=f1(H*(l.base-l.amp*.45));
  defs+=`<linearGradient id="pr${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${t}" x2="0" y2="${H}"><stop offset="0" style="stop-color:var(--ridge-${l.v})"/><stop offset=".6" style="stop-color:var(--ridge-${l.v});stop-opacity:.85"/><stop offset="1" style="stop-color:var(--ridge-${l.v});stop-opacity:0"/></linearGradient>`;
  paths+=`<path d="${d}" fill="url(#pr${i})"/>`});
 const ph=18*s;
 ridge.querySelector('svg').innerHTML=`<defs>${defs}</defs>${paths}<path d="${rim}" class="rim"/>`+
  `<path class="pole" d="M${fx} ${f1(top)}v${f1(-ph)}"/><path class="flag" d="M${fx+.5} ${f1(top-ph)}l${f1(9*s)} ${f1(3*s)}l${f1(-9*s)} ${f1(3*s)}Z"/>`;
 tag.style.left=(flip?fx-8-tw:fx+14*s)+'px';tag.style.top=Math.max(4,top-ph-3)+'px';
}
if(ridge){drawRidge();let w=root.clientWidth;new ResizeObserver(()=>{if(root.clientWidth!==w){w=root.clientWidth;drawRidge()}}).observe(document.body);document.fonts?.ready.then(drawRidge)}

// Contour lines behind a section: nested loops that never cross, an index line every fifth
function drawTopo(svg){
 const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;
 const r=rng(+svg.dataset.seed*7919),cx=W*+svg.dataset.x,cy=H*+svg.dataset.y,alt=+svg.dataset.alt;
 const h1=Array.from({length:5},(_,i)=>({k:i+2,a:(.25+r()*.6)/(i+1),p:r()*6.28})),s1=h1.reduce((s,h)=>s+h.a,0);
 const h2=Array.from({length:3},(_,i)=>({k:i+3,a:(.2+r()*.5)/(i+1),p:r()*6.28})),s2=h2.reduce((s,h)=>s+h.a,0);
 const step=Math.max(16,Math.min(W,H)*.06);let thin='',bold='',lbl='';
 for(let L=0;L<12;L++){
  const R=step*1.9+L*step;let d='',lx=0,ly=0;
  for(let a=0;a<=360;a+=3){const t=a*Math.PI/180;let n1=0,n2=0;for(const h of h1)n1+=h.a*Math.sin(h.k*t+h.p);for(const h of h2)n2+=h.a*Math.sin(h.k*t+h.p+L*.25);
   const rr=R*(1+.14*n2/s2)+step*1.5*n1/s1,x=cx+Math.cos(t)*rr*1.55,y=cy+Math.sin(t)*rr*.8;
   d+=`${a?'L':'M'}${f1(x)} ${f1(y)}`;if(a===330){lx=x;ly=y}}
  if(L%5===4){bold+=d+'Z';if(!lbl&&lx>8&&lx<W-60&&ly>14&&ly<H-8)lbl=`<text class="topo-lbl" x="${f1(lx+6)}" y="${f1(ly-4)}">${(alt+(L+1)*20).toLocaleString('en-US')}</text>`}
  else thin+=d+'Z';
 }
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 svg.innerHTML=`<path class="topo-line" d="${thin}"/><path class="topo-line idx" d="${bold}"/>${lbl}`;
}
const tro=new ResizeObserver(es=>es.forEach(e=>drawTopo(e.target)));
document.querySelectorAll('svg.topo').forEach(s=>{s.style.setProperty('--mx',(+s.dataset.x*100)+'%');s.style.setProperty('--my',(+s.dataset.y*100)+'%');tro.observe(s)});

// ContextAnvil playground: a browser port of the allocator in PLAN.md §5.4–5.7, on sample data
if($('#items')){
 const RESERVE=500;
 const SCENARIOS={
  support:[
   {id:'sys',sec:'system',name:'System prompt · support agent',tokens:280,pinned:true},
   {id:'t-coupon',sec:'tools',name:'apply_coupon',tokens:280,score:.08},
   {id:'t-refund',sec:'tools',name:'issue_refund',tokens:340,score:.88},
   {id:'t-lookup',sec:'tools',name:'lookup_order',tokens:260,score:.93},
   {id:'t-address',sec:'tools',name:'update_address',tokens:300,score:.22},
   {id:'h-old',sec:'history',name:'Turns 1–10 · older chat (grouped)',tokens:1450,score:.45,summary:180},
   {id:'d-refund',sec:'docs',name:'Refund policy',tokens:600,score:.95},
   {id:'d-ship',sec:'docs',name:'Shipping delays',tokens:640,score:.78},
   {id:'d-track',sec:'docs',name:'Order tracking guide',tokens:700,score:.52},
   {id:'d-gift',sec:'docs',name:'Gift card FAQ',tokens:560,score:.12},
   {id:'h-11',sec:'history',name:'Turn 11 · “order #4821, placed May 2”',tokens:90,score:.9},
   {id:'h-12',sec:'history',name:'Turn 12 · agent asks for the email',tokens:160,score:.55},
   {id:'q',sec:'query',name:'“My order hasn’t arrived. Can I get a refund?”',tokens:40,pinned:true}
  ],
  tools:[
   {id:'sys',sec:'system',name:'System prompt · travel assistant',tokens:220,pinned:true},
   {id:'t-hotel',sec:'tools',name:'book_hotel',tokens:560,score:.1},
   {id:'t-units',sec:'tools',name:'convert_units',tokens:260,score:.42},
   {id:'t-cal',sec:'tools',name:'create_calendar_event',tokens:410,score:.09},
   {id:'t-geo',sec:'tools',name:'geocode_city',tokens:300,score:.55},
   {id:'t-now',sec:'tools',name:'get_current_weather',tokens:380,score:.71},
   {id:'t-stock',sec:'tools',name:'get_stock_price',tokens:280,score:.04},
   {id:'t-fc',sec:'tools',name:'get_weather_forecast',tokens:420,score:.96},
   {id:'t-flights',sec:'tools',name:'search_flights',tokens:520,score:.15},
   {id:'t-mail',sec:'tools',name:'send_email',tokens:340,score:.06},
   {id:'t-tr',sec:'tools',name:'translate_text',tokens:300,score:.12},
   {id:'h-1',sec:'history',name:'Turn 1 · “I’m in Lisbon next week”',tokens:70,score:.62},
   {id:'q',sec:'query',name:'“What’s the weather in Lisbon tomorrow, in °C?”',tokens:30,pinned:true}
  ]
 };
 // Variants per item, with the plan's default utility factors
 const variants=it=>{
  const v=[{k:'full',t:it.tokens,u:1}];
  if(it.sec==='docs')v.push({k:'t50',t:Math.round(it.tokens*.5),u:.6},{k:'t25',t:Math.round(it.tokens*.25),u:.35});
  if(it.sec==='tools')v.push({k:'min',t:Math.round(it.tokens*.4),u:.85});
  if(it.summary)v.push({k:'sum',t:it.summary,u:.7});
  if(!it.pinned)v.push({k:'drop',t:0,u:0});
  return v;
 };
 // Greedy multiple-choice knapsack: start cheapest, then take the upgrade with the best utility per token that still fits
 function allocate(items,avail){
  const st=items.map(it=>{const vs=variants(it),ok=it.pinned?vs:vs.filter(v=>v.k==='drop');return{it,vs,s:it.pinned?1:it.score,cur:ok.reduce((a,b)=>b.t<a.t?b:a)}});
  let used=st.reduce((n,x)=>n+x.cur.t,0);
  if(used>avail)return{infeasible:true,used,st};
  for(;;){
   let best=null;
   for(const x of st)for(const v of x.vs){
    const du=x.s*(v.u-x.cur.u),dt=v.t-x.cur.t;
    if(du<=1e-9||used+dt>avail)continue;
    const r=dt<=0?Infinity:du/dt;
    if(!best||r>best.r||(r===best.r&&(x.s>best.x.s||(x.s===best.x.s&&x.it.id<best.x.it.id))))best={x,v,r,dt};
   }
   if(!best)break;
   best.x.cur=best.v;used+=best.dt;
  }
  return{used,st};
 }
 const LABEL={full:'kept',t50:'truncated 50%',t25:'truncated 25%',min:'minified',sum:'summarized',drop:'dropped'};
 const itemsEl=$('#items'),meter=$('#meter'),budgetEl=$('#budget');
 let scen='support',rows=[];
 function mount(){
  itemsEl.textContent='';meter.textContent='';
  rows=SCENARIOS[scen].map(it=>{
   const li=document.createElement('li');li.innerHTML='<span class="sec"></span><span class="name"></span><span class="pill"></span><span class="tok"></span>';
   li.querySelector('.sec').textContent=it.sec;li.querySelector('.name').textContent=it.name;li.title=it.name;itemsEl.append(li);
   const seg=document.createElement('span');meter.append(seg);return{it,li,seg};
  });
  const res=document.createElement('span');res.className='reserve';meter.append(res);
  assemble();
 }
 function assemble(){
  const total=+budgetEl.value,avail=total-RESERVE,items=SCENARIOS[scen];
  const before=items.reduce((n,it)=>n+it.tokens,0),out=allocate(items,avail);
  const counts={keep:0,compress:0,drop:0};
  out.st.forEach((x,i)=>{
   const r=rows[i],k=out.infeasible&&!x.it.pinned?'drop':x.cur.k,state=k==='full'?'keep':k==='drop'?'drop':'compress',t=out.infeasible&&!x.it.pinned?0:x.cur.t;
   counts[state]++;r.li.dataset.state=state;
   r.li.querySelector('.pill').textContent=x.it.pinned?'pinned':LABEL[k];
   r.li.querySelector('.tok').textContent=state==='compress'?`${fmt(t)}/${fmt(x.it.tokens)}`:fmt(t);
   r.seg.className=state;r.seg.style.flex=`0 0 ${Math.min(100,t/total*100)}%`;
  });
  meter.lastChild.style.flex=`0 0 ${RESERVE/total*100}%`;
  $('#budget-out').textContent=fmt(total);
  const delta=$('#demo-delta');
  if(out.infeasible){delta.classList.add('err');delta.innerHTML=`<b>BudgetInfeasibleError</b> pinned items need ${fmt(out.used)} tokens, only ${fmt(Math.max(0,avail))} fit`}
  else{delta.classList.remove('err');const pct=Math.round((1-out.used/before)*100);delta.innerHTML=`<b>${fmt(before)}</b> → <b>${fmt(out.used)}</b> tokens <span>${pct>0?'−'+pct+'%':'nothing cut'}</span>`}
  $('#demo-sum').textContent=out.infeasible?`${fmt(total)} budget − ${fmt(RESERVE)} answer reserve`:`${fmt(out.used)} / ${fmt(avail)} usable · ${fmt(RESERVE)} reserved for the answer`;
  $('#demo-counts').textContent=`${counts.keep} kept · ${counts.compress} compressed · ${counts.drop} dropped`;
 }
 document.querySelectorAll('[data-scen]').forEach(b=>b.addEventListener('click',()=>{scen=b.dataset.scen;document.querySelectorAll('[data-scen]').forEach(o=>o.setAttribute('aria-pressed',o===b));mount()}));
 budgetEl.addEventListener('input',assemble);mount();
}

// NeuroGrad: step backward through a small graph, the way the playground's Expression mode does.
// A tiny JavaScript autograd builds the graph and records one step per node, in reverse topological order.
const ngDemo=$('#ng-demo');
if(ngDemo){
 const W=104,H=54,NS='http://www.w3.org/2000/svg';
 const num=x=>{const r=+x.toFixed(4);return(Object.is(r,-0)?0:r).toString().replace('-','−')};
 const V=(data,name,pos,op='',kids=[])=>({data,name,pos,op,kids});
 const gn=v=>v.name.includes('·')?`(${v.name})`:v.name; // (x1·w1).grad reads unambiguously
 const mul=(a,b,name,pos)=>V(a.data*b.data,name,pos,'×',[a,b]);
 const add=(a,b,name,pos)=>V(a.data+b.data,name,pos,'+',[a,b]);
 const tanh=(a,name,pos)=>V(Math.tanh(a.data),name,pos,'tanh',[a]);
 const EX={
  neuron:{expr:'o = tanh(x1·w1 + x2·w2 + b)',build(){
   const x1=V(2,'x1',[8,8]),w1=V(-3,'w1',[8,70]),x2=V(0,'x2',[8,166]),w2=V(1,'w2',[8,228]),b=V(6.881373587,'b',[264,228]);
   const p1=mul(x1,w1,'x1·w1',[136,39]),p2=mul(x2,w2,'x2·w2',[136,197]),s=add(p1,p2,'s',[264,118]),n=add(s,b,'n',[392,173]);
   return tanh(n,'o',[520,173]);
  }},
  reuse:{expr:'c = a·b + a    (a is used twice)',build(){
   const a=V(2,'a',[96,40]),b=V(3,'b',[96,196]),m=mul(a,b,'a·b',[272,160]);
   return add(m,a,'c',[448,100]);
  }},
 };
 const graphEl=$('#ng-graph'),stepEl=$('#ng-step'),countEl=$('#ng-count'),exprEl=$('#ng-expr'),playBtn=$('#ng-play');
 let nodes,steps,k=0,timer=null;
 function load(key){
  const ex=EX[key],out=ex.build();exprEl.textContent=ex.expr;
  const topo=[],seen=new Set();(function visit(v){if(seen.has(v))return;seen.add(v);v.kids.forEach(visit);topo.push(v)})(out);
  nodes=topo;const users=new Map(nodes.map(v=>[v,[]]));nodes.forEach(c=>c.kids.forEach(v=>users.get(v).push(c)));
  const grad=new Map();steps=[];
  for(const v of [...topo].reverse()){
   if(v===out){grad.set(v,1);steps.push({v,lines:[`${v.name}.grad = 1`],note:'Start at the output: its gradient with respect to itself is 1.'});continue}
   let g=0;const lines=[];
   for(const c of users.get(v)){
    const cg=grad.get(c);let local,how;
    if(c.op==='+'){local=1;how=`1 × ${gn(c)}.grad = ${num(cg)}`}
    else if(c.op==='×'){const o=c.kids[0]===v?c.kids[1]:c.kids[0];local=o.data;how=`${o.name} × ${gn(c)}.grad = ${num(o.data)} × ${num(cg)} = ${num(local*cg)}`}
    else{local=1-c.data*c.data;how=`(1 − ${c.name}²) × ${c.name}.grad = (1 − ${num(c.data)}²) × ${num(cg)} = ${num(local*cg)}`}
    g+=local*cg;lines.push(`${gn(v)}.grad += ${how}`);
   }
   grad.set(v,g);
   const many=users.get(v).length>1;
   steps.push({v,lines:many?[...lines,`${gn(v)}.grad = ${num(g)}`]:lines,users:users.get(v),
    note:many?`${v.name} is used ${users.get(v).length===2?'twice':users.get(v).length+' times'}, so its gradient accumulates.`:users.get(v)[0].op==='tanh'?'tanh’s local derivative is 1 − tanh².':users.get(v)[0].op==='+'?'Addition passes the gradient straight through.':'Multiplication sends each input the other input’s value.'});
  }
  nodes.forEach(v=>v.g=grad.get(v));
  draw();go(0);
 }
 function el(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const a in attrs)e.setAttribute(a,attrs[a]);parent&&parent.append(e);return e}
 function draw(){
  const svg=el('svg',{viewBox:'0 0 632 290',role:'img','aria-label':'Computation graph'});
  for(const c of nodes)for(const v of c.kids){
   const[x1,y1]=v.pos,[x2,y2]=c.pos,ax=x1+W,ay=y1+H/2,bx=x2,by=y2+H/2,mx=(ax+bx)/2;
   v.edges=v.edges||[];v.edges.push(el('path',{class:'ng-e',d:`M${ax} ${ay}C${mx} ${ay} ${mx} ${by} ${bx} ${by}`},svg));
  }
  for(const v of nodes){
   const g=el('g',{class:'ng-n',transform:`translate(${v.pos[0]} ${v.pos[1]})`},svg);
   el('rect',{width:W,height:H,rx:9},g);
   const t=el('text',{x:10,y:17,class:'nm'},g);t.textContent=v.name;
   if(v.op){const o=el('text',{x:W-10,y:17,class:'op','text-anchor':'end'},g);o.textContent=v.op}
   const d=el('text',{x:10,y:33,class:'dv'},g);d.textContent=`data ${num(v.data)}`;
   v.gt=el('text',{x:10,y:47,class:'gv'},g);v.el=g;
  }
  graphEl.replaceChildren(svg);
 }
 function go(n){
  k=Math.max(0,Math.min(steps.length,n));
  const filled=new Set(steps.slice(0,k).map(s=>s.v)),cur=k?steps[k-1]:null;
  for(const v of nodes){
   v.el.classList.toggle('done',filled.has(v));v.el.classList.toggle('cur',!!cur&&cur.v===v);
   v.gt.textContent=filled.has(v)?`grad ${num(v.g)}`:'grad —';
   (v.edges||[]).forEach(e=>e.classList.remove('hot'));
  }
  if(cur&&cur.users)cur.v.edges.forEach((e,i)=>{e.classList.add('hot')});
  countEl.textContent=`Step ${k} / ${steps.length}`;
  stepEl.replaceChildren();
  if(!cur){const p=document.createElement('p');p.className='hint';p.textContent='Press Step to start backpropagation at the output.';stepEl.append(p)}
  else{for(const l of cur.lines){const p=document.createElement('p');p.textContent=l;stepEl.append(p)}const n2=document.createElement('p');n2.className='why';n2.textContent=cur.note;stepEl.append(n2)}
  $('#ng-back').disabled=k===0;$('#ng-next').disabled=k===steps.length;
  if(k===steps.length)stop();
 }
 function stop(){clearInterval(timer);timer=null;playBtn.textContent='▶';playBtn.setAttribute('aria-label','Play')}
 function play(){if(timer)return stop();if(k===steps.length)go(0);playBtn.textContent='❚❚';playBtn.setAttribute('aria-label','Pause');timer=setInterval(()=>go(k+1),1100)}
 $('#ng-next').addEventListener('click',()=>{stop();go(k+1)});
 $('#ng-back').addEventListener('click',()=>{stop();go(k-1)});
 $('#ng-reset').addEventListener('click',()=>{stop();go(0)});
 playBtn.addEventListener('click',play);
 ngDemo.addEventListener('keydown',e=>{if(e.target.closest('input,textarea'))return;if(e.key==='ArrowRight'){e.preventDefault();stop();go(k+1)}else if(e.key==='ArrowLeft'){e.preventDefault();stop();go(k-1)}else if(e.key===' '&&!e.target.closest('button')){e.preventDefault();play()}});
 ngDemo.tabIndex=-1;
 document.querySelectorAll('[data-ng]').forEach(b=>b.addEventListener('click',()=>{stop();document.querySelectorAll('[data-ng]').forEach(o=>o.setAttribute('aria-pressed',o===b));load(b.dataset.ng)}));
 load('neuron');
}

// NeuroGrad benchmark: time per training step against model size, log–log, one line per engine
const bench=$('#ng-bench');
if(bench){
 const data=JSON.parse($('#ng-bench-data').textContent),svg=$('#ng-bench-svg'),tip=$('#ng-bench-tip'),NS='http://www.w3.org/2000/svg';
 const SER=[['tensor','NeuroGrad tensor'],['torch','PyTorch'],['scalar','NeuroGrad scalar']];
 const fmtT=v=>v<1000?`${Math.round(v)} µs`:v<1e6?`${(v/1000).toFixed(v<1e4?2:1)} ms`:`${(v/1e6).toFixed(2)} s`;
 let Wd,Ht,m,iw,ih;
 const size=()=>{Wd=Math.max(340,Math.min(900,svg.parentNode.clientWidth||900));const s=Wd<560;Ht=s?300:340;m={l:s?52:62,r:s?108:136,t:14,b:46};iw=Wd-m.l-m.r;ih=Ht-m.t-m.b};size();
 const lx=Math.log10,xmin=lx(30),xmax=lx(1.6e6),ymin=2,ymax=lx(4e6);
 const X=p=>m.l+(lx(p)-xmin)/(xmax-xmin)*iw,Y=v=>m.t+(ymax-lx(v))/(ymax-ymin)*ih;
 let batch='32';
 const el=(tag,attrs,parent,text)=>{const e=document.createElementNS(NS,tag);for(const a in attrs)e.setAttribute(a,attrs[a]);if(text!=null)e.textContent=text;parent&&parent.append(e);return e};
 function render(){
  size();svg.setAttribute('viewBox',`0 0 ${Wd} ${Ht}`);svg.replaceChildren();
  const s=data.batches[batch];
  [[1e2,'100 µs'],[1e3,'1 ms'],[1e4,'10 ms'],[1e5,'100 ms'],[1e6,'1 s']].forEach(([v,t])=>{el('line',{class:'grid',x1:m.l,x2:m.l+iw,y1:Y(v),y2:Y(v)},svg);el('text',{class:'ax',x:m.l-10,y:Y(v)+4,'text-anchor':'end'},svg,t)});
  data.params.forEach((p,i)=>{el('line',{class:'tick',x1:X(p),x2:X(p),y1:m.t+ih,y2:m.t+ih+5},svg);el('text',{class:'ax',x:X(p),y:m.t+ih+19,'text-anchor':'middle'},svg,Wd<560?(p<1e3?p:p<1e6?Math.round(p/1e3)+'k':(p/1e6).toFixed(1)+'M'):p.toLocaleString('en-US'))});
  el('text',{class:'ax ttl',x:m.l+iw/2,y:Ht-6,'text-anchor':'middle'},svg,'parameters');
  const ends=[];
  SER.forEach(([k,name])=>{
   const pts=data.params.map((p,i)=>[p,s[k][i]]).filter(([,v])=>v!=null);
   el('path',{class:`ln ${k}`,d:pts.map(([p,v],i)=>`${i?'L':'M'}${X(p).toFixed(1)} ${Y(v).toFixed(1)}`).join('')},svg);
   pts.forEach(([p,v])=>el('circle',{class:`pt ${k}`,cx:X(p),cy:Y(v),r:4},svg));
   const[lp,lv]=pts[pts.length-1];ends.push({k,name,x:X(lp)+10,y:Y(lv)});
  });
  // direct labels at each line's end, nudged apart so they never overlap
  ends.sort((a,b)=>a.y-b.y);for(let i=1;i<ends.length;i++)if(ends[i].x>Wd-m.r-40&&ends[i-1].x>Wd-m.r-40&&ends[i].y-ends[i-1].y<16)ends[i].y=ends[i-1].y+16;
  ends.forEach(e=>el('text',{class:'lbl',x:e.x,y:e.y+4},svg,e.name));
  const xh=el('line',{class:'xh',y1:m.t,y2:m.t+ih,visibility:'hidden'},svg);
  const hit=el('rect',{class:'hit',x:m.l,y:m.t,width:iw,height:ih},svg);
  function show(ev){
   const r=svg.getBoundingClientRect(),sx=(ev.clientX-r.left)/r.width*Wd;
   let i=0,best=1e9;data.params.forEach((p,j)=>{const d=Math.abs(X(p)-sx);if(d<best){best=d;i=j}});
   const x=X(data.params[i]);xh.setAttribute('x1',x);xh.setAttribute('x2',x);xh.setAttribute('visibility','visible');
   tip.innerHTML=`<b>${data.params[i].toLocaleString('en-US')} parameters</b><span class="mono">h = ${data.hidden[i]} · batch ${batch}</span>`+SER.map(([k,n])=>`<div><i class="sw ${k}"></i>${n}<span>${s[k][i]==null?'not run':fmtT(s[k][i])}</span></div>`).join('');
   tip.hidden=false;const px=x/Wd*r.width,left=px>r.width*.55?px-tip.offsetWidth-12:px+12;tip.style.left=`${Math.max(0,left)}px`;tip.style.top=`${8}px`;
  }
  hit.addEventListener('pointermove',show);hit.addEventListener('pointerdown',show);
  hit.addEventListener('pointerleave',()=>{tip.hidden=true;xh.setAttribute('visibility','hidden')});
 }
 bench.querySelectorAll('[data-batch]').forEach(b=>b.addEventListener('click',()=>{batch=b.dataset.batch;bench.querySelectorAll('[data-batch]').forEach(o=>o.setAttribute('aria-pressed',o===b));tip.hidden=true;render()}));
 render();
 let rw=0;new ResizeObserver(()=>{const w=svg.parentNode.clientWidth;if(w&&w!==rw){rw=w;render()}}).observe(svg.parentNode);
}

// Inquira: one QAResponse shown the way the terminal shows it, or as /json. The answer is the README's example;
// the failure case is the fallback ask() returns when the model call raises.
const iqDemo=$('#iq-demo');
if(iqDemo){
 const Q='What is retrieval-augmented generation?';
 const R={
  ok:{answer:'Retrieval-augmented generation (RAG) is a technique that enhances language model responses by incorporating information retrieved from external knowledge sources.',confidence:'high',reasoning:'RAG combines search retrieval with generative models to ground responses in factual data.',follow_up_questions:['What are common vector databases used in RAG?','How does RAG differ from fine-tuning a model?'],sources_needed:false},
  fail:{answer:'I am sorry, I am not able to answer your question at the moment.',confidence:'low',reasoning:'Error: <the exception message>',follow_up_questions:['Could you please try again later?'],sources_needed:false},
 };
 const NOTE={ok:'The example answer from the README, drawn the way the terminal draws it.',fail:'What ask() returns when the model call raises: the same shape, low confidence, the error in reasoning.'};
 const h=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 let cs='ok',view='text';
 function text(r){
  const badge={high:'hi',medium:'md',low:'lo'}[r.confidence];
  return `<div class="tl"><span class="pr">Ask Inquira ❯</span> ${h(Q)}</div>
<div class="tp q"><span class="tt">🔍 Question</span><b>${h(Q)}</b></div>
<div class="tp a"><span class="tt">💡 Answer</span><p class="tw">${h(r.answer)}</p>
<table class="tm"><tr><th>Confidence</th><th>Sources Needed</th></tr><tr><td class="${badge}">● ${r.confidence.toUpperCase()}</td><td class="${r.sources_needed?'md':'dim'}">${r.sources_needed?'✓ Yes':'✗ No'}</td></tr></table>
<p class="th">Reasoning</p><p class="dim">${h(r.reasoning)}</p>
${r.follow_up_questions.length?`<p class="th">Follow-up Questions</p>${r.follow_up_questions.map(f=>`<p class="fq">  ❯ ${h(f)}</p>`).join('')}`:''}</div>`;
 }
 function json(r){
  const v=x=>typeof x==='string'?`<span class="js">"${h(x)}"</span>`:`<span class="jk">${x}</span>`;
  const rows=Object.entries(r).map(([k,x])=>`  <span class="jy">"${k}"</span>: ${Array.isArray(x)?`[\n${x.map(i=>`    ${v(i)}`).join(',\n')}\n  ]`:v(x)}`);
  return `<div class="tl"><span class="pr">Ask Inquira ❯</span> ${h(Q)}</div><pre class="tj">{\n${rows.join(',\n')}\n}</pre>`;
 }
 function render(){$('#iq-term').innerHTML=view==='text'?text(R[cs]):json(R[cs]);$('#iq-note').textContent=NOTE[cs]}
 const pick=(attr,set)=>iqDemo.querySelectorAll(`[${attr}]`).forEach(b=>b.addEventListener('click',()=>{iqDemo.querySelectorAll(`[${attr}]`).forEach(o=>o.setAttribute('aria-pressed',o===b));set(b.getAttribute(attr));render()}));
 pick('data-iq-case',v=>cs=v);pick('data-iq-view',v=>view=v);
 render();
}

// A note: a reading-progress line under the header, and the contents list follows the section on screen
const postBody=$('.post-body');
if(postBody){
 const prog=$('.read-progress i'),links=[...document.querySelectorAll('.toc a')],heads=links.map(a=>document.getElementById(decodeURIComponent(a.hash.slice(1))));
 function onRead(){
  const top=postBody.getBoundingClientRect().top+scrollY,start=top-innerHeight*.5,end=top+postBody.offsetHeight-innerHeight;
  prog.style.transform=`scaleX(${Math.max(0,Math.min(1,(scrollY-start)/Math.max(1,end-start))).toFixed(3)})`;
  let cur=-1;heads.forEach((h,i)=>{if(h&&h.getBoundingClientRect().top<innerHeight*.35)cur=i});
  links.forEach((a,i)=>i===cur?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
 }
 addEventListener('scroll',onRead,{passive:true});addEventListener('resize',onRead);onRead();
}

// All projects: filter by kind, search by anything on the row
const list=$('#all');
if(list){
 const rows=[...list.children],q=$('#q'),chips=[...document.querySelectorAll('[data-f]')],count=$('#count'),empty=$('#empty');let kind='all';
 function apply(){
  const t=q.value.trim().toLowerCase();let n=0;
  rows.forEach(li=>{const ok=(kind==='all'||li.dataset.tags.split(' ').includes(kind))&&(!t||li.textContent.toLowerCase().includes(t));li.hidden=!ok;if(ok){n++;li.classList.add('in')}});
  count.textContent=n===rows.length?`${n} projects`:`${n} of ${rows.length}`;empty.hidden=n>0;
 }
 chips.forEach(c=>c.addEventListener('click',()=>{kind=c.dataset.f;chips.forEach(o=>o.setAttribute('aria-pressed',o===c));apply()}));
 q.addEventListener('input',apply);
 addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement!==q){e.preventDefault();q.focus()}});
 apply();
}
})();
