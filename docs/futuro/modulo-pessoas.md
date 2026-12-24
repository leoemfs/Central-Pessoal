# Pessoas (N17)

> **Situação: aprovado (15/12).** N17.1 pronto na v0.225.0. Prévia simples aprovada: https://claude.ai/artifact/EbWsHVtW1BJdVmfAkwvecp
>
> **Feito na N17.5a (v0.231.0):** Busca acha pessoas (abre a ficha); Jornada dá **15 XP · 8 ouro** por dia com Vi hoje e **10 XP · 5 ouro** por dia com Falei hoje (uma vez por dia, não por pessoa) e a missão da semana "Encontrar uma pessoa da lista" (+20 XP, sem punição). 
> **Feito na N17.5b (v0.232.0):** Diário com "Com quem foi o dia" (fichas das pessoas; `people` no registro, com padrão em `fixJournal`); widget "Faz tempo que não vê" no Início (até 3: quem passou do prazo e, sem prazo, quem está há 30 dias ou mais sem contato; Vi hoje; some no Dia livre; visita marcada ou contato hoje fica fora); em "Avisos e widgets" o aviso de contato e o widget viraram um item só ("Faz tempo que não vê", começa como Os dois); Humor: os nomes da lista entram no grupo Pessoas de "Todas as opções". **N17.5 completo.**

> **Feito na N17.7 (v0.249.0):** botão Pessoas no compromisso (lista com busca, Pessoa nova), nomes no cartão da Agenda, "Próximos com <nome>" no perfil, pergunta "Você viu…?" no sino (1 a 2 dias depois; Vi marca o dia do compromisso; Não fui tira o aviso), Local com link do Google Maps e Ver no mapa. Campo `people` no compromisso (padrão `[]` em `fixEvent`). Visitas marcadas entram com a pessoa.
> **Feito na N17.1:** lista com fichas de grupo, cartão do próximo aniversário, ficha da pessoa (Ligar, Mensagem pelo WhatsApp, Vi hoje), telas **Aniversários** e **Visitas** (só a lista e o Vi hoje; avisos e intervalo ficam para N17.2 e N17.3), guia "Como usar Pessoas". Ainda sem Busca, Diário e Jornada.
> **Feito na N17.2 (v0.227.0):** aniversários na Agenda (este ano e o próximo, renovados sozinhos; ficha "Pessoas"), aviso no sino 3 dias antes e no dia (chaves separadas; o compromisso da Agenda não repete o aviso), widget "Próximo aniversário" (o próximo e quem mais faz em 7 dias). Em "Avisos e widgets", Aniversários começa como **Os dois**. O "X dias antes" ficou fixo em 3 (dá para virar escolha depois).
> **Feito na N17.3 (v0.228.0):** intervalo por pessoa (sem lembrete · toda semana · 15 dias · todo mês · 3 meses; começa sem lembrete), **Vi hoje** e **Falei hoje** (na tela Visitas, Vi e Falei), aviso leve no sino ("Vó Maria: faz 5 semanas sem contato", com **Falei hoje**; o nome vem primeiro para não sumir no corte; sem contato, conta do dia em que a pessoa entrou), visita marcada (dia e hora) vira compromisso na Agenda e segura o aviso. **Decisão:** o aviso de contato ficou só aviso (fora de "Avisos e widgets"; "Sem lembrete" desliga por pessoa); o widget "Faz tempo que não vê" fica para depois, se o Leonardo quiser. "Visita" no menu do + também ficou para depois (marca-se na ficha da pessoa).
> **Tamanho:** G, dividido em partes. Cada parte é uma sessão de construção, só depois de aprovada.

**O pedido (Leonardo, 15/12):** "Quem são as pessoas importantes pra você? Anote o nome delas e o que são pra você. Criar lembretes de visita e aniversário. Lembrar o usuário de que, apesar do controle, existe vida fora do celular. Quero que a Central também o aproxime do que mais importa: as pessoas."

## Onde se encaixa
**Módulo próprio, "Pessoas"** (recomendado). Por quê:
- **Você** é sobre a própria pessoa (perfil, metas); misturar outras pessoas ali confunde.
- **Agenda** só mostra datas; ela **recebe** os aniversários e visitas, mas não guarda quem é a pessoa.
- **Diário** guarda o que aconteceu; ele pode **citar** pessoas, mas não é o lugar delas.
- Um módulo próprio deixa o assunto com o peso que ele merece: é o único módulo que aponta **para fora do celular**.

**Afeta** (pelo Mapa dos módulos): Agenda (aniversários e visitas entram sozinhos, como Saúde e Carreira), Início (widget), sino (avisos), Diário (marcar com quem foi o dia), Humor (grupo "Pessoas" do M46), Jornada (missões), Revisão semanal, Busca, backup (`normalize()`).

## Partes
| Parte | O que faz | Tam. |
|---|---|---|
| **N17.1 Pessoas** | Lista de pessoas: nome, **o que ela é para você** (mãe, melhor amigo, avó…; fichas de escolha com "criar nova"), foto ou emoji, aniversário (dia e mês; ano opcional, para a idade), **uma frase livre** ("por que ela importa"), telefone (botão para ligar ou mandar mensagem). Grupos simples: Família · Amigos · Trabalho · Outros (fichas de filtro com contagem). | M |
| **N17.2 Aniversários** | Próximos aniversários no topo; aviso no sino no dia e X dias antes (padrão: 3 dias); entram sozinhos na Agenda **todo ano** (sem depender do M5). Widget "Próximo aniversário". | M |
| **N17.3 Visitas e contato** | Para cada pessoa, **de quanto em quanto tempo** quer ver ou falar (toda semana, a cada 15 dias, todo mês, a cada 3 meses, sem lembrete). Botão "Vi hoje" / "Falei hoje" (um toque). Quando passa do prazo: aviso leve ("Faz 5 semanas que você não vê a vó Maria"). Visita marcada vira compromisso na Agenda. | M |
| **N17.4 Vida fora do celular** | Toques leves, nunca cobrança: (a) frase no Início de vez em quando ("O melhor do dia pode estar fora da tela"); (b) no fim de uma sessão longa no app, convite para mandar mensagem a alguém da lista; (c) na Revisão semanal, "Com quem você esteve esta semana?". Respeita o **Dia livre** (DiaLivre) e o **N14 Toques do dia**. **Feito na v0.230.0:** frase 1 dia a cada 3 (× dispensa por hoje); convite depois de 20 min seguidos no app, uma vez por dia, como Toque do dia "Mandar mensagem a alguém" (fora do máximo por dia, senão nunca caberia com sono, água e Diário); Revisão com quem você viu ou falou na semana. | P |

| **N17.5 Ligações** (aprovado 15/12) | **a)** Busca acha pessoas; Jornada: XP de "Vi alguém querido" e "Falei com alguém" + missão da semana "Encontrar uma pessoa da lista" (nada de punição). **b)** Diário: marcar com quem foi o dia; widget "Faz tempo que não vê" (com Vi hoje); Humor: grupo Pessoas. Fica para depois: "Visita" no +, escolher os dias antes do aniversário; importar contatos com o app Android (N4). | M + M |

## Ligações
- **Jornada (feito, N17.5a):** ações "Vi alguém querido" e "Falei com alguém" dão XP; missão da semana "Encontrar uma pessoa da lista". Nada de punição por não ver.
- **Widgets:** "Próximo aniversário" e "Faz tempo que não vê" (com botão "Vi hoje").
- **Avisos:** aniversário (dia e antes), contato atrasado. Entram em Configurações › Avisos e widgets.
- **Barra e subabas:** casa do módulo no meio; ferramentas: **Aniversários** e **Visitas**. + cria pessoa, visita, e **Categorias** (o que ela é para você) por último.
- **Outros módulos:** Agenda (cópias automáticas), Diário (marcar pessoas no registro), Humor (grupo Pessoas), Revisão semanal, Busca.
- **Design:** prévia antes de construir (perguntar se simples ou navegável).

## Cuidados
- Dados só no aparelho (como o resto do app); telefone e foto são opcionais.
- Tom sempre carinhoso, nunca de "meta atrasada": o objetivo é aproximar, não cobrar.
- Ao construir, seguir `docs/padrao-do-app.md` e incluir o guia "Como usar".

## Perguntas para o Leonardo (antes de especificar de vez)
1. ~~Nome do módulo~~ **Decidido (15/12): Pessoas** (pode mudar depois).
2. ~~Contatos~~ **Decidido (15/12): à mão por enquanto**; importar do celular fica para o app Android (N4).

## N17.6 Perfil da pessoa (feito, v0.242.0)
- Pedido (15/12): ao tocar na pessoa, não abrir direto a edição. Prévia simples aprovada: https://claude.ai/artifact/Dv47shheYEA55tgszcCkz3
- Tocar abre um **perfil** (ver e agir): inicial, o que é para você e grupo, aniversário e contato, Ligar · Mensagem · Vi hoje · Falei hoje; cartões **O que significa pra você**, **Contato** e **Fotos juntos** (era *Em breve*; feito na v0.339.0).
- **Editar** fica no topo da ficha (ao lado do ✕); Salvar volta ao perfil. Pessoa nova abre direto no formulário.
- "Por que importa" virou **"O que significa pra você"** (mesmo campo `why`, agora até 1000 letras).
- **Fotos juntos (feito, v0.339.0):** são as fotos dos registros do **Diário** em que a pessoa foi marcada em **Com quem foi o dia** (`photosWith` em `pessoas.ts`), da mais nova para a mais antiga; 6 na ficha e o resto em tela cheia. Nada novo é guardado, então o backup não cresce. Com o Diário guardado ou trancado pelo PIN, o cartão não aparece.

## N17.7 Compromisso com pessoas (anotado 15/12)

Pedido: "meu primo vai apresentar o TCC dele essa semana; gostaria de poder cadastrar compromisso que envolvesse pessoas". Proposta: botão **Pessoas** que abre a lista para marcar (várias, com busca e Pessoa nova; revisto 15/12) no compromisso da Agenda; nomes no cartão do compromisso; **Próximos com ela** no perfil da pessoa; depois do dia, pergunta leve "Você viu Fulano?" que vira Vi hoje (nunca automático). Campo novo `people: string[]` no compromisso, padrão `[]` em `normalize()`. Tamanho M. Também: campo Local com **Ver no mapa** (texto ou link do Google Maps; abre o link ou busca o texto no Maps; link curto não revela o nome do lugar, fica "Link do Google Maps"). Sem busca de lugares dentro do app.

## N17.8 Endereço (feito, v0.303.0)
- Pedido (23/12): poder anotar o endereço da pessoa. Campo `address` (padrão `''` em `normalizePeople`), texto livre ou link do Google Maps; **Ver no mapa** no cartão Contato (mesma `mapUrl` do compromisso); a Busca acha por ele.
- Ideia para depois (não aprovada): visita marcada levar o endereço para o Local do compromisso.
