import json,sys; sys.path.insert(0,'.')
from recolor import recolor, R, fam
T=json.load(open('final/tunica.json')); B=json.load(open('final/botas.json')); C=json.load(open('final/coroa.json'))
out={}
# roupas e armaduras: a túnica é a forma base
arm={
 'tunica-aprendiz':('Túnica de aprendiz','Comum',{'purple':R('#8a6a4a'),'gold':R('#c8b088',4),'gray':R('#9a8a7a',4)}),
 'gibao-couro':('Gibão de couro','Comum',{'purple':R('#8c5236'),'gold':R('#5a3420',4),'gray':R('#7a5a40',4)}),
 'cota-malha':('Cota de malha','Raro',{'purple':R('#8a96b0'),'gold':R('#cad4e4',4),'gray':R('#6a7488',4)}),
 'manto-arcano':('Manto arcano','Raro',{'purple':R('#2a5ec8'),'gold':R('#a8e8ff',4),'gray':R('#4a5a8a',4)}),
 'armadura-placas':('Armadura de placas','Épico',{'purple':R('#7da0c4'),'gold':R('#f5b027',4),'gray':R('#47587a',4)}),
 'armadura-cristal':('Armadura de cristal','Místico',{'purple':R('#5ad0f0'),'gold':R('#ffffff',4,dark=.3),'gray':R('#b0f0ff',4)}),
 'manto-floresta':('Manto da floresta','Épico',{'purple':R('#3a8a3a'),'gold':R('#a07a3a',4),'gray':R('#5a6a3a',4)}),
 'armadura-montanha':('Armadura da montanha','Épico',{'purple':R('#8a7a6a'),'gold':R('#b0b8c8',4),'gray':R('#6a5a4a',4)}),
 'armadura-arena':('Armadura da arena','Épico',{'purple':R('#c43a2c'),'gold':R('#f5b027',4),'gray':R('#7a6a6a',4)}),
}
for k,(n,r,m) in arm.items(): out[k]=(n,r,recolor(T,m))
# cota de malha: trama de anéis
d=out['cota-malha'][2]; rows=[list(x) for x in d['rows']]; inv={v:k for k,v in d['pal'].items()}
dark=R('#8a96b0')[1]; dk=[k for k,v in d['pal'].items() if v==dark]
for y in range(len(rows)):
  for x in range(len(rows[0])):
    if rows[y][x] in d['pal'] and fam(T['pal'][rows[y][x]])=='purple' and (x+y)%2==0 and y%2==0 and dk: rows[y][x]=dk[0]
d['rows']=[''.join(x) for x in rows]
# botas
bo={
 'sapatos-simples':('Sapatos simples','Comum',{'brown':R('#a87a50'),'gray':R('#8a7a6a',4),'skin':R('#d8b080',4)}),
 'botas-couro':('Botas de couro','Comum',{}),
 'botas-ferro':('Botas de ferro','Raro',{'brown':R('#7da0c4'),'gray':R('#cadcf2',4),'skin':R('#a8c0dc',4)}),
 'botas-aladas':('Botas aladas','Místico',{'brown':R('#e8e0d0'),'gray':R('#f5b027',4),'skin':R('#fff4d6',4)}),
 'botas-pantano':('Botas do pântano','Épico',{'brown':R('#4a6a3a'),'gray':R('#8a9a5a',4),'skin':R('#7a9a5a',4)}),
}
for k,(n,r,m) in bo.items(): out[k]=(n,r,recolor(B,m) if m else B)
# asas nas botas aladas
d=out['botas-aladas'][2]; rows=[list(x) for x in d['rows']]
W1,W2,OL='#ffffff','#cadcf2','#141020'
for c in (W1,W2,OL):
  if c not in d['pal'].values(): d['pal'][chr(0x3b1+len(d['pal']))]=c
inv={v:k for k,v in d['pal'].items()}
sys.path.insert(0,'/home/user/Central-Pessoal/docs/futuro/pixel-art-nova/v2')
from art import Cv, poly, U
wc=Cv(32,32)
wc.L(U(poly([(14,9),(2,2),(4,7),(1,8),(5,11),(3,13),(12,14)]),poly([(25,8),(31,1),(31,6),(29,8),(31,10)])),['#9ab0d0','#cadcf2','#ffffff','#ffffff'],'w',gain=.8,bias=.5)
for x,y in ((5,5),(4,9),(6,12)): wc.P([(x,y),(x+1,y),(x+2,y)],'#9ab0d0','w')
wc.finish()
for y in range(32):
  for x in range(32):
    v=wc.g[y][x]
    if v and rows[y][x]=='.':
      if v not in d['pal'].values(): d['pal'][chr(0x3b1+len(d['pal']))]=v
      rows[y][x]={vv:kk for kk,vv in d['pal'].items()}[v]
d['rows']=[''.join(x) for x in rows]
# coroa de cristal
out['coroa-cristal']=('Coroa de cristal','Místico',recolor(C,{'gold':R('#c8e8f8',4),'brown':R('#8ab0c8',4),'blue':R('#e060c0',4),'other':R('#a0c8e0',4)}))
json.dump({k:{'nome':n,'rar':r,'d':d} for k,(n,r,d) in out.items()},open('ars/ars1.json','w'))
print(len(out))
