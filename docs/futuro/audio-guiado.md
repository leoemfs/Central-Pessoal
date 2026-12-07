# Áudio guiado nas práticas (M58)

> Situação: **pronto na v0.181.0 (07/12)**. Falta, para depois: voz masculina ou feminina, velocidade e escolha da voz. Tamanho **M**.
> Pedido do Leonardo: "tem como adicionar áudio a essas práticas? Em meditação guiada, treino em casa?"
> **Afeta:** Núcleo (Meditação, Respiração, Alongamentos, Treino em casa, Yoga do M57), Configurações.

## Hoje
Só o **sino** na troca de passo (som gerado no app, `src/modules/Praticas.tsx`). Nada é falado.

## Recomendação: voz do próprio celular
O app usa a **voz do celular** (a mesma do Google no Android), em português. É grátis, não precisa de arquivos de áudio e, na maioria dos aparelhos, funciona sem internet.

| Prática | O que a voz fala |
|---|---|
| Meditação guiada | As frases de cada etapa ("Feche os olhos… solte os ombros…"), com pausas. |
| Respiração | "Inspire… segure… expire", no ritmo da bolinha. |
| Alongamentos e Yoga | O nome da postura, o "como fazer" e a respiração; "Troque de lado"; "Faltam 10 segundos". |
| Treino em casa | O exercício e as repetições ("Agachamento, 12 vezes"); "Descanso de 30 segundos"; "Próximo: flexão". |

- **Liga/desliga** dentro da prática (ícone de alto-falante no topo) e um padrão em Configurações: **Sino e voz · Só sino · Silêncio**.
- Feito: Configurações › **Som das práticas** (Sino e voz · Só sino · Silêncio, "Testar a voz") e o botão de som no topo da prática, que gira entre os três. Fica no aparelho (`localStorage`, como o sino antigo; quem tinha o sino desligado começa em Silêncio).
- Para depois: velocidade da fala e escolha da voz (junto com masculina ou feminina). O volume é o do próprio celular.
- Toca com a tela apagada? **Não garantido** no navegador: o certo é deixar a tela acesa durante a prática (já é assim). Com o app Android (N4), dá para ir mais longe.

## Mais adiante (pedido em 07/12)
- Em Configurações, escolher **voz masculina ou feminina**. Atenção: o celular não diz qual voz é masculina ou feminina; o app reconhece pelo nome da voz (lista conhecida das vozes do Google, Samsung e iPhone) e, se o aparelho só tiver uma voz em português, avisa. Pode exigir instalar outra voz no celular (Configurações do Android › Texto para voz).

## Depois (opcional)
- **Som de fundo** na meditação (chuva, mar, ruído suave), gerado no próprio app.
- Gravar a **sua própria voz** para uma meditação (usa as notas em áudio do M56).
