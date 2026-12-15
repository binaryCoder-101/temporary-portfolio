import json,sys
sys.path.insert(0,sys.argv[1]+'/src');sys.path.insert(0,'.')
from prep import SCENARIOS,budget_for,MODEL
from contextanvil import Assembler
from contextanvil.config import AssemblerConfig
out={}
for key,sc in SCENARIOS.items():
    rows=[]
    for ordering in ('cache_friendly','relevance'):
        for total in range(500,2700,70):
            cfg=AssemblerConfig(ordering=ordering)
            try: r=Assembler(model=MODEL,budget=budget_for(sc,total,True),config=cfg).build(query=sc['query'],system=sc['system'],history=sc['history'],docs=sc['docs'],tools=sc['tools'])
            except Exception as e: continue
            rows.append({'ordering':ordering,'total':total,'messages':[json.dumps(m,sort_keys=True,separators=(',',':'),ensure_ascii=False) for m in r.messages],'tools':[t['function']['name'] for t in r.tools],'after':r.total_tokens})
    out[key]=rows
json.dump(out,open('order-check.json','w',encoding='utf-8'),ensure_ascii=False)
print({k:len(v) for k,v in out.items()})
