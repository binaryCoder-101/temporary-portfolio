// Every docs message the playground can produce: all scenarios, budgets, toggles and orderings
const E=require(process.argv[2]),data=require('./data.json'),out={};
for(const key of Object.keys(data)){const d=data[key],seen={};
 for(let t=d.range[0];t<=d.range[1];t+=d.step)for(const limits of[true,false])for(const summarize of[true,false])for(const ordering of['cache_friendly','relevance']){
  const r=E.build(d,{total:t,limits,summarize,ordering});if(r.error)continue;
  for(const m of r.arrange.messages)if(m.kind==='docs')seen[E.docsKey(m.docs)]=m.docs.map(p=>p.it.variants[p.vi].blockText);
 }
 out[key]=seen;console.log(key,Object.keys(seen).length,'distinct docs messages');
}
require('fs').writeFileSync('docs-keys.json',JSON.stringify(out));
