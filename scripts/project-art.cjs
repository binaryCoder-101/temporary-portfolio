// The drawings on the project cards, one function per project, called by scripts/build-pages.cjs. They sit still until the card is hovered, focused or on a touch screen
const fs=require('fs'),path=require('path');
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
// ---------- The nine smaller projects, for the all-projects page (styles in src/project-art-more.css). Where a project has recorded results, the drawing uses them ----------
const r=n=>+n.toFixed(1),s=n=>+n.toFixed(2)+'s',each=(n,f)=>[...Array(n).keys()].map(f).join('');
const read=f=>JSON.parse(fs.readFileSync(path.join(__dirname,'..','content',f),'utf8'));
const card=(id,body,defs='')=>`<span class="th th-${id}" aria-hidden="true"><svg viewBox="0 0 320 200"><defs><filter id="${id}-aura" filterUnits="userSpaceOnUse" x="0" y="0" width="320" height="200" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="2.1"/></filter>${defs}</defs>${body}</svg></span>`;
// Marks that glow on hover: a blurred copy behind the real ones
const glow=(id,marks)=>`<g class="aura" filter="url(#${id}-aura)">${marks}</g>${marks}`;
const prompt=(sign,words)=>`<text class="ps" x="24" y="35">${sign}</text><text class="ask" x="40" y="35">${words}</text><path class="hair" d="M24 50H296"/>`;
const words=(x,y,list,cls='')=>list.map(w=>{const b=`<rect class="bar ${cls}" x="${r(x)}" y="${y-1.9}" width="${w}" height="3.8" rx="1.9"/>`;x+=w+5;return b}).join('');
const done=(x,y,d)=>`<g style="--d:${s(d)}"><circle class="okr" pathLength="1" cx="${x}" cy="${y}" r="6.6" transform="rotate(-90 ${x} ${y})"/><path class="okt" pathLength="1" d="M${r(x-2.9)} ${r(y+.2)}l2.1 2.1l3.9-4.3"/></g>`;
Object.assign(projectArt,{
 'cinexplore-ai'(){
  // Two rankings of the same films, one by words and one by meaning, joined into the one in the middle. Scores are the ones on the project's page
  const key={vinci:1,imitation:.82,source:.74,garden:.56,enigma:.32},mean={enigma:1,imitation:.9,mind:.84,vinci:.58,wind:.52};
  const both=[...new Set([...Object.keys(key),...Object.keys(mean)])].map(f=>[f,(key[f]||0)/2,(mean[f]||0)/2]).sort((a,b)=>b[1]+b[2]-a[1]-a[2]).slice(0,5),at=f=>both.findIndex(b=>b[0]===f),Y=i=>79+i*22;
  const wires=[],side=(list,left)=>Object.entries(list).map(([f,v],i)=>{const w=r(v*56),k=at(f),d=s(.05+i*.07);
   if(k>=0)wires.push(`<g class="${left?'k0':'k3'}" style="--d:${s(.2+i*.07)}"><path class="link" d="M${left?84:236} ${Y(i)}C${left?`106 ${Y(i)} 106 ${Y(k)} 124`:`214 ${Y(i)} 214 ${Y(k)} 196`} ${Y(k)}"/><path class="draw" pathLength="1" d="M${left?84:236} ${Y(i)}C${left?`106 ${Y(i)} 106 ${Y(k)} 124`:`214 ${Y(i)} 214 ${Y(k)} 196`} ${Y(k)}"/></g>`);
   return `<rect class="bar q ${left?'k0':'k3'}" x="${left?24:r(296-w)}" y="${Y(i)-3}" width="${w}" height="6" rx="3" style="--d:${d}"/>`}).join('');
  const l=side(key,true),m=side(mean,false),mid=both.map(([,a,b],i)=>`<g class="grow" style="--d:${s(.65+i*.08)}"><rect class="q k0" x="128" y="${Y(i)-3}" width="${r(a*70)}" height="6" rx="3"/><rect class="q k3" x="${r(128+a*70+(a?1.5:0))}" y="${Y(i)-3}" width="${r(b*70)}" height="6" rx="3"/></g>`).join('');
  return card('cx',`${prompt('❯','breaking a secret code')}<text class="lbl" x="24" y="65">words</text><text class="lbl mid" x="160" y="65">both</text><text class="lbl end" x="296" y="65">meaning</text>${both.map((_,i)=>`<rect class="slot" x="128" y="${Y(i)-3}" width="64" height="6" rx="3"/>`).join('')}${wires.join('')}${glow('cx',l+m)}${glow('cx',mid)}`);
 },
 aetherx(){
  // One post, four fields: the same ones come out as a page for people and as JSON for programs
  const F=[[82,30],[116,44],[164,58],[226,20]],to=[[70,218],[60,226],[88,240],[52,232]];
  const top=F.map(([x,w],i)=>`<rect class="q k${i}" x="${x}" y="27" width="${w}" height="6" rx="3" style="--d:${s(i*.06)}"/>`).join('');
  const wires=F.map(([x,w],i)=>to[i].map((t,j)=>{const d=`M${x+w/2} 40C${x+w/2} 58 ${t} 50 ${t} 68`;return `<g class="k${i}" style="--d:${s(.15+i*.06+j*.03)}"><path class="link" d="${d}"/><path class="draw" pathLength="1" d="${d}"/></g>`}).join('')).join('');
  const q=(k,x,y,w,d,h=4)=>`<rect class="q k${k}" x="${x}" y="${r(y-h/2)}" width="${w}" height="${h}" rx="${h/2}" style="--d:${s(d)}"/>`;
  const page=`<circle class="q k0" cx="43" cy="103" r="6" style="--d:.45s"/>${q(0,55,103,28,.48)}${q(3,122,103,16,.78)}${q(1,37,120,66,.57,6)}${q(2,37,135,40,.66)}${q(2,82,135,52,.68)}${q(2,37,146,58,.7)}${q(2,100,146,26,.72)}${q(2,37,157,34,.74)}`;
  const vals=[[218,38],[212,54],[224,58],[206,26]].map(([x,w],i)=>q(i,x,113+i*14,w,.48+i*.09)).join(''),keys=[26,20,32,14].map((w,i)=>`<rect class="bar" x="186" y="${111+i*14}" width="${w}" height="4" rx="2"/>`).join('');
  const frame=(x,t)=>`<rect class="panel" x="${x}" y="70" width="128" height="104" rx="8"/><path class="hair" d="M${x} 88H${x+128}"/><text class="lbl" x="${x+11}" y="82.5">${t}</text>`;
  return card('ax',`<rect class="panel" x="72" y="20" width="184" height="20" rx="10"/>${wires}${frame(24,'/posts/1')}${frame(168,'/api/posts/1')}<text class="brace" x="178" y="104">{</text><text class="brace" x="178" y="170">}</text>${keys}${glow('ax',top+page+vals)}`);
 },
 'agentic-ai-coding-assistant'(){
  // The loop: at most 20 turns, one tick each. Every turn asks for one of the four tools, and the turn that asks for none is the answer
  const cx=90,cy=100,tools=['list files','read file','write file','run python'],turn=i=>.15+i*.28;
  const ticks=each(20,i=>{const a=(i*18-90)*Math.PI/180,p=q=>`${r(cx+q*Math.cos(a))} ${r(cy+q*Math.sin(a))}`;return `<path class="turn ${i<4?`used k${i}`:i===4?'used last k3':`k${3-((i/5|0)-1)}`}" d="M${p(53)}L${p(64)}" style="--d:${s(turn(i))}"/>`});
  const rows=tools.map((t,i)=>{const y=37+i*42,d=`M158 ${r(cy+(i-1.5)*9)}C176 ${r(cy+(i-1.5)*9)} 170 ${y} 190 ${y}`;
   return `<g class="k${i}" style="--d:${s(turn(i))}"><path class="link" d="${d}"/><path class="draw" pathLength="1" d="${d}"/><rect class="panel" x="190" y="${y-13}" width="106" height="26" rx="8"/><rect class="box" x="190" y="${y-13}" width="106" height="26" rx="8"/><text class="key" x="200" y="${y+3.5}">${t}</text></g>${done(283,y,turn(i)+.14)}`}).join('');
  return card('ag',`<circle class="hairline" cx="${cx}" cy="${cy}" r="43"/><circle class="orbit" pathLength="1" cx="${cx}" cy="${cy}" r="43" transform="rotate(-90 ${cx} ${cy})"/>${glow('ag',ticks)}<text class="big rest" x="${cx}" y="${cy+3}">20</text><text class="lbl mid rest" x="${cx}" y="${cy+17}">turns max</text><text class="big then" x="${cx}" y="${cy+3}">done</text><text class="lbl mid then" x="${cx}" y="${cy+17}">in 5 turns</text>${rows}`,'<linearGradient id="ag-ice" x2="0" y2="1"><stop class="i1" offset="0"/><stop class="i3" offset="1"/></linearGradient>');
 },
 'blog-aggregator-ts'(){
  // Who follows what: feeds down the side, readers across the top. Each pair is there once or not at all
  const X=[196,238,280],who=['ana','ben','cy'],rows=[[[34,22],[1,1,0]],[[24,40],[0,1,1]],[[44,18,20],[1,0,1]],[[28,30],[1,1,1]],[[20,26,24],[0,1,0]]];
  const body=rows.map(([w,on],i)=>{const y=62+i*27,d=.1+i*.12;
   return `${i?`<path class="hair" d="M24 ${y-13.5}H296"/>`:''}<g class="rss" transform="translate(27 ${y+4.5})"><circle r="1.5"/><path d="M0-5A5 5 0 0 1 5 0" style="--d:${s(d)}"/><path d="M0-9A9 9 0 0 1 9 0" style="--d:${s(d+.1)}"/></g>${words(48,y,w)}${X.map((x)=>`<circle class="hole" cx="${x}" cy="${y}" r="6"/>`).join('')}${glow('ba',X.map((x,j)=>on[j]?`<circle class="pop k${j}" cx="${x}" cy="${y}" r="6" style="--d:${s(d+.12+j*.09)}"/>`:'').join(''))}`}).join('');
  return card('ba',`${X.map((x,j)=>`<text class="key mid" x="${x}" y="36">${who[j]}</text>`).join('')}<text class="lbl" x="24" y="36">feeds</text><path class="hair" d="M24 46H296"/>${body}`);
 },
 'pokedexcli-ts'(){
  // The project's own odds: a random number up to the Pokémon's base experience has to land on 40 or below. Bars are the real base experience.
  // A catch stays shut and gets a green ring; an escape leaves the ball open
  const land={magikarp:25,zubat:19,ditto:64,snorlax:28,mewtwo:210,chansey:330},all=Object.fromEntries(read('project-demos.json')['pokedexcli-ts'].pokemon.map(p=>[p[0],p[2]])),X=n=>r(98+n*.5);
  const rows=Object.entries(land).map(([k,n],i)=>{const y=83+i*18,ok=n<=40,B=5.6,ball=`<g class="ball ${ok?'got':'ran'}" style="--x:${r(X(n)-86)};--d:${s(.1+i*.12)}">${ok?`<g class="caught"><circle cx="86" cy="${y}" r="8" stroke-width="6" opacity=".12"/><circle cx="86" cy="${y}" r="8" stroke-width="3.4" opacity=".2"/><circle cx="86" cy="${y}" r="8" stroke-width="1.3"/></g>`:''}<path class="base" d="M${86-B} ${y}a${B} ${B} 0 0 0 ${2*B} 0z"/><path class="lid" d="M${86-B} ${y}a${B} ${B} 0 0 1 ${2*B} 0z" style="transform-origin:${86-B}px ${y}px"/><path class="band" d="M${86-B} ${y}h${2*B}"/><circle class="button" cx="86" cy="${y}" r="1.7"/></g>`;
   return `<text class="key" x="24" y="${y+3.4}">${k}</text><rect class="track" x="98" y="${y-1.5}" width="${r(all[k]*.5)}" height="3" rx="1.5"/>${ball}`}).join('');
  return card('pk',`${prompt('❯','explore cerulean-cave')}<rect class="zone" x="98" y="73" width="20" height="110" rx="4"/><path class="lim" d="M118 73V183"/><text class="lbl" x="98" y="66">40 or less is a catch</text>${rows}`);
 },
 'heart-disease-prediction-system'(){
  // The recorded map: 91 people by age and highest heart rate, over what the nearest-neighbours model says about anyone at that spot. Rings mark the people it gets wrong
  const D=read('heart-disease-maps.json'),m=D.models[4],set=m.sets[m.at],bits=Buffer.from(set.area,'base64'),ill=(u,v)=>{const i=Math.round(v*(set.h-1))*set.w+Math.round(u*(set.w-1));return bits[i>>3]>>(7-(i&7))&1};
  const nx=35,ny=20,L=24,T=24,W=272,H=138,lat=['',''];
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u=i/(nx-1),v=j/(ny-1);lat[ill(u,v)]+=`M${r(L+u*W)} ${r(T+v*H)}h0`}
  const people=D.people.map(([a,h,sick],i)=>{const x=r(L+(a-27)/52*W),y=r(T+(205-h)/137*H),d=s(.15+(x-L)/W*.9);return `<circle class="who ${sick?'sick':'well'}" cx="${x}" cy="${y}" r="2.7" style="--d:${d}"/>${set.ok[i]==='1'?'':`<circle class="miss" cx="${x}" cy="${y}" r="5.2" style="--d:${s(1.1+(x-L)/W*.4)}"/>`}`}).join('');
  return card('hd',`<path class="lat" d="${lat.join('')}"/><g clip-path="url(#hd-go)"><path class="lat well" d="${lat[0]}"/><path class="lat sick" d="${lat[1]}"/></g>${people}<text class="lbl" x="24" y="182">age →</text><text class="lbl end rest" x="296" y="182">${D.people.length} people</text><text class="lbl end then" x="296" y="182">${set.right} of ${D.people.length} right</text>`,'<clipPath id="hd-go"><rect class="wipe" width="320" height="200"/></clipPath>');
 },
 'number-guessing-game-javascript'(){
  // Finding 14 between 1 and 20 by halving: each row is a guess, and what it rules out goes dark in the next
  const guesses=[[10,'too low'],[15,'too high'],[12,'too low'],[13,'too low'],[14,'got it']];let lo=1,hi=20;
  const rows=guesses.map(([g,say],i)=>{const y=33+i*32,d=.1+i*.24,win=say==='got it',a=lo,b=hi;if(g<14)lo=g+1;if(g>14)hi=g-1;
   const sticks=each(20,j=>{const n=j+1,x=r(24+j*10.6);return n===g?`<rect class="stick pick k${Math.min(3,i)} ${win?'win':''}" x="${x}" y="${y-7}" width="3.4" height="14" rx="1.7" style="--d:${s(d+.12)}"/>`:n>=a&&n<=b?`<rect class="stick in k${Math.min(3,i)}" x="${x}" y="${y-7}" width="3.4" height="14" rx="1.7" style="--d:${s(d)}"/>`:`<rect class="stick off k${Math.min(3,i)}" x="${x}" y="${y-7}" width="3.4" height="14" rx="1.7" style="--d:${s(d)}"/>`});
   return `${glow('gg',sticks)}<text class="say ${win?'win':''}" x="296" y="${y+3.5}" style="--d:${s(d+.16)}">${say}</text><text class="lbl end hide" x="296" y="${y+3.5}" style="--d:${s(d+.1)}">?</text><text class="num ${win?'win':''}" x="${r(25.7+(g-1)*10.6)}" y="${y-11}" style="--d:${s(d+.12)}">${g}</text>`}).join('');
  return card('gg',rows);
 },
 'mini-shell'(){
  // What happens to a command: first the five built-ins, then the folders on the PATH, one after another, until something has that name
  let x=24;const chips=['cd','pwd','echo','type','exit'].map((c,i)=>{const w=c.length*6+16,g=`<g style="--d:${s(.05+i*.07)}"><rect class="panel" x="${x}" y="61" width="${w}" height="19" rx="9.5"/><rect class="pass" x="${x}" y="61" width="${w}" height="19" rx="9.5"/><text class="key mid" x="${x+w/2}" y="74">${c}</text></g>`;x+=w+7;return g}).join('');
  const dirs=[['/usr/local/bin',9],['/usr/bin',26,17],['/bin',20]].map(([p,n,hit],i)=>{const y=99+i*22,d=.45+i*.3,files=each(n,j=>`<rect class="file k${i+1} ${j===hit?'hit':i<2?'seen':''}" x="${r(142+j*5)}" y="${y-5}" width="2.2" height="10" rx="1.1" style="--d:${s(d+j*.012)}"/>`);
   return `<text class="key" x="24" y="${y+3.4}">${p}</text>${i===1?glow('ms',files):files}`}).join('');
  return card('ms',`${prompt('$','type ls')}${chips}${dirs}${done(288,121,1)}<path class="hair" d="M24 157H296"/><text class="ask out" x="24" y="176">ls is /usr/bin/ls</text>`);
 },
 'python-bookbot'(){
  // Every letter of Frankenstein: counted in alphabetical order, then sorted. The heights are the real counts
  const {letters,words:n}=read('project-demos.json')['python-bookbot'],X=i=>24+i*10.68;
  const bars=letters.map(([c,v],i)=>{const from=c.charCodeAt(0)-97,h=r(Math.max(1.5,v/letters[0][1]*122)),st=`--x:${r(X(from)-X(i))};--d:${s(.1+i*.028)}`;return [`<rect class="col k${Math.min(3,i/6.5|0)}" x="${r(X(i))}" y="${r(160-h)}" width="5" height="${h}" rx="1.6" style="${st}"/>`,`<text class="ch" x="${r(X(i)+2.5)}" y="174" style="${st}">${c}</text>`]});
  return card('bb',`${glow('bb',bars.map(b=>b[0]).join(''))}${bars.map(b=>b[1]).join('')}<text class="big end then" x="296" y="46">${n.toLocaleString('en-US')}</text><text class="lbl end then" x="296" y="61">words, counted by letter</text>`);
 }
});
module.exports=projectArt;
