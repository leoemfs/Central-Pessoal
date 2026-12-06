import json,sys; sys.path.insert(0,'.')
from pix import img
from PIL import Image, ImageDraw, ImageFont
def card(name,data,ref,out,z=8,bg=(35,27,56)):
  o=img(data); o2=o.resize((o.width*z,o.height*z),Image.NEAREST)
  r=Image.open(ref).convert('RGB'); r.thumbnail((o2.width*1.2,o2.height))
  W=r.width+o2.width+60+o.width*2; H=max(r.height,o2.height)+60
  S=Image.new('RGB',(W,H),bg); S.paste(r,(20,40)); S.paste(o2,(r.width+40,40),o2)
  s2=o.resize((o.width*2,o.height*2),Image.NEAREST); S.paste(s2,(r.width+o2.width+50,40+o2.height-s2.height),s2)
  dr=ImageDraw.Draw(S)
  try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
  except: f=None
  dr.text((20,8),f'{name} · {data["w"]}×{data["h"]}   (original · pixel art · tamanho real x2)',fill=(245,176,39),font=f)
  S.save(out)
if __name__=='__main__':
  card(sys.argv[1],json.load(open(sys.argv[2])),sys.argv[3],sys.argv[4])
