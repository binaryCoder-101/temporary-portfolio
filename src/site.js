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
