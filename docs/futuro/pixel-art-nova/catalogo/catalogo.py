# Catálogo final da pixel art: gera index.html com um espaço para cada peça.
# Para mudar uma arte: troque o .json de origem e rode de novo: python3 catalogo.py
import json,io,base64,os,html
from PIL import Image
V=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','v3')
J=lambda p: json.load(open(os.path.join(V,p)))
def png(d):
  i=Image.new('RGBA',(d['w'],d['h'])); p=i.load()
  for y,r in enumerate(d['rows']):
    for x,ch in enumerate(r):
      if ch!='.': c=d['pal'][ch]; p[x,y]=tuple(int(c[k:k+2],16) for k in (1,3,5))+(255,)
  b=io.BytesIO(); i.save(b,'PNG'); return base64.b64encode(b.getvalue()).decode()
def pngfile(path):
  return base64.b64encode(open(os.path.join(V,path),'rb').read()).decode()
RC={'Comum':'#a1a1aa','Raro':'#60a5fa','Épico':'#c084fc','Místico':'#fde047'}
# cada seção: (id, título, escala, grupos[(subtítulo, [slots])]); slot=(nome, dados|None, raridade, nota)
S=[]
# 1 Personagens
S.append(('personagens','Personagens',3,[('Herói e rostos das falas',[
  ('Herói (sem equipamento)',J('final/personagem.json'),'',''),
  ('Tork, o ferreiro',J('rostos/tork.json'),'','rosto 50×50'),
  ('Mestra Lume',None,'','rosto 48: falta imagem'),
  ('Nina, a mercadora',None,'','rosto 48: falta imagem')])]))
# 2 Pets
gp=J('arsenal/gato-pelagens.json'); q=J('pets/p_quad.json'); dr=J('pets2/dragao.json'); p3=J('pets3/pets3.json'); p4=J('pets3/pets4.json')
G=[('Gatinho',[(n,d,'','') for n,d in gp.items()]+[('Carinha (barra)',J('gatinho-carinha.json'),'','')])]
for k in ('cao','raposa','lobo'): G.append((q[k]['nome'],[(n,d,'','') for n,d in q[k]['pel'].items()]))
G.append(('Dragãozinho',[(n,d,'','') for n,d in dr.items()]))
for k,n in (('coelho','Coelho'),('coruja','Coruja'),('tartaruga','Tartaruga'),('sapo','Sapinho do pântano'),('beija','Beija-flor')): G.append((n,[(a,d,'','') for a,d in p4[k].items()]))
G.append(('Esquilo',[(n,None,'','falta imagem') for n in ('Ruivo','Cinza','Dourado')]))
for k,n in (('golem','Golem de pedra'),('fenix','Fênix filhote'),('grifo','Grifo'),('cavalo','Cavalinho'),('unicornio','Unicórnio')): G.append((n,[(a,d,'','') for a,d in p3[k].items()]))
S.append(('pets','Pets',2,G))
# 3 Itens
A={}
for f in ('arsenal/ars1.json','arsenal/ars2.json','arsenal/ars3.json'):
  for k,v in J(f).items(): A[k]=v
base=[('Coroa',J('final/coroa.json'),'',''),('Túnica',J('final/tunica.json'),'',''),('Botas',J('final/botas.json'),'',''),('Ampulheta',J('final/ampulheta.json'),'',''),('Arco',J('final/arco.json'),'','')]
S.append(('itens','Itens do Arsenal',3,[('Peças-base (da imagem de referência)',base),('Arsenal completo',[(v['nome'],v['d'],v.get('rar',''),'') for v in A.values()])]))
# 4 Moradias
ca=J('casas/casas.json'); rar={'Barraca de viajante':'Comum','Casinha':'Comum','Casa de pedra':'Raro','Torre do mago':'Épico','Castelinho':'Épico','Castelo':'Místico'}
S.append(('moradias','Moradias',2,[('As 6 casas',[(n,d,rar.get(n,''),'') for n,d in ca.items()])]))
# 5 Cenário
S.append(('cenario','Cenário',2,[('Peças da cena',[('Árvore',J('final/arvore.json'),'',''),('Sol',J('final/sol.json'),'',''),('Casa enxaimel',J('final/casa1.json'),'',''),('Casa de telhado vermelho',J('final/casa2.json'),'','')]),
  ('Cena montada',[('Cena com proporção',{'file':'final/cena-final.png'},'',''),('Céu: manhã, tarde, noite e chuva',None,'','a fazer')])]))
# 6 Campanha
reg=['Vila do Começo','Floresta da Rotina','Arena de Ferro','Mercado de Ouro','Pântano das Tentações','Torre do Saber','Jardim da Calma','Montanha da Disciplina','Castelo do Caos']
che=['Lobo da Preguiça','Ogro do Sofá','Goblin dos Juros','Serpente do Vício','Guardião do Esquecimento','Sombra da Ansiedade','Gigante da Desordem','Senhor do Caos']
S.append(('campanha','Campanha',2,[('Regiões do mapa',[(n,None,'','') for n in reg]),('Chefões',[(n,None,'','') for n in che])]))
# 7 Baús
bs=J('baus/baus.json'); rb={'Bronze':'Comum','Prata':'Raro','Dourado':'Épico','Cristal':'Místico'}
S.append(('baus','Baús',3,[('Fechado e aberto',[(k,d,rb[k.split()[0]],'') for k,d in bs.items()])]))
# 8 Barra
bar=['Jornada','Campanha','Arsenal','Baús','Ficha','Pet','Casa','Codex','Mini games','Loja']
bj=J('barra/barra.json')
S.append(('barra','Barra da Jornada',3,[('Botões (recortados da imagem da barra do Leonardo)',[(n,bj.get(n),'','') for n in bar]),('Carinha do pet (muda conforme o pet escolhido)',[('Gatinho',J('gatinho-carinha.json'),'',''),('Raposa',bj['Pet'],'',''),('Cãozinho',J('barra/cao_carinha.json'),'','')]+[(n,None,'','depois') for n in ('Lobo','Coelho','Coruja','Tartaruga','Sapinho','Beija-flor','Esquilo','Dragãozinho','Golem','Fênix','Grifo','Cavalinho','Unicórnio')])]))
# 9 Ícones pequenos
ic=['Moeda de ouro','Ficha','Cristal','Chama','Estrela','Coração','Bandeira (mapa)','Pote de moedas','Medalha de título','Troféu','Bigorna','Martelo']
ij=J('icones/icones.json')
S.append(('icones','Ícones pequenos',4,[('Recompensas e marcas',[(n,ij.get(n),'','') for n in ic])]))
# 10 Bichinho
ob=['Caminha','Caminha real','Janela','Bolinha','Pote de comida','Bandeira (castelo)','Tocha','Petisco','Banheira','Toalha','Sabonete','Escova de dente','Patinho de borracha','Flores','Ratinho de brinquedo','Novelo','Tapete','Quadro','Lacinho','Chapéu','Cachecol','Casinha do pet','Escova']
S.append(('bichinho','Bichinho virtual',3,[('Objetos do quarto',[(n,None,'','') for n in ob])]))
# 11 Mini games
mg=['Peixe comum','Peixe raro','Peixe dourado','Ícone do Sudoku','Ícone do Pulo nas nuvens','Plataformas do Pulo','Moeda do Pulo','Mola do Pulo']
S.append(('minigames','Mini games',3,[('Peças dos jogos',[(n,None,'','') for n in mg])]))

tot=sum(len(s) for _,_,_,g in S for _,s in g); feito=sum(1 for _,_,_,g in S for _,s in g for x in s if x[1] is not None)
def slot(n,d,r,note,z):
  e=html.escape
  if d is None:
    return f'<div class="slot vazio"><div class="art"><span>a fazer</span></div><b>{e(n)}</b><i>{e(note) or "&nbsp;"}</i></div>'
  if 'file' in d:
    im=Image.open(os.path.join(V,d['file'])); w,h=im.size
    src='data:image/png;base64,'+pngfile(d['file']); z=1 if w>200 else 2
  else: w,h=d['w'],d['h']; src='data:image/png;base64,'+png(d)
  bc=RC.get(r,'#3b3452')
  return f'<div class="slot" style="--b:{bc}"><div class="art"><img src="{src}" width="{w*z}" height="{h*z}" alt="{e(n)}"></div><b>{e(n)}</b><i>{w}×{h}{" · "+e(r) if r else ""}{" · "+e(note) if note else ""}</i></div>'
secs=[]
for sid,tit,z,grupos in S:
  n=sum(len(s) for _,s in grupos); f=sum(1 for _,s in grupos for x in s if x[1] is not None)
  body=''.join(f'<h3>{html.escape(st)}</h3><div class="grid">'+''.join(slot(*x,z) for x in s)+'</div>' for st,s in grupos)
  secs.append((sid,tit,f,n,f'<section id="{sid}"><h2>{html.escape(tit)} <small>{f} de {n}</small></h2>{body}</section>'))
nav=''.join(f'<a href="#{sid}">{html.escape(t)} <small>{f}/{n}</small></a>' for sid,t,f,n,_ in secs)
H=f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Catálogo final da pixel art</title>
<style>
:root{{color-scheme:dark}}*{{box-sizing:border-box}}body{{margin:0;background:#0b0a10;color:#ece8f7;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}}
header{{padding:20px 16px 8px;max-width:1100px;margin:auto}}h1{{margin:0 0 4px;font-size:24px}}header p{{margin:4px 0;color:#a9a3bf}}
.bar{{height:8px;border-radius:9px;background:#24202f;overflow:hidden;margin:10px 0}}.bar i{{display:block;height:100%;background:#22c55e}}
nav{{position:sticky;top:0;z-index:2;background:#0b0a10ee;backdrop-filter:blur(8px);display:flex;gap:8px;overflow-x:auto;padding:10px 16px;border-bottom:1px solid #24202f}}
nav a{{flex:none;color:#ece8f7;text-decoration:none;background:#1a1726;border:1px solid #2e2940;border-radius:999px;padding:6px 12px;font-size:13px}}nav small{{color:#22c55e}}
main{{max-width:1100px;margin:auto;padding:0 16px 60px}}section{{scroll-margin-top:60px}}h2{{margin:28px 0 4px;font-size:20px}}h2 small{{color:#22c55e;font-size:14px;font-weight:600}}
h3{{margin:16px 0 8px;font-size:14px;color:#a9a3bf;font-weight:600}}
.grid{{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start}}.slot{{background:#1a1726;border:2px solid var(--b,#3b3452);border-radius:14px;padding:10px;min-width:120px;display:flex;flex-direction:column;gap:2px}}
.art{{background:#4e4668;border-radius:10px;min-height:110px;display:flex;align-items:flex-end;justify-content:center;padding:10px}}
.art img{{image-rendering:pixelated;max-width:100%;height:auto}}.slot b{{font-size:13px;margin-top:6px}}.slot i{{font-style:normal;font-size:12px;color:#a9a3bf}}
.vazio{{border-style:dashed;border-color:#3b3452}}.vazio .art{{background:repeating-linear-gradient(45deg,#1f1b2c 0 8px,#24202f 8px 16px);align-items:center}}.vazio .art span{{color:#6e6787;font-size:12px}}
.leg{{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:#a9a3bf}}.leg span:before{{content:"";display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;background:var(--c);vertical-align:-1px}}
</style></head><body>
<header><h1>Catálogo final da pixel art</h1><p>Só as artes finais da Jornada, uma vaga para cada peça. Serve de referência para colocar no app. Quando uma arte muda, o catálogo muda junto.</p>
<div class="bar"><i style="width:{round(100*feito/tot)}%"></i></div><p><b>{feito} de {tot}</b> peças prontas. Tracejado = a fazer.</p>
<div class="leg"><span style="--c:#a1a1aa">Comum</span><span style="--c:#60a5fa">Raro</span><span style="--c:#c084fc">Épico</span><span style="--c:#fde047">Místico</span></div></header>
<nav>{nav}</nav><main>{''.join(s for *_,s in secs)}</main></body></html>'''
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'index.html'); open(out,'w').write(H); print(feito,'de',tot,'->',out,len(H)//1024,'KB')
