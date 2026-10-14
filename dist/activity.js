function initActivity(){
 const root=document.getElementById('activity-panel');if(!root)return ()=>{};
 let disposed=false,busy=false;
 const status=root.querySelector('.activity-status');
 const key='misaq-activity-v1',day=86400000;
 const iso=d=>d.toISOString().slice(0,10);
 function render(data,cached=false,provider='GitHub'){
  if(disposed)return;
  const now=new Date(),end=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()));
  const start=new Date(end);start.setUTCDate(1);start.setUTCMonth(start.getUTCMonth()-4);
  start.setUTCDate(Math.min(end.getUTCDate(),new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate()));
  start.setUTCDate(start.getUTCDate()+1);
  const map=new Map(data.contributions.map(d=>[d.date,d]));
  const dates=[];for(let t=+start;t<=+end;t+=day){const date=iso(new Date(t)),item=map.get(date)||{date,count:0,level:0};if(!Number.isInteger(item.count)||item.count<0||!Number.isInteger(item.level)||item.level<0||item.level>4)continue;dates.push(item)}
  const offset=start.getUTCDay(),weeks=Math.ceil((offset+dates.length)/7);
  const grid=root.querySelector('.heatmap-grid'),months=root.querySelector('.heatmap-months');grid.replaceChildren();months.replaceChildren();
  grid.style.setProperty('--weeks',weeks);months.style.setProperty('--weeks',weeks);
  let total=0,active=0,streak=0,longest=0,lastMonth=-1,lastLabel=-3;
  for(let i=0;i<weeks*7;i++){
   const item=dates[i-offset],cell=document.createElement('span');cell.className='heatmap-cell';
   if(item){
    const date=new Date(item.date+'T00:00:00Z');cell.dataset.level=item.level;cell.title=`${item.count} contribution${item.count===1?'':'s'} on ${date.toLocaleDateString('en',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}`;
    cell.setAttribute('aria-label',cell.title);cell.setAttribute('role','img');
    total+=item.count;if(item.count){active++;streak++;longest=Math.max(longest,streak)}else streak=0;
    const column=Math.floor(i/7);if(date.getUTCMonth()!==lastMonth){lastMonth=date.getUTCMonth();if(column-lastLabel>=2&&column<weeks-1){const label=document.createElement('span');label.textContent=date.toLocaleDateString('en',{month:'short',timeZone:'UTC'});label.style.gridColumn=column+1;months.append(label);lastLabel=column}}
   }else cell.classList.add('outside');grid.append(cell);
  }
  root.querySelector('[data-stat="total"]').textContent=total.toLocaleString();root.querySelector('[data-stat="active"]').textContent=active;root.querySelector('[data-stat="streak"]').textContent=longest;
  const best=dates.reduce((a,b)=>b.count>a.count?b:a);
  root.querySelector('[data-stat="rate"]').textContent=Math.round(active/dates.length*100)+'%';
  root.querySelector('[data-stat="average"]').textContent=(total/dates.length).toFixed(1);
  root.querySelector('[data-stat="best"]').textContent=best.count;
  root.querySelector('[data-stat="best-date"]').textContent=best.count?new Date(best.date+'T00:00:00Z').toLocaleDateString('en',{day:'numeric',month:'short',timeZone:'UTC'}):'No contributions yet';
  const fmt=d=>d.toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  root.querySelector('.activity-range').textContent=`${fmt(start)} – ${fmt(end)}`;
  root.querySelector('.activity-content').hidden=false;
  status.textContent=cached?'Showing saved activity · refresh temporarily unavailable.':`Synced from ${provider} · updates may take up to an hour.`;
 }
 const providers=[
  {name:'GitHub contributions',url:'https://github-contributions-api.jogruber.de/v4/binaryCoder-101?y=last'},
  {name:'Contributions API',url:'https://github-contributions-api.vercel.app/v1/binaryCoder-101'},
  {name:'ContribKit',url:'https://contribkit.app/api/contributions?username=binaryCoder-101'}
 ];
 function normalize(payload){
  const list=Array.isArray(payload)?payload:(Array.isArray(payload?.contributions)?payload.contributions:Array.isArray(payload?.data)?payload.data:[]);
  const contributions=list.map(item=>({date:item.date||item.day||item.contributionDate,count:Number(item.count??item.contributions??item.value??0),level:Number(item.level??item.intensity??Math.min(4,Math.ceil(Number(item.count??item.contributions??item.value??0)/4)))})).filter(item=>/^\d{4}-\d{2}-\d{2}$/.test(item.date));
  return contributions.length?{contributions}:null;
 }
 async function refresh(){
  if(busy||disposed)return;busy=true;
  try{
   let result=null,source='';
   for(const provider of providers){
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
    try{const response=await fetch(provider.url,{signal:controller.signal});if(!response.ok)continue;const normalized=normalize(await response.json());if(normalized){result=normalized;source=provider.name;break}}catch{}finally{clearTimeout(timeout)}
   }
   if(!result)throw Error('All activity providers unavailable');
   render(result,false,source);try{localStorage.setItem(key,JSON.stringify(result))}catch{}
  }catch{if(!disposed){try{const saved=JSON.parse(localStorage.getItem(key));render(saved,true)}catch{root.querySelector('.activity-content').hidden=true;status.textContent='Activity is temporarily unavailable. View the latest on GitHub above.'}}}
  finally{busy=false}
 }
 refresh();const interval=setInterval(()=>{if(!document.hidden)refresh()},3600000);
 const resume=()=>{if(!document.hidden)refresh()};document.addEventListener('visibilitychange',resume);
 return ()=>{disposed=true;clearInterval(interval);document.removeEventListener('visibilitychange',resume)};
}
