document.getElementById('year').textContent=new Date().getFullYear();
const visitorCount=document.querySelector('[data-visitor-count]');
if(visitorCount){
  const visitorKey='binarycoder101-visitor-counted-v1';
  const endpoint='https://api.counterapi.dev/v1/binarycoder101/visitors/up';
  const counted=localStorage.getItem(visitorKey)==='1';
  if(!counted)localStorage.setItem(visitorKey,'1');
  fetch(counted?endpoint.replace('/up',''):endpoint).then(r=>r.ok?r.json():Promise.reject()).then(data=>{const count=data.count??data.value;if(Number.isFinite(Number(count)))visitorCount.textContent=`Visitors · ${Number(count).toLocaleString()}`}).catch(()=>{if(!counted)localStorage.removeItem(visitorKey);visitorCount.textContent='Visitors · —'});
}
const theme=document.querySelector('.theme');
try{document.body.classList.toggle('light',localStorage.getItem('portfolio-theme')==='light')}catch{}
function themeLabel(){theme.setAttribute('aria-label',document.body.classList.contains('light')?'Switch to dark theme':'Switch to light theme')}
themeLabel();
theme.addEventListener('click',()=>{const light=document.body.classList.toggle('light');try{localStorage.setItem('portfolio-theme',light?'light':'dark')}catch{}themeLabel()});
let disposeSkills=()=>{};
let disposeActivity=()=>{};
let disposeClock=()=>{};
function initPage(){
 disposeSkills();disposeSkills=initSkills();
 disposeActivity();disposeActivity=initActivity();
 disposeClock();
 const clock=document.querySelector('[data-local-clock]');
 if(clock){
  const updateClock=()=>{const now=new Date();clock.dateTime=now.toISOString();clock.textContent=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true}).format(now).toUpperCase()};
  updateClock();const timer=setInterval(updateClock,1000);disposeClock=()=>clearInterval(timer);
 }else disposeClock=()=>{};
 const search=document.getElementById('listing-search');
 if(search){const cards=[...document.querySelectorAll('#listing [data-search]')];search.addEventListener('input',()=>{const query=search.value.trim().toLowerCase();let visible=0;for(const card of cards){card.hidden=!card.dataset.search.includes(query);if(!card.hidden)visible++}document.getElementById('result-count').textContent=visible+' '+(location.pathname.startsWith('/projects')?(visible===1?'project':'projects'):(visible===1?'post':'posts'))+(query?' found':'');document.getElementById('no-results').hidden=visible>0})}
}
initPage();
// Route content is loaded once, so internal navigation needs no network request.
const routes=window.PORTFOLIO_PAGES||{};
const routeKey=p=>p.endsWith('/')?p:p+'/';
const scrollPositions=new Map();let currentUrl=location.pathname+location.hash;
function renderRoute(url,back=false){
 const route=routes[routeKey(url.pathname)];if(!route)return false;
 scrollPositions.set(currentUrl,{x:scrollX,y:scrollY});
 const main=document.getElementById('main-content');main.innerHTML=route.html;document.title=route.title;
 document.querySelectorAll('nav a').forEach(a=>{const active=a.getAttribute('href')===route.active;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(!back)history.pushState(null,'',url.pathname+url.hash);currentUrl=url.pathname+url.hash;
 initPage();main.tabIndex=-1;main.focus({preventScroll:true});
 const saved=back?scrollPositions.get(currentUrl):null;
 if(saved)window.scrollTo({left:saved.x,top:saved.y,behavior:'instant'});
 else if(url.hash)document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView();
 else window.scrollTo({top:0,left:0,behavior:'instant'});
 return true;
}
if(Object.keys(routes).length){
 history.scrollRestoration='manual';
 document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest('a[href]');if(!link||link.target||link.hasAttribute('download'))return;
  const url=new URL(link.href,location.href);
  if(url.origin!==location.origin||url.search||!routes[routeKey(url.pathname)])return;
  if(url.pathname===location.pathname&&url.hash)return;
  event.preventDefault();renderRoute(url);
 });
 addEventListener('popstate',()=>{if(!renderRoute(new URL(location.href),true))location.reload()});
}
