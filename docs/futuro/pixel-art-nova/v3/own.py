import json,sys; sys.path.insert(0,'.')
import numpy as np, cv2
from PIL import Image
from collections import Counter
from pix import outline, trim, todata, img
def own(name,H=None,W=None,box=None,rect=None,K=20,frac=0.45,canvas=None,keep=1,olsum=50,flood=None):
  src=Image.open(f'itens/{name}.png').convert('RGB')
  if box: src=src.crop(box)
  arr=np.array(src); a=cv2.cvtColor(arr,cv2.COLOR_RGB2BGR); mk=np.zeros(a.shape[:2],np.uint8)
  if flood:
    ff=np.zeros((a.shape[0]+2,a.shape[1]+2),np.uint8); b=a.copy()
    for sx,sy in flood: cv2.floodFill(b,ff,(sx,sy),(255,0,255),(9,9,9),(9,9,9),cv2.FLOODFILL_FIXED_RANGE|4)
    fg=ff[1:-1,1:-1]==0
  else:
    rect=rect or (3,3,src.width-3,src.height-3)
    cv2.grabCut(a,mk,(rect[0],rect[1],rect[2]-rect[0],rect[3]-rect[1]),np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_RECT)
    fg=(mk==1)|(mk==3)
  pix=arr[fg].astype(np.float32)
  _,lab,cent=cv2.kmeans(pix,K,None,(cv2.TERM_CRITERIA_EPS+cv2.TERM_CRITERIA_MAX_ITER,30,0.5),3,cv2.KMEANS_PP_CENTERS); cent=cent.astype(int)
  if H and not W: W=round(H*src.width/src.height)
  if W and not H: H=round(W*src.height/src.width)
  bw=src.width/W; bh=src.height/H
  li=np.full(arr.shape[:2],-1); li[fg]=lab.ravel()
  G=[[None]*W for _ in range(H)]
  for y in range(H):
    for x in range(W):
      ys,ye,xs,xe=int(y*bh),max(int(y*bh)+1,int((y+1)*bh)),int(x*bw),max(int(x*bw)+1,int((x+1)*bw))
      m=fg[ys:ye,xs:xe]
      if m.mean()<frac: continue
      l=li[ys:ye,xs:xe][m]; cnt=Counter(l.tolist()); dk=[k for k in cnt if cent[k].sum()<70]
      k=max(dk,key=lambda k:cnt[k]) if sum(cnt[k] for k in dk)>len(l)*0.3 else cnt.most_common(1)[0][0]
      G[y][x]='ol' if cent[k].sum()<olsum else str(k)
  # maior pedaço
  seen=set(); comps=[]
  for y in range(H):
    for x in range(W):
      if G[y][x] and (x,y) not in seen:
        st=[(x,y)]; seen.add((x,y)); pts=[]
        while st:
          p=st.pop(); pts.append(p)
          for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            q=(p[0]+dx,p[1]+dy)
            if 0<=q[0]<W and 0<=q[1]<H and G[q[1]][q[0]] and q not in seen: seen.add(q); st.append(q)
        comps.append(pts)
  comps.sort(key=len,reverse=True)
  ok=set(p for i,c in enumerate(comps[:keep]) for p in c if i==0 or len(c)>=12)
  for y in range(H):
    for x in range(W):
      if (x,y) not in ok: G[y][x]=None
  PAL={str(i):'#%02x%02x%02x'%tuple(c) for i,c in enumerate(cent)}; PAL['ol']='#141020'
  N=trim(outline(G))
  if canvas:
    cw,ch=canvas; C=[[None]*cw for _ in range(ch)]; w,h=len(N[0]),len(N); ox,oy=(cw-w)//2,max(0,(ch-h)//2)
    for y in range(min(h,ch)):
      for x in range(min(w,cw)): C[oy+y][ox+x]=N[y][x]
    N=C
  return todata(N,PAL)
