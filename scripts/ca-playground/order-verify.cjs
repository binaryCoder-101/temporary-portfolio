const E=require(process.argv[2]),data=require('./data.json'),chk=require('./order-check.json');
const canon=v=>{if(Array.isArray(v))return'['+v.map(canon).join(',')+']';if(v&&typeof v==='object')return'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}';return JSON.stringify(v)};
let n=0,bad=0;
for(const key in chk){const d=data[key];for(const row of chk[key]){n++;
 const r=E.build(d,{total:row.total,limits:true,summarize:false,ordering:row.ordering});
 const msgs=r.arrange.messages.map(m=>{if(m.kind==='docs')return canon({role:'user',content:m.docs.map(p=>p.it.variants[p.vi].blockText).join('\n\n')});
  const c=m.p.v.content;try{const o=JSON.parse(c);if(o&&typeof o==='object'&&!Array.isArray(o))return canon(o)}catch(e){}
  return canon({role:m.p.it.role||(m.p.it.section==='system'?'system':'user'),content:c})});
 const tools=r.arrange.tools.map(p=>p.it.id);
 const ok=JSON.stringify(msgs)===JSON.stringify(row.messages)&&JSON.stringify(tools)===JSON.stringify(row.tools)&&r.report.tokens_after===row.after;
 if(!ok){bad++;if(bad<3){console.log('DIFF',key,row.ordering,row.total);row.messages.forEach((m,i)=>{if(m!==msgs[i])console.log(' py',i,m.slice(0,140),'\n js',i,(msgs[i]||'').slice(0,140))});console.log(row.tools,tools,row.after,r.report.tokens_after)}}
}}
console.log({checked:n,differences:bad});
