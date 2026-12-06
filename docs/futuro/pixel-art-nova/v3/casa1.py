import json,sys; sys.path.insert(0,'.')
from own import own
from card import card
d=own('05-casa-enxaimel',W=51,box=(0,0,250,255),rect=(2,2,248,253),K=22)
R=[list(r) for r in d['rows']]; H=len(R); W=len(R[0])
top=[x for x,c in enumerate(R[0]) if c!='.']; p2=min(top)+max(top)   # 2*eixo
NW=p2+1; R=[r+['.']*(NW-W) for r in R]
# a parte cortada (lado direito) vira espelho do lado esquerdo
cut=W-8
for y in range(H):
  for x in range(cut,NW):
    m=p2-x
    if 0<=m<NW: R[y][x]=R[y][m]
d['rows']=[''.join(r) for r in R]; d['w']=NW
json.dump(d,open('final/casa1.json','w')); print(d['w'],d['h'])
card('Casa enxaimel',d,'itens/05-casa-enxaimel.png','final/c-casa1.png',z=6)
