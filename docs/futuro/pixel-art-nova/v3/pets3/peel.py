import json
BG=(34,26,52)
def rgb(c): return tuple(int(c[i:i+2],16) for i in (1,3,5))
def peel(d,thr=30):
  P=d['pal']; R=[list(r) for r in d['rows']]; H,W=len(R),len(R[0])
  ol=[k for k,v in P.items() if v.lower()=='#141020']
  junk=[k for k,v in P.items() if k not in ol and sum((a-b)**2 for a,b in zip(rgb(v),BG))**.5<thr]
  for y in range(H):
    for x in range(W):
      if R[y][x] in junk: R[y][x]='.'
  col=lambda x,y: 0<=x<W and 0<=y<H and R[y][x] not in ol+['.']
  for _ in range(30):
    rm=[(x,y) for y in range(H) for x in range(W) if R[y][x] in ol and not any(col(x+i,y+j) for i in(-1,0,1) for j in(-1,0,1))]
    if not rm: break
    for x,y in rm: R[y][x]='.'
  # fecha o contorno
  if not ol: ol=['ol']; P['ol']='#141020'
  add=[(x,y) for y in range(H) for x in range(W) if R[y][x]=='.' and any(col(x+i,y+j) for i,j in((1,0),(-1,0),(0,1),(0,-1)))]
  for x,y in add: R[y][x]=ol[0]
  rows=[''.join(r) for r in R]
  ys=[y for y,r in enumerate(rows) if r.strip('.')]; xs=[x for x in range(W) if any(r[x]!='.' for r in rows)]
  rows=[r[min(xs):max(xs)+1] for r in rows[min(ys):max(ys)+1]]
  return {**d,'pal':P,'rows':rows,'w':len(rows[0]),'h':len(rows)}
