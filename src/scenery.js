// Scenery: the banner's night (dark theme) or dawn (light theme) carried down the page, behind the content.
// Shared by the home page and the inner pages. Each page describes its own route in the data-scene attribute of #backdrop:
//  camps     [{at: selector, show: [landmarks], leg: screens to the camp before it}]; "name:flip" mirrors a landmark to the other side.
//            Without a leg the real distance is used; leg 0 pins the camp to the top of the page.
//            dim, 0 to 1, fades the camp's landmarks where they pass behind small text
//            phone: true shows the camp on small screens even if its landmark is normally left out there
//  strength  0 to 1, how solid the landmarks and the sky are behind text (1 on the home page)
//  light     the same for the light theme, where dark shapes take more contrast from the text. Defaults to strength
//  margins   selector for the text column: landmarks and stars then stay in the side margins, and nothing drifts across the text
//  alt       altitude for the weather: fireflies below about 2,600 m, snow and wind above. The home page climbs, so it works this out itself
//  seed      changes the details of every landmark
(()=>{
 const bd=document.getElementById('backdrop');if(!bd)return;
 const plan={strength:1,alt:1240,seed:0,camps:[],...JSON.parse(bd.dataset.scene)};
 const root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)'),isLight=()=>root.classList.contains('light');
 const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 function noise(r,n,scale,oct){
  const out=new Float32Array(n);let amp=1,freq=1/scale,norm=0;
  for(let o=0;o<oct;o++){const pts=Math.ceil(n*freq)+2,v=Array.from({length:pts},()=>r()*2-1);
   for(let x=0;x<n;x++){const f=x*freq,i=Math.floor(f),t=f-i,s=t*t*(3-2*t);out[x]+=(v[i]*(1-s)+v[i+1]*s)*amp}
   norm+=amp;amp*=.5;freq*=2}
  for(let x=0;x<n;x++)out[x]/=norm;return out;
 }
 const fmtM=n=>Math.round(n).toLocaleString('en-US');

 // Ridge dividers: three seeded ridgelines with pines, a moonlit (or sunlit) rim and a waypoint flag
 const ridges=[...document.querySelectorAll('.ridge[data-wp]')];
 function drawRidges(){
  const cw=root.clientWidth,left=Math.max(0,(cw-1120)/2)+(cw<=900?20:32);
  ridges.forEach((el,k)=>{
   const H=el.clientHeight,W=cw,r=rng(+el.dataset.seed),s=Math.min(1,H/150);
   const L=[{n:noise(r,W+1,280,5),base:.48,amp:.7,v:'far'},{n:noise(r,W+1,190,5),base:.64,amp:.5,v:'mid'},{n:noise(r,W+1,130,5),base:.8,amp:.34,v:'near'}],grove=noise(r,W+1,90,2);
   const sx=left+(W<=600?36:64),peak=el.dataset.wp==='Summit'?x=>H*.34*Math.exp(-(((x-sx)/(W<=600?55:90))**2)):()=>0;
   const ly=(l,x)=>Math.max(6,H*l.base-l.n[x]*H*l.amp-(l.v==='near'?peak(x):0)),ny=x=>ly(L[2],x);
   let fx=Math.round(left+6),top=ny(fx);
   for(let q=Math.round(left+2);q<=Math.min(W-170,left+(W<=600?50:80));q+=2)if(ny(q)<top){top=ny(q);fx=q}
   let paths='',defs='',rim='';
   L.forEach((l,i)=>{let d=`M0 ${H}`;for(let x=0;x<=W;x+=4)d+=`L${x} ${ly(l,x).toFixed(1)}`;d+=`L${W} ${H}Z`;
    if(i===2){let x=0;while(x<W){const xi=Math.round(x),on=grove[xi]>.1&&(x<fx-8||x>fx+175);if(on){const h=(6+r()*10)*s,y=ny(xi)+h*.2,w=h*.46;d+=`M${x.toFixed(1)} ${(y-h).toFixed(1)}l${(w/2).toFixed(1)} ${h.toFixed(1)}h${(-w).toFixed(1)}Z`}x+=on?(3+r()*6)*s:8}
     for(let x=0;x<=W;x+=4)rim+=`${x?'L':'M'}${x} ${ny(x).toFixed(1)}`}
    const top=(H*(l.base-l.amp*.45)).toFixed(1);
    defs+=`<linearGradient id="rg${k}${i}" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${H}"><stop offset="0" style="stop-color:var(--ridge-${l.v})"/><stop offset=".6" style="stop-color:var(--ridge-${l.v});stop-opacity:.85"/><stop offset="1" style="stop-color:var(--ridge-${l.v});stop-opacity:0"/></linearGradient>`;
    paths+=`<path d="${d}" fill="url(#rg${k}${i})"/>`});
   const ph=18*s;
   el.querySelector('svg').innerHTML=`<defs>${defs}</defs>${paths}<path d="${rim}" class="rim"/>`+
    `<path class="pole" d="M${fx} ${top.toFixed(1)}v${(-ph).toFixed(1)}"/><path class="flag" d="M${fx+.5} ${(top-ph).toFixed(1)}l${(9*s).toFixed(1)} ${(3*s).toFixed(1)}l${(-9*s).toFixed(1)} ${(3*s).toFixed(1)}Z"/>`;
   const tag=el.querySelector('.ridge-tag');
   tag.innerHTML=`${el.dataset.wp} · <b>${fmtM(+el.dataset.alt)} m</b>`;
   tag.style.left=(fx+14*s)+'px';tag.style.top=Math.max(4,top-ph-3)+'px';
  });
 }

 // Altitude in the nav: climbs from the trailhead to the summit as you scroll (waypoints are measured when the layout changes, not on every scroll)
 const altM=document.getElementById('alt-m'),altWp=document.getElementById('alt-wp');
 let wps=[],docH=0;
 function measure(){docH=root.scrollHeight;wps=[{y:0,alt:1240,name:'Trailhead'},...[...document.querySelectorAll('[data-wp]')].map(el=>({y:el.getBoundingClientRect().top+scrollY,alt:+el.dataset.alt,name:el.dataset.wp}))]}
 function updateAlt(){
  if(!altM)return;
  const line=scrollY+innerHeight*.45;let alt=wps[0].alt,name=wps[0].name;
  wps.forEach((p,i)=>{if(line<p.y)return;const n=wps[i+1];name=p.name;alt=n?p.alt+(n.alt-p.alt)*Math.min(1,(line-p.y)/(n.y-p.y)):p.alt});
  if(scrollY+innerHeight>=docH-2){const p=wps[wps.length-1];alt=p.alt;name=p.name}
  altNow=alt;const m=fmtM(Math.round(alt/5)*5);if(altM.textContent!==m)altM.textContent=m;if(altWp.textContent!==name)altWp.textContent=name;
 }

 // Behind the page, back to front: stars, the landmarks, then mist and fireflies (night) or a passing flock (dawn)
 const sky=document.getElementById('sky'),sg=sky.getContext('2d'),cv=document.getElementById('scene'),g=cv.getContext('2d'),banner=document.getElementById('banner')||document.querySelector('.p-ridge'),lmBox=document.getElementById('lms');
 let W=0,H=0,dpr=1,bannerH=0,altNow=plan.alt,snow=[],streaks=[],stars=[],flies=[],flock=null,nextFlock=0,raf=0,last=0,lastY=-1,acc='#f0a868',glowS=null,mistS=null;
 // Where the browser supports it, scrolling itself drives the landmarks, so they move on the same frame as the page
 const tl='ScrollTimeline' in window?new ScrollTimeline({source:document.documentElement,axis:'block'}):null;
 const fadeOut=c=>{const m=/^#([0-9a-f]{6})$/i.exec(c);if(!m)return'rgba(0,0,0,0)';const n=parseInt(m[1],16);return`rgba(${n>>16},${n>>8&255},${n&255},0)`};
 function sprite(size,c0,c1){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),gr=x.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);gr.addColorStop(0,c0);gr.addColorStop(1,c1);x.fillStyle=gr;x.fillRect(0,0,size,size);return c}
 function sizeScene(){
  W=innerWidth;H=innerHeight;dpr=Math.min(1.5,devicePixelRatio||1);bannerH=banner?banner.offsetHeight:0;
  for(const c of[sky,cv]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
  const r=rng(0x5eed);
  stars=Array.from({length:Math.round(W*H/6500)},()=>({x:r()*W,y:r()*H,s:.5+r()*r()*1.2,ph:r()*6.28,sp:.3+r()*1.2}));
  flies=Array.from({length:Math.max(8,Math.round(W/80))},()=>({x:r()*W,y:r()*H,ph:r()*6.28,sp:.2+r()*.45,amp:10+r()*26,par:.12+r()*.3}));
  snow=Array.from({length:Math.round(W*H/5500)},()=>({x:r()*W,y:r()*H,s:.6+r()*r()*1.6,sp:16+r()*34,ph:r()*6.28,par:.18+r()*.4}));
  streaks=Array.from({length:9},()=>({y:r()*H,len:50+r()*130,sp:240+r()*360,ph:r()*4000,a:.4+r()*.6}));
 }

 // Landmarks: one per stage of the climb, drawn once; campfires sit on them at night
 let lms=[],BP=null,col=null;
 const pinePath=(c,x,y,h)=>{const w=h*.42;for(let k=0;k<3;k++){const top=y-h+k*h*.24,bw=w*(.55+k*.28);c.moveTo(x,top);c.lineTo(x-bw/2,top+h*.42);c.lineTo(x+bw/2,top+h*.42);c.closePath()}c.moveTo(x-h*.03,y-h*.2);c.lineTo(x-h*.03,y);c.lineTo(x+h*.03,y);c.lineTo(x+h*.03,y-h*.2);c.closePath()};
 const HUES=()=>isLight()?{far:'#e2dccf',mid:'#d0c9bb',near:'#bbb3a4',rim:'rgba(214,122,62,.45)',water:'rgba(255,255,255,.75)',cloud:'rgba(255,253,248,.92)',shade:'rgba(228,221,209,.95)',mist:'rgba(255,253,247,.55)',mist0:'rgba(255,253,247,0)',stone:'#d6cfc1',stoneLine:'rgba(120,110,98,.3)',pole:'#9a9183',wire:'rgba(90,84,76,.42)',stream:'#ebe6db',hiker:'#4a453e',cabin:'#8f877a',win:'rgba(255,255,255,.75)',flags:['#5b7fb0','#fbf9f4','#c4524a','#5f8f5a','#d6b04a']}
  :{far:'#22262b',mid:'#1b1e22',near:'#151719',rim:'rgba(218,226,236,.13)',water:'rgba(218,226,236,.08)',cloud:'rgba(138,148,160,.17)',shade:'rgba(59,64,70,.1)',mist:'rgba(128,138,150,.06)',mist0:'rgba(128,138,150,0)',stone:'#25292d',stoneLine:'rgba(218,226,236,.08)',pole:'#30353b',wire:'rgba(218,226,236,.16)',stream:'#121315',hiker:'#090a0b',cabin:'#24282c',win:'#ffc98a',flags:['#2f4a6e','#7a7f86','#7a3833','#35583f','#7a6630']};
 // On inner pages the landmarks pass behind running text, so the small contrasty details (pylons, wires, pennants, the tent's door) are muted
 const quiet=plan.strength<1&&!plan.margins;
 const pal=()=>quiet?{...HUES(),...(isLight()?{pole:'#bbb3a4',wire:'rgba(90,84,76,.26)',flags:['#b3c0d3','#fbf9f4','#e0b3ae','#b5c9b2','#e3d3a5']}:{pole:'#2a2e34',wire:'rgba(218,226,236,.12)',rim:'rgba(218,226,236,.11)',flags:['#22344c','#303338','#4a2725','#213526','#3b321b']})}:HUES();
 const off=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*dpr);c.height=Math.ceil(h*dpr);const x=c.getContext('2d');x.scale(dpr,dpr);return[c,x]};
 function fade(x,w,h,from,dir){const gr=dir==='x'?x.createLinearGradient(w*from,0,0,0):dir==='xr'?x.createLinearGradient(w*from,0,w,0):x.createLinearGradient(0,h*from,0,h);gr.addColorStop(0,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');x.globalCompositeOperation='destination-in';x.fillStyle=gr;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'}
 // Camp I: a pine forest on a slope, a fire in a clearing
 function drawPines(w,h,r){const[c,x]=off(w,h),gy=X=>h*(.5+.5*Math.pow(X/w,1.4));
  x.fillStyle=BP.far;x.beginPath();for(let i=0;i<10;i++){const X=r()*w*.95;pinePath(x,X,gy(X)+6,h*(.16+r()*.22)*(1-X/w*.45))}x.fill();
  x.fillStyle=BP.mid;x.beginPath();x.moveTo(0,h);for(let X=0;X<=w;X+=4)x.lineTo(X,gy(X)+h*.03);x.lineTo(w,h);x.fill();
  x.strokeStyle=BP.rim;x.lineWidth=1;x.beginPath();for(let X=0;X<=w;X+=4)x[X?'lineTo':'moveTo'](X,gy(X)+h*.03);x.stroke();
  x.fillStyle=BP.near;x.beginPath();for(let i=0;i<7;i++){const X=r()*w*.7;pinePath(x,X,gy(X)+h*.06,h*(.26+r()*.3)*(1-X/w*.5))}x.fill();
  fade(x,w,h,.7);return{c,fires:[{x:.24,y:(gy(w*.24)+h*.03)/h}]}}
 // Camp II: a mountain mirrored in a still lake, a fire on the shore and a far one up the flank
 function drawLake(w,h,r){let[c,x]=off(w,h);const hz=h*.64,n=noise(r,Math.ceil(w)+1,90,4);
  const ridge=(X,big)=>big?hz-h*.46*Math.exp(-(((X-w*.56)/(w*.26))**2))-h*.1*(n[Math.round(X)]+.6):hz-h*.16*Math.exp(-(((X-w*.74)/(w*.2))**2))-h*.1*Math.exp(-(((X-w*.4)/(w*.14))**2));
  const shape=(big,flip)=>{x.beginPath();x.moveTo(0,hz);for(let X=0;X<=w;X+=3){const y=ridge(X,big);x.lineTo(X,flip?2*hz-y:y)}x.lineTo(w,hz);x.closePath();x.fill()};
  x.fillStyle=BP.far;shape(true,false);x.strokeStyle=BP.rim;x.beginPath();for(let X=0;X<=w;X+=3)x[X?'lineTo':'moveTo'](X,ridge(X,true));x.stroke();
  x.fillStyle=BP.mid;shape(false,false);
  {const[rc,rx]=off(w,h),save=x;x=rx;x.fillStyle=BP.far;shape(true,true);x.fillStyle=BP.mid;shape(false,true);x=save;const gr=rx.createLinearGradient(0,hz,0,hz+h*.3);gr.addColorStop(0,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');rx.globalCompositeOperation='destination-in';rx.fillStyle=gr;rx.fillRect(0,0,w,h);x.globalAlpha=.22;x.drawImage(rc,0,0,w,h);x.globalAlpha=1}
  x.strokeStyle=BP.water;x.lineWidth=1;for(let i=0;i<9;i++){const y=hz+6+i*h*.035+r()*4,X=w*(.15+r()*.6),L=w*(.06+r()*.18);x.beginPath();x.moveTo(X,y);x.lineTo(X+L,y);x.stroke()}
  fade(x,w,h,.8);fade(x,w,h,.22,'x');return{c,fires:[{x:.3,y:.636,kind:'shore'},{x:.42,y:(ridge(w*.42,true)+h*.035)/h,kind:'far'}]}}
 // Camp III: a rocky crag with a tent and a fire on its ledge
 function drawCrag(w,h,r){const[c,x]=off(w,h),pts=[[0,h],[0,h*.38]];
  const jag=(a,b,steps)=>{for(let i=1;i<=steps;i++){const t=i/steps;pts.push([a[0]+(b[0]-a[0])*t+(i<steps?(r()-.5)*w*.04:0),a[1]+(b[1]-a[1])*t+(i<steps?(r()-.5)*h*.05:0)])}};
  jag([0,h*.38],[w*.3,h*.05],6);jag([w*.3,h*.05],[w*.52,h*.46],6);pts.push([w*.88,h*.49]);jag([w*.88,h*.49],[w*.99,h*.97],5);pts.push([w*.99,h]);
  x.fillStyle=BP.mid;x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.fill();
  x.strokeStyle=BP.rim;x.lineWidth=1;x.beginPath();pts.slice(1,-1).forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.stroke();
  x.fillStyle=BP.near;x.beginPath();for(let i=0;i<3;i++)pinePath(x,w*(.56+i*.05+r()*.02),h*.475,h*(.08+r()*.06));x.fill();
  // the ledge slopes from (.52w,.46h) down to (.88w,.49h); the tent's corners sit on it, a pixel into the rock
  const ledge=X=>h*(.46+.03*(X/w-.52)/.36)+1,tx=w*.8,tw=w*.13,th=tw*.62,ty=ledge(tx);
  x.fillStyle=BP.near;x.beginPath();x.moveTo(tx-tw/2,ledge(tx-tw/2));x.lineTo(tx,ty-th);x.lineTo(tx+tw/2,ledge(tx+tw/2));x.closePath();x.fill();
  x.fillStyle=isLight()?'#4a453e':acc;x.globalAlpha=quiet?(isLight()?0:.14):isLight()?.75:.9;x.beginPath();x.moveTo(tx-tw*.1,ledge(tx-tw*.1));x.lineTo(tx,ty-th*.45);x.lineTo(tx+tw*.1,ledge(tx+tw*.1));x.closePath();x.fill();x.globalAlpha=1;
  fade(x,w,h,.62);return{c,fires:[{x:.69,y:.474}]}}
 // Summit: a sea of clouds below you
 function drawClouds(w,h,r){const[c,x]=off(w,h);x.filter='blur(6px)';
  for(let row=0;row<3;row++){const base=h*(.4+row*.19),sz=1.15-row*.22,gr=x.createLinearGradient(0,base-90*sz,0,base+40);
   gr.addColorStop(0,BP.cloud);gr.addColorStop(1,BP.shade);x.fillStyle=gr;x.beginPath();
   for(let X=-40+row*30;X<w+40;X+=45+r()*60){const R=(24+r()*r()*80)*sz,Y=base-r()*10*sz;x.moveTo(X+R,Y);x.arc(X,Y,R,0,Math.PI*2)}
   x.rect(0,base,w,h-base);x.fill()}
  x.filter='none';fade(x,w,h,.55);return{c}}
 // Trailhead: a stone bridge over a stream with a lantern on its post, old wooden poles carrying a wire up the hill
 function drawTrailhead(w,h,r){const[c,x]=off(w,h),sc=h/400;
  const hill=X=>h*(.8-.46*Math.pow(X/w,1.15));
  x.fillStyle=BP.far;x.beginPath();x.moveTo(0,h);for(let X=0;X<=w;X+=4)x.lineTo(X,hill(X));x.lineTo(w,h);x.fill();
  x.strokeStyle=BP.rim;x.lineWidth=1;x.beginPath();for(let X=0;X<=w;X+=4)x[X?'lineTo':'moveTo'](X,hill(X));x.stroke();
  x.fillStyle=BP.mid;x.beginPath();for(let i=0;i<5;i++){const X=w*(.3+r()*.32);pinePath(x,X,hill(X)+3,h*(.07+r()*.05))}x.fill();
  const poles=[.68,.77,.85,.92,.97].map((f,i)=>{const X=w*f,base=hill(X)+2,ph=h*(.24-i*.035);return{X,base,top:base-ph,arm:ph*.2}});
  x.strokeStyle=BP.pole;x.lineCap='round';
  poles.forEach((p,i)=>{x.lineWidth=Math.max(1,2.4*sc-i*.35);x.beginPath();x.moveTo(p.X,p.base);x.lineTo(p.X,p.top);x.moveTo(p.X-p.arm,p.top+p.arm*.4);x.lineTo(p.X+p.arm,p.top+p.arm*.4);x.stroke()});
  x.strokeStyle=BP.wire;x.lineWidth=1;
  for(const sd of[-1,1]){x.beginPath();poles.forEach((p,i)=>{const px=p.X+sd*p.arm*.85,py=p.top+p.arm*.4;if(!i){x.moveTo(px,py);return}const q=poles[i-1];x.quadraticCurveTo((px+q.X+sd*q.arm*.85)/2,Math.max(py,q.top+q.arm*.4)+h*.022,px,py)});x.stroke()}
  const wl=h*.84,xa=w*.2,xb=w*.64,cx=(xa+xb)/2,rx=(xb-xa)*.3,ry=h*.11,deck=X=>h*.73-h*.03*Math.sin(Math.PI*Math.min(1,Math.max(0,(X-xa)/(xb-xa))));
  x.fillStyle=BP.stream;x.fillRect(0,wl,w,h-wl);
  x.strokeStyle=BP.water;x.lineWidth=1;for(let i=0;i<7;i++){const y=wl+5+i*h*.022,X=w*(.15+r()*.5),L=w*(.03+r()*.08);x.beginPath();x.moveTo(X,y);x.lineTo(X+L,y);x.stroke()}
  x.beginPath();x.ellipse(cx,wl+2,rx*.95,ry*.7,0,0,Math.PI);x.stroke();
  x.fillStyle=BP.mid;x.beginPath();x.moveTo(0,h);x.lineTo(0,wl-h*.03);x.quadraticCurveTo(w*.2,wl-h*.04,w*.29,wl+2);x.lineTo(w*.24,h);x.fill();
  x.beginPath();x.moveTo(w,h);x.lineTo(w,wl-h*.1);x.quadraticCurveTo(w*.72,wl-h*.07,w*.6,wl+2);x.lineTo(w*.64,h);x.fill();
  x.fillStyle=BP.stone;x.beginPath();x.moveTo(xa,wl+2);for(let X=xa;X<=xb;X+=3)x.lineTo(X,deck(X));x.lineTo(xb,wl+2);x.lineTo(cx+rx,wl+2);x.ellipse(cx,wl+2,rx,ry,0,0,Math.PI,true);x.lineTo(xa,wl+2);x.closePath();x.fill();
  x.strokeStyle=BP.stoneLine;x.beginPath();
  for(let i=1;i<=8;i++){const a=Math.PI+Math.PI*i/9;x.moveTo(cx+Math.cos(a)*rx,wl+2+Math.sin(a)*ry);x.lineTo(cx+Math.cos(a)*(rx+7*sc),wl+2+Math.sin(a)*(ry+7*sc))}
  for(let X=xa;X<=xb;X+=3)x[X===xa?'moveTo':'lineTo'](X,deck(X)+4*sc);x.stroke();
  const lx=xb-w*.03,lb=deck(lx),lt=lb-24*sc;
  x.strokeStyle=BP.pole;x.lineWidth=2*sc;x.beginPath();x.moveTo(lx,lb);x.lineTo(lx,lt);x.lineTo(lx+6*sc,lt);x.stroke();
  x.fillStyle=BP.near;x.fillRect(lx+3.5*sc,lt+1,5*sc,7*sc);
  fade(x,w,h,.88);fade(x,w,h,.3,'x');
  return{c,lamps:[{x:(lx+6*sc)/w,y:(lt+4.5*sc)/h}],movers:[{kind:'hiker',pt:t=>{const X=xa+w*.03+t*(lx-w*.07-xa);return[X,deck(X)]},from:.05,to:-.75}]}}
 // Camp I, the other side: a gondola line climbing out of the trees, two cabins passing on the cables
 function drawGondola(w,h,r){const[c,x]=off(w,h),sc=h/560;
  const gy=X=>h*(1-.5*Math.pow(X/w,1.1));
  x.fillStyle=BP.far;x.beginPath();x.moveTo(0,h);for(let X=0;X<=w;X+=4)x.lineTo(X,gy(X));x.lineTo(w,h);x.fill();
  x.strokeStyle=BP.rim;x.lineWidth=1;x.beginPath();for(let X=0;X<=w;X+=4)x[X?'lineTo':'moveTo'](X,gy(X));x.stroke();
  x.fillStyle=BP.mid;x.beginPath();for(let i=0;i<7;i++){const X=w*(.02+r()*.45);pinePath(x,X,gy(X)+4,h*(.04+r()*.05))}x.fill();
  const A=[-w*.06,h*.84],B=[w*1.06,h*.04],cab=(t,dy=0)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t+h*.035*Math.sin(Math.PI*t)+dy];
  x.strokeStyle=BP.pole;x.lineWidth=1.2;
  for(const t of[.3,.68]){const[X,Y]=cab(t,-2),base=gy(X)+3,bw=9*sc,tw=2.5*sc,top=Y+6*sc,n=Math.max(3,Math.round((base-top)/(18*sc)));
   x.beginPath();x.moveTo(X-bw,base);x.lineTo(X-tw,top);x.moveTo(X+bw,base);x.lineTo(X+tw,top);
   for(let i=0;i<n;i++){const y0=base-(base-top)*i/n,y1=base-(base-top)*(i+1)/n,h0=bw+(tw-bw)*i/n,h1=bw+(tw-bw)*(i+1)/n;x.moveTo(X-h0,y0);x.lineTo(X+h1,y1);x.moveTo(X+h0,y0);x.lineTo(X-h1,y1)}
   x.moveTo(X-8*sc,top);x.lineTo(X+8*sc,top);x.stroke()}
  x.strokeStyle=BP.wire;x.lineWidth=1;for(const dy of[0,6*sc]){x.beginPath();for(let i=0;i<=60;i++){const[px,py]=cab(i/60,dy);x[i?'lineTo':'moveTo'](px,py)}x.stroke()}
  fade(x,w,h,.86);fade(x,w,h,.12,'x');
  return{c,movers:[{kind:'cabin',pt:t=>cab(.1+.8*t),from:.95,to:-.7},{kind:'cabin',pt:t=>cab(.9-.8*t,6*sc),from:.95,to:-.7}]}}
 // Camp II, the other side: the last power towers, their lines fading out where the road ends
 function drawTowers(w,h,r){const[c,x]=off(w,h);
  const gy=X=>h*(.84-.1*Math.sin(X/w*2.4+.6)-.06*(X/w));
  x.fillStyle=BP.far;x.beginPath();x.moveTo(0,h);for(let X=0;X<=w;X+=4)x.lineTo(X,gy(X));x.lineTo(w,h);x.fill();
  const T=[[.2,1],[.56,.64],[.84,.42]].map(([f,s])=>{const X=w*f,base=gy(X),H0=h*.62*s;return{X,base,H0,arms:[[base-H0*.62,H0*.2],[base-H0*.8,H0*.14]]}});
  x.strokeStyle=BP.pole;
  for(const t of T){const{X,base,H0}=t,bw=H0*.11,ww=H0*.035,wy=base-H0*.55,top=base-H0;x.lineWidth=Math.max(.8,1.3*H0/(h*.62));
   x.beginPath();x.moveTo(X-bw,base);x.lineTo(X-ww,wy);x.lineTo(X-ww*.8,top+H0*.06);x.lineTo(X,top);x.lineTo(X+ww*.8,top+H0*.06);x.lineTo(X+ww,wy);x.lineTo(X+bw,base);
   for(let i=0;i<5;i++){const y0=base-(base-wy)*i/5,y1=base-(base-wy)*(i+1)/5,h0=bw+(ww-bw)*i/5,h1=bw+(ww-bw)*(i+1)/5;x.moveTo(X-h0,y0);x.lineTo(X+h1,y1);x.moveTo(X+h0,y0);x.lineTo(X-h1,y1)}
   for(const[ay,aw]of t.arms){x.moveTo(X-aw,ay);x.lineTo(X+aw,ay);x.moveTo(X-aw,ay);x.lineTo(X-ww,ay+H0*.05);x.moveTo(X+aw,ay);x.lineTo(X+ww,ay+H0*.05)}
   x.stroke()}
  x.strokeStyle=BP.wire;x.lineWidth=1;
  for(let a=0;a<2;a++)for(const sd of[-1,1]){x.beginPath();T.forEach((t,i)=>{const px=t.X+sd*t.arms[a][1],py=t.arms[a][0];if(!i){x.moveTo(-10,py+h*.03);x.quadraticCurveTo(px/2,py+h*.07,px,py);return}const q=T[i-1];x.quadraticCurveTo((px+q.X+sd*q.arms[a][1])/2,Math.max(py,q.arms[a][0])+h*.05,px,py)});const l=T[T.length-1];x.quadraticCurveTo(w*.96,l.arms[a][0]+h*.03,w+10,l.arms[a][0]-h*.01);x.stroke()}
  fade(x,w,h,.78);fade(x,w,h,.7,'xr');return{c}}
 // Camp III, the other side: a rope bridge over a gorge, pennants strung above it
 function drawRopeBridge(w,h,r){const[c,x]=off(w,h),sc=h/440;
  x.fillStyle=BP.far;x.beginPath();x.moveTo(w*.1,h);for(let X=w*.1;X<=w*.9;X+=4){const t=(X-w*.1)/(w*.8);x.lineTo(X,h*(.72-.2*Math.exp(-(((t-.35)/.16)**2))-.13*Math.exp(-(((t-.72)/.12)**2))))}x.lineTo(w*.9,h);x.fill();
  const face=(x0,y0,x1,y1,n)=>Array.from({length:n},(_,i)=>{const t=(i+1)/n;return[x0+(x1-x0)*t+(i<n-1?(r()-.5)*w*.06:0),y0+(y1-y0)*t+(i<n-1?(r()-.5)*h*.03:0)]});
  const lTop=[[0,h*.53],[w*.04,h*.47],[w*.09,h*.45],[w*.13,h*.44],[w*.17,h*.46]],rTop=[[w,h*.47],[w*.96,h*.41],[w*.91,h*.37],[w*.86,h*.38],[w*.83,h*.4]];
  const cliff=pts=>{x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.closePath();x.fill()},edge=pts=>pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));
  x.fillStyle=BP.mid;cliff([[0,h],...lTop,...face(w*.17,h*.46,w*.3,h,9)]);cliff([[w,h],...rTop,...face(w*.83,h*.4,w*.7,h,9)]);
  x.strokeStyle=BP.rim;x.lineWidth=1;x.beginPath();edge(lTop);x.stroke();x.beginPath();edge(rTop);x.stroke();
  const A=[w*.165,h*.455],B=[w*.835,h*.395],at=(t,sag,dy=0)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t+sag*h*Math.sin(Math.PI*t)+dy];
  const deck=t=>at(t,.075),rail=t=>at(t,.05,-12*sc),str=t=>at(t,.06,-34*sc);
  const line=f=>{x.beginPath();for(let i=0;i<=40;i++){const[px,py]=f(i/40);x[i?'lineTo':'moveTo'](px,py)}x.stroke()};
  x.strokeStyle=BP.pole;x.lineWidth=2*sc;x.beginPath();for(const t of[0,1]){const d=deck(t),s=str(t);x.moveTo(d[0],d[1]+2);x.lineTo(s[0],s[1]-2)}x.stroke();
  x.strokeStyle=BP.wire;x.lineWidth=1;line(rail);line(t=>{const p=rail(t);return[p[0],p[1]+2.5]});line(str);
  x.beginPath();for(let t=.03;t<.99;t+=.035){const a=rail(t),b=deck(t);x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1])}x.stroke();
  x.strokeStyle=BP.near;x.lineWidth=2.4*sc;line(deck);
  let k=0;for(let t=.05;t<.96;t+=.04){const p=str(t),q=str(t+.016);x.fillStyle=BP.flags[k++%BP.flags.length];x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1]);x.lineTo((p[0]+q[0])/2+(r()-.5)*2,(p[1]+q[1])/2+9*sc);x.closePath();x.fill()}
  fade(x,w,h,.62);fade(x,w,h,.12,'x');fade(x,w,h,.88,'xr');
  return{c,movers:[{kind:'hiker',pt:t=>deck(.05+.9*t),from:.9,to:.05}]}}
 const FIRE='<i class="glow"></i><i class="fl"></i><i class="fl"></i><b></b><b></b><b></b>';
 const HIKER=c=>`<svg viewBox="0 0 10 16" style="fill:${c}"><path class="lamp-beam" d="M6.8 1.7 15-.6v5.4Z"/><circle cx="5" cy="2.1" r="1.6"/><rect x="1.9" y="4" width="2.5" height="4.6" rx=".8"/><path d="M4 4h2.5l.7 5.3H3.6z"/><rect class="lg a" x="4" y="9" width="1.4" height="7" rx=".6"/><rect class="lg b" x="5.5" y="9" width="1.4" height="7" rx=".6"/><path d="M7.4 6.2 9.5 16" stroke="${c}" stroke-width=".6"/><circle class="lamp-dot" cx="6.5" cy="1.8" r=".7"/></svg>`;
 const CABIN=(c,win)=>`<svg viewBox="0 0 14 20" style="fill:${c}"><path d="M7 0v6.5" stroke="${c}" stroke-width="1"/><rect x="5" y="0" width="4" height="1.6" rx=".6"/><rect x="1" y="6" width="12" height="13" rx="2.6"/><rect x="2.6" y="8.4" width="8.8" height="4.6" rx="1" style="fill:${win}"/></svg>`;
 const clampW=(lo,v,hi)=>Math.max(lo,Math.min(hi,v));
 // Where each landmark stands and how fast it moves against the trail (k). Small screens get only those that work there
 const KINDS={
  trailhead:{k:.4,w:()=>clampW(260,W*.3,440),x:w=>W-w*.95,h:.5,draw:drawTrailhead,seed:101,phone:true},
  pines:{k:.45,w:()=>clampW(220,W*.26,380),x:w=>-w*.12,h:.6,draw:drawPines,seed:102,phone:true},
  gondola:{k:.3,w:()=>clampW(240,W*.27,400),x:w=>W-w*.85,h:.7,draw:drawGondola,seed:103},
  towers:{k:.2,w:()=>clampW(220,W*.25,360),x:w=>-w*.04,h:.55,draw:drawTowers,seed:104,a:.9},
  lake:{k:.28,w:()=>clampW(300,W*.42,620),x:w=>W-w*.92,h:.5,draw:drawLake,seed:105,phone:true},
  crag:{k:.4,w:()=>clampW(200,W*.23,320),x:w=>-w*.16,h:.6,draw:drawCrag,seed:106,phone:true},
  bridge:{k:.34,w:()=>clampW(260,W*.3,460),x:w=>W-w*.97,h:.55,draw:drawRopeBridge,seed:107},
  clouds:{k:.3,w:()=>W,x:()=>0,h:.34,draw:(w,h,r)=>drawClouds(w*1.5,h,r),seed:108,phone:true}
 };
 const CAMPS=plan.camps.map(c=>({...c,el:document.querySelector(c.at)})).filter(c=>c.el);
 function buildLandmarks(){
  if(!W)return;BP=pal();glowS=sprite(32,acc,fadeOut(acc));mistS=sprite(128,BP.mist,BP.mist0);
  const sm=W<700,vw=root.clientWidth,defs=[],strength=isLight()&&plan.light||plan.strength;
  sky.style.opacity=cv.style.opacity=strength<1?strength:'';
  // The text column, when the plan keeps the scenery out of it
  col=null;if(plan.margins){const r=[...document.querySelectorAll(plan.margins)].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect());col=[Math.min(...r.map(q=>q.left)),Math.max(...r.map(q=>q.right))]}
  for(const c of CAMPS)for(const item of c.show){
   const[name,flip]=item.split(':'),K=KINDS[name];if(sm&&!K.phone&&!c.phone)continue;
   let w=K.w(),h=H*K.h,x=K.x(w);if(flip)x=W-x-w;
   if(col){
    // Scale the landmark to its margin and let it run off the screen's edge, never into the text
    const left=x+w/2<W/2,lane=left?col[0]:vw-col[1];if(lane<120)continue;
    const fit=Math.min(w,lane*1.15);h*=Math.max(.62,fit/w);w=fit;x=left?Math.min(x,lane-20-w):Math.max(x,vw-lane+20);
   }
   defs.push({el:c.el,k:K.k,clouds:name==='clouds',flip:!!flip,x,w,h,d:K.draw(w,h,rng(K.seed+plan.seed)),a:(K.a||1)*strength*(c.dim||1)*(sm&&name!=='clouds'?.5:1)});
  }
  for(const L of lms){L.anim?.cancel();for(const M of L.movers)M.anim?.cancel()}
  // Inner pages are for reading: no fire or lantern glows behind the text, only beside it
  const edge=Math.max(0,(vw-1120)/2)+20,lit=(L,p)=>{const x=L.x+(L.flip?1-p.x:p.x)*L.w;return plan.strength===1||col||x<edge||x>vw-edge};
  lms=defs.map(L=>{
   const box=document.createElement('div'),d=L.d,movers=[];box.className=L.clouds?'lm clouds':'lm';box.style.cssText=`left:${L.x.toFixed(1)}px;width:${L.w.toFixed(1)}px;height:${L.h.toFixed(1)}px${L.flip?';scale:-1 1':''}`;box.append(d.c);
   const pin=(cls,p,html)=>{const s=document.createElement('span');s.className=cls;s.style.left=(p.x*100).toFixed(2)+'%';s.style.top=(p.y*100).toFixed(2)+'%';s.innerHTML=html;box.append(s)};
   for(const f of d.fires||[])if(lit(L,f))pin('fire'+(f.kind?' '+f.kind:''),f,FIRE+(f.kind==='shore'?'<i class="refl"></i>':''));
   for(const p of d.lamps||[])if(lit(L,p))pin('lamp',p,'<i></i>');
   for(const m of d.movers||[]){const el=document.createElement('span');el.className='mover '+m.kind;el.innerHTML=m.kind==='hiker'?HIKER(BP.hiker):CABIN(BP.cabin,BP.win);box.append(el);movers.push({...m,el})}
   return{...L,box,movers}});
  lmBox.replaceChildren(...lms.map(L=>L.box));
  placeLandmarks();
 }
 // The scenery has a trail of its own, where the camps are always the same number of screens apart. Scrolling is mapped onto it camp by camp,
 // so adding or removing content only changes how fast the scenery drifts, never which landmarks share the screen.
 // A camp's leg is in screens: 1.75 after the last landmark on its side, one fades out as the next fades in.
 const EYE=.4;
 let trail=s=>s,camp=new Map();
 function layTrail(){
  const xs=[H*EYE],ys=[H*EYE];camp=new Map();
  for(const{el,leg}of CAMPS){if(leg===0){camp.set(el,0);continue}const x=el.getBoundingClientRect().top+scrollY,real=Math.max(1,x-xs.at(-1));xs.push(x);ys.push(ys.at(-1)+(leg?Math.min(leg*H,real*2.2):real));camp.set(el,ys.at(-1))}
  // A monotone curve through the camps, so the drift never changes speed abruptly or runs backwards
  const n=xs.length,d=xs.slice(1).map((x,i)=>(ys[i+1]-ys[i])/Math.max(1,x-xs[i])),sl=[1,...d,1],m=xs.map((_,i)=>2*sl[i]*sl[i+1]/(sl[i]+sl[i+1]));
  trail=x=>{
   if(x<=xs[0])return ys[0]+(x-xs[0])*m[0];if(x>=xs[n-1])return ys[n-1]+(x-xs[n-1])*m[n-1];
   let i=0;while(x>xs[i+1])i++;
   const h=Math.max(1,xs[i+1]-xs[i]),t=(x-xs[i])/h,u=1-t;
   return ys[i]*(1+2*t)*u*u+h*m[i]*t*u*u+ys[i+1]*t*t*(3-2*t)-h*m[i+1]*t*t*u};
 }
 // Each landmark rises from below as its camp comes up and fades once it has passed; k is how fast it moves against the trail.
 // Hikers and cabins travel their path while their camp crosses the screen.
 function placeLandmarks(glide){
  const maxS=Math.max(1,root.scrollHeight-innerHeight),rm=reduced.matches,now=scrollY,was=glide===true&&!rm?lms.map(L=>L.at&&L.at(now)[0]):[];
  layTrail();
  const stops=[...new Set(Array.from({length:97},(_,i)=>Math.round(maxS*i/96)))];
  lms.forEach((L,i)=>{
   const at0=rm?L.el.getBoundingClientRect().top+now:camp.get(L.el)??0,k=rm?1:L.k,topAt=s=>rm?at0-s:at0-trail(s+H*EYE)+H*EYE;
   L.at=s=>{const top=topAt(s),yb=L.clouds?H+(top-H*.15)*k:H*1.02+(top-H*EYE)*k;return[yb-L.h,L.a*Math.max(0,Math.min(1,1.9-1.5*Math.abs(top-H*.35)/H))]};
   for(const M of L.movers)M.at=s=>M.pt(Math.max(0,Math.min(1,(M.from-topAt(s)/H)/(M.from-M.to))));
   // When the page changes height under the reader, ease into the new place instead of jumping
   if(was[i]!=null){const dy=was[i]-L.at(now)[0];if(Math.abs(dy)>1)L.box.animate({translate:[`0 ${dy.toFixed(1)}px`,'0 0']},{duration:700,easing:'cubic-bezier(.2,.7,.2,1)'})}
   if(!tl)return;
   L.anim?.cancel();L.anim=L.box.animate(stops.map(s=>{const[y,o]=L.at(s);return{offset:s/maxS,transform:`translate3d(0,${y.toFixed(1)}px,0)`,opacity:+o.toFixed(3)}}),{timeline:tl,fill:'both'});
   for(const M of L.movers){M.anim?.cancel();M.anim=M.el.animate(stops.map(s=>{const[px,py]=M.at(s);return{offset:s/maxS,transform:`translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`}}),{timeline:tl,fill:'both'})}
  });
  if(!tl)moveLandmarks();
  restLandmarks();
 }
 // Fires, lanterns and clouds stop while their landmark has faded out or is off the screen
 function restLandmarks(){const s=scrollY;for(const L of lms){const[y,o]=L.at(s);L.box.classList.toggle('rest',o<=.01||y>=H||y+L.h<=0)}}
 function moveLandmarks(){const s=scrollY;for(const L of lms){const[y,o]=L.at(s);L.box.style.transform=`translate3d(0,${y.toFixed(1)}px,0)`;L.box.style.opacity=o;for(const M of L.movers){const[px,py]=M.at(s);M.el.style.transform=`translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`}}}

 function drawScene(t){
  const T=reduced.matches?0:t/1000,sy=scrollY,fadeTop=Math.max(0,bannerH*.7-sy),vis=y=>Math.max(0,Math.min(1,(y-fadeTop)/160)),light=isLight();
  sg.setTransform(dpr,0,0,dpr,0,0);sg.clearRect(0,0,W,H);g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  if(!light){
   sg.fillStyle='#e4ebf3';
   for(const s of stars){if(col&&s.x>col[0]-24&&s.x<col[1]+24)continue;const y=((s.y-sy*.05)%H+H)%H,v=vis(y);if(!v)continue;sg.globalAlpha=v*(reduced.matches?.28:.1+.3*(Math.sin(T*s.sp+s.ph)+1)/2);sg.fillRect(s.x,y,s.s,s.s)}
   sg.globalAlpha=1;
  }
  if(col)return;
  for(let i=0;i<3;i++){
   const span=H*1.6,y=(((H*(.25+i*.5)-sy*(.14+i*.06))%span)+span)%span-H*.3,v=vis(y);if(!v)continue;
   const x=W*.5+Math.sin(sy*.0011*(i+1)+i*2.1+T*.04)*W*.32,rw=W*.7,rh=H*.2;
   g.globalAlpha=v;g.drawImage(mistS,x-rw/2,y-rh/2,rw,rh);
  }
  const ss=(a,b,v)=>{const q=Math.max(0,Math.min(1,(v-a)/(b-a)));return q*q*(3-2*q)},snowK=ss(2750,3350,altNow),windK=ss(2650,3250,altNow),fireK=1-ss(2300,2850,altNow);
  if(windK>.01){g.strokeStyle=light?'#6e6458':'#dae2ec';g.lineWidth=1;g.lineCap='round';
   for(const k of streaks){const span=W+k.len*2,sx=((k.ph+T*k.sp)%span+span)%span-k.len,y=((k.y-sy*.3)%H+H)%H;if(vis(y)<.5)continue;
    g.globalAlpha=windK*k.a*(light?.2:.1);g.beginPath();g.moveTo(sx,y);g.quadraticCurveTo(sx+k.len*.5,y-3,sx+k.len,y+1);g.stroke()}}
  if(snowK>.01){g.fillStyle=light?'#9d9588':'#e4ebf3';g.globalAlpha=Math.min(1,snowK*1.4)*(light?.5:.62);g.beginPath();
   const n=Math.round(snow.length*snowK);
   for(let i=0;i<n;i++){const f=snow[i],y=((f.y+T*f.sp-sy*f.par)%(H+10)+H+10)%(H+10)-5;if(vis(y)<.5)continue;
    const fx=((f.x+T*f.sp*.6*windK+Math.sin(T*.7+f.ph)*12)%(W+10)+W+10)%(W+10)-5;g.moveTo(fx+f.s,y);g.arc(fx,y,f.s,0,6.283)}
   g.fill()}
  if(!light&&fireK>.01){
   const span=H+60;
   for(const f of flies){
    const fx=f.x+Math.sin(T*f.sp+f.ph)*f.amp,fy=(((f.y+Math.cos(T*f.sp*1.3+f.ph)*f.amp*.5-sy*f.par)%span)+span)%span-30,v=vis(fy);
    const a=fireK*v*(reduced.matches?.45:Math.max(0,Math.sin(T*f.sp*2+f.ph*3)));if(a<.04)continue;
    g.globalAlpha=a*.5;g.drawImage(glowS,fx-6,fy-6,12,12);g.globalAlpha=a*.9;g.fillStyle='#ffd9b8';g.fillRect(fx-.7,fy-.7,1.4,1.4);
   }
  }else if(light&&flock){
   const k=(t-flock.t0)/flock.dur;
   if(k>=1){flock=null;nextFlock=t+18000+Math.random()*22000}
   else{g.strokeStyle='rgba(59,56,51,.5)';g.lineWidth=1.1;g.lineCap='round';g.globalAlpha=Math.min(1,k*8,(1-k)*8);
    const bx=flock.dir>0?-80+k*(W+160):W+80-k*(W+160);
    for(const b of flock.birds){const x=bx+b.dx*flock.dir*-1,y=flock.y+b.dy+Math.sin(T*.8+b.ph)*3,f=b.w*.45*Math.sin(T*7+b.ph);
     g.beginPath();g.moveTo(x-b.w,y-f);g.quadraticCurveTo(x-b.w*.4,y-b.w*.2,x,y);g.quadraticCurveTo(x+b.w*.4,y-b.w*.2,x+b.w,y-f);g.stroke()}}
  }
  g.globalAlpha=1;
 }
 function spawnFlock(t){
  const n=3+Math.floor(Math.random()*3);
  flock={t0:t,dur:24000+Math.random()*10000,dir:Math.random()<.5?1:-1,y:H*(.22+Math.random()*.35),birds:Array.from({length:n},(_,i)=>({dx:i*(16+Math.random()*10),dy:(i%2?1:-1)*i*5+Math.random()*4,ph:Math.random()*6.28,w:4+Math.random()*2.5}))};
 }
 // Every frame while the page is scrolling, so the sky keeps up with it; 30 times a second when it is still
 const still=()=>document.hidden||reduced.matches||(plan.margins&&isLight()); // with the text kept clear, the light theme has no sky to animate
 function loop(t){
  raf=0;if(still())return;
  const y=scrollY;
  if(y!==lastY||t-last>=33){if(isLight()&&!flock&&!col&&t>nextFlock)spawnFlock(t);drawScene(t);last=t;lastY=y}
  raf=requestAnimationFrame(loop);
 }
 const start=()=>{if(!raf&&!still())raf=requestAnimationFrame(loop)};
 const readAcc=()=>{acc='#f0a868'};

 let pending=0,ro=0;
 let wt=0;
 const onScroll=()=>{bd.classList.add('walking');clearTimeout(wt);wt=setTimeout(()=>bd.classList.remove('walking'),160);if(pending)return;pending=requestAnimationFrame(()=>{pending=0;updateAlt();if(!tl)moveLandmarks();restLandmarks();if(reduced.matches)drawScene(0)})};
 const relayout=glide=>{measure();placeLandmarks(glide);updateAlt()};
 const onResize=()=>{sizeScene();buildLandmarks();drawRidges();relayout();drawScene(performance.now())};
 readAcc();nextFlock=performance.now()+4000;onResize();start();
 addEventListener('scroll',onScroll,{passive:true});
 addEventListener('resize',onResize);
 addEventListener('load',()=>relayout());
 new ResizeObserver(()=>{if(!ro)ro=requestAnimationFrame(()=>{ro=0;relayout(true)})}).observe(document.body);
 document.addEventListener('visibilitychange',start);
 reduced.addEventListener('change',()=>{placeLandmarks();drawScene(performance.now());start()});
 new MutationObserver(()=>{readAcc();buildLandmarks();flock=null;nextFlock=performance.now()+2500;drawScene(performance.now());start()}).observe(root,{attributes:true,attributeFilter:['class']});
})();
// Every other looping animation on the page (live dots, the skills strip, mist, embers) rests while it is off the screen.
// They announce themselves when they start, so new ones need no setup here.
(()=>{
 const io=new IntersectionObserver(es=>{for(const e of es)e.target.classList.toggle('rest',!e.isIntersecting)},{rootMargin:'80px'}),seen=new WeakSet();
 const watch=el=>{
  if(!el||seen.has(el)||el.closest('#backdrop'))return;
  if(el.getAnimations({subtree:true}).some(a=>a.animationName&&a.effect.target===el&&a.effect.getTiming().iterations===Infinity)){seen.add(el);io.observe(el)}
 };
 document.getAnimations().forEach(a=>watch(a.effect&&a.effect.target));
 document.addEventListener('animationstart',e=>watch(e.target));
})();
