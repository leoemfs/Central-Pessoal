# Junta as artes finais do padrão novo (N2.19) em src/jornada/arteData.ts e arteHeroi.ts, os arquivos que o app lê.
# Rodar nesta pasta: python3 exportar.py (depois de rodar heroi/heroi.py e mundo/mundo.py, se mudaram).
import json,os
KEYS='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-/:;<=>?@[]^_{|}~'
j=lambda f: json.load(open(f))
def trim(g):
    ys=[y for y,r in enumerate(g) if any(r)]; n=len(g[0]); xs=[x for x in range(n) if any(r[x] for r in g)]
    return [r[min(xs):max(xs)+1] for r in g[min(ys):max(ys)+1]]
def cells(d):
    w=max(len(r) for r in d['rows'])
    return [[d['pal'].get(r[x]) if x<len(r) and r[x]!='.' else None for x in range(w)] for r in d['rows']]
def rle(g):
    s='.'+KEYS; inv={}; out=''; flat=[c for r in g for c in r]; i=0; cols=[]
    while i<len(flat):
        k=i
        while k<len(flat) and flat[k]==flat[i]: k+=1
        c=flat[i]
        if c is None: ch='.'
        else:
            if c not in inv: inv[c]=KEYS[len(inv)]; cols.append(c)
            ch=inv[c]
        n=k-i; out+=ch+(str(n) if n>1 else ''); i=k
    return out,cols
shapes={}; order=[]; sprites={}
def add(name,g,do_trim=True,letters=False):
    if do_trim: g=trim(g)
    data,cols=rle(g); key=(len(g[0]),data)
    if key not in shapes: shapes[key]=len(order); order.append(key)
    sprites[name]=(shapes[key],' '.join(c if letters else c.lstrip('#') for c in cols))
# itens
IT={'aprendiz':('ars1','tunica-aprendiz'),'gibao':('ars1','gibao-couro'),'malha':('ars1','cota-malha'),'manto':('ars1','manto-arcano'),'placas':('ars1','armadura-placas'),'cristal':('ars1','armadura-cristal'),'mantoFloresta':('ars1','manto-floresta'),'armaduraMontanha':('ars1','armadura-montanha'),'armaduraArena':('ars1','armadura-arena'),
'sapatos':('ars1','sapatos-simples'),'couro':('ars1','botas-couro'),'ferro':('ars1','botas-ferro'),'aladas':('ars1','botas-aladas'),'botasPantano':('ars1','botas-pantano'),
'capuz':('ars2','capuz-couro'),'elmo':('ars2','elmo-ferro'),'chapeu':('ars2','chapeu-mago'),'coroa':('ars2','coroa-cristal'),'madeira':('ars2','espada-madeira'),'espada':('ars2','espada-ferro'),'rubi':('ars2','lamina-rubi'),'aurora':('ars2','espada-aurora'),'laminaOrdem':('ars2','lamina-ordem'),'galho':('ars2','cajado-galho'),'cajado':('ars2','cajado-cristal'),'estelar':('ars2','cajado-estelar'),'cajadoSaber':('ars2','cajado-saber'),'arcoCurto':('ars2','arco-curto'),'arcoLongo':('ars2','arco-teixo'),'arcoElfico':('ars2','arco-elfico'),'arcoVento':('ars2','arco-vento'),
'anelFerro':('ars3','anel-ferro'),'anelFoco':('ars3','anel-foco'),'anelAurora':('ars3','anel-aurora'),'bracelete':('ars3','bracelete-tita'),'braceleteMercador':('ars3','bracelete-mercador'),'gota':('ars3','amuleto-gota'),'coracao':('ars3','coracao-cristal'),'perola':('ars3','colar-perola'),'denteLobo':('ars3','colar-lobo'),'pena':('ars3','pena-vento'),'penaFenix':('ars3','pena-fenix'),'grimorio':('ars3','grimorio'),'grimorioEstrelas':('ars3','grimorio-estrelas'),'lanterna':('ars3','lanterna-sabedoria'),'lanternaCalma':('ars3','lanterna-calma'),'ampulheta':('ars3','ampulheta'),'olho':('ars3','olho-oraculo'),'polar':('ars3','estrela-polar')}
A={k:j('arsenal/%s.json'%k) for k in('ars1','ars2','ars3')}
for i,(f,n) in IT.items(): add('i:'+i,cells(A[f][n]['d']),False)
# pets (pelagem = id do app)
p3={**j('pets3/pets3.json'),**j('pets3/pets4.json')}; qu=j('pets/p_quad.json')
PV={'gato':('gato',{'cinza':'Cinza','laranja':'Laranja','preto':'Preto','branco':'Branco','siames':'Siamês','galaxia':'Galáctico'})}
json_ids=j('pelagens.json')   # {pet: {variante: nome}} tirado de src/jornada/px.ts
src={'gato':j('arsenal/gato-pelagens.json'),'esquilo':j('pets2/esquilo.json'),'dragao':j('pets2/dragao.json'),'beijaflor':p3['beija'],'sapinho':p3['sapo']}
for k in ('golem','fenix','grifo','cavalo','unicornio','coelho','coruja','tartaruga'): src[k]=p3[k]
for k in ('cao','raposa','lobo'): src[k]=qu[k]['pel']
falta=[]
for pet,vs in json_ids.items():
    for vid,nome in vs.items():
        d=src[pet].get(nome)
        if d is None: falta.append((pet,vid,nome,list(src[pet]))); continue
        d=d if 'rows' in d else d['d']
        add('p:%s:%s'%(pet,vid),cells(d))
if falta: print('FALTA',falta)
C=j('casas/casas.json')
for i,n in {'cabana':'Barraca de viajante','casinha':'Casinha','pedra':'Casa de pedra','torre':'Torre do mago','castelinho':'Castelinho','castelo':'Castelo'}.items(): add('c:'+i,cells(C[n]))
B=j('baus/baus.json')
for i,n in {'bronze':'Bronze','prata':'Prata','dourado':'Dourado','cristal':'Cristal'}.items(): add('b:'+i,cells(B[n+' fechado']),False); add('b:'+i+':a',cells(B[n+' aberto']),False)
N=j('barra/barra.json')
for i,n in {'inicio':'Jornada','campanha':'Campanha','arsenal':'Arsenal','baus':'Baús','ficha':'Ficha','casa':'Casa','codex':'Codex','jogos':'Mini games','loja':'Loja'}.items(): add('n:'+i,cells(N[n]))
S=j('icones/icones.json')
for i,n in {'moeda':'Moeda de ouro','ficha':'Ficha','cristal':'Cristal','chama':'Chama','estrela':'Estrela','coracao':'Coração','bandeira':'Bandeira (mapa)','pote':'Pote de moedas','medalha':'Medalha de título','trofeu':'Troféu'}.items(): add('s:'+i,cells(S[n]))
add('e:arvore',cells(j('final/arvore.json'))); add('e:sol',cells(j('final/sol.json')))
if os.path.exists('mundo/mundo.json'):
    for k,d in j('mundo/mundo.json').items(): add(k,cells(d))
def grava(arquivo,titulo,extra=()):
    out=['/**',' * '+titulo+' Gerado por `docs/futuro/pixel-art-nova/v3/exportar.py`: não editar à mão.',
    ' * SHAPES: [largura, desenho]; cada letra é uma cor da lista da peça ("." = vazio) e o número é quantas vezes se repete.',' * SPRITES: [desenho, cores]. Peças com o mesmo desenho dividem a mesma forma.',' */',
    'export const SHAPES: [number, string][] = [']
    out+=["  [%d, '%s'],"%(w,d) for w,d in order]+['];','export const SPRITES: Record<string, [number, string]> = {']
    out+=["  '%s': [%d, '%s'],"%(k,s,p) for k,(s,p) in sprites.items()]+['};']+list(extra)+['']
    open('../../../../src/jornada/'+arquivo,'w').write('\n'.join(out))
    print(arquivo,len(sprites),'peças',len(order),'formas',sum(len(d) for _,d in order)//1024,'KB')
grava('arteData.ts','Artes da Jornada no padrão novo (N2.19).')
# O personagem fica à parte: é a única arte que o Início carrega.
shapes={}; order=[]; sprites={}
h=j('heroi/heroi.json'); pos={}
for k,l in h['layers'].items(): add('h:'+k,l['g'],False,True); pos[k]=[l['x'],l['y']]
grava('arteHeroi.ts','Camadas do personagem no padrão novo (N2.19).',["/** Tamanho do quadro e onde cada camada entra nele. */","export const HEROI_W = %d;"%h['w'],"export const HEROI_H = %d;"%h['h'],'export const HEROI_POS: Record<string, [number, number]> = {']+["  '%s': [%d, %d],"%(k,a,b) for k,(a,b) in pos.items()]+['};'])
