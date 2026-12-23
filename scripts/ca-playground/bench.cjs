// Read ContextAnvil's benchmark report into content/ca-bench.json, for the chart on its page.
// Usage: node bench.cjs <contextanvil repo> ../../content/ca-bench.json
const fs=require('fs'),path=require('path'),[repo,out]=process.argv.slice(2);
const text=fs.readFileSync(path.join(repo,'benchmarks/results/REPORT.md'),'utf8').replace(/\r\n/g,'\n');
const SUITES={'Tool selection':'tools','Document QA':'docs','Long conversation':'chat','Mixed intent':'mixed'},KEEP=['contextanvil','full','truncate','topk'];
const num=s=>s===''?null:+s.replace(/[,%]/g,''),cells=l=>l.split('|').slice(1,-1).map(s=>s.trim());
const [,run]=text.match(/- Run: (\w+)/),[,model]=text.match(/- Model: `([^`]+)`/),[,calls]=text.match(/- Calls: ([\d,]+)/);
const data={model,run,results:num(calls),budgets:null,suites:{}};
for(const part of text.split(/\n## /).slice(1)){
 const key=SUITES[part.split('\n')[0]];if(!key)continue;
 const table=name=>{const rows=part.split(`**${name}**`)[1].trim().split('\n\n')[0].split('\n').map(cells);data.budgets=rows[0].slice(1,-1).map(num);return Object.fromEntries(rows.slice(2).map(([n,...v])=>[n,v.map(num)]))};
 const acc=table('Accuracy'),tok=table('Mean prompt tokens'),had=table('Evidence in the prompt'),s=data.suites[key]={};
 // `full` has no budget, so it has one number; the others have one for each budget
 for(const k of KEEP){const pick=t=>k==='full'?t[k].at(-1):t[k].slice(0,-1);s[k]={right:pick(acc),tokens:pick(tok),had:pick(had)}}
 for(const [n,b,,f] of (part.split('**Failed calls.**')[1]||'').split('\n').filter(l=>/^\| (full|topk|truncate|contextanvil) /.test(l)).map(cells)){
  if(n==='full')s.full.failed=num(f);else(s[n].failed??=data.budgets.map(()=>0))[data.budgets.indexOf(num(b))]=num(f);
 }
}
if(Object.keys(data.suites).length!==4||JSON.stringify(data).includes('NaN'))throw new Error('The report has changed shape');
fs.writeFileSync(out,JSON.stringify(data,null,1)+'\n');
console.log(`${data.results} results, run ${run}, budgets ${data.budgets}`);
