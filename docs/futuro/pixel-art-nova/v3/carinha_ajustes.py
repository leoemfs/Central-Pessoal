import sys,json; sys.path.insert(0,'.')
from pix import *
G=json.load(open('faceG.json'))
for y in range(len(G)):
  for x in range(len(G[0])):
    if G[y][x] in ('ol','in','ey','eb','wh') and 9<=y<=19: G[y][x]='o3'
def P(pts,k):
  for x,y in pts: G[y][x]=k
for ex in (4,18):
  for j,row in enumerate(('.MMMM.','MMMOOM','MMMOOM','MNMMMM','MNNMMM','.MMMM.')):
    for i,c in enumerate(row):
      if c!='.': G[10+j][ex+i]={'M':'ey','O':'wh','N':'eb'}[c]
P([(13,16),(14,16)],'p2'); P([(13,17),(14,17)],'p1')
P([(10,18),(11,19),(12,19),(13,18),(14,18),(15,19),(16,19),(17,18)],'in')
P([(3,4),(3,5),(4,5),(4,6)],'p1'); P([(24,4),(24,5),(23,5),(23,6)],'p1')
P([(12,17),(15,17)],'o4')
N=trim(outline(G))
# centraliza em 32x32
W,H=len(N[0]),len(N); C=[[None]*32 for _ in range(32)]
ox,oy=(32-W)//2,(32-H)//2
for y in range(H):
  for x in range(W): C[oy+y][ox+x]=N[y][x]
d=todata(C,CAT); json.dump(d,open('face32.json','w')); print(W,H); show(d,'face32.png')
