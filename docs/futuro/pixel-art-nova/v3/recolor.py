import json,colorsys,sys; sys.path.insert(0,'/home/user/Central-Pessoal/docs/futuro/pixel-art-nova/v2')
from art import ramp
def hsv(c): return colorsys.rgb_to_hsv(*(int(c[i:i+2],16)/255 for i in (1,3,5)))
def fam(c):
  if c=='#141020': return 'ol'
  h,s,v=hsv(c)
  if s<0.22: return 'gray'
  if 0.66<=h<=0.9: return 'purple'
  if 0.5<=h<0.66: return 'blue'
  if 0.09<=h<0.2 and v>0.55 and s>0.45: return 'gold'
  if h<0.12 or h>0.95: return 'brown' if v<0.75 else 'skin'
  if 0.2<=h<0.5: return 'green'
  return 'other'
def recolor(d,maps):
  d=json.loads(json.dumps(d)); groups={}
  for k,c in d['pal'].items(): groups.setdefault(fam(c),[]).append(k)
  for f,target in maps.items():
    ks=sorted(groups.get(f,[]),key=lambda k: hsv(d['pal'][k])[2])
    for i,k in enumerate(ks):
      t=target[min(len(target)-1,round(i*(len(target)-1)/max(1,len(ks)-1)))]
      d['pal'][k]=t
  return d
R=lambda c,n=5,dark=.7,**k: ramp(c,n+1,dark=dark,**k)[:-1]
