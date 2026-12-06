import json,sys; sys.path.insert(0,'.')
from pix import img
from PIL import Image
d=json.load(open('hero_raw.json')); pal=d['pal']; R=[list(r) for r in d['rows']]; H=len(R); W=len(R[0])
inv={v:k for k,v in pal.items()}
def key(c):
  if c not in inv:
    k=[chr(i) for i in range(97,123) if chr(i) not in pal][0]; pal[k]=c; inv[c]=k
  return inv[c]
C={'Y':'#141020','h':'#231d3a','j':'#302a4c','l':'#e69c6a','s':'#f2b383','d':'#c67451','D':'#a85e41','e':'#24121a','b':'#3a1e14','B':'#7a4a2a','W':'#ffffff','w':'#f4ece8','m':'#8a3a2a','n':'#c67451'}
head=[
".YhhhhhhhhhhhhhhhhhhhhhY.",
".YhhhjhhhhjhhhhhjhhhhjhY.",
".YhhhhhhjhhhhhjhhhhhhhhY.",
".Yhhh"+"sl"+"hh"+"sll"+"h"+"lll"+"h"+"lls"+"hh"+"hY.",
".Yhhs"+"eeee"+"lllllll"+"eeee"+"shhY"+".",
".Yhss"+"llll"+"ee"+"lll"+"ee"+"llll"+"ddhY.",
"YdYhs"+"eeeee"+"lllll"+"eeeee"+"dhhY.",
"YsdYs"+"wbbWe"+"lllll"+"ebbWw"+"ddhY.",
"YsdYs"+"wbBbe"+"lllnl"+"ebBbw"+"ddhY.",
"YddYs"+"leeel"+"llnnl"+"leeel"+"ddhY.",
".YYds"+"sllll"+"lllll"+"lllld"+"ddY..",
"..Yds"+"lllll"+"mlllm"+"llldd"+"dY...",
"...Yd"+"lllll"+"lmmml"+"lldd"+"dY....",
"....Y"+"dllll"+"lllll"+"lddd"+"Y.....",
".....Y"+"dddd"+"ddddd"+"dddY"+"......",
]
for j,row in enumerate(head):
  assert len(row)==25,(j,len(row),row)
  for i,ch in enumerate(row):
    if ch!='.': R[17+j][12+i]=key(C[ch])
# cabelo e calça um pouco mais claros que o contorno
for y in range(H):
  for x in range(W):
    if pal.get(R[y][x])=='#15102d': R[y][x]=key('#231d3a')
# tira a orelha do gato (pedaço solto embaixo à direita)
for y in range(64,H):
  for x in range(46,W): R[y][x]='.'
# corda do arco: linha clara entre as pontas
for y in range(11,71):
  if R[y][41]=='.' : R[y][41]=key('#e8dcc0')
# fecha o contorno de novo
ol=inv['#141020']
for y in range(H):
  for x in range(W):
    if R[y][x]=='.' and any(0<=x+dx<W and 0<=y+dy<H and R[y+dy][x+dx] not in('.',ol) for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): R[y][x]=ol
for y in range(H):
  for x in range(W):
    if R[y][x]==ol and not any(0<=x+dx<W and 0<=y+dy<H and R[y+dy][x+dx] not in('.',ol) for dx in(-1,0,1) for dy in(-1,0,1)): R[y][x]='.'
d['rows']=[''.join(r) for r in R]; d['pal']=pal
json.dump(d,open('hero_v2.json','w'))
o=img(d,(60,140,70,255)).resize((W*8,H*8),Image.NEAREST)
r=Image.open('itens/10-personagem.png'); r=r.resize((int(r.width*o.height/r.height),o.height))
S=Image.new('RGB',(o.width+r.width+20,o.height),(30,30,40)); S.paste(r,(0,0)); S.paste(o,(r.width+20,0)); S.save('hcmp2.png')
