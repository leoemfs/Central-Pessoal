# M69 · Memórias no Diário

Pedido (16/12, Leonardo): "neste dia pode ir para memórias em diário"; "algo simbólico, lembretes de aniversário, coisas legais".
Prévia simples aprovada em 16/12 (imagem na conversa). Tamanho **G**, em **2 partes**, uma sessão nova cada.

## Tela
Diário › **Memórias** (3º espaço da barra do Diário; hoje mostra "Em breve", `MemoriasPage` em `src/modules/Evolucao.tsx`). Cartões, de cima para baixo:

1. **Marco** (cartão de destaque, verde): 1 mês de Diário, 100 registros, 1 ano de app etc. Mostra quantos dias escritos e o primeiro registro ("Ler o primeiro registro"). Só aparece quando há marco.
2. **Neste dia**: o cartão que hoje está no feed do Diário (1 mês, 6 meses, 1 ano) **sai do feed** e vem para cá.
3. **Aniversários chegando**: aniversários de Pessoas (`birthday`) nos próximos dias ("amanhã", "em 3 dias"), com idade; mais **datas especiais** (campo novo, ex.: "1 ano de namoro"). "Ver Pessoas".
4. **Uma lembrança boa**: sorteia um registro de dia Ótimo; "Outra" sorteia de novo.
5. **Conquistas guardadas**: metas concluídas, recorde de dias seguidos, cursos terminados, dias ótimos no mês. "Ver todas".

## Partes
- **Parte 1** (só dados do Diário): Marco, Neste dia (mudar de lugar), Lembrança boa. Regras puras com teste. **Feita na v0.251.0** (`src/memorias.ts`, `src/modules/Memorias.tsx`). Decisões: marco = o mais recente alcançado nos últimos 30 dias (tempo: 1, 6, 12, 24… meses desde o 1º registro; quantidade: 10, 50, 100, 250, 500, 1000); lembrança = registros de dias com humor Ótimo (5), sem hoje; "Fechar por hoje" do Neste dia saiu (não faz sentido numa tela própria).
- **Parte 2**: Aniversários + datas especiais (campo novo com padrão em `normalize()`), Conquistas (Evolução, Estudos). **Feita na v0.253.0.** Decisões: datas especiais moram em Memórias (`specialDates`: nome, dia, pessoa opcional), lembradas todo ano nos 30 dias antes, com quantos anos faz (data ainda por vir aparece no próprio dia); o cartão se chama "Aniversários chegando" e aparece quando há aniversário cadastrado ou data especial; + de Memórias = Escrever no Diário · Data especial; ⋮ › Datas especiais lista todas; Busca acha as datas. Conquistas: metas concluídas (com objetivos grandes), recorde de dias seguidos no Diário (a partir de 2), **ciclos** de estudo terminados (é o que "termina" em Estudos) e dias Ótimos do mês no Humor.

## Ligações
- **Jornada:** decidido na parte 1: marco **sem recompensa** por enquanto (só simbólico); dá para ligar depois.
- **Widgets/avisos:** aniversário já tinha aviso no sino (N17.2, no dia e 3 dias antes). Data especial ficou **sem aviso** por enquanto (ideia para depois).
- **Barra:** Memórias já é o 3º espaço do Diário.
- **Outros módulos:** Pessoas (aniversários), Evolução (metas), Estudos (cursos), Busca.
- **Guia "Como usar Diário"**: passo Memórias atualizado nas duas partes.
