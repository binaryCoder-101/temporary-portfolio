// The pieces at the top of some project pages (markup: DEMOS in scripts/build-pages.cjs). Each page has one of them
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=ms=>new Promise(r=>setTimeout(r,ms));
const whenSeen=(el,run)=>{const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();run()}},{threshold:.35});io.observe(el)};

// Guessing game: the original's rules. 1 to 20, 20 points, one less for every wrong guess
const gm=document.querySelector('.gm');
if(gm){
 const $=s=>gm.querySelector(s),face=$('.gm-face'),head=$('.gm-say b'),sub=$('.gm-say span'),score=$('.score'),best=$('.best'),range=$('.gm-range'),nums=[...gm.querySelectorAll('.gm-nums button')];
 let secret,lo,hi,tries,over,high=0;
 const reach=n=>nums.forEach((b,i)=>b.tabIndex=i===n-1?0:-1);
 const draw=()=>{
  nums.forEach((b,i)=>b.setAttribute('aria-disabled',over||i+1<lo||i+1>hi));
  range.style.setProperty('--lo',lo);range.style.setProperty('--hi',hi);score.textContent=20-tries+(over?1:0);
 };
 const start=()=>{
  secret=Math.trunc(Math.random()*20)+1;lo=1;hi=20;tries=0;over=false;
  gm.classList.remove('won');face.textContent='?';head.textContent='Pick a number.';sub.textContent='It’s somewhere from 1 to 20.';
  nums.forEach((b,i)=>{b.className='';delete b.dataset.way;b.setAttribute('aria-label',i+1)});reach(10);draw();
 };
 const guess=n=>{
  const b=nums[n-1];tries++;
  if(n===secret){
   over=true;lo=hi=n;high=Math.max(high,21-tries);best.textContent=high;
   gm.classList.add('won');b.className='won';face.textContent=n;head.textContent=`Right, it was ${n}.`;
   sub.textContent=(tries===1?'First try. That’s luck.':`Found in ${tries} guesses.`)+(tries>5?' Halving the range never needs more than five.':'');
  }else{
   const up=n>secret;if(up)hi=n-1;else lo=n+1;
   b.className='tried';b.dataset.way=up?'↓':'↑';b.setAttribute('aria-label',`${n}, too ${up?'high':'low'}`);
   head.textContent=up?'Too high.':'Too low.';sub.textContent=lo===hi?`Only ${lo} is left.`:`It’s somewhere from ${lo} to ${hi}.`;
  }
  draw();
 };
 $('.gm-nums').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n=nums.indexOf(b)+1;reach(n);if(b.getAttribute('aria-disabled')!=='true')guess(n)});
 // The arrow keys move along the numbers still in play
 $('.gm-nums').addEventListener('keydown',e=>{
  const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!step)return;e.preventDefault();
  const n=over?0:Math.min(hi,Math.max(lo,nums.indexOf(document.activeElement)+1+step));if(n){reach(n);nums[n-1].focus()}
 });
 $('.piece-btn').addEventListener('click',start);start();
}

// Mini shell: types the recorded session again, and shows who runs each command. The blog aggregator (.fd) replays its session the same way, and fills its drawing as it goes
const sh=document.querySelector('.sh');
if(sh&&still)sh.querySelector('.piece-btn').hidden=true;
else if(sh){
 const btn=sh.querySelector('.piece-btn'),lines=[...sh.querySelectorAll('.sh-term p')],chips=[...sh.querySelectorAll('.sh-ways li')];
 lines.filter(l=>l.classList.contains('cmd')).forEach(l=>{l.dataset.text=l.textContent;l.innerHTML='<span class="shown"></span><span class="rest"></span>'});
 const type=(l,n)=>{l.firstChild.textContent=l.dataset.text.slice(0,n);l.lastChild.textContent=l.dataset.text.slice(n)};
 const parts=[...sh.querySelectorAll('[data-on]')],cmds=lines.filter(l=>l.dataset.text),twice=sh.querySelector('.twice');let run=0;
 const upTo=n=>{parts.forEach(p=>p.classList.toggle('on',+p.dataset.on<=n));if(twice)twice.classList.toggle('again',n>5)};
 const light=l=>{if(l)upTo(cmds.indexOf(l)+1);chips.forEach(c=>{if(c.classList.contains('now'))c.classList.replace('now','ran')});const c=l&&chips.find(c=>c.textContent===l.dataset.text.split(' ')[0]);if(c){c.classList.remove('ran');c.classList.add('now')}};
 const end=()=>{run++;lines.forEach(l=>{l.classList.remove('soon','now');if(l.dataset.text){type(l,99);light(l)}});light();btn.textContent='Replay'};
 const reset=()=>{upTo(0);chips.forEach(c=>c.classList.remove('ran','now'));lines.forEach(l=>{l.classList.add('soon');l.classList.remove('now');if(l.dataset.text)type(l,0)})};
 const play=async()=>{
  const me=++run,off=()=>me!==run;reset();btn.textContent='Skip';
  for(const l of lines){
   if(l.dataset.text){
    await wait(l===lines[0]?300:270);if(off())return;
    lines.forEach(o=>o.classList.toggle('now',o===l));l.classList.remove('soon');await wait(170);
    for(let n=1;n<=l.dataset.text.length;n++){if(off())return;type(l,n);await wait(32)}
    await wait(110);if(off())return;light(l);
   }else{await wait(60);if(off())return;l.classList.remove('soon')}
  }
  await wait(700);if(!off())end();
 };
 btn.addEventListener('click',()=>btn.textContent==='Skip'?end():play());reset();whenSeen(sh.querySelector('.sh-term'),play);
}

// CineXplore: merges the two example lists the project's two ways, and keeps a line from each film's place in them to its merged place
const cx=document.querySelector('.cx');
if(cx){
 const $=s=>cx.querySelector(s),map=$('.cx-map'),svg=map.querySelector('svg'),btn=$('.piece-btn'),slide=$('.cx-mix input'),hows=[...cx.querySelectorAll('.cx-how button')],K=60,SHOWN=5,ROW=62;
 const lists=['key','mean'].map(k=>[...map.querySelectorAll(`.${k} li`)]),ol=$('.both ol');
 // In the order the project finds them (the words list, then the meaning list), because equal totals keep that order
 const names=[...new Set(lists.flat().map(l=>l.dataset.film))];
 const films=names.map(name=>{const row=ol.querySelector(`[data-film="${name}"]`),from=lists.map(l=>l.find(e=>e.dataset.film===name));
  return{name,row,from,score:from.map(e=>e?+e.dataset.score:0),place:from.map((e,i)=>e?lists[i].indexOf(e)+1:0),p:+row.style.getPropertyValue('--p')}});
 const links=films.flatMap(f=>f.from.map((e,s)=>({f,e,s}))).filter(l=>l.e);
 svg.innerHTML=links.map(l=>`<path class="${'km'[l.s]}" pathLength="1"/>`).join('');links.forEach((l,i)=>l.path=svg.children[i]);
 let how='score',alpha=.5,frame=0,introEnd=0;
 // Layout positions, not getBoundingClientRect: the merged rows are scaled down until they appear
 const draw=()=>{
  const both=ol.parentElement,L=both.offsetLeft,T=both.offsetTop+ol.offsetTop+27;
  for(const{f,e,s,path}of links){
   const sec=e.closest('section'),x=sec.offsetLeft+e.offsetLeft+(s?0:e.offsetWidth),y=sec.offsetTop+e.offsetTop+e.offsetHeight/2,X=L+(s?ol.offsetWidth:0),Y=T+f.p*ROW,h=(X-x)/2;
   path.setAttribute('d',`M${x} ${y}C${x+h} ${y} ${X-h} ${Y} ${X} ${Y}`);
  }
 };
 const place=()=>{films.forEach(f=>f.row.style.setProperty('--p',f.p.toFixed(3)));draw()};
 // Each frame moves the rows part of the way to their new places, so the slider can keep changing them
 const move=now=>{
  const last=move.t||now-16,k=1-Math.exp(-(now-last)/75);move.t=now;let busy=false;
  films.forEach(f=>{f.p+=(f.to-f.p)*k;if(Math.abs(f.to-f.p)<.004)f.p=f.to;else busy=true});place();
  if(busy)frame=requestAnimationFrame(move);else{frame=0;move.t=0}
 };
 const merge=()=>{
  const score=how==='score',w=[alpha,1-alpha];
  films.forEach(f=>{f.bits=f.from.map((e,i)=>e?score?w[i]*f.score[i]:1/(K+f.place[i]):0);f.sum=f.bits[0]+f.bits[1]});
  const order=[...films].sort((a,b)=>+(b.sum-a.sum).toFixed(9));
  order.forEach((f,r)=>{
   f.to=r;const gone=r>=SHOWN||!f.sum,row=f.row;row.classList.toggle('gone',gone);row.classList.toggle('top',!r);row.setAttribute('aria-hidden',gone);
   row.style.setProperty('--r',r);row.firstElementChild.textContent=r+1;row.lastElementChild.textContent=f.sum.toFixed(score?3:4);
   row.querySelector('small').innerHTML=f.bits.map((b,i)=>f.from[i]?`<span class="${'km'[i]}">${score?b.toFixed(3):`1/${K+f.place[i]}`}</span>`:'').filter(Boolean).join(' + ');
   f.from.forEach(e=>e&&e.classList.toggle('out',gone));
  });
  links.forEach(({f,s,path})=>{const n=score?w[s]*2:1;path.style.setProperty('--r',f.to);path.style.opacity=f.to>=SHOWN||!n?0:Math.min(.95,.3+.55*n);path.style.strokeWidth=.6+n});
  const pct=Math.round(alpha*100),top=order[0];
  cx.classList.toggle('by-place',!score);hows.forEach(b=>b.setAttribute('aria-pressed',b.dataset.how===how));
  slide.style.setProperty('--a',alpha);slide.setAttribute('aria-valuetext',`${pct}% keywords, ${100-pct}% meaning`);
  $('.cx-mix .k b').textContent=pct+'%';$('.cx-mix .m b').textContent=100-pct+'%';
  $('.cx-cmd').textContent=score?'weighted-search':'rrf-search';
  $('.cx-sum').textContent=score?`alpha ${alpha.toFixed(2)}`:'1 / (60 + rank), added up';
  const why=!score?'Second place in both lists is enough to win.':top.place[0]===1?'The words count for more, and it tops that list.':top.place[1]===1?'The meaning counts for more, and it tops that list.':'It tops neither list, but it’s strong on both.';
  const note=`<b>${top.name} comes first.</b> ${why}`,n=$('.cx-note');if(n.innerHTML!==note)n.innerHTML=note;
 };
 const change=()=>{
  clearTimeout(introEnd);cx.classList.remove('intro','wait');merge();
  if(still){films.forEach(f=>f.p=f.to);place()}else if(!frame){move.t=0;frame=requestAnimationFrame(move)}
 };
 // Once the choice is made, the rows also stand in that order for screen readers
 const settle=()=>[...films].sort((a,b)=>a.to-b.to).forEach(f=>ol.append(f.row));
 slide.value=.5;slide.addEventListener('input',()=>{alpha=+slide.value;change()});slide.addEventListener('change',settle);
 hows.forEach(b=>b.addEventListener('click',()=>{how=b.dataset.how;change();settle()}));
 merge();films.forEach(f=>f.p=f.to);place();new ResizeObserver(draw).observe(map);
 if(still)btn.hidden=true;
 else{
  const play=()=>{clearTimeout(introEnd);cx.classList.remove('intro');cx.classList.add('wait');cx.offsetWidth;cx.classList.add('intro');cx.classList.remove('wait');introEnd=setTimeout(()=>cx.classList.remove('intro'),3200)};
  cx.classList.add('wait');whenSeen(map,()=>cx.classList.contains('wait')&&play());btn.addEventListener('click',play);
 }
}
// A row of buttons with one of them on
const choose=(group,pick)=>{const all=[...group.querySelectorAll('button')];group.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;all.forEach(o=>o.setAttribute('aria-pressed',o===b));pick(all.indexOf(b),b)})};
const count=n=>n.toLocaleString('en-US');

// Bookbot: main.py's own steps. Lowercase the text, count the letters, sort by the count; equal counts keep the order they were found in
const bk=document.querySelector('.bk');
if(bk){
 const bars=bk.querySelector('.bk-bars'),box=bk.querySelector('textarea'),[head,sub]=bk.querySelector('.bk-say').children,said=[head.innerHTML,sub.innerHTML],els=new Map([...bars.children].map(l=>[l.dataset.c,l])),book=[...bars.children].map(l=>[l.dataset.c,+l.dataset.n]);
 const show=list=>{
  const max=list.length?list[0][1]:1,seen=new Set();
  list.slice(0,26).forEach(([c,n],i)=>{
   let l=els.get(c);if(!l){l=document.createElement('li');l.innerHTML='<i></i><b></b><span class="sr-only"></span>';l.children[1].textContent=c;els.set(c,l)}
   seen.add(l);l.className=i?'':'first';l.style.setProperty('--p',i);l.style.setProperty('--h',(n/max).toFixed(4));l.lastChild.textContent=n===1?'once':`${n} times`;bars.append(l);
  });
  els.forEach(l=>{if(!seen.has(l))l.className='off'});
 };
 const read=()=>{
  const text=box.value,own=text.trim()!=='';bk.classList.toggle('own',own);
  if(!own){show(book);[head.innerHTML,sub.innerHTML]=said;return}
  const words=text.trim().split(/\s+/).length,found=new Map();
  for(const c of text.toLowerCase())if(/\p{L}/u.test(c))found.set(c,(found.get(c)||0)+1);
  const list=[...found].sort((a,b)=>b[1]-a[1]);show(list);
  head.textContent=`${count(words)} word${words===1?'':'s'}`;sub.textContent=list.length?`“${list[0][0]}” comes first, found ${list[0][1]===1?'once':count(list[0][1])+' times'}.`:'No letters in there yet.';
 };
 box.addEventListener('input',read);bk.querySelector('.piece-btn').addEventListener('click',()=>{box.value='';read();box.focus()});show(book);read();
}

// Pokédex: commandCatch's rule. A random number below the base experience has to be 40 or less
const pk=document.querySelector('.pk');
if(pk){
 const [head,sub]=pk.querySelector('.pk-say').children,got=pk.querySelector('.pk-got b'),rows=[...pk.querySelectorAll('.pk-rows button')],first=[head.textContent,sub.firstChild.textContent];let turn=0,busy=0;
 rows.forEach(b=>b.addEventListener('click',async()=>{
  if(busy)return;busy=1;const me=turn,{name}=b.dataset,xp=+b.dataset.xp,roll=Math.floor(Math.random()*xp),ball=b.querySelector('em');
  rows.forEach(r=>r.classList.remove('thrown'));ball.style.setProperty('--at',0);ball.offsetWidth;
  head.textContent=`Throwing a Pokeball at ${name}...`;sub.textContent='The ball has to land on 40 or below.';
  b.classList.add('thrown');ball.style.setProperty('--at',(roll+.5)/xp);await wait(still?0:760);busy=0;if(me!==turn)return;
  const caught=roll<=40;if(caught)b.classList.add('got');
  head.textContent=caught?`${name} was caught!`:`${name} escaped!`;sub.textContent=`The ball landed on ${roll}.`+(xp<=41?' This one can’t get away.':'');
  got.textContent=rows.filter(r=>r.classList.contains('got')).length;
 }));
 pk.querySelector('.piece-btn').addEventListener('click',()=>{turn++;rows.forEach(r=>r.classList.remove('thrown','got'));[head.textContent,sub.textContent]=first;got.textContent=0});
}

// Heart disease: five small models on two values. The areas, scores and nearest records are recorded; this only draws them
const hr=document.querySelector('.hr');
if(hr){
 const q=s=>hr.querySelector(s),all=s=>[...hr.querySelectorAll(s)],D=JSON.parse(q('.hr-data').textContent),M=D.models,P=D.people,N=P.length;
 const cv=q('canvas'),cx=cv.getContext('2d'),map=q('.hr-map'),dots=all('.hr-map>i'),scores=all('.hr-pick b'),svg=q('.hr-map svg'),kr=q('#hr-k'),who=q('.hr-who');
 M.forEach(m=>m.sets.forEach(s=>{const b=atob(s.area);s.bit=i=>b.charCodeAt(i>>3)>>(7-(i&7))&1}));
 const SVM=1,RF=3,NN=4;let W,H,now,fr=0,cur=0,me=-1,ill,well;const set=()=>M[cur].sets[M[cur].at],K=()=>M[NN].sets[M[NN].at].v;
 // The recorded grid, smoothed to the chart's own size so the borders stay clean
 const field=s=>{const key=W+'x'+H;if(s.key===key)return s.f;const f=new Float32Array(W*H);for(let y=0;y<H;y++){const v=y/(H-1)*(s.h-1),j=Math.min(s.h-2,v|0),b=v-j;for(let x=0;x<W;x++){const u=x/(W-1)*(s.w-1),i=Math.min(s.w-2,u|0),a=u-i,p=j*s.w+i,t=(s.bit(p)*(1-a)+s.bit(p+1)*a)*(1-b)+(s.bit(p+s.w)*(1-a)+s.bit(p+s.w+1)*a)*b;f[y*W+x]=Math.min(1,Math.max(0,(t-.5)*3+.5))}}s.key=key;return s.f=f};
 const rgb=v=>{const e=document.createElement('i');e.style.color=`var(${v})`;hr.append(e);const c=getComputedStyle(e).color.match(/[\d.]+/g).map(Number);e.remove();return c};
 const paint=()=>{const im=cx.createImageData(W,H),o=im.data;for(let i=0,p=0;i<now.length;i++,p+=4){const t=now[i];for(let c=0;c<3;c++)o[p+c]=well[c]+(ill[c]-well[c])*t;o[p+3]=62}cx.putImageData(im,0,0)};
 const near=n=>D.nearAt[n+','+K()]||D.near[n].slice(0,K()),px=a=>(a-27)/52*W,py=h=>(205-h)/137*H;
 const links=()=>{const on=cur===NN&&me>=0;map.classList.toggle('one',on);q('.hr-sq').hidden=!on;dots.forEach((e,i)=>e.classList.toggle('me',on&&i===me));if(!on){svg.textContent='';return}
  const [a,h]=P[me],s=[...new Set(near(me))].map(i=>D.rows[i]);svg.innerHTML=s.map(r=>`<line x1="${px(a)}" y1="${py(h)}" x2="${px(r[0])}" y2="${py(r[1])}"/>`).join('')+s.map(r=>`<rect x="${px(r[0])-5}" y="${py(r[1])-5}" width="10" height="10" rx="1" style="fill:var(${r[2]?'--warm':'--cool'})"/>`).join('')};
 const SAY=['One straight line. Anyone below it counts as heart disease.',{linear:'Also a straight line, placed by the people closest to it.',poly:'Now the line is allowed to curve, though here it barely does.',rbf:'Judges people by who they’re close to, but lands on nearly the same line.',sigmoid:'This one breaks down and calls everyone healthy.'},'Yes-or-no cuts on one value at a time, so the areas come out as blocks.'];
 const words=()=>{const s=set(),r=` Right for ${s.right} of ${N} people.`;if(cur===SVM)return SAY[1][s.v]+r;if(cur===RF)return `${s.v} trees vote, so one odd tree matters less.`+r;if(cur!==NN)return SAY[cur]+r;const k=K();if(me<0)return `Goes with the majority of the ${k} most similar records.`+r;
  const [a,h,t]=P[me],n=near(me).reduce((s,i)=>s+D.rows[i][2],0),yes=n*2>=k;return `Aged ${a}, reached ${h}. ${n} of the ${k} closest records had heart disease${n*2===k?', and a tie counts as yes':''}, so it says ${yes?'heart disease':'no heart disease'}. That’s ${yes===!!t?'right':'wrong'}.`};
 const draw=ms=>{const m=M[cur],s=set(),n=m.sets.length;scores.forEach((b,i)=>b.textContent=M[i].sets[M[i].at].right);
  q('.hr-set').hidden=n<2;q('.hr-kern').hidden=cur!==SVM;q('.hr-num').hidden=cur!==RF&&cur!==NN;who.hidden=cur!==NN;map.classList.toggle('tune',cur===NN);
  if(cur===RF||cur===NN){const t=cur===RF?`Grow ${s.v} trees`:`Ask ${s.v} neighbours`;kr.max=n-1;kr.value=m.at;kr.style.setProperty('--a',m.at/(n-1));kr.setAttribute('aria-valuetext',`${s.v} ${cur===RF?'trees':'neighbours'}, right for ${s.right} of ${N}`);q('.hr-num label').textContent=t}
  who.textContent=me<0?'Show one person':'Show everyone';dots.forEach((e,i)=>{e.classList.toggle('off',s.ok[i]==='0');e.classList.toggle('ok',s.ok[i]==='1')});q('.hr-say').textContent=words();if(!now)return;links();
  const to=field(s),from=now.slice(),t0=performance.now();cancelAnimationFrame(fr);const go=t=>{const k=still?1:Math.min(1,Math.max(0,(t-t0)/ms)),e=k*k*(3-2*k);for(let i=0;i<now.length;i++)now[i]=from[i]+(to[i]-from[i])*e;paint();if(k<1)fr=requestAnimationFrame(go)};fr=requestAnimationFrame(go)};
 const fit=force=>{const w=Math.round(cv.clientWidth),h=Math.round(cv.clientHeight);if(!w||!h||force!==1&&w===W&&h===H)return;cancelAnimationFrame(fr);W=cv.width=w;H=cv.height=h;ill=rgb('--warm');well=rgb('--cool');now=field(set()).slice();paint();links()};
 fit();draw(420);new ResizeObserver(()=>fit()).observe(cv);
 choose(q('.hr-pick'),i=>{cur=i;draw(420)});choose(q('.hr-kern'),i=>{M[SVM].at=i;draw(420)});kr.addEventListener('input',()=>{M[cur].at=+kr.value;draw(160)});
 who.addEventListener('click',()=>{me=me<0?D.first:-1;draw(160)});
 map.addEventListener('click',e=>{if(cur!==NN)return;const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=-1,d=24;P.forEach((p,i)=>{const s=Math.hypot(px(p[0])-x,py(p[1])-y);if(s<d){d=s;best=i}});me=best;draw(160)});
 new MutationObserver(()=>fit(1)).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
}

// Coding agent: shows which file a call reaches for, and the recorded answer
const ag=document.querySelector('.ag');
if(ag){
 const files=[...ag.querySelectorAll('[data-f]:not(button)')],outs=[...ag.querySelectorAll('pre')];
 choose(ag.querySelector('.ag-calls'),(n,b)=>{files.forEach(f=>f.classList.toggle('now',f.dataset.f===b.dataset.f));outs.forEach((o,i)=>o.hidden=i!==n)});
}

// AetherX: the same address as a page and as data
const ae=document.querySelector('.ae');
if(ae){const cases=[...ae.querySelectorAll('.ae-case')];choose(ae.querySelector('.ae-pick'),n=>cases.forEach((c,i)=>c.hidden=i!==n))}
})();
