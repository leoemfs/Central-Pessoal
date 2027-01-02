# Barra fixa e menos telas: roteiro das 6 sessões (03/01)

Pedido do Leonardo em 01/01: executar **todos os pacotes sem pedir confirmação**, com um branch em cima do outro, para ele só mesclar os PRs, um por um, quando puder. Ele estará fora: **não faça perguntas nem espere resposta**; decida pela recomendação e conte no fim. Este roteiro vale, só para estes 6 pacotes, no lugar da pergunta da % de uso, da prévia e de esperar o merge.

| Pacote | Branch | Parte de | Conteúdo |
|---|---|---|---|
| A | `claude/barra-fixa-a` | `main` | Barra Fixa (opção, desligada), peças do topo, Agenda |
| B | `claude/barra-fixa-b` | branch A | Finanças e Diário |
| C | `claude/barra-fixa-c` | branch B | Corpo e mente |
| D | `claude/barra-fixa-d` | branch C | Notas e Evolução |
| E | `claude/barra-fixa-e` | branch D | Estudos |
| F | `claude/barra-fixa-f` | branch E | Pessoas, Carreira, Eventos, Crescer, Destravar; tutorial, montagem e guias; a Fixa vira padrão **só de quem começa** |

Especificação: [barra-fixa.md](barra-fixa.md), [menos-telas.md](menos-telas.md) e [menos-telas-mapa.md](menos-telas-mapa.md) (o mapa vale mais). Prévia aprovada, só como referência: https://claude.ai/artifact/UEaXCabwNETwHh7WVckJB6

## Antes de começar (B a F)
1. `git fetch origin`. O pacote anterior está pronto quando existe **PR aberto ou mesclado** do branch dele para `main`, sem "INCOMPLETO" no título.
2. Não está pronto: não construa. Agende você mesmo uma nova tentativa nesta sessão para dali a 60 minutos e encerre a vez.
3. Na 4ª tentativa sem ficar pronto, veja se o branch anterior recebeu commit na última hora. Se recebeu, continue esperando. Se não, termine primeiro o que falta **no branch anterior** (a Central diz onde parou), abra ou complete o PR dele e só depois faça o seu. Se o anterior nem começou, pare e avise.
4. Pronto: crie o seu branch a partir do branch anterior e junte `origin/main`. Nunca parta do `main` sem o trabalho anterior.

## Decisões (sugestões adotadas; fáceis de desfazer)
Tracinho na barra e dica na primeira vez ("Puxe para cima para ver todos os módulos") · na Fixa, tocar num módulo abre na 1ª aba · mês no título quando o topo recolhe ("Agenda · Jan") · **na Dinâmica, tudo segue como hoje**, com as telas separadas.

## Ordem do topo (regra do Leonardo, sem exceção)
**Abas → data (mês ou semana, quando a tela tem) → telas de dentro.** Rolou: somem abas e data, ficam as telas de dentro. Voltou: abas, data, telas de dentro. Nenhuma data abaixo das telas de dentro, nem em Cartões, Ciclos › Semana ou Progresso. As fichas de filtro vêm depois, junto da lista.

## Cuidados
- Quem já usa o app continua na Dinâmica; campo novo com valor padrão em `normalize()`.
- Efeitos atuais (Vidro, mola da pílula, abrir do cartão), endereços antigos e PIN por módulo continuam funcionando.
- Módulo ainda não convertido, na Fixa, mostra os atalhos no ⋮.
- Cada PR precisa funcionar sozinho: o Leonardo pode mesclar um e demorar dias para o próximo.
- Nada fora do pacote.

## Terminar
1. Testes do que mudou, `npm run build`, teste no celular (Pixel 7) nas telas mudadas, nas duas barras.
2. Versão seguinte à do pacote anterior, `src/novidades.ts`, README, Central (Feito) e documentos.
3. Push e **um PR para `main`** com título «Barra fixa X de 6 (pacote L): …». No alto do texto: "Mesclar na ordem, depois do pacote anterior (link)", com **Create a merge commit** (não squash). Até o anterior ser mesclado, o PR mostra também as mudanças dele; é esperado.
4. Confira os testes do GitHub no PR e corrija o que falhar.
5. **Não mescle nada**, nem PR de documentação: os registros vão no mesmo PR do pacote. Sem force push nem rebase.
6. Travou ou o uso está acabando: envie o que houver, anote na Central onde parou e, se abrir PR, ponha INCOMPLETO no título.
7. Resposta final curta: o que mudou, como testar, escolhas feitas e o link do PR. **Não comece o pacote seguinte**: ele tem sessão própria.

## Como converter um módulo (peças prontas desde o pacote A, v0.409.0)
1. **Abas:** acrescente o módulo em `ABAS` (`src/barraFixa.ts`), cada aba com o endereço dela. Tudo o que começa com esse endereço conta como a própria aba (`abaDaRota`) e **fica fora da trilha do voltar**. Módulo com telas que são **nível** (lista aberta, Estudos › notebook, Caixinhas › Desafio) precisa antes ensinar `abaDaRota` a devolver `null` para elas.
   Atenção: o `App.tsx` chama `abaDaRota(section.path)` só com a tela, sem o resto do endereço. Aba com endereço de dentro (`financas/caixinhas`) precisa passar também o `route.sub`.
2. **Um componente para o módulo todo** (modelo: `src/modules/AgendaFixa.tsx`), registrado em `MODULOS_FIXOS` no `App.tsx`. Ele mostra o `<Topo>` e, embaixo, a tela da aba. Estado que vale para todas as abas (o mês) mora nele.
3. **As telas de hoje** recebem uma propriedade (na Agenda, `mes`) que tira o `PageHeader` delas. Sem a propriedade, são a Dinâmica: não mudam.
4. **Telas de dentro:** `dentro` na lista de `abas` do `<Topo>`, com `tela` e `irPara(aba, tela)`. Data (mês ou semana) que só uma tela de dentro tem também vai em `mes` do `<Topo>`, nunca na tela: a linha abre com animação entre as abas e as telas de dentro. Deslizar, recolher e lembrar a altura vêm prontos. A Agenda não usa; foram testadas só num ensaio.
5. **Trocar o mês:** chame `voltaAoAlto()`. Mês no título: `mesCurto={mesNoTitulo(mes)}`. Fichas de filtro ficam na tela, fora do topo.
6. Atualize a frase da opção em `Ajustes.tsx` ("por enquanto só na Agenda") e confira "Como usar" do módulo.
