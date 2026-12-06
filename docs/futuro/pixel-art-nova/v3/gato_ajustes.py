import json
d=json.load(open('cat40.json')); R=[list(r) for r in d['rows']]; H=len(R); W=len(R[0])
for y in range(9,H):
  for x in range(37,W): R[y][x]='.'
def put(x,y,c): R[y][x]=c
# olhos redondos 5x4, brilho no alto à direita, reflexo marrom embaixo
for ex in (19,31):
  for j,row in enumerate(('DMMMD','MMMOM','MNMMM','DMMMD')):
    for i,c in enumerate(row):
      if c=='D' and R[12+j][ex+i] in 'KLM.': c='D'
      elif c=='D': continue
      put(ex+i,12+j,c)
# nariz rosa e boquinha
for x,y in ((27,17),(28,17)): put(x,y,'I')
for x,y in ((24,19),(25,20),(26,20),(27,19),(28,19),(29,20),(30,20),(31,19)): put(x,y,'L')
# contorno onde ficou aberto
for y in range(H):
  for x in range(W):
    if R[y][x]=='.' and any(0<=x+dx<W and 0<=y+dy<H and R[y+dy][x+dx] not in '.K' for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): R[y][x]='K'
# tira contorno solto
for y in range(H):
  for x in range(W):
    if R[y][x]=='K' and not any(0<=x+dx<W and 0<=y+dy<H and R[y+dy][x+dx] not in '.K' for dx in(-1,0,1) for dy in(-1,0,1)): R[y][x]='.'
xs=[x for x in range(W) if any(R[y][x]!='.' for y in range(H))]
d['rows']=[''.join(r[min(xs):max(xs)+1]) for r in R]; d['w']=len(d['rows'][0])
json.dump(d,open('cat40f.json','w')); print(d['w'],d['h'])
for i,r in enumerate(d['rows'][10:22]): print(i+10,r)
