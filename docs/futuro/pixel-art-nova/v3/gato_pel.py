import json,sys,colorsys; sys.path.insert(0,'.')
from sheet import sheet
d=json.load(open('../cat3/cat40f.json'))
# chaves do gato: A-E laranja (escuro->claro), F-H creme, I-J rosa, K contorno, L marrom interno, M olho, N íris, O branco
def pel(o,c=None,inner=None,iris=None):
  x=json.loads(json.dumps(d))
  for k,v in zip('ABCDE',o): x['pal'][k]=v
  if c:
    for k,v in zip('FGH',c): x['pal'][k]=v
  if inner: x['pal']['L']=inner
  if iris: x['pal']['N']=iris
  return x
P={
 'Laranja':d,
 'Cinza':pel(['#3a3a4a','#5a5a6a','#7a7a8a','#9a9aaa','#c0c0cc'],['#b8b8c4','#d8d8e0','#f0f0f4'],inner='#2a2a38'),
 'Preto':pel(['#141018','#221c2a','#2e2638','#3a3248','#4e4660'],['#3a3248','#4e4660','#6a6080'],inner='#100c14',iris='#c8a020'),
 'Branco':pel(['#a8a0b0','#c8c0d0','#e0dae8','#f0ecf4','#ffffff'],['#d8d0e0','#f0ecf4','#ffffff'],inner='#8a8098',iris='#3a7ad0'),
 'Siamês':pel(['#5a3a2a','#8a6a50','#c8b090','#e8d8c0','#f8f0e4'],inner='#3a2418',iris='#3a8ae0'),
 'Galáctico':pel(['#1a1050','#2a2a8a','#4a3ab0','#6a5ad0','#8a8af0'],['#a0c0ff','#c8e0ff','#ffffff'],inner='#100840',iris='#ff60d0'),
}
# estrelinhas na pelagem galáctica
g=P['Galáctico']; rows=[list(r) for r in g['rows']]
for x,y in ((15,8),(22,7),(12,20),(25,24),(18,27),(30,10)):
  if rows[y][x] in 'ABCDE': rows[y][x]='O'
g['rows']=[''.join(r) for r in rows]
json.dump(P,open('ars/gato-pelagens.json','w'))
sheet([(n,'',v) for n,v in P.items()],'ars/s-gato.png','Gatinho: pelagens (6)',z=4,cols=3,cell=200)
