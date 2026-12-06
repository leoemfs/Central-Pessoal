import sys,json; sys.path.insert(0,'/tmp/claude-0/s/567851471635/scratchpad/ref'); sys.path.insert(0,'/tmp/claude-0/s/567851471635/scratchpad/pets2')
from own import own
import peel as P; P.BG=(75,68,102)
X=[(20,254),(269,502),(518,752)]
Y={'coelho':(54,286),'coruja':(398,627),'tartaruga':(715,850),'sapo':(957,1092),'beija':(1176,1319)}
N={'coelho':['Branco','Cinza','Marrom'],'coruja':['Parda','Das neves','Da noite'],'tartaruga':['Da mata','Do mar','Da areia'],'sapo':['Verde','Azul-veneno','Dourado'],'beija':['Esmeralda','Safira','Ametista']}
out={}
for k,(y0,y1) in Y.items():
  out[k]={}
  for i,nm in enumerate(N[k]):
    x0,x1=X[i]; w,h=x1-x0,y1-y0
    seeds=[(2,2),(w-3,2),(2,h-3),(w-3,h-3),(w//2,2),(2,h//2),(w-3,h//2),(w//2,h-3)]
    d=own('pets4',W=round(w/3.8),box=(x0,y0,x1,y1),flood=seeds,K=20,keep=1,frac=.5,olsum=75)
    d=P.peel(d,thr=22); out[k][nm]=d; print(k,nm,d['w'],d['h'])
json.dump(out,open('/tmp/claude-0/s/567851471635/scratchpad/pets2/pets4.json','w'))
