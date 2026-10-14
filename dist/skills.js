const skills = {
  languages: [['python','Python'],['typescript','TypeScript'],['go','Go'],['nodedotjs','Node.js'],['fastapi','FastAPI'],['pydantic','Pydantic'],['graphql','GraphQL'],['network','REST APIs'],['network','gRPC'],['server','Backend architecture']],
  interests: [['langchain','LangChain'],['openai','OpenAI API'],['brain-circuit','RAG'],['database','ChromaDB'],['huggingface','Hugging Face'],['pytorch','PyTorch'],['brain','LoRA / QLoRA'],['brain-circuit','Fine-tuning'],['modelcontextprotocol','MCP'],['langgraph','LangGraph'],['workflow','LangSmith'],['openrouter','OpenRouter'],['brain-circuit','Applied AI'],['brain','Machine learning'],['bot','LLMs'],['workflow','Agentic AI']],
  infrastructure: [['amazonaws','AWS'],['docker','Docker'],['kubernetes','Kubernetes'],['postgresql','PostgreSQL'],['mysql','MySQL'],['mongodb','MongoDB'],['redis','Redis'],['nginx','NGINX'],['rabbitmq','RabbitMQ']],
  tools: [['linux','Linux'],['git','Git'],['workflow','CI/CD'],['prometheus','Prometheus'],['grafana','Grafana'],['opentelemetry','OpenTelemetry'],['opensourceinitiative','Open source']]
};

function skillBadge([icon,label], hidden=false) {
  const badge=document.createElement('span');
  badge.className='skill';
  badge.dataset.icon=icon;
  if(hidden)badge.setAttribute('aria-hidden','true');
  const logo=document.createElement(icon==='python'?'img':'span');
  logo.className='skill-logo';
  logo.setAttribute('aria-hidden','true');
  if(icon==='python')logo.src='/icons/python-original.svg';
  else logo.style.setProperty('--logo',`url('/icons/${icon}.svg')`);
  badge.append(logo,document.createTextNode(label));
  return badge;
}

function initSkills() {
const cleanups=[];
const container=document.querySelector('.skills');
if(!container)return ()=>{};
const categories={languages:'Backend architecture',interests:'AI & LLM orchestration',infrastructure:'Data & infrastructure',tools:'Observability & tools'};
const featured={
  languages:[...skills.languages.filter(([,label])=>!['REST APIs','gRPC','Backend architecture'].includes(label)),...skills.infrastructure,...skills.tools.filter(([,label])=>['Linux','Git'].includes(label))],
  interests:[...skills.interests.filter(([,label])=>!['Applied AI','Machine learning','LLMs','Agentic AI'].includes(label)),...skills.tools.filter(([,label])=>['CI/CD','Prometheus','Grafana','OpenTelemetry','Open source'].includes(label))]
};
container.querySelectorAll('.marquee,.skill-category,.all-skills,.skills-catalogue').forEach(el=>el.remove());
const rows=document.createElement('div');rows.id='skill-rows';container.append(rows);
const toggle=document.createElement('button');toggle.type='button';toggle.className='skills-toggle';toggle.setAttribute('aria-controls','skill-rows');container.append(toggle);
let expanded=false;
function clearLoops(){cleanups.splice(0).forEach(cleanup=>cleanup())}
function renderRows(){
 clearLoops();rows.replaceChildren();
 toggle.textContent=expanded?'Show fewer skills ↑':'View all skills ↓';toggle.setAttribute('aria-expanded',String(expanded));
 Object.entries(expanded?skills:featured).forEach(([id,items],index)=>{
  if(expanded){const heading=document.createElement('h3');heading.className='skill-category';heading.textContent=categories[id];rows.append(heading)}
  const viewport=document.createElement('div');viewport.className='marquee';viewport.setAttribute('aria-label',(expanded?categories[id]+': ':'')+items.map(item=>item[1]).join(', '));
  const track=document.createElement('div');track.id=id;track.className='track'+(index%2?' reverse':'');viewport.append(track);rows.append(viewport);
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');let previousWidth=0;
  function buildLoop(){
   if(!track.isConnected)return;const width=viewport.clientWidth;if(!width)return;previousWidth=width;
   const group=document.createElement('div');group.className='skill-group';items.forEach(item=>group.append(skillBadge(item)));track.replaceChildren(group);
   while(!reducedMotion.matches&&group.getBoundingClientRect().width<width){items.forEach(item=>group.append(skillBadge(item,true)))}
   const duplicate=group.cloneNode(true);duplicate.setAttribute('aria-hidden','true');track.append(duplicate);
   track.style.animationDuration=(group.getBoundingClientRect().width/32)+'s';
  }
  const slow=()=>track.getAnimations().forEach(animation=>animation.updatePlaybackRate(.45));
  const normal=()=>track.getAnimations().forEach(animation=>animation.updatePlaybackRate(1));
  viewport.addEventListener('mouseenter',slow);viewport.addEventListener('mouseleave',normal);
  viewport.addEventListener('focusin',slow);viewport.addEventListener('focusout',normal);
  buildLoop();const observer=new ResizeObserver(()=>{if(viewport.clientWidth!==previousWidth)buildLoop()});observer.observe(viewport);
  document.fonts?.ready.then(buildLoop);reducedMotion.addEventListener('change',buildLoop);
  cleanups.push(()=>{observer.disconnect();reducedMotion.removeEventListener('change',buildLoop);viewport.removeEventListener('mouseenter',slow);viewport.removeEventListener('mouseleave',normal);viewport.removeEventListener('focusin',slow);viewport.removeEventListener('focusout',normal)});
 });
}
toggle.addEventListener('click',()=>{expanded=!expanded;renderRows()});renderRows();
return clearLoops;
}
