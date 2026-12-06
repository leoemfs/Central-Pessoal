import sys
from PIL import Image
from collections import Counter
src=Image.open('crop.png').convert('RGB')
# área do gato no recorte (sem a sombra embaixo)
src=src.crop((4,0,396,352))
q=src.quantize(colors=28,method=Image.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
out=[]
for W in map(int,sys.argv[1:]):
  H=round(W*src.height/src.width); bw=src.width/W; bh=src.height/H
  im=Image.new('RGB',(W,H))
  for y in range(H):
    for x in range(W):
      box=[q.getpixel((int(x*bw+i*bw/5+bw/10),int(y*bh+j*bh/5+bh/10))) for i in range(5) for j in range(5)]
      # contorno escuro ganha se ocupar boa parte do bloco
      cnt=Counter(box); dark=[c for c in cnt if sum(c)<150]
      dk=sum(cnt[c] for c in dark)
      im.putpixel((x,y), max(dark,key=lambda c:cnt[c]) if dk>=8 else cnt.most_common(1)[0][0])
  im.save(f'q{W}.png'); out.append(im.resize((W*10,H*10),Image.NEAREST))
S=Image.new('RGB',(sum(o.width for o in out)+20*len(out),max(o.height for o in out)),(30,30,40)); x=0
for o in out: S.paste(o,(x,0)); x+=o.width+20
S.save('cmp.png')
