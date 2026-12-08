# Yoga no Núcleo › Corpo (M57)

> Situação: **pronto (v0.198.0, 08/12)**. Tamanho **M**.
> **Como ficou:** cartão Yoga na aba Corpo (não virou tela própria); aula abre numa folha com a lista de posturas e "Começar aula"; vídeo guardado em `exerciseVideos` com a chave `yoga:<postura>` (sem campo novo); Jornada recompensa pelo hábito ligado, como as outras práticas.
> **Afeta:** Núcleo (Corpo, Histórico, Progresso, hábito ligado), Início, Revisão, Humor, Jornada.

## Decidido
- **Começa do zero** (07/12): "Yoga para começar" é a primeira aula e fica em destaque; posturas no nível iniciante, com apoio (joelhos no chão, mãos na parede) quando precisar.

## 1. Aulas guiadas
- Funcionam **iguais aos alongamentos guiados**: uma postura por vez, com **boneco animado** (`src/bonecos.ts`), como fazer, **dica de respiração**, tempo e **sino** na troca.
- Botões **Voltar · Pausar · Pular**.

| Aula | Duração |
|---|---|
| Yoga para começar | 10 min |
| Bom dia | 8 min |
| Costas leves | 10 min |
| Antes de dormir | 10 min |
| Força e equilíbrio | 15 min |

## 2. Posturas (cerca de 15)
Montanha, saudação para cima, inclinação à frente, cachorro olhando para baixo, cobra, criança, gato e vaca, guerreiro 1, guerreiro 2, triângulo, árvore, ponte, borboleta, torção deitada, relaxamento final.
- **Já têm boneco:** criança, gato e vaca, ponte e torção. As outras precisam de boneco novo.
- **Link de vídeo opcional** em cada postura, como no Treino em casa (M21).

## 3. Registro
- Tipo novo de prática **"yoga"**: aparece no **Histórico**, no **Progresso**, no **autocuidado da semana** (Revisão) e pode ser o **hábito ligado**.
- Ligações a combinar na especificação: Início (atalho/cartão), Humor (como se sentiu depois) e Jornada (recompensa, como as outras práticas).
- Dados novos passam por `normalize()` em `src/data.ts`.

## Prévia visual (07/12)
https://claude.ai/artifact/RkWLbRBCwQuwzYvnZ8ef4r : 4 telas.
1. **Corpo › Yoga:** cartão "Comece por aqui" (Yoga para começar), meta da semana (1 de 3 aulas), as outras 4 aulas (Força e equilíbrio sugerida depois de 2 semanas) e a grade com as 15 posturas.
2. **Aula:** duração, número de posturas, nível, aviso de apoio e a lista: Montanha 1:00, Saudação para cima 0:45, Inclinação à frente 0:45, Gato e vaca 1:00, Cachorro olhando para baixo 0:45, Criança 1:00, Cobra baixa 0:45, Ponte 0:45, Torção deitada 1:00, Relaxamento final 2:00 (cerca de 10 min).
3. **Aula guiada:** boneco grande animado, tempo, como fazer, respiração, **apoio** para iniciante, "Ver vídeo", Voltar · Pausar · Pular.
4. **Fim:** "Como você está agora?" (vai para o Humor), hábito Yoga marcado, autocuidado da semana e XP da Jornada.
- Os bonecos novos (montanha, saudação, inclinação, cachorro, cobra, guerreiro 1 e 2, triângulo, árvore, borboleta, relaxamento) foram desenhados no mesmo formato de `src/bonecos.ts` (posições A e B) e podem ir para o app quando o item for construído.
