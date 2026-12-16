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
- **Parte 1** (só dados do Diário): Marco, Neste dia (mudar de lugar), Lembrança boa. Regras puras com teste.
- **Parte 2**: Aniversários + datas especiais (campo novo com padrão em `normalize()`), Conquistas (Evolução, Estudos).

## Ligações
- **Jornada:** marco pode dar recompensa simbólica (a decidir na parte 1).
- **Widgets/avisos:** aniversário chegando pode virar aviso no sino (pede ação: mandar parabéns) — conferir na parte 2.
- **Barra:** Memórias já é o 3º espaço do Diário.
- **Outros módulos:** Pessoas (aniversários), Evolução (metas), Estudos (cursos), Busca.
- **Guia "Como usar Diário"**: trocar o texto "Memórias (em breve)" e o passo do Neste dia.
