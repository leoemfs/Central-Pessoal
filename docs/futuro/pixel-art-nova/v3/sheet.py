import json,sys; sys.path.insert(0,'.')
from pix import img
from PIL import Image, ImageDraw, ImageFont
RC={'Comum':(161,161,170),'Raro':(96,165,250),'Épico':(192,132,252),'Místico':(253,224,71)}
def sheet(items,out,title,z=4,cols=4,cell=170):
  f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13); ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
  rows=(len(items)+cols-1)//cols; S=Image.new('RGB',(cols*cell+20,rows*(cell+44)+50),(20,17,31)); dr=ImageDraw.Draw(S)
  dr.text((14,12),title,fill=(245,176,39),font=ft)
  for n,(nome,rar,d) in enumerate(items):
    x=10+(n%cols)*cell; y=50+(n//cols)*(cell+44)
    dr.rounded_rectangle((x+4,y,x+cell-6,y+cell-10),14,fill=(35,27,56),outline=RC.get(rar,(90,80,120)),width=3)
    o=img(d); zz=min(z,(cell-30)//max(d['w'],d['h'])); o=o.resize((o.width*zz,o.height*zz),Image.NEAREST)
    S.paste(o,(x+(cell-o.width)//2,y+(cell-10-o.height)//2),o)
    dr.text((x+6,y+cell-6),nome,fill=(236,232,247),font=f); dr.text((x+6,y+cell+12),rar,fill=RC.get(rar,(200,200,200)),font=f)
  S.save(out)
