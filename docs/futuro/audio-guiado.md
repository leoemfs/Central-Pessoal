# Áudio guiado nas práticas (M58)

> Situação: **parte 1 feita (v0.197.0, 08/12)**. Voz no Yoga entra com o M57 (parte 2). Tamanho **M**.
> Pedido do Leonardo: "tem como adicionar áudio a essas práticas? Em meditação guiada, treino em casa?"
> **Afeta:** Núcleo (Meditação, Respiração, Alongamentos, Treino em casa, Yoga do M57), Configurações.

## Feito (v0.197.0)
- `src/voz.ts`: modos (`voz` · `sino` · `silencio`) e os textos falados; teste em `src/voz.test.ts`.
- `src/modules/Praticas.tsx`: `say()` usa a voz pt-BR do celular (velocidade 0,95) e para de falar ao sair. O botão do topo (alto-falante) troca o modo **só daquela prática**.
- Configurações › Ajustes dos módulos › **Som das práticas** (`settings.practiceSound`, padrão Sino e voz). O antigo liga/desliga do sino (guardado só no aparelho) foi substituído por este ajuste.
- Treino de academia (Treino A/B/C) continua só com sino.
- Ainda não feito: volume, velocidade e escolha de voz em Configurações (fica junto com voz masculina ou feminina).

## Recomendação: voz do próprio celular
O app usa a **voz do celular** (a mesma do Google no Android), em português. É grátis, não precisa de arquivos de áudio e, na maioria dos aparelhos, funciona sem internet.

| Prática | O que a voz fala |
|---|---|
| Meditação guiada | As frases de cada etapa ("Feche os olhos… solte os ombros…"), com pausas. |
| Respiração | "Inspire… segure… expire", no ritmo da bolinha. |
| Alongamentos e Yoga | O nome da postura, o "como fazer" e a respiração; "Troque de lado"; "Faltam 10 segundos". |
| Treino em casa | O exercício e as repetições ("Agachamento, 12 vezes"); "Descanso de 30 segundos"; "Próximo: flexão". |

- **Liga/desliga** dentro da prática (ícone de alto-falante no topo) e um padrão em Configurações: **Sino e voz · Só sino · Silêncio**.
- Volume, velocidade da fala e escolha da voz (quando o celular tiver mais de uma).
- Toca com a tela apagada? **Não garantido** no navegador: o certo é deixar a tela acesa durante a prática (já é assim). Com o app Android (N4), dá para ir mais longe.

## Mais adiante (pedido em 07/12)
- Em Configurações, escolher **voz masculina ou feminina**. Atenção: o celular não diz qual voz é masculina ou feminina; o app reconhece pelo nome da voz (lista conhecida das vozes do Google, Samsung e iPhone) e, se o aparelho só tiver uma voz em português, avisa. Pode exigir instalar outra voz no celular (Configurações do Android › Texto para voz).

## Depois (opcional)
- **Som de fundo** na meditação (chuva, mar, ruído suave), gerado no próprio app.
- Gravar a **sua própria voz** para uma meditação (usa as notas em áudio do M56).
