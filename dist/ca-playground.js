// ContextAnvil benchmarks: redraw the bars for the chosen prompt budget
(function(){
'use strict';
const fig=document.getElementById('cab');
if(!fig)return;
const data=JSON.parse(document.getElementById('cab-data').textContent),note=document.getElementById('cab-note'),first=note.textContent,NAME={topk:'Top-k',truncate:'Truncate'};
fig.querySelectorAll('[data-cab-b]').forEach(btn=>btn.addEventListener('click',()=>{
 const i=+btn.dataset.cabB,over=[];
 fig.querySelectorAll('[data-cab-b]').forEach(o=>o.setAttribute('aria-pressed',o===btn));
 fig.querySelectorAll('[data-cab]').forEach(test=>test.querySelectorAll('[data-way]').forEach(row=>{
  const way=row.dataset.way,d=data.suites[test.dataset.cab][way];if(way==='full')return;
  const failed=d.failed?d.failed[i]:0;if(failed)over.push([NAME[way],failed]);
  row.querySelector('i').style.width=d.right[i]+'%';row.querySelector('b').textContent=d.right[i]+'%'+(failed?'*':'');
  row.querySelector('.t').textContent=d.tokens[i].toLocaleString('en-US')+' tokens';
 }));
 note.textContent=i?`* Some calls failed, because OpenAI accepts at most 128 tools per request, and scores leave those questions out. Of the 400, Send everything failed ${data.suites.tools.full.failed}${over.map(([n,f],k)=>`${k===over.length-1?' and':','} ${n} ${f}`).join('')}. ContextAnvil failed none.`:first;
}));
})();

// ContextAnvil playground: the interface around ca-engine.js. Loads the data exported from the real
// library (scores, token counts, cheaper versions), runs the ported allocator on every change, and
// shows the six stages, each item's options, the final prompt and the report.
(function(){
'use strict';
const box=document.getElementById('playground');
if(!box||!window.CAEngine)return;
const E=window.CAEngine,$=s=>box.querySelector(s),$$=s=>[...box.querySelectorAll(s)];
const fmt=n=>n.toLocaleString('en-US'),esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const SEC={system:'System',history:'Chat history',docs:'Documents',tools:'Tools',query:'Question'};
const DEC={full:'kept',truncated:'truncated',minified:'minified',summarized:'summarized',dropped:'dropped'};
const STAGES=['Normalize','Count','Score','Variants','Allocate','Order'];
const START={support:{total:1200,sel:'issue_refund'},travel:{total:900,sel:'get_weather_forecast'}};
let ALL,D,R,T,st={scen:'support',mode:'ca',stage:5,limits:true,summarize:true,ordering:'cache_friendly',total:1200,sel:null,tab:'item',rep:'text',filter:'all',opt:null};

fetch(box.dataset.src).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(data=>{ALL=data;box.classList.add('ready');load('support')})
 .catch(()=>{$('#cap-note').textContent='The playground data could not be loaded. Try reloading the page.'});

// ---- labels --------------------------------------------------------------------------------
function parseMsg(it){try{const o=JSON.parse(it.content);return o&&typeof o==='object'?o:null}catch{return null}}
function label(it){
 if(it.section==='system')return'System prompt';
 if(it.section==='query')return`“${it.content}”`;
 if(it.section!=='history')return it.id;
 const m=parseMsg(it),turn=`Turn ${it.turn+1}`;
 if(m&&m.tool_calls){const f=m.tool_calls[0].function;let a='';try{a=Object.entries(JSON.parse(f.arguments)).map(([k,v])=>`${k}: ${v}`).join(', ')}catch{}return`${turn} · assistant calls ${f.name}(${a})`}
 if(m&&m.role==='tool')return`${turn} · tool result ${m.content}`;
 return`${turn} · ${it.role||'user'}: ${it.content}`;
}
const short=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
function variantName(it,v,i){
 if(v.kind==='truncated'){const t=it.variants.filter(x=>x.kind==='truncated');return t.indexOf(v)===0?'Head and tail, 50%':'Head and tail, 25%'}
 return{full:'Full',minified:'Minified schema',summarized:'Summary',dropped:'Dropped'}[v.kind]||v.kind;
}

// ---- state changes ----------------------------------------------------------------------
function load(key){
 st.scen=key;D=ALL[key];
 const s=$('#cap-budget');s.min=D.range[0];s.max=D.range[1];s.step=D.step;
 st.total=Math.min(D.range[1],Math.max(D.range[0],START[key].total));s.value=st.total;
 st.sel=START[key].sel;st.opt=null;
 $('#cap-reserve').textContent=fmt(D.reserve);
 const older=D.items.filter(it=>it.section==='history'&&!it.recent).length;
 $('#cap-sum-label').classList.toggle('na',older<2);
 $('#cap-sum').disabled=older<2;
 $('#cap-src').innerHTML=D.source.startsWith('examples/')?`the repo’s own <a href="https://github.com/binaryCoder-101/contextanvil/blob/main/${D.source}" target="_blank" rel="noopener">${D.source}</a>`:'sample data written for this page';
 render();
}
function render(){
 R=E.build(D,{total:st.total,limits:st.limits,summarize:st.summarize&&!$('#cap-sum').disabled,ordering:st.ordering});
 T=E.truncateBaseline(D,st.total);
 box.dataset.stage=st.mode==='trunc'?'5':String(st.stage);
 box.dataset.mode=st.mode;
 $('#cap-budget-out').textContent=fmt(st.total);
 $$('[data-cap-stage]').forEach(b=>{const n=+b.dataset.capStage;b.setAttribute('aria-pressed',st.mode==='ca'&&n===st.stage);b.classList.toggle('past',n<st.stage);b.disabled=st.mode==='trunc'});
 $('#cap-prev').disabled=st.mode==='trunc'||st.stage===0;$('#cap-next').disabled=st.mode==='trunc'||st.stage===5;
 meter();note();compare();table();panel();
}

// ---- meter: tokens used by section, the chat-format overhead, free space and the reserve ----
function meter(){
 const total=st.total,m=$('#cap-meter'),lg=$('#cap-legend');
 let used={},over=0,free=0,err=!!R.error;
 if(st.mode==='trunc'){E.SECTIONS.forEach(s=>used[s]=0);D.items.forEach(it=>{if(T.kept.has(it.id))used[it.section]+=it.variants[0].tokens});over=D.fixedOverhead;free=Math.max(0,total-D.reserve-over-Object.values(used).reduce((a,b)=>a+b,0))}
 else if(!err){E.SECTIONS.forEach(s=>used[s]=R.report.per_section[s].after);over=R.report.tokens_overhead;free=Math.max(0,R.available-R.report.tokens_after)}
 const pct=v=>`${Math.max(0,v/total*100)}%`;
 m.innerHTML=err?`<span class="err" style="width:${pct(total-D.reserve)}"></span><span class="reserve" style="width:${pct(D.reserve)}"></span>`:
  E.SECTIONS.map(s=>used[s]?`<span class="s-${s}" style="width:${pct(used[s])}"></span>`:'').join('')+
  `<span class="over" style="width:${pct(over)}"></span><span class="free" style="width:${pct(free)}"></span><span class="reserve" style="width:${pct(D.reserve)}"></span>`;
 lg.innerHTML=err?`<li class="bad">No prompt: the budget is too small for what must be sent</li><li><i class="sw reserve"></i>Reserved for the answer <b>${fmt(D.reserve)}</b></li>`:
  E.SECTIONS.map(s=>`<li><i class="sw s-${s}"></i>${SEC[s]} <b>${fmt(used[s])}</b></li>`).join('')+
  `<li><i class="sw over"></i>Chat format <b>${fmt(over)}</b></li><li><i class="sw free"></i>Unused <b>${fmt(free)}</b></li><li><i class="sw reserve"></i>Answer <b>${fmt(D.reserve)}</b></li>`;
}

// ---- the stage note: what this stage did, with this run's numbers ---------------------------
function note(){
 const n=$('#cap-note');
 if(R.error&&st.mode==='ca'){n.innerHTML=`<b class="bad">${esc(R.error.split(':')[0])}</b> ${esc(R.error.slice(R.error.indexOf(':')+1))}`;return}
 if(st.mode==='trunc'){n.innerHTML=`<b>Plain truncation</b> keeps items in the order they arrived (system, chat, documents, tools) until one doesn’t fit, then cuts it and everything after it. No scores, no cheaper versions, no report.`;return}
 const r=R.report,c=E.counts(r),items=D.items,nHist=items.filter(i=>i.section==='history').length;
 const groups=[...new Set(items.map(i=>i.group).filter(Boolean))];
 const old=st.summarize&&!$('#cap-sum').disabled;
 const t=[
  `<b>${items.length} items</b> in five sections. Every chat message is its own item (${nHist} here)${groups.length?`, and each tool call stays paired with its result (${groups.map(g=>`<code>${esc(g)}</code>`).join(', ')}), so the pair is kept or dropped together`:''}${old?'. With the planned summarizer on, the older turns also form one group':''}.`,
  `Counted with <code>${esc(D.tokenizer)}</code>, as each item will be sent: <b>${fmt(r.tokens_before)} tokens</b> in all, for <b>${fmt(R.available)}</b> usable (${fmt(st.total)} minus ${fmt(D.reserve)} reserved for the answer).`,
  `System prompt and question are pinned at 1.00. Chat is <b>0.6 × recency + 0.4 × keyword match</b>, and the last ${D.keepRecentTurns} turns are raised to 0.90. Documents and tools are ranked by <b>BM25</b> keyword match against the question, so the best of each scores 1.00.`,
  `Each item gets cheaper versions: documents cut to their head and tail (50% of the text is worth 0.6, 25% is worth 0.35), tools minified to name, types and first sentence (0.85)${old?', older turns summarized (0.7, planned)':''}. Dropping is always possible, except for pinned items, and is worth 0.`,
  `One version per item, for the most value within <b>${fmt(R.avail)} tokens</b>: upgrades with the best value per token first, then refinements that undo greedy mistakes. <b>${c.kept} kept, ${c.compressed} compressed, ${c.dropped} dropped.</b>`,
  st.ordering==='cache_friendly'?`<b>Cache-friendly order</b>: system, older chat, documents (best at the start and end), recent chat, question; tools by name. Content that rarely changes comes first, so providers can cache the prefix. Recounted exactly: <b>${fmt(r.tokens_after)} of ${fmt(R.available)}</b>.`:
   `<b>Relevance order</b>: system, documents (best first), chat, question; tools by score. Recounted exactly: <b>${fmt(r.tokens_after)} of ${fmt(R.available)}</b>.`,
 ];
 n.innerHTML=`<span class="mono">${st.stage+1} / 6 · ${STAGES[st.stage]}</span> ${t[st.stage]}`;
}

// ---- plain truncation vs ContextAnvil ------------------------------------------------------
function compare(){
 const c=$('#cap-cmp');
 if(st.mode!=='trunc'){c.hidden=true;return}
 c.hidden=false;
 const truncVal=E.valueKept(D,D.items.reduce((n,it)=>n+(T.kept.has(it.id)?it.score:0),0));
 const caVal=R.error?0:E.valueKept(D,R.utility); // R.utility already includes the pinned items
 const lost=R.error?[]:D.items.filter(it=>!T.kept.has(it.id)&&!it.pinned&&R.report.decisions.find(d=>d.item_id===it.id).decision!=='dropped').sort((a,b)=>b.score-a.score).slice(0,4);
 c.innerHTML=`<div class="cmp-bars"><div><span>ContextAnvil</span><i><b style="width:${caVal*100}%"></b></i><em>${Math.round(caVal*100)}%</em></div><div class="tr"><span>Plain truncation</span><i><b style="width:${truncVal*100}%"></b></i><em>${Math.round(truncVal*100)}%</em></div></div>
 <p>Share of the relevance that makes it into the prompt (each item’s score, times what its version keeps).${lost.length?` Truncation cuts ${lost.map(it=>`<b>${esc(short(label(it),34))}</b> (${it.score.toFixed(2)})`).join(', ')}, which ContextAnvil keeps.`:''}</p>`;
}

// ---- the item table ------------------------------------------------------------------------
function decisionOf(it){
 if(st.mode==='trunc')return T.kept.has(it.id)?{decision:'full',tokens_final:it.variants[0].tokens,reason:'arrived before the budget ran out'}:{decision:'dropped',tokens_final:0,reason:'cut: arrived after the budget ran out'};
 if(R.error)return null;
 return R.report.decisions.find(d=>d.item_id===it.id);
}
function promptPos(){
 const pos=new Map();if(R.error||st.mode==='trunc')return pos;let k=0;
 for(const m of R.arrange.messages){k++;if(m.kind==='docs')m.docs.forEach(p=>pos.set(p.it.id,k));else pos.set(m.p.it.id,k)}
 R.arrange.tools.forEach((p,i)=>pos.set(p.it.id,`T${i+1}`));
 // members of a summarized group share the summary message
 if(R.units)R.units.forEach((u,ui)=>{if(u.group==='older-turns'&&u.options[R.choices[ui]].kind==='summarized')u.members.forEach(it=>{if(!pos.has(it.id))pos.set(it.id,pos.get(u.members[0].id))})});
 return pos;
}
function table(){
 const pos=promptPos(),f=st.filter,rows=[];
 for(const s of E.SECTIONS){
  const items=D.items.filter(it=>it.section===s);
  const ps=!R.error&&st.mode==='ca'?R.report.per_section[s]:null;
  const before=items.reduce((n,it)=>n+it.variants[0].tokens,0);
  const after=st.mode==='trunc'?items.reduce((n,it)=>n+(T.kept.has(it.id)?it.variants[0].tokens:0),0):ps?ps.after:null;
  const lim=ps&&(ps.min||ps.max!=null)?` · limit ${ps.min?`min ${ps.min}`:''}${ps.min&&ps.max!=null?', ':''}${ps.max!=null?`max ${fmt(ps.max)}`:''}`:'';
  const shown=items.filter(it=>{if(f==='all'||+box.dataset.stage<4)return true;const d=decisionOf(it);if(!d)return true;const k=d.decision==='full'?'kept':d.decision==='dropped'?'dropped':'compressed';return k===f});
  rows.push(`<div class="cr-sec"><span><i class="sw s-${s}"></i>${SEC[s]}</span><span class="mono">${items.length} item${items.length>1?'s':''}<span class="st2"> · ${fmt(before)} tokens</span><span class="st5">${after!=null?` → ${fmt(after)}`:''}${lim}</span></span></div>`);
  if(!shown.length)rows.push(`<div class="cr-none mono">none ${f}</div>`);
  for(const it of shown){
   const d=decisionOf(it),k=d?(d.decision==='full'?'keep':d.decision==='dropped'?'drop':'compress'):'';
   const tags=[it.pinned?'pinned':'',it.recent?'recent':'',it.group?it.group:'',st.summarize&&!$('#cap-sum').disabled&&it.section==='history'&&!it.recent?'older-turns':''].filter(Boolean);
   const vars=it.variants.filter(v=>v.kind!=='dropped').map(v=>`<span class="vk vk-${v.kind}" title="${esc(variantName(it,v))}">${v.kind==='truncated'?'trunc':v.kind==='minified'?'min':'full'} ${v.tokens}</span>`).join('');
   rows.push(`<button type="button" class="cr${st.sel===it.id?' sel':''}" data-k="${k}" data-id="${esc(it.id)}" aria-pressed="${st.sel===it.id}">
<span class="c-pos mono">${pos.has(it.id)?pos.get(it.id):''}</span>
<span class="c-name"><span class="nm">${esc(short(label(it),90))}</span><span class="mono id">${esc(it.id)}${tags.map(t=>` <i class="tag">${esc(t)}</i>`).join('')}</span></span>
<span class="c-tok mono">${it.variants[0].tokens}</span>
<span class="c-score"><i style="width:${it.score*100}%"></i><em class="mono">${it.score.toFixed(2)}</em></span>
<span class="c-var">${vars}</span>
<span class="c-dec">${d?`<span class="pill">${d.decision==='full'?(st.mode==='trunc'?'kept':'kept'):DEC[d.decision]}</span><span class="mono">${d.decision==='full'||d.decision==='dropped'?fmt(d.tokens_final):`${d.tokens_final}/${it.variants[0].tokens}`}</span>`:''}</span>
</button>`);
  }
 }
 $('#cap-table').innerHTML=rows.join('');
 const c=E.counts(R.error||st.mode==='trunc'?{decisions:D.items.map(it=>decisionOf(it)||{decision:'dropped'})}:R.report);
 $$('[data-cap-filter]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.capFilter===f);const n=b.querySelector('b');if(n)n.textContent=b.dataset.capFilter==='all'?D.items.length:b.dataset.capFilter==='kept'?c.kept:b.dataset.capFilter==='compressed'?c.compressed:c.dropped});
}

// ---- right panel: one item, the final prompt, or the report --------------------------------
function panel(){
 $$('[data-cap-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.capTab===st.tab));
 $('#cap-p-item').hidden=st.tab!=='item';$('#cap-p-prompt').hidden=st.tab!=='prompt';$('#cap-p-report').hidden=st.tab!=='report';
 if(st.tab==='item')itemPanel();else if(st.tab==='prompt')promptPanel();else reportPanel();
}
function scoreWhy(it){
 if(it.pinned)return`Pinned: always sent, so it scores <b>1.00</b> and can’t be dropped.`;
 if(it.section==='history'){
  const raw=it.raw;let s=`<b>0.6</b> × recency <b>${(it.recency??0).toFixed(2)}</b> + <b>0.4</b> × keyword match <b>${(it.lexical??0).toFixed(2)}</b> = <b>${raw.toFixed(2)}</b>.`;
  if(it.recent&&it.score>raw)s+=` It’s in the last ${D.keepRecentTurns} turns, so it’s raised to <b>${it.score.toFixed(2)}</b>.`;
  s+=` Recency halves every 6 turns.`;return s;
 }
 const what=it.section==='docs'?'document':'tool';
 return it.matched.length?`BM25 keyword match against the question, scaled so the best ${what} scores 1.00: <b>${it.score.toFixed(2)}</b>. Matching words: ${it.matched.map(w=>`<code>${esc(w)}</code>`).join(' ')}.`:
  `No word of the question appears in this ${what}, so it scores <b>0.00</b>. With nothing to add, it’s dropped even when there’s room.`;
}
function unitOf(it){if(!R.units)return null;const k=R.units.findIndex(u=>u.members.includes(it));return k<0?null:{u:R.units[k],k}}
function itemPanel(){
 const it=D.items.find(x=>x.id===st.sel)||D.items[0],p=$('#cap-p-item'),uo=unitOf(it),d=decisionOf(it);
 const grouped=uo&&uo.u.group;
 const opts=grouped?uo.u.options.map((o,j)=>({name:o.kind==='full'?`All ${uo.u.members.length} messages`:o.kind==='summarized'?'One summary message':'Dropped',kind:o.kind,tokens:o.tokens,factor:o.kind==='full'?1:o.kind==='summarized'?D.summary.u:0,value:o.utility,j})):
  it.variants.map((v,j)=>({name:variantName(it,v,j),kind:v.kind,tokens:v.tokens,factor:v.u,value:it.score*v.u,j,v}));
 const stg=st.mode==='trunc'?5:st.stage;
 const chosen=st.mode==='ca'&&uo&&!R.error&&stg>=4?R.choices[uo.k]:null;
 const chosenIdx=chosen==null?null:grouped?chosen:uo.u.options[chosen].vi;
 if(st.opt==null||st.opt>=opts.length)st.opt=chosenIdx??0;
 const show=opts[st.opt]||opts[0];
 let content;
 if(grouped&&show.kind==='summarized')content=D.summary.content;
 else if(grouped&&show.kind==='full')content=uo.u.members.map(m=>`${m.role||parseMsg(m)?.role||'user'}: ${m.section==='history'&&parseMsg(m)?m.content:m.content}`).join('\n');
 else if(show.kind==='dropped')content='(not sent)';
 else content=show.v&&show.v.pretty?show.v.pretty:show.v?show.v.content:it.content;
 p.innerHTML=`<div class="ip-head"><span class="mono"><i class="sw s-${it.section}"></i>${SEC[it.section]}</span><h3>${esc(short(label(it),120))}</h3><p class="mono">${esc(it.id)}${it.group?` · group ${esc(it.group)}`:''}${it.turn!=null?` · turn ${it.turn+1}`:''}</p></div>
 ${stg>=2?`<div class="ip-block"><span class="label">Score</span><p>${scoreWhy(it)}</p></div>`:`<div class="ip-block"><span class="label">Tokens</span><p>${stg>=1?`<b>${it.variants[0].tokens}</b> as sent, counted with <code>${esc(D.tokenizer)}</code>.`:'Not counted yet: that happens in stage 2.'}</p></div>`}
 ${stg>=3?`<div class="ip-block"><span class="label">${grouped?`Options for the group (${uo.u.members.length} messages)`:'Options'}</span>
 <table class="ip-opts"><thead><tr><th>Version</th><th>Tokens</th><th>× worth</th><th>Value</th><th>Per token</th></tr></thead><tbody>
 ${opts.map((o,j)=>`<tr data-opt="${j}" class="${j===chosenIdx?'chosen':''}${j===st.opt?' shown':''}" tabindex="0"><td>${j===chosenIdx?'<span class="ck" aria-label="chosen">✓</span>':''}${esc(o.name)}${o.kind==='summarized'?' <i class="tag plan">planned</i>':''}</td><td>${o.tokens}</td><td>${o.factor.toFixed(2)}</td><td>${o.value.toFixed(2)}</td><td>${o.tokens?(o.value/o.tokens*100).toFixed(2):'–'}</td></tr>`).join('')}
 </tbody></table><p class="ip-hint mono">Value = score × worth. Per token is value per 100 tokens; the allocator spends where it’s highest. Click a row to see that version.</p></div>`:''}
 ${d&&stg>=4?`<div class="ip-block"><span class="label">Decision</span><p><span class="pill" data-k="${d.decision==='full'?'keep':d.decision==='dropped'?'drop':'compress'}">${st.mode==='trunc'?(d.decision==='full'?'kept':'cut'):DEC[d.decision]}</span> ${esc(d.reason)}</p></div>`:''}
 <div class="ip-block"><span class="label">${esc(show.name)} · ${show.tokens} tokens</span><pre class="ip-pre">${esc(content)}</pre></div>`;
}
function promptPanel(){
 const p=$('#cap-p-prompt');
 if(st.mode==='trunc'){p.innerHTML=`<p class="ip-empty">Plain truncation sends the kept items in their original order. Switch back to ContextAnvil to see its ordering.</p>`;return}
 if(R.error){p.innerHTML=`<p class="ip-empty">No prompt: ${esc(R.error)}</p>`;return}
 const docsTok=m=>{const k=E.docsKey(m.docs);return D.docsExact&&D.docsExact[k]!=null?D.docsExact[k]:D.docsMsgBase+m.docs.reduce((n,x)=>n+x.it.variants[x.vi].tokens,0)};
 const rows=R.arrange.messages.map((m,i)=>{
  if(m.kind==='docs')return`<li><span class="mono n">${i+1}</span><span class="r mono">user</span><span class="w">Documents: ${m.docs.map(x=>`<button type="button" data-goto="${esc(x.it.id)}">${esc(x.it.id)}</button>${x.kind!=='full'?` <i class="tag">${x.kind}</i>`:''}`).join(', ')}<small>${st.ordering==='cache_friendly'&&m.docs.length>2?'Best at the start and end, weakest in the middle.':'Best first.'}</small></span><span class="mono t">${docsTok(m)}</span></li>`;
  const it=m.p.it,role=it.section==='system'?'system':(parseMsg(it)?.role||it.role||'user');
  const what=m.p.kind==='summarized'?`Summary of the older turns <i class="tag plan">planned</i>`:esc(short(label(it),70));
  return`<li${it.section==='query'?' class="q"':''}><span class="mono n">${i+1}</span><span class="r mono">${role}</span><span class="w"><button type="button" data-goto="${esc(it.id)}">${what}</button></span><span class="mono t">${m.p.tokens}</span></li>`;
 }).join('');
 const tools=R.arrange.tools.map(x=>`<button type="button" data-goto="${esc(x.it.id)}">${esc(x.it.id)}</button>${x.kind==='minified'?' <i class="tag">min</i>':''}`).join(', ');
 const tTok=R.arrange.tools.reduce((n,x)=>n+x.tokens,0);
 p.innerHTML=`<ol class="pr-list">${rows}</ol>
 <div class="pr-tools"><span class="label">Tools, sent separately${st.ordering==='cache_friendly'?', by name':', by score'} · ${tTok} tokens</span><p>${tools||'none'}</p></div>
 <p class="pr-total mono">${fmt(R.report.tokens_after)} of ${fmt(R.available)} tokens, counted exactly (chat format included)</p>`;
}
function reportPanel(){
 const p=$('#cap-p-report');
 $$('[data-cap-rep]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.capRep===st.rep));
 const out=$('#cap-rep-out');
 if(st.mode==='trunc'){out.textContent='Plain truncation has no report: no scores, no reasons,\nno record of what was cut. That is the gap ContextAnvil fills.';return}
 if(R.error){out.textContent=`contextanvil.errors.${R.error.startsWith('Value')?'ConfigError':'BudgetInfeasibleError'}: ${R.error.slice(R.error.indexOf(':')+2)}`;return}
 out.textContent=st.rep==='text'?`>>> print(result.report.summary())\n${E.summary(R.report)}`:`>>> print(result.report.to_json(indent=2))\n${E.toJson(R.report)}`;
}

// ---- wiring -----------------------------------------------------------------------------
const seg=(attr,fn)=>$$(`[${attr}]`).forEach(b=>b.addEventListener('click',()=>{$$(`[${attr}]`).forEach(o=>o.setAttribute('aria-pressed',o===b));fn(b.getAttribute(attr));render()}));
seg('data-cap-scen',v=>{load(v)});
seg('data-cap-mode',v=>{st.mode=v;if(v==='trunc'&&st.tab==='report')st.tab='item'});
seg('data-cap-order',v=>{st.ordering=v});
$$('[data-cap-stage]').forEach(b=>b.addEventListener('click',()=>{st.stage=+b.dataset.capStage;if(st.stage===5)st.tab='prompt';render()}));
$('#cap-prev').addEventListener('click',()=>{if(st.stage>0){st.stage--;render()}});
$('#cap-next').addEventListener('click',()=>{if(st.stage<5){st.stage++;if(st.stage===5)st.tab='prompt';render()}});
$('#cap-budget').addEventListener('input',e=>{st.total=+e.target.value;render()});
$('#cap-limits').addEventListener('change',e=>{st.limits=e.target.checked;render()});
$('#cap-sum').addEventListener('change',e=>{st.summarize=e.target.checked;st.opt=null;render()});
$$('[data-cap-filter]').forEach(b=>b.addEventListener('click',()=>{st.filter=b.dataset.capFilter;table()}));
$$('[data-cap-tab]').forEach(b=>b.addEventListener('click',()=>{st.tab=b.dataset.capTab;panel()}));
$$('[data-cap-rep]').forEach(b=>b.addEventListener('click',()=>{st.rep=b.dataset.capRep;reportPanel()}));
const pick=id=>{st.sel=id;st.opt=null;st.tab='item';table();panel();if(matchMedia('(max-width:1000px)').matches)$('#cap-right').scrollIntoView({behavior:'smooth',block:'nearest'})};
$('#cap-table').addEventListener('click',e=>{const b=e.target.closest('.cr[data-id]');if(b)pick(b.dataset.id)});
$('#cap-right').addEventListener('click',e=>{
 const g=e.target.closest('[data-goto]');if(g){pick(g.dataset.goto);return}
 const r=e.target.closest('tr[data-opt]');if(r){st.opt=+r.dataset.opt;itemPanel()}
});
$('#cap-right').addEventListener('keydown',e=>{const r=e.target.closest('tr[data-opt]');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();st.opt=+r.dataset.opt;itemPanel();const n=$(`tr[data-opt="${r.dataset.opt}"]`);if(n)n.focus()}});
})();
