from quad import *
fur=G4('#e0963c',dark=.75); cream=G4('#f2d4a0')
def ears(c,f):
  c.L(U(poly([(14,7),(17,6),(15,20),(11,18)]),poly([(34,7),(31,6),(33,20),(37,18)])),G4('#9a5a24',dark=.75),'ear',gain=.7,bias=.2)
def tail(c,f):
  c.L(U(thick((8,21),(4,15),3.2),ell(4,13.5,2.4,2.4)),f,'tail',gain=.8,bias=.2)
def extra(c,f):
  c.L(ell(30,22,4,3),G4('#8a5224'),'spot',gain=.4,rim=False,sel=False)
k=quad(40,34,fur,cream,ears_front=ears,tail=tail)
import json; json.dump(k.data(),open('cao.json','w'))
