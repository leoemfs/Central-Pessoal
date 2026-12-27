# Catálogo final da pixel art: gera index.html com um espaço para cada peça.
# Para mudar uma arte: troque o .json de origem e rode de novo: python3 catalogo.py
import json,io,base64,os,html,subprocess
from PIL import Image
V=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','v3')
J=lambda p: json.load(open(os.path.join(V,p)))
def png(d):
  i=Image.new('RGBA',(d['w'],d['h'])); p=i.load()
  for y,r in enumerate(d['rows']):
    for x,ch in enumerate(r):
      if ch!='.': c=d['pal'][ch]; p[x,y]=tuple(int(c[k:k+2],16) for k in (1,3,5))+(255,)
  b=io.BytesIO(); i.save(b,'PNG'); return base64.b64encode(b.getvalue()).decode()
# peças da última leva (v3/mundo) e as que o app pinta por código (doapp.mjs)
M=J('mundo/mundo.json')
def m(i):
  d=M[i]; W=max(len(r) for r in d['rows']); R=[r.ljust(W,'.') for r in d['rows']]
  ys=[y for y,r in enumerate(R) if r.strip('.')]; xs=[x for x in range(W) if any(r[x]!='.' for r in R)]
  R=[r[min(xs):max(xs)+1] for r in R[min(ys):max(ys)+1]]; return {'rows':R,'pal':d['pal'],'w':len(R[0]),'h':len(R)}
APP=json.loads(subprocess.run(['node','--experimental-strip-types','--no-warnings',os.path.join(os.path.dirname(os.path.abspath(__file__)),'doapp.mjs')],capture_output=True,text=True,check=True).stdout)
def img(src): return Image.open(io.BytesIO(base64.b64decode(src.split(',')[1]))).convert('RGBA')
def app(i): return {'img':i if isinstance(i,Image.Image) else img(i)}
def pilha(topo,baixo,w):
  a,b=img(topo),img(baixo); o=Image.new('RGBA',(w,a.height+b.height))
  for k in range(0,w,a.width): o.paste(a,(k,0))
  for k in range(0,w,b.width): o.paste(b,(k,a.height),b)
  return o
def cena(topo,terra,w=240):
  a,b=img(topo),img(terra); o=Image.new('RGBA',(w,144))
  for k in range(0,w,a.width): o.paste(a,(k,0))
  o.alpha_composite(b.crop((40,0,40+w,b.height)),(0,144-b.height)); return o
RC={'Comum':'#a1a1aa','Raro':'#60a5fa','Épico':'#c084fc','Místico':'#fde047'}
# cada seção: (id, título, escala, grupos[(subtítulo, [slots])]); slot=(nome, dados|None, raridade, nota)
S=[]
# 1 Personagens
S.append(('personagens','Personagens',3,[('Herói e rostos das falas',[
  ('Herói (sem equipamento)',J('final/personagem.json'),'',''),
  ('Tork, o ferreiro',J('rostos/tork.json'),'','rosto 50×50'),
  ('Mestra Lume',m('f:lume'),'',''),
  ('Nina, a mercadora',m('f:nina'),'',''),
  ('Boneco do Destravar',m('d:boneco'),'','')]),
  ('Personagem vestido, com as 9 roupas',[(n,app(v),'','') for n,v in APP['herois'].items()])]))
# 2 Pets
gp=J('arsenal/gato-pelagens.json'); q=J('pets/p_quad.json'); dr=J('pets2/dragao.json'); p3=J('pets3/pets3.json'); p4=J('pets3/pets4.json')
G=[('Gatinho',[(n,d,'','') for n,d in gp.items()]+[('Carinha (barra)',J('gatinho-carinha.json'),'','')])]
for k in ('cao','raposa','lobo'): G.append((q[k]['nome'],[(n,d,'','') for n,d in q[k]['pel'].items()]))
G.append(('Dragãozinho',[(n,d,'','') for n,d in dr.items()]))
for k,n in (('coelho','Coelho'),('coruja','Coruja'),('tartaruga','Tartaruga'),('sapo','Sapinho do pântano'),('beija','Beija-flor')): G.append((n,[(a,d,'','') for a,d in p4[k].items()]))
G.append(('Esquilo',[(n,d,'','') for n,d in J('pets2/esquilo.json').items()]))
for k,n in (('golem','Golem de pedra'),('fenix','Fênix filhote'),('grifo','Grifo'),('cavalo','Cavalinho'),('unicornio','Unicórnio')): G.append((n,[(a,d,'','') for a,d in p3[k].items()]))
G.append(('Dormindo (Bichinho virtual)',[(n,app(v),'','') for n,v in APP['dormindo'].items()]))
S.append(('pets','Pets',2,G))
# 3 Itens
A={}
for f in ('arsenal/ars1.json','arsenal/ars2.json','arsenal/ars3.json'):
  for k,v in J(f).items(): A[k]=v
base=[('Coroa',J('final/coroa.json'),'',''),('Ampulheta',J('final/ampulheta.json'),'',''),('Arco',J('final/arco.json'),'','')]
S.append(('itens','Itens do Arsenal',3,[('Peças-base (da imagem de referência)',base),('Arsenal completo',[(v['nome'],v['d'],v.get('rar',''),'') for v in A.values()])]))
# 4 Moradias
ca=J('casas/casas.json'); rar={'Barraca de viajante':'Comum','Casinha':'Comum','Casa de pedra':'Raro','Torre do mago':'Épico','Castelinho':'Épico','Castelo':'Místico'}
S.append(('moradias','Moradias',2,[('As 6 casas',[(n,d,rar.get(n,''),'') for n,d in ca.items()]),('À noite, com luz nas janelas',[(n,app(v),'','') for n,v in APP['casas'].items()])]))
# 5 Cenário
S.append(('cenario','Cenário',2,[('Peças da cena',[('Árvore',J('final/arvore.json'),'',''),('Sol',J('final/sol.json'),'',''),('Casa enxaimel',J('final/casa1.json'),'',''),('Casa de telhado vermelho',J('final/casa2.json'),'','')]),
  ('Céu e nuvens',[('Lua',m('e:lua'),'','')]+[('Nuvem %d'%k,m('e:nuvem%d'%k),'','') for k in (1,2,3)]),
  ('Cenário nas 4 horas',[(n,app(cena(*APP['ceu'][k])),'','') for k,n in (('manha','Manhã'),('tarde','Tarde'),('noite','Noite'),('chuva','Chuva'))]),
  ('Pote da caixinha',[(n,app(v),'','') for n,v in APP['pote'].items()])]))
# 6 Campanha
reg=['Vila do Começo','Floresta da Rotina','Arena de Ferro','Mercado de Ouro','Pântano das Tentações','Torre do Saber','Jardim da Calma','Montanha da Disciplina','Castelo do Caos']
che=['Lobo da Preguiça','Ogro do Sofá','Goblin dos Juros','Serpente do Vício','Guardião do Esquecimento','Sombra da Ansiedade','Gigante da Desordem','Senhor do Caos']
S.append(('campanha','Campanha',2,[('Regiões do mapa',[(n,m('r:'+i),'','') for n,i in zip(reg,('vila','floresta','arena','mercado','pantano','torre','jardim','montanha','castelo'))]),('Chefões',[(n,m('x:'+i),'','') for n,i in zip(che,('lobo','ogro','goblin','serpente','guardiao','sombra','gigante','caos'))]),('Mapa',[(n,app(v),'','') for n,v in APP['mapa'].items()]+[('Cadeado',m('u:cadeado'),'','')])]))
# 7 Baús
bs=J('baus/baus.json'); rb={'Bronze':'Comum','Prata':'Raro','Dourado':'Épico','Cristal':'Místico'}
S.append(('baus','Baús',3,[('Fechado e aberto',[(k,d,rb[k.split()[0]],'') for k,d in bs.items()])]))
# 8 Barra
bar=['Jornada','Campanha','Arsenal','Baús','Ficha','Pet','Casa','Codex','Mini games','Loja']
bj=J('barra/barra.json')
S.append(('barra','Barra da Jornada',3,[('Botões (recortados da imagem da barra do Leonardo)',[(n,bj.get(n),'','') for n in bar]),('Carinha do pet (muda conforme o pet e a cor)',[(n,app(v),'','') for n,v in APP['carinhas'].items()])]))
# 9 Ícones pequenos
ic=['Moeda de ouro','Ficha','Cristal','Chama','Estrela','Coração','Bandeira (mapa)','Pote de moedas','Medalha de título','Troféu','Bigorna','Martelo']
ij=J('icones/icones.json')
S.append(('icones','Ícones pequenos',4,[('Recompensas e marcas',[(n,ij.get(n),'','') for n in ic])]))
# 10 Bichinho
ob=['Caminha','Caminha real','Janela','Bolinha','Pote de comida','Bandeira (castelo)','Tocha','Petisco','Banheira','Toalha','Sabonete','Chuveirinho','Espuma grande','Espuma média','Espuma pequena','Escova de dente','Patinho de borracha','Flores','Ratinho de brinquedo','Novelo','Tapete','Quadro','Lacinho','Chapéu','Cachecol','Casinha do pet','Escova']
oi=['cama','cama2','janela:manha','bola','tigela','estandarte','tocha','petisco','banheira','toalha','sabonete','chuveirinho','espuma1','espuma2','espuma3','dentes','patinho','flor','ratinho','novelo','tapete','quadro','laco','chapeu','cachecol','casinhaPet','escova']
qn={'cabana':'Barraca','casinha':'Casinha','pedra':'Casa de pedra','torre':'Torre do mago','castelinho':'Castelinho','castelo':'Castelo'}
S.append(('bichinho','Bichinho virtual',3,[('Objetos do quarto',[(n,m('o:'+i),'','') for n,i in zip(ob,oi)]),('Quarto conforme a casa',[(qn[k],app(pilha(*v,128)),'','') for k,v in APP['quartos'].items()])]))
# Móveis da sala (N2.23)
mv=[('Estante de livros','estante','Raro'),('Lareira de pedra','lareira','Épico'),('Quadro da montanha','quadro','Comum'),('Prateleira de troféus','trofeus','Épico'),('Armadura de pé','cavaleiro','Raro'),('Relógio de pé','relogio','Raro'),('Poltrona verde','poltrona','Raro'),('Planta','planta','Comum'),('Cama estrelada','cama','Raro'),('Tapete verde','tapete','Comum'),('Mesinha','mesinha','Comum'),('Lustre de velas','lustre','Épico')]
S.append(('moveis','Móveis da casa',2,[('Loja › Móveis',[(n,m('m:'+i),r,'') for n,i,r in mv])]))
# 11 Mini games
mi={'Peixe comum':'j:peixe:comum','Peixe raro':'j:peixe:raro','Peixe dourado':'j:peixe:dourado','Ícone do Sudoku':'j:sudoku','Ícone do Pulo nas nuvens':'j:pulo','Moeda do Pulo':'j:moeda','Mola do Pulo':'j:mola','Osso':'j:osso','Coxinha':'j:coxinha','Pedrinha':'j:pedrinha','Toca (atrás)':'j:toca','Toca (frente)':'j:tocaF','Ratinho':'j:rato','Ratinho com queijo':'j:ratoQ','Ratinho pego':'j:ratoP','Ouriço':'j:ourico','Ouriço bravo':'j:ouricoB','Cristal verde':'j:cristal1','Cristal verde aceso':'j:cristal1A','Cristal amarelo':'j:cristal2','Cristal amarelo aceso':'j:cristal2A','Cristal rosa':'j:cristal3','Cristal rosa aceso':'j:cristal3A','Cristal azul':'j:cristal4','Cristal azul aceso':'j:cristal4A','Rubi':'j:rubi','Safira':'j:safira','Esmeralda':'j:esmeralda','Topázio':'j:topazio','Ametista':'j:ametista'}
S.append(('minigames','Mini games e Fazer junto',3,[('Peças dos jogos',[(n,m(i),'','') for n,i in mi.items()]+[('Tronco da Corrida',m('j:tronco'),'',''),('Pedra da Corrida',m('j:pedra'),'','')]+[(n,app(v),'','') for n,v in APP['jogos'].items()]),('Fazer junto (Destravar)',[('Mesa',m('d:mesa'),'',''),('Livro',m('d:livro'),'',''),('Caneca',m('d:caneca'),'','')])]))

tot=sum(len(s) for _,_,_,g in S for _,s in g); feito=sum(1 for _,_,_,g in S for _,s in g for x in s if x[1] is not None)
def slot(n,d,r,note,z):
  e=html.escape
  if d is None:
    return f'<div class="slot vazio"><div class="art"><span>a fazer</span></div><b>{e(n)}</b><i>{e(note) or "&nbsp;"}</i></div>'
  if 'img' in d:
    w,h=d['img'].size; b=io.BytesIO(); d['img'].quantize(256).save(b,'PNG',optimize=True); src='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(); z=1 if w>120 else z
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
<meta name="claude:search" content="Catálogo com todas as artes em pixel art de um jogo de RPG: personagem vestido, pets e suas cores, itens, casas, cenário, mapa, chefões, baús, ícones e objetos. Cada peça aparece num cartão com nome e tamanho, sobre fundo escuro, com um menu de seções no topo. Também chamado de galeria ou folha de sprites.">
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
<div class="bar"><i style="width:{round(100*feito/tot)}%"></i></div><p><b>{feito} de {tot}</b> peças prontas, todas no app (última troca na versão 0.366.0). Tracejado = a fazer.</p>
<div class="leg"><span style="--c:#a1a1aa">Comum</span><span style="--c:#60a5fa">Raro</span><span style="--c:#c084fc">Épico</span><span style="--c:#fde047">Místico</span></div></header>
<nav>{nav}</nav><main>{''.join(s for *_,s in secs)}</main></body></html>'''
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'index.html'); open(out,'w').write(H); print(feito,'de',tot,'->',out,len(H)//1024,'KB')
