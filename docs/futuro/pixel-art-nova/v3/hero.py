import json,sys; sys.path.insert(0,'.')
import numpy as np, cv2
from PIL import Image
from collections import Counter
from pix import outline, trim, todata, img
src=Image.open('itens/10-personagem.png').convert('RGB')
a=cv2.cvtColor(np.array(src),cv2.COLOR_RGB2BGR); mk=np.zeros(a.shape[:2],np.uint8)
b1=np.zeros((1,65)); f1=np.zeros((1,65))
cv2.grabCut(a,mk,(8,4,420,596),b1,f1,8,cv2.GC_INIT_WITH_RECT); fg=(mk==1)|(mk==3)
# cores da própria imagem (só do personagem)
arr=np.array(src); pix=arr[fg].astype(np.float32)
K=26; crit=(cv2.TERM_CRITERIA_EPS+cv2.TERM_CRITERIA_MAX_ITER,30,0.5)
_,lab,cent=cv2.kmeans(pix,K,None,crit,3,cv2.KMEANS_PP_CENTERS); cent=cent.astype(int)
def near(c): return int(np.argmin(((cent-c)**2*np.array([3,4,2])).sum(1)))
H=76; W=round(H*src.width/src.height); bw=src.width/W; bh=src.height/H
lab_img=np.full(arr.shape[:2],-1); lab_img[fg]=lab.ravel()
G=[[None]*W for _ in range(H)]
for y in range(H):
  for x in range(W):
    ys,ye,xs,xe=int(y*bh),int((y+1)*bh),int(x*bw),int((x+1)*bw)
    m=fg[ys:ye,xs:xe]
    if m.mean()<0.35: continue
    l=lab_img[ys:ye,xs:xe][m]; cnt=Counter(l.tolist())
    dk=[k for k in cnt if cent[k].sum()<70]
    G[y][x]=max(dk,key=lambda k:cnt[k]) if sum(cnt[k] for k in dk)>len(l)*0.3 else cnt.most_common(1)[0][0]
PAL={str(i):'#%02x%02x%02x'%tuple(c) for i,c in enumerate(cent)}; PAL['ol']='#141020'
for y in range(H):
  for x in range(W):
    if G[y][x] is not None:
      G[y][x]='ol' if cent[G[y][x]].sum()<50 else str(G[y][x])
json.dump({'G':G,'PAL':PAL},open('heroG.json','w'))
N=trim(outline(G)); d=todata(N,PAL); json.dump(d,open('hero_raw.json','w'))
o=img(d,(60,140,70,255)); o.resize((d['w']*8,d['h']*8),Image.NEAREST).save('hraw.png'); print(d['w'],d['h'],len(d['pal']))
