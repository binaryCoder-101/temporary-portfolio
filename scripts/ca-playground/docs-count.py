import json,sys
sys.path.insert(0,sys.argv[1]+'/src')
from contextanvil.tokenizers import get_tokenizer
from contextanvil.ordering import DOCS_SEPARATOR
tok=get_tokenizer('gpt-4o-mini')
keys=json.load(open('docs-keys.json',encoding='utf-8'));data=json.load(open('data.json',encoding='utf-8'))
for k,seen in keys.items():
    data[k]['docsExact']={sig:tok.count_message({'role':'user','content':DOCS_SEPARATOR.join(blocks)}) for sig,blocks in seen.items()}
json.dump(data,open('data.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('ok')
