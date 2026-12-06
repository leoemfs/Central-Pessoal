import sys,json; sys.path.insert(0,'.')
from pix import *
src=Image.open('face.png').convert('RGB').crop((28,28,218,214))
g=grid(src,28)
bg=flood(g,lambda c: sum(c)<170)
G=mappal(g,bg,CAT)
for y,r in enumerate(G): print('%2d'%y,''.join('.' if v is None else {'ol':'K','in':'L','ey':'M','eb':'N','wh':'O'}.get(v,v[1] if v[0] in 'oc' else v[0]) for v in r))
json.dump(G,open('faceG.json','w'))
