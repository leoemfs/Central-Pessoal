import sys,json; sys.path.insert(0,'/tmp/claude-0/s/567851471635/scratchpad/ref'); sys.path.insert(0,'/tmp/claude-0/s/567851471635/scratchpad/pets2')
from own import own
import peel as P; P.BG=(20,17,30)
B={'Jornada':(60,25,215,152),'Campanha':(318,25,468,152),'Arsenal':(570,25,720,152),'Baús':(835,30,975,152),'Ficha':(1085,25,1225,152),
   'Pet':(65,250,205,380),'Casa':(320,240,460,380),'Codex':(585,250,705,375),'Mini games':(835,280,975,355),'Loja':(1090,250,1215,380)}
out={}
for n,b in B.items():
  w,h=b[2]-b[0],b[3]-b[1]
  seeds=[(1,1),(w-2,1),(1,h-2),(w-2,h-2),(w//2,1),(1,h//2),(w-2,h//2),(w//2,h-2)]
  d=own('barra',W=round(w/3),box=b,flood=seeds,K=20,keep=1,frac=.5,olsum=60)
  d=P.peel(d,thr=14); out[n]=d; print(n,d['w'],d['h'])
json.dump(out,open('/tmp/claude-0/s/567851471635/scratchpad/pets2/barra.json','w'))
from sheet import sheet
sheet([(n,'',d) for n,d in out.items()],'/tmp/claude-0/s/567851471635/scratchpad/pets2/s-barra.png','Barra da Jornada (10)',z=4,cols=5,cell=230)
