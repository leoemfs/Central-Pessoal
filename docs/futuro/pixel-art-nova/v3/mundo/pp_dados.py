# Desenho -> {rows, pal} (uma letra por cor)
from kit import Cv
def dados(c):
    d=Cv.data(c); return {'rows':d['rows'],'pal':d['pal']}
