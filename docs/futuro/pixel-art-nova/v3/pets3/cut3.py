import sys,json; sys.path.insert(0,'/tmp/claude-0/s/567851471635/scratchpad/ref')
from own import own
X=[(17,249),(267,500),(518,751)]
Y={'golem':(53,256),'fenix':(337,526),'grifo':(606,796),'cavalo':(875,1066),'unicornio':(1145,1336)}
N={'golem':['Pedra','Lava','Cristal'],'fenix':['Chama','Chama azul'],'grifo':['Real','Tempestade'],'cavalo':['Alazão','Tordilho','Preto'],'unicornio':['Pérola','Aurora']}
out={}
for k,(y0,y1) in Y.items():
  out[k]={}
  for i,nm in enumerate(N[k]):
    x0,x1=X[i]; w,h=x1-x0,y1-y0
    seeds=[(2,2),(w-3,2),(2,h-3),(w-3,h-3),(w//2,2),(2,h//2),(w-3,h//2),(w//2,h-3)]
    div=2.6 if k in ('cavalo','unicornio') else 3
    d=own('pets3',W=round(w/div),box=(x0,y0,x1,y1),flood=seeds,K=24,keep=1,frac=.5,olsum=75)
    out[k][nm]=d; print(k,nm,d['w'],d['h'])
json.dump(out,open('/tmp/claude-0/s/567851471635/scratchpad/pets2/cut3.json','w'))
