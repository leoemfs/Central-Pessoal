import json,sys; sys.path.insert(0,'.'); sys.path.insert(0,'/home/user/Central-Pessoal/docs/futuro/pixel-art-nova/v2')
from art import Cv, ell, rect, poly, U
GO=['#3a6a8a','#7ab8dc','#bfeaff','#ffffff']; GOD=['#22405a','#3a6a8a','#5a8eb0','#7aaccc']; BL=['#7a1a6a','#c03aa0','#f070d0','#ffc0f0']
c=Cv(32,32)
c.L(U(poly([(6.5,17),(10,6.5),(13.5,14)]),poly([(18.5,14),(22,6.5),(25.5,17)])),GOD,'back',gain=.7,bias=0.6)
c.L(poly([(3,20),(3,8),(10,15),(16,3),(22,15),(29,8),(29,20)]),GO,'front',gain=1.0,cy=8,r=10,bias=0.9)
c.L(rect(3,19,28,24),GO,'band',gain=.6,cy=17,r=5,bias=0.8)
c.P([(x,19) for x in range(3,29)],GO[3],'band'); c.P([(x,24) for x in range(3,29)],GO[0],'band')
c.L(poly([(16,9.5),(18.3,13),(16,16.8),(13.7,13)]),BL,'g0',gain=1)
for gx in (8,24): c.L(ell(gx+.5,21.8,1.7,1.7),BL,'g%d'%gx,gain=1)
for gx in (3.5,28.5): c.L(ell(gx,12.5,1.4,1.4),BL,'t%d'%int(gx),gain=1)
c.spec([(15,11),(16,11)],'g0'); c.P([(8,21),(24,21)],BL[3],'g8')
c.P([(4,9),(16,4),(28,9)],GO[3],'front')
c.finish()
d=c.data(); json.dump(d,open('ars/coroa-cristal.json','w')); print(d['w'],d['h'])
from card import card; pass
