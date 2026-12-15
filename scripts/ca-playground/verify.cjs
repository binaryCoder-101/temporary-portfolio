const E=require(process.argv[2]),data=require('./data.json'),check=require('./check.json');
let n=0,bad=0,afterDiff={},errs=0;
for(const key of Object.keys(data)){const d=data[key];
 for(const lim of ['1','0'])for(const row of check[key][lim]){
  n++;const r=E.build(d,{total:row.total,limits:lim==='1',summarize:false,ordering:'cache_friendly'});
  if(row.error||r.error){errs++;const m=(r.error||'').replace(/^\w+: /,'');if(!row.error||!r.error||!row.error.includes(m)){bad++;if(bad<6)console.log('ERR',key,lim,row.total,'\n py:',row.error,'\n js:',r.error)}continue}
  const mis=[];row.decisions.forEach((p,i)=>{const j=r.report.decisions[i];if(p[0]!==j.decision||p[1]!==j.tokens_final||p[2]!==j.reason)mis.push([d.items[i].id,p,[j.decision,j.tokens_final,j.reason]])});
  if(mis.length||JSON.stringify(row.warnings)!==JSON.stringify(r.report.warnings)){bad++;if(bad<6)console.log('MISMATCH',key,lim,row.total,JSON.stringify(mis.slice(0,3)),row.warnings,r.report.warnings)}
  const df=row.after-r.report.tokens_after;afterDiff[df]=(afterDiff[df]||0)+1;
 }}
console.log({builds:n,errorRows:errs,mismatches:bad,tokensAfterDiff:afterDiff});
