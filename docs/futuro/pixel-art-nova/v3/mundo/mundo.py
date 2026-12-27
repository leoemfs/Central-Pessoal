# Junta chefões, regiões, rostos, objetos e móveis em mundo.json (lido pelo ../exportar.py). Rodar: python3 mundo.py
import json
from pp_dados import dados
from chefes import CHEFES
from regioes import REGIOES
from rostos import ROSTOS
from objetos import OBJ
from moveis import MOVEIS
out={}
for pre,grupo in (('x:',CHEFES),('r:',REGIOES),('f:',ROSTOS),('',OBJ),('',MOVEIS)):
    for k,f in grupo.items(): out[pre+k]=dados(f())
json.dump(out,open('mundo.json','w'),separators=(',',':'),ensure_ascii=False)
print(len(out),'peças')
