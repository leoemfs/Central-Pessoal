# Coroa de cristal do Arsenal, recolorida da coroa da imagem de referência.
# Roupas e botas saíram daqui na N2.20: cada uma tem o próprio desenho em arsenal/vestir.py.
import json,sys; sys.path.insert(0,'.')
from recolor import recolor, R
C=json.load(open('final/coroa.json')); out=json.load(open('arsenal/ars1.json'))
# coroa de cristal
out['coroa-cristal']={'nome':'Coroa de cristal','rar':'Místico','d':recolor(C,{'gold':R('#c8e8f8',4),'brown':R('#8ab0c8',4),'blue':R('#e060c0',4),'other':R('#a0c8e0',4)})}
json.dump(out,open('arsenal/ars1.json','w'))
print(len(out))
