// ContextAnvil, the allocation half of build(), ported line for line to JavaScript for the playground.
// Items, scores, variants and token counts come precomputed from the real library (see
// scripts/ca-playground/prep.py). This file chooses one variant per unit, orders the prompt and
// writes the report, exactly as allocator/greedy.py, ordering.py and assembler.py do.
// Kept free of the DOM so the same code can be checked against the library in Node.
(function(root){
'use strict';
const SECTIONS=['system','history','docs','tools','query'];
const SEED_ALL_MAX_UNITS=16,LOCAL_SEARCH_ROUNDS=5,PREVIEW_CHARS=200;

// --- allocator/greedy.py --------------------------------------------------------------
function startIndex(u){let b=0;u.options.forEach((o,j)=>{const a=u.options[b];if(o.tokens<a.tokens||(o.tokens===a.tokens&&o.utility>a.utility))b=j});return b}
function hullChain(options,current,maxDelta){
 const t0=options[current].tokens,u0=options[current].utility;
 const cand=[];options.forEach((o,j)=>{if(o.utility>u0&&o.tokens>t0&&(maxDelta==null||o.tokens-t0<=maxDelta))cand.push([o.tokens,-o.utility,j])});
 cand.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);
 const frontier=[];let best=u0;
 for(const[t,nu,j]of cand)if(-nu>best){frontier.push([t,-nu,j]);best=-nu}
 const hull=[[t0,u0,current]];
 for(const p of frontier){
  while(hull.length>=2){const[ta,ua]=hull[hull.length-2],[tb,ub]=hull[hull.length-1];if((ub-ua)*(p[0]-tb)<=(p[1]-ub)*(tb-ta))hull.pop();else break}
  hull.push(p);
 }
 return hull.map(h=>h[2]);
}
class State{
 constructor(units,available,limits){
  this.units=units;this.available=available;this.limits=limits;
  if(!units)return;
  this.choices=units.map(startIndex);
  this.sec=Object.fromEntries(SECTIONS.map(s=>[s,0]));
  units.forEach((u,i)=>{this.sec[u.section]+=u.options[this.choices[i]].tokens});
  this.total=SECTIONS.reduce((n,s)=>n+this.sec[s],0);
 }
 copy(){const o=new State(null,this.available,this.limits);o.units=this.units;o.choices=[...this.choices];o.sec={...this.sec};o.total=this.total;return o}
 option(i){return this.units[i].options[this.choices[i]]}
 get utility(){let s=0;for(let i=0;i<this.units.length;i++)s+=this.option(i).utility;return s}
 headroom(section){let room=this.available-this.total;const l=this.limits[section];if(l&&l.max!=null)room=Math.min(room,l.max-this.sec[section]);return room}
 fits(section,delta){return delta<=this.headroom(section)}
 apply(i,j){const d=this.units[i].options[j].tokens-this.option(i).tokens;this.choices[i]=j;this.total+=d;this.sec[this.units[i].section]+=d}
 bestFitting(i,requireMore){
  const u=this.units[i],cur=this.option(i);let best=null;
  u.options.forEach((o,j)=>{
   const d=o.tokens-cur.tokens;
   if(requireMore){if(d<=0)return}else if(o.utility<=cur.utility||d<0)return;
   if(!this.fits(u.section,d))return;
   const key=[o.utility,-o.tokens,-j];
   if(!best||key[0]>best[0]||(key[0]===best[0]&&(key[1]>best[1]||(key[1]===best[1]&&key[2]>best[2]))))best=key;
  });
  return best?-best[2]:null;
 }
}
class InfeasibleError extends Error{constructor(m){super(m);this.name='BudgetInfeasibleError'}}
function checkFeasible(st){
 const problems=[];
 if(st.total>st.available)problems.push(`pinned items need ${st.total} tokens but ${st.available} are available`);
 for(const s of Object.keys(st.limits)){const l=st.limits[s];if(l.max!=null&&st.sec[s]>l.max)problems.push(`pinned ${s} items need ${st.sec[s]} tokens (max ${l.max})`)}
 if(problems.length){const bd=SECTIONS.filter(s=>st.sec[s]).map(s=>`${s}=${st.sec[s]}`).join(', ');throw new InfeasibleError(`${problems.join('; ')}. Pinned tokens by section: ${bd}`)}
}
const byScore=units=>(a,b)=>(units[b].score-units[a].score)||(units[a].id<units[b].id?-1:units[a].id>units[b].id?1:0);
function meetMinimums(st){
 const units=st.units,from=new Set(),warnings=[];
 for(const s of SECTIONS){
  const l=st.limits[s];
  if(!l||l.min<=0||st.sec[s]>=l.min)continue;
  const members=units.map((u,i)=>i).filter(i=>units[i].section===s).sort(byScore(units));
  for(const i of members){if(st.sec[s]>=l.min)break;const j=st.bestFitting(i,true);if(j!=null){st.apply(i,j);from.add(i)}}
  if(st.sec[s]<l.min)warnings.push(`${s} minimum of ${l.min} tokens not met (${st.sec[s]} used).`);
 }
 return{from,warnings};
}
// heapq on tuples (-ratio, -score, unit id, sequence, ...): a binary min-heap with the same ordering
function less(a,b){return a[0]!==b[0]?a[0]<b[0]:a[1]!==b[1]?a[1]<b[1]:a[2]!==b[2]?a[2]<b[2]:a[3]<b[3]}
function hpush(h,e){h.push(e);let i=h.length-1;while(i>0){const p=(i-1)>>1;if(less(h[i],h[p])){[h[i],h[p]]=[h[p],h[i]];i=p}else break}}
function hpop(h){const top=h[0],last=h.pop();if(h.length){h[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<h.length&&less(h[l],h[m]))m=l;if(r<h.length&&less(h[r],h[m]))m=r;if(m===i)break;[h[i],h[m]]=[h[m],h[i]];i=m}}return top}
function greedyPass(st){
 const units=st.units,heap=[];let seq=0;
 const pushChain=(i,maxDelta)=>{
  const chain=hullChain(units[i].options,st.choices[i],maxDelta);
  for(let k=0;k+1<chain.length;k++){const src=chain[k],dst=chain[k+1],a=units[i].options[src],b=units[i].options[dst];
   hpush(heap,[-(b.utility-a.utility)/(b.tokens-a.tokens),-units[i].score,units[i].id,seq++,i,src,dst,b.tokens-a.tokens])}
 };
 for(let i=0;i<units.length;i++)pushChain(i,null);
 const retried=new Set();
 while(heap.length){
  const[, , , ,i,src,dst,delta]=hpop(heap);
  if(st.choices[i]!==src)continue;
  const s=units[i].section;
  if(st.fits(s,delta)){st.apply(i,dst);continue}
  const room=st.headroom(s),key=`${i},${src},${room}`;
  if(room>0&&!retried.has(key)){retried.add(key);pushChain(i,room)}
 }
 fill(st);
}
function fill(st,frozen){
 const order=st.units.map((u,i)=>i).sort(byScore(st.units));
 for(const i of order){if(i===frozen)continue;const j=st.bestFitting(i,false);if(j!=null)st.apply(i,j)}
}
function seeds(st){
 const cands=[];
 st.units.forEach((u,i)=>{const cur=st.option(i);u.options.forEach((o,j)=>{if(o.utility>cur.utility&&st.fits(u.section,o.tokens-cur.tokens))cands.push([o.utility-cur.utility,i,j])})});
 if(!cands.length)return[];
 if(st.units.length<=SEED_ALL_MAX_UNITS)return cands.map(c=>[c[1],c[2]]);
 let b=cands[0];for(const c of cands)if(c[0]>b[0]||(c[0]===b[0]&&(-c[1]>-b[1]||(-c[1]===-b[1]&&-c[2]>-b[2]))))b=c;
 return[[b[1],b[2]]];
}
const sectionMin=(st,s)=>st.limits[s]?st.limits[s].min||0:0;
function localSearch(state){
 let best=state;
 for(let r=0;r<LOCAL_SEARCH_ROUNDS;r++){
  let improved=false;
  outer:for(let i=0;i<best.units.length;i++){
   const u=best.units[i],cur=best.option(i);
   for(let j=0;j<u.options.length;j++){
    const o=u.options[j];if(o.tokens>=cur.tokens)continue;
    const cand=best.copy();cand.apply(i,j);
    const min=sectionMin(best,u.section);
    if(cand.sec[u.section]<min&&min<=best.sec[u.section])continue;
    fill(cand,i);
    if(cand.utility>best.utility+1e-12){best=cand;improved=true;break outer}
   }
  }
  if(!improved)break;
 }
 return best;
}
function reason(st,i,from){
 const u=st.units[i],o=st.option(i);
 if(o.kind!=='dropped'){
  if(u.pinned)return'pinned';
  if(from.has(i))return`section minimum (${u.score.toFixed(2)})`;
  if(o.kind==='full')return`relevant (${u.score.toFixed(2)})`;
  return`${o.kind} to fit budget (${u.score.toFixed(2)})`;
 }
 const useful=u.options.filter(x=>x.kind!=='dropped'&&x.utility>0);
 if(!useful.length)return`low relevance (${u.score.toFixed(2)})`;
 const cheapest=Math.min(...useful.map(x=>x.tokens));
 if(st.total+cheapest>st.available)return'budget exhausted';
 if(!st.fits(u.section,cheapest))return`${u.section} limit reached`;
 return`outranked (${u.score.toFixed(2)})`;
}
function allocate(units,available,limits){
 const base=new State(units,available,limits);
 checkFeasible(base);
 const{from,warnings}=meetMinimums(base);
 let result=base.copy();greedyPass(result);
 for(const[i,j]of seeds(base)){const s=base.copy();s.apply(i,j);greedyPass(s);if(s.utility>result.utility+1e-12)result=s}
 if(units.length<=SEED_ALL_MAX_UNITS)result=localSearch(result);
 return{choices:result.choices,reasons:units.map((u,i)=>reason(result,i,from)),tokens:result.total,utility:result.utility,sec:result.sec,warnings};
}

// --- assembler.py: units, budget, build ------------------------------------------------
// opts: {total, limits (bool), summarize (planned: older turns as one summarizable group), ordering}
function limitsFor(data,total,on){
 if(!on)return{};
 return data.limits==='support'?{tools:{min:60,max:Math.floor(total/3)},docs:{min:100,max:null}}:{tools:{min:80,max:Math.floor(total/2)},docs:{min:0,max:null}};
}
function makeUnits(data,summarize){
 const items=data.items,groups=new Map(),lists=[];
 const older=summarize?items.filter(it=>it.section==='history'&&!it.recent):[];
 const olderIds=new Set(older.map(it=>it.id));
 for(const it of items){
  const g=olderIds.has(it.id)&&older.length>1?'older-turns':it.group;
  if(g==null){lists.push({members:[it],group:null});continue}
  const key=it.section+'\u0000'+g;
  if(!groups.has(key)){const l={members:[],group:g};groups.set(key,l);lists.push(l)}
  groups.get(key).members.push(it);
 }
 return lists.map(l=>{
  if(l.members.length===1&&l.group==null){
   const it=l.members[0];
   return{id:it.id,section:it.section,score:it.score,pinned:it.pinned,members:l.members,group:null,
    options:it.variants.map((v,vi)=>({kind:v.kind,tokens:v.tokens,utility:it.score*v.u,vi}))};
  }
  const m=l.members,pinned=m.some(x=>x.pinned),first=m[0];
  const sumScore=m.reduce((n,x)=>n+x.score,0);
  const options=[{kind:'full',tokens:m.reduce((n,x)=>n+x.variants[0].tokens,0),utility:sumScore}];
  if(l.group==='older-turns'&&data.summary)options.push({kind:'summarized',tokens:data.summary.tokens,utility:sumScore*data.summary.u});
  if(!pinned)options.push({kind:'dropped',tokens:0,utility:0});
  return{id:`group:${first.section}:${l.group}`,section:first.section,score:Math.max(...m.map(x=>x.score)),pinned,members:m,group:l.group,options};
 });
}
// What one member of a unit becomes under the unit's choice: {kind, tokens, content}
function memberVariant(unit,it,choice,data){
 const o=unit.options[choice];
 if(!unit.group)return{kind:o.kind,tokens:o.tokens,v:o.kind==='dropped'?null:it.variants[o.vi]};
 if(o.kind==='full')return{kind:'full',tokens:it.variants[0].tokens,v:it.variants[0]};
 if(o.kind==='summarized'){const lead=unit.members[0]===it;return{kind:'summarized',tokens:lead?data.summary.tokens:0,v:lead?{content:data.summary.content,summary:true}:null}}
 return{kind:'dropped',tokens:0,v:null};
}
const edgesFirst=r=>{const out=new Array(r.length);let l=0,rt=r.length-1;r.forEach((v,k)=>{if(k%2===0)out[l++]=v;else out[rt--]=v});return out};
const cmpStr=(a,b)=>a<b?-1:a>b?1:0;
// ordering.py: arrange the kept items into messages and tools
function arrange(placed,ordering,data){
 const by=s=>placed.filter(p=>p.it.section===s);
 const pos=p=>p.it.position||0;
 const system=by('system').sort((a,b)=>pos(a)-pos(b)),history=by('history').sort((a,b)=>pos(a)-pos(b)),query=by('query');
 const docsRanked=by('docs').sort((a,b)=>(b.it.score-a.it.score)||(pos(a)-pos(b))||cmpStr(a.it.id,b.it.id));
 const tools=by('tools').sort(ordering==='cache_friendly'?(a,b)=>cmpStr(a.it.id,b.it.id):(a,b)=>(b.it.score-a.it.score)||(pos(a)-pos(b))||cmpStr(a.it.id,b.it.id));
 const docs=docsRanked.length?(ordering==='cache_friendly'?edgesFirst(docsRanked):docsRanked):[];
 const docsMsg=docs.length?[{kind:'docs',docs,role:'user'}]:[];
 const msg=p=>({kind:'msg',p});
 let messages;
 if(ordering==='cache_friendly'){
  const old=history.filter(p=>!p.it.recent),neu=history.filter(p=>p.it.recent);
  messages=[...system.map(msg),...old.map(msg),...docsMsg,...neu.map(msg),...query.map(msg)];
 }else messages=[...system.map(msg),...docsMsg,...history.map(msg),...query.map(msg)];
 return{messages,tools};
}
// Exact size of the rendered prompt. Every message and tool is counted on its own exactly as the
// library counts it; only the joined docs message needs the table of exact counts from prep.py.
function docsKey(docs){return docs.map(p=>`${p.it.id}:${p.vi}`).join('|')}
function promptTokens(ar,data){
 let t=data.replyPriming;
 for(const m of ar.messages){
  if(m.kind==='docs'){const k=docsKey(m.docs),exact=data.docsExact&&data.docsExact[k];
   t+=exact!=null?exact:data.docsMsgBase+m.docs.reduce((n,p)=>n+p.it.variants[p.vi].tokens,0)}
  else t+=m.p.tokens;
 }
 for(const p of ar.tools)t+=p.tokens;
 return t;
}
function build(data,opts){
 const total=opts.total,reserve=data.reserve,available=total-reserve,limits=limitsFor(data,total,opts.limits);
 const mins=Object.values(limits).reduce((n,l)=>n+(l.min||0),0);
 if(available<0)return{error:`ValueError: reserve_output (${reserve}) is larger than the total budget (${total})`};
 if(mins>available)return{error:`ValueError: section minimums sum to ${mins}, more than the ${available} tokens available`};
 const units=makeUnits(data,opts.summarize);
 const avail=available-data.fixedOverhead;
 if(avail<0)return{error:`BudgetInfeasibleError: the chat format alone needs ${data.fixedOverhead} tokens but only ${available} are available`};
 let al;
 try{al=allocate(units,avail,limits)}catch(e){if(e instanceof InfeasibleError)return{error:`BudgetInfeasibleError: ${e.message}`,units};throw e}
 const choices=[...al.choices],reasons=[...al.reasons],warnings=[...al.warnings];
 let ar,tokens;
 for(;;){
  const placed=[];
  units.forEach((u,k)=>u.members.forEach(it=>{
   const mv=memberVariant(u,it,choices[k],data);
   if(mv.v)placed.push({it,kind:mv.kind,tokens:mv.tokens,vi:u.group?(mv.kind==='full'?0:-1):u.options[choices[k]].vi,v:mv.v});
  }));
  ar=arrange(placed,opts.ordering||'cache_friendly',data);tokens=promptTokens(ar,data);
  if(tokens<=available)break;
  const droppable=units.map((u,k)=>k).filter(k=>!units[k].pinned&&units[k].options[choices[k]].kind!=='dropped');
  if(!droppable.length)return{error:`BudgetInfeasibleError: pinned items need ${tokens} tokens after rendering; ${available} are available`,units};
  const worst=droppable.sort((a,b)=>(units[a].score-units[b].score)||cmpStr(units[a].id,units[b].id))[0];
  choices[worst]=units[worst].options.findIndex(o=>o.kind==='dropped');
  reasons[worst]='dropped after exact recount';
  warnings.push(`Exact recount exceeded the budget; dropped '${units[worst].id}'.`);
 }
 // the report, as assembler._report writes it
 const byId=new Map();
 units.forEach((u,k)=>u.members.forEach(it=>{
  const mv=memberVariant(u,it,choices[k],data),content=mv.v?mv.v.content:it.content;
  byId.set(it.id,{item_id:it.id,section:it.section,decision:mv.kind,score:it.score,tokens_full:it.variants[0].tokens,tokens_final:mv.tokens,
   reason:u.group?`${reasons[k]}; group ${u.group}`:reasons[k],preview:String(content).slice(0,PREVIEW_CHARS),unit:k});
 }));
 const decisions=data.items.map(it=>byId.get(it.id));
 const per={};
 for(const s of SECTIONS){const ms=decisions.filter(d=>d.section===s),l=limits[s]||{};
  per[s]={before:ms.reduce((n,d)=>n+d.tokens_full,0),after:ms.reduce((n,d)=>n+d.tokens_final,0),min:l.min||0,max:l.max==null?null:l.max}}
 const before=data.items.reduce((n,it)=>n+it.variants[0].tokens,0)+data.fixedOverhead;
 const kept=SECTIONS.reduce((n,s)=>n+per[s].after,0);
 const report={model:data.model,tokenizer:data.tokenizer,budget_total:total,budget_available:available,tokens_before:before,tokens_after:tokens,
  tokens_saved:before-tokens,tokens_overhead:tokens-kept,per_section:per,decisions,timings:[],warnings,
  config_hash:(data.hashes&&data.hashes[`${opts.limits?1:0}:${total}`])||''};
 return{units,choices,reasons,arrange:ar,report,limits,available,avail,utility:al.utility};
}

// Plain truncation, for comparison: keep items in the order they were gathered (system, chat,
// documents, tools) until one no longer fits, and cut it and everything after it. The question
// is always kept.
function truncateBaseline(data,total){
 const available=total-data.reserve-data.fixedOverhead,order=['system','history','docs','tools'];
 const q=data.items.filter(it=>it.section==='query');
 let used=q.reduce((n,it)=>n+it.variants[0].tokens,0),stopped=false;const kept=new Set(q.map(it=>it.id));
 for(const s of order)for(const it of data.items.filter(x=>x.section===s)){
  if(stopped)continue;
  if(used+it.variants[0].tokens<=available){used+=it.variants[0].tokens;kept.add(it.id)}else stopped=true;
 }
 return{kept,used,available};
}
// Share of the available relevance that made it in: sum of score x utility factor kept,
// over the sum of scores of every item.
function valueKept(data,keptUtility){const all=data.items.reduce((n,it)=>n+it.score,0);return all?keptUtility/all:0}

// --- report.py: summary() and to_json() ---------------------------------------------------
const fmt=n=>n.toLocaleString('en-US');
function summary(r){
 const pct=r.tokens_before?100*r.tokens_saved/r.tokens_before:0;
 const pad=(s,n)=>String(s).padEnd(n),lp=(s,n)=>String(s).padStart(n);
 const L=[`ContextAnvil report: model ${r.model} (${r.tokenizer}), config ${r.config_hash}`,
  `Budget: ${fmt(r.budget_available)} tokens available of ${fmt(r.budget_total)}`,
  `Tokens: ${fmt(r.tokens_before)} -> ${fmt(r.tokens_after)} (saved ${fmt(r.tokens_saved)}, ${pct.toFixed(1)}%)`,'',
  `${pad('Section',9)} ${lp('Before',8)} ${lp('After',8)} ${lp('Min',6)} ${lp('Max',6)}`];
 for(const s of SECTIONS){const st=r.per_section[s];L.push(`${pad(s,9)} ${lp(fmt(st.before),8)} ${lp(fmt(st.after),8)} ${lp(st.min?String(st.min):'-',6)} ${lp(st.max==null?'-':String(st.max),6)}`)}
 const c=counts(r);
 L.push('',`Decisions: ${c.kept} kept, ${c.compressed} compressed, ${c.dropped} dropped`,
  `${pad('Item',28)} ${pad('Section',8)} ${pad('Decision',10)} ${lp('Score',5)} ${lp('Tokens',13)}  Reason`);
 for(const d of r.decisions){const id=d.item_id.length<=28?d.item_id:d.item_id.slice(0,25)+'...';
  L.push(`${pad(id,28)} ${pad(d.section,8)} ${pad(d.decision,10)} ${lp(d.score.toFixed(2),5)} ${lp(`${d.tokens_full}->${d.tokens_final}`,13)}  ${d.reason}`)}
 if(r.warnings.length)L.push('','Warnings:',...r.warnings.map(w=>`  - ${w}`));
 return L.join('\n');
}
function counts(r){const kept=r.decisions.filter(d=>d.decision==='full').length,dropped=r.decisions.filter(d=>d.decision==='dropped').length;return{kept,compressed:r.decisions.length-kept-dropped,dropped}}
// Pydantic writes floats with a decimal point (1.0, not 1); keep that so the JSON reads the same
function pyFloat(x){const s=String(x);return/[.e]/.test(s)?s:s+'.0'}
function toJson(r){
 const q=JSON.stringify;
 const dec=d=>`    {\n      "item_id": ${q(d.item_id)},\n      "section": ${q(d.section)},\n      "decision": ${q(d.decision)},\n      "score": ${pyFloat(d.score)},\n      "tokens_full": ${d.tokens_full},\n      "tokens_final": ${d.tokens_final},\n      "reason": ${q(d.reason)},\n      "preview": ${q(d.preview)}\n    }`;
 const sec=SECTIONS.map(s=>{const st=r.per_section[s];return`    ${q(s)}: {\n      "before": ${st.before},\n      "after": ${st.after},\n      "min": ${st.min},\n      "max": ${st.max==null?'null':st.max}\n    }`}).join(',\n');
 return`{\n  "model": ${q(r.model)},\n  "tokenizer": ${q(r.tokenizer)},\n  "budget_total": ${r.budget_total},\n  "budget_available": ${r.budget_available},\n  "tokens_before": ${r.tokens_before},\n  "tokens_after": ${r.tokens_after},\n  "tokens_saved": ${r.tokens_saved},\n  "tokens_overhead": ${r.tokens_overhead},\n  "per_section": {\n${sec}\n  },\n  "decisions": [\n${r.decisions.map(dec).join(',\n')}\n  ],\n  "timings": [],\n  "warnings": ${r.warnings.length?'[\n'+r.warnings.map(w=>'    '+q(w)).join(',\n')+'\n  ]':'[]'},\n  "config_hash": ${q(r.config_hash)}\n}`;
}

const api={SECTIONS,build,truncateBaseline,valueKept,summary,toJson,counts,docsKey,makeUnits,allocate,hullChain,edgesFirst};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CAEngine=api;
})(typeof window!=='undefined'?window:globalThis);
