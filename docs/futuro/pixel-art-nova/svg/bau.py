from art import *
WD=['#4a2018','#7a3c1e','#a8622c','#d4914a']; GD=['#8a4a12','#c8841c','#f2bc36','#fff0a0']; IR=['#3a3450','#5e5878','#8e8aa8','#c8c6dc']
c=Cv(32,32)
c.L(ell(16,27.5,13,2.2),['#181228'],'sh',rim=False,sel=False)
c.L(U(poly([(4,13),(5,9),(9,6),(23,6),(27,9),(28,13)]),rect(4,12,27,14)),WD,'lid',gain=1.1)
c.L(rect(4,15,27,26),WD,'body',gain=1.1)
for y in (8,11): c.P([(x,y) for x in range(6,26)],WD[1],'lid')
for y in (18,21,24): c.P([(x,y) for x in range(5,27)],WD[1],'body')
c.L(rect(3,14,28,15),GD,'rim',gain=.6)
c.L(U(rect(7,6,9,26),rect(22,6,24,26)),GD,'band',gain=1)
c.L(U(rect(3,24,6,27),rect(25,24,28,27),rect(3,10,6,13),rect(25,10,28,13)),IR,'corner',gain=.9)
c.L(rect(13,13,18,20),GD,'lock',gain=1.2)
c.P([(15,15),(16,15),(15,16),(16,16),(15,17)],'#2a1410','kh'); c.P([(14,14)],GD[3],'lock')
for x,y in ((8,8),(8,17),(8,23),(23,8),(23,17),(23,23)): c.P([(x,y)],GD[3],'band')
c.P([(10,7),(11,7),(12,7),(6,16),(6,17)],WD[3],'lid')
c.finish()
bg='#231b38'
runs={}
for y,row in enumerate(c.g):
  x=0
  while x<32:
    col=row[x]
    if col is None: x+=1; continue
    s=x
    while x<32 and row[x]==col: x+=1
    runs.setdefault(col,[]).append((s,y,x-s))
order=sorted(runs,key=lambda k:-len(runs[k]))
lines=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="256" height="256" shape-rendering="crispEdges">',
'  <!-- Baú de tesouro medieval · grade 32×32 · luz do topo-esquerda -->',
f'  <rect width="32" height="32" rx="4" fill="{bg}"/>']
names={'#141020':'contorno','#181228':'sombra no chão'}
for n,v in zip(('sombra','madeira escura','madeira','madeira clara','luz da madeira'),['#181228']+WD): names.setdefault(v,n)
for n,v in zip(('ouro escuro','ouro','ouro claro','brilho do ouro'),GD): names[v]=n
for n,v in zip(('ferro escuro','ferro','ferro claro','brilho do ferro'),IR): names[v]=n
names['#2a1410']='buraco da fechadura'
for col in order:
  lines.append(f'  <g fill="{col}"><!-- {names.get(col,"tom")} -->')
  for s,y,w in runs[col]: lines.append(f'    <rect x="{s}" y="{y}" width="{w}" height="1"/>')
  lines.append('  </g>')
lines.append('</svg>')
open('bau.svg','w').write('\n'.join(lines)+'\n')
print(len(lines))
