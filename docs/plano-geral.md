# Plano geral: o que falta, em pacotes (31/12/2026, v0.402.2)

> Lista única do que ainda não foi feito, já dividida em pacotes e na ordem recomendada. O que está pronto fica na `CENTRAL.md` (**Feito**).
> O detalhe de cada item está na `CENTRAL.md` (procure pelo código) e em `futuro/`. Terminou um pacote: marque aqui e mova na Central.

**Situação:** ✅ aprovado · 👀 falta o seu OK · ⏸️ pausado · 💡 ideia guardada

## Como seguir
1. **Um pacote por sessão, um PR por pacote**, na ordem. Mensagem para começar: **"Siga o `docs/plano-geral.md`: pacote N. Aprovado, pode construir."** Mandar essa mensagem vale como o OK do pacote.
2. Antes de construir, perguntar quantos % já usamos no dia (regra dos 10%).
3. Pacote com prévia: perguntar se é navegável ou simples, e construir só depois de aprovada.
4. Antes de mexer, conferir com `grep` se o item já não foi feito por outro caminho.

## Os 8 pacotes
| Pacote | O que entra | Tam. | Prévia | Situação |
|---|---|---|---|---|
| **1. Pequenos consertos** | **E105** botões fáceis de acertar com o dedo · **C56** título cortado em Confirmações · **C57** fio verde nos avisos · **M26** caixa de adicionar no topo em todas as listas · **C58** robô de simulação em dia | M | não | 👀 |
| **2. Widgets, parte 1** | **E107**: Próximo aniversário, Faz tempo que não vê e Hora da revisão ganham Pequeno e Médio; Agora só isso ganha o Grande | M | simples, vale para o 2 e o 3 | ✅ falta a prévia |
| **3. Widgets, parte 2** | **E107**: Seu dia, Para você e Listas fixadas ganham Pequeno e Médio. Some o "em breve" do Personalizar | M | a do pacote 2 | ✅ falta a prévia |
| **4. Avisos e Pessoas** | **M93**: aviso de datas especiais · quantos dias antes avisar do aniversário · aviso de objetivo com prazo chegando ou parado · "Visita" no + | M | não | 👀 |
| **5. Estudos** | **M94**: revisões feitas na Revisão semanal · refazer o mapa mental sem olhar | M | simples, só do mapa | 👀 |
| **6. Corpo e mente** | **M95**: escolher a voz, a velocidade e o volume · som de fundo na meditação · Progresso por semana, mês e ano | M | simples, só do Progresso | 👀 |
| **7. Começo leve, parte 2** | **E94**: o app apresenta um módulo guardado por vez, no máximo um por semana. Só muda para quem é novo | M | simples | 👀 |
| **8. Jornada** | **N2.32**: pet laranja · movimento nos botões da barra · efeito visual da Estrela polar e do Grimório | M | simples, do pet | 👀 |

**Por que nesta ordem:** o 1 melhora o uso de todo dia e é o mais barato; o 2 e o 3 fecham o que está pela metade no Início; do 4 ao 6 são melhorias novas; o 7 só serve para quem começa agora; a Jornada fica por último (Leonardo, 22/12).

### Pacote 1. Pequenos consertos
- **E105:** levar ao celular a camada invisível do tablet (`html.tablet`, por volta da linha 23634 de `src/styles.css`; `src/toque.ts`), sem mudar o desenho. Cuidado com botões vizinhos: a área de um não pode cobrir o outro. Menores hoje: "Ver todas" (21 px), concluir tarefa e Semana/Mês da Agenda (24), marcar hábito e item de lista (28).
- **C56:** `ConfirmWidget` no Pequeno, em Android de 360 px, com nome comprido.
- **C57:** `.nc-under` em `src/styles.css`; mostrar o fundo só enquanto o aviso é arrastado, como já é no Vidro (`.nc-vidro .nc-swipe:not(.slide) .nc-under`).
- **M26:** `AddRow` em `src/modules/Listas.tsx` (compras e listas comuns) sobe para o topo e fica presa ao rolar, como a da lista de mercado. Sugestões flutuantes só onde já há o que sugerir. Receita e Filmes e séries: conferir se a caixa serve.
- **C58:** `conferirJornada` e "Início: Jornada desbloqueada", em `scripts/simulacao/rotina.cjs`. Não muda o app.
- **Testar em:** 360 e 412 px, no Vidro e no sólido; no motor do Safari, se der.

### Pacotes 2 e 3. Widgets em todos os tamanhos (E107)
- Proposta de cada tamanho e o que decidir na prévia: [`avisos-e-widgets.md`](futuro/avisos-e-widgets.md), seção **E107**.
- O tamanho subiu de M para **M + M**: são 7 widgets e uns 13 desenhos novos, além de ajustar o Grande de 6.

### Pacote 4. Avisos e Pessoas (M93)
- **Datas especiais** (`specialDates`, tela Memórias): hoje sem aviso; usar o mesmo jeito do aniversário (`birthdayNotices` em `src/pessoas.ts`, `src/notices.ts`).
- **Dias antes do aniversário:** hoje fixo em 3 (`BIRTHDAY_AHEAD`). Escolha em Ajustes dos módulos › Pessoas.
- **Objetivos** (`src/grandes.ts`): prazo chegando e parado há semanas, no máximo um aviso leve por objetivo.
- **"Visita" no +** de Pessoas, já com o endereço da pessoa no Local do compromisso.
- **Ligações:** sino e lista Avisos e widgets; Agenda (visita); Jornada sem mudança; tudo respeita o Dia livre.

### Pacote 5. Estudos (M94)
- **Revisões feitas** na Revisão semanal: `src/revisar.ts` e `src/review.ts`.
- **Refazer o mapa sem olhar:** o mapa abre com as ideias escondidas, a pessoa tenta lembrar e confere (`src/modules/estudos/Mapas.tsx`).
- **Ligações:** Objetivos › Revisões; Jornada só se for pedido; sem aviso nem widget.

### Pacote 6. Corpo e mente (M95)
- **Voz:** `say()` em `src/modules/Praticas.tsx` (hoje pega a primeira voz em português, velocidade fixa). Se o aparelho só tiver uma voz, avisar. Ver [`audio-guiado.md`](futuro/audio-guiado.md).
- **Som de fundo:** chuva, mar e ruído suave gerados no app, sem arquivo.
- **Progresso** por semana, mês e ano: usar "Escolher mês" com "Ano inteiro", sem linha de abas nova (regra do app). Ver [`app-enxuto-2.md`](futuro/app-enxuto-2.md).
- Se ficar grande, o Progresso vira um pacote próprio.

### Pacote 7. Começo leve, parte 2 (E94)
- Convite no Início depois de uns 7 dias, com **Ligar** e **Agora não**. Quem já usa não vê. Ver [`primeira-abertura.md`](futuro/primeira-abertura.md).

### Pacote 8. Jornada (N2.32)
- Pet **inspirado**, não uma cópia de personagem de marca. Desenho pelo kit `docs/futuro/pixel-art-nova/` (passo a passo no `LEIA.md` de lá).

## Pausados (só quando o Leonardo pedir)
| Item | O que falta | Tam. |
|---|---|---|
| **N4 App Android** | Parte 1 construída, fora do app (PR #809, sem conflito em 31/12): falta o passo a passo da chave e do Google, com o Leonardo, e o teste do login. Depois: **2)** igual ao site · **3)** avisos do próprio app, já com o resumo do dia e os níveis (**N3.2**, **N3.3**) · **4)** extras: gasto pela notificação do banco (**N4.1**), caminhada com a tela apagada (**M35.3**), passos e sono do Google, importar contatos | G + G + M/G + M cada |
| **N15 Servidor de avisos** | Tudo. Só volta se fizer falta aviso no iPhone e no computador (o Google Agenda já avisa) | G + G |

## Guardados (sem pacote)
*Recomendação: deixar para depois. Para puxar um, é só pedir.*
- **M55** assistente com IA, pago por uso · **M45** banco de ideias ligado ao Claude · **N5** código de barras e nota fiscal.
- **Finanças:** despesas em tabela no computador. **Crescer:** mais textos e métodos.
- **Dependem de serviço de fora:** busca de endereços, nome do bairro na previsão, mapa na caminhada.
- **Estudos:** formulário montado pela pessoa, foto na capa do notebook (pesa no backup).
- **N3.1** número de pendências no ícone: conferir antes se o celular aceita.
- **Jornada:** temporadas (uma região nova por estação).
- **Destravar:** convite no sino (ficou de fora de propósito: aviso cobra).
- **Adiados por ganho pequeno:** **M18** Início mais leve, resto do **M20** dividir arquivos grandes.

## Falta o Leonardo testar
- [ ] **iPhone:** barra de cima, Nova despesa com o teclado aberto, puxar e recolher o menu, altura da barra de baixo, segurar o +.
- [ ] **Android:** Vidro e arraste das abas sem travar, barra de edição sem tremer, comandos de voz, notas em áudio, Compartilhar com o app do Claude.
- [ ] **Computador:** transcrição dos áudios; curso exportado em Word aberto no Word ou no Google Docs.
- [ ] **Conta Google:** tarefas que se repetem (e a permissão do Google Tarefas), PDF maior que 5 MB do celular para o computador, Exportar para o Drive, backup com senha.
- [ ] **Mercado:** Preços e lista de mercado (M2, M3, M4, M23, M28, M29, M41 e M42).

## Falta o Leonardo responder
- **Perguntas de carreira no Você** (08/11): recomendado **encerrar**, porque Carreira e Objetivos já cobrem.

## Feito até aqui
O plano de 22/12 tinha 41 pacotes. Em 31/12, estão prontos: correções, aprovados, prontos para o OK, Estudos, cursos, texturas de vidro e a Jornada nova. O que sobrou está nos pacotes acima. Lista com versão e PR em **Feito**, na `CENTRAL.md`; o plano antigo inteiro está no histórico do arquivo (versão de 30/12).
- **Decisões que continuam valendo:** o Android será pelo Capacitor (23/12); o Google Agenda fica nos avisos (29/12); os branches antigos não têm código perdido e podem ser apagados quando quiser (22/12).
