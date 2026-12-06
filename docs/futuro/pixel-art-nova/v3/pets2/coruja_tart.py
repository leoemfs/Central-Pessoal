from flat import *
import json,sys; sys.path.insert(0,'../ref')
from sheet import sheet
OR=['#a04010','#e07020','#f5a040','#ffd080']
def coruja(T,L,eyec='#f5c030'):
  c=F(34,40)
  c.fill(U(poly([(5,4),(9,9),(5,11)]),poly([(29,4),(25,9),(29,11)])),T,'tuft',light=False)
  c.fill(U(I(ell(17,19,12.5,15),rect(4,6,29,40)),rect(6,8,27,30)),T,'body')
  c.fill(U(ell(11.5,15,5,4.2),ell(22.5,15,5,4.2)),L,'disc',shade=1)
  c.px([(x,10) for x in range(8,15)]+[(x,10) for x in range(19,26)],T[0])
  c.px([(x,11) for x in (7,8,26,27)],T[0])
  for ex in (10,21):
    c.px([(ex+i,14+j) for i in range(3) for j in range(3)],'#24122c'); c.px([(ex,14),(ex+1,14)],'#ffffff'); c.px([(ex+2,16)],'#d8d0f0')
    c.px([(ex+1,13),(ex+2,13),(ex,13)],eyec)
  c.fill(poly([(14.5,17),(19.5,17),(17,21.5)]),OR,'beak',light=False)
  c.fill(ell(17,27,6.5,6.5),L,'belly',shade=1)
  for y in range(23,33,3):
    for x in range(12 + (y%2)*2,23,4): c.px([(x,y),(x+1,y+1),(x+2,y)],L[1])
  for y in (25,28): c.px([(13,y),(14,y+1),(15,y),(19,y),(20,y+1),(21,y)],L[0])
  c.px([(16,31),(17,32),(18,31)],L[0])
  c.fill(U(poly([(4,20),(9,22),(9,33),(5,35),(3,30)]),poly([(30,20),(25,22),(25,33),(29,35),(31,30)])),[T[0],T[0],T[1],T[2]],'wing')
  c.edge('wing','body')
  for y in range(24,34,3): c.px([(5,y),(6,y+1),(28,y),(27,y+1)],T[1])
  for x in range(9,26,3): c.px([(x,8),(x+1,9)],T[1])
  c.fill(U(rect(11,35,14,36),rect(20,35,23,36)),OR,'feet',shade=0,light=False)
  c.px([(11,37),(13,37),(20,37),(22,37)],OR[1])
  return c.finish()
def tartaruga(K,S,P):
  c=F(42,36)
  c.fill(U(rect(9,27,13,32),rect(24,27,28,32),rect(30,26,33,31)),K,'legs')
  c.fill(poly([(2,26),(4,16),(10,9),(18,8),(25,13),(28,22),(29,27)]),S,'shell')
  for a,b in (((10,10),(14,26)),((19,9),(20,26)),((4,18),(27,18)),((25,14),(26,26))): c.line([(round(a[0]+(b[0]-a[0])*t/20),round(a[1]+(b[1]-a[1])*t/20)) for t in range(21)],S[0])
  c.fill(poly([(14,20),(29,19),(29,28),(14,29)]),P,'plast',shade=1)
  c.px([(x,23) for x in range(15,29)]+[(21,y) for y in range(20,29)],P[0])
  c.fill(U(ell(30,14,9.5,8.5)),K,'head')
  c.fill(U(rect(22,22,26,27)),K,'neck')
  c.edge('neck','shell')
  c.px([(25,13),(26,13),(25,14),(26,14),(25,15),(26,15),(32,13),(33,13),(32,14),(33,14),(32,15),(33,15)],'#24122c'); c.px([(25,13),(32,13)],'#ffffff')
  c.px([(27,18),(28,19),(29,19),(30,19),(31,18)],OL); c.px([(23,17),(35,17)],'#f08aa0')
  c.fill(rect(2,26,29,27),[S[0],S[0],S[1],S[1]],'rim',shade=0,light=False)
  return c.finish()
co={'Parda':coruja(['#5a3420','#8a5a34','#b07a48','#d0a068'],['#a87a50','#d8b080','#f0d0a0','#fff0c8']),
 'Das neves':coruja(['#8a90a8','#c0c8d8','#eef2f8','#ffffff'],['#b0b8c8','#d8e0ec','#ffffff','#ffffff'],eyec='#f5d040'),
 'Da noite':coruja(['#24203c','#3a3460','#5a5488','#7a74a8'],['#5a5488','#8a84b0','#b0aad0','#d0ccec'],eyec='#60e0ff')}
json.dump(co,open('coruja.json','w'))
sheet([(k,'',v) for k,v in co.items()],'s-coruja.png','Coruja: pelagens (3)',z=6,cols=3,cell=260)
K=lambda b:[b[0],b[1],b[2],b[3]]
co2={'Da mata':tartaruga(['#3a6a20','#6aa83a','#94d050','#c0f070'],['#1e4a24','#2e7a34','#4aa040','#70c058'],['#6a6a30','#a8a050','#d0c878','#f0e8a0']),
 'Do mar':tartaruga(['#2a6a70','#50a8a0','#80d0c0','#b0f0e0'],['#143a5a','#1e5a8a','#2a80b0','#50a8d0'],['#6a7a70','#a8b8a0','#d0dcc0','#f0f8e0']),
 'Da areia':tartaruga(['#7a6030','#b09050','#d8b878','#f8e0a8'],['#5a3418','#8a5428','#b07438','#d09850'],['#7a6a4a','#b0a078','#d8c8a0','#f8ecc8'])}
json.dump(co2,open('tartaruga.json','w'))
sheet([(k,'',v) for k,v in co2.items()],'s-tartaruga.png','Tartaruga: pelagens (3)',z=5,cols=3,cell=260)
