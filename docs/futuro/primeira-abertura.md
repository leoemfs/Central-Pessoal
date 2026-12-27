# Primeira abertura: entrevista, montagem do app e tutorial da barra

> **Status: PRONTO na v0.31** (11/11/2026). Item E14 da Central, junto com o resto do E1 (módulos ocultos e ritmo do Diário).
> Prévia: https://claude.ai/artifact/Ky4NT9oh9tZQKv9FksYYCz

## Por quê
A barra de baixo é modular (muda dentro de cada módulo). Sem orientação, quem chega se perde. E o app tem muitos módulos: a pessoa precisa escolher logo o que quer ver.

## Caminho (tudo com toques grandes, dá para pular a qualquer momento)
1. **Boas-vindas:** "Vamos montar o app do seu jeito" · Começar.
2. **Nome** (opcional), para o "Bom dia" do Início.
3. **O que você quer organizar?** Cartões grandes com várias escolhas: Dinheiro, Rotina e hábitos, Mente e corpo, Compromissos, Registrar o dia, Casa e compras, Estudos, Trabalho e carreira.
4. **Seus módulos:**
   - já vêm marcados pelas escolhas (Dinheiro → Finanças; Rotina e Mente → Núcleo; Casa → Listas…);
   - toque para ligar ou desligar, com pelo menos 3;
   - os desligados **ficam guardados no Mais**, sem apagar nada (E1).
5. **3 favoritos**, na ordem dos toques, com a barra de baixo mostrada ao vivo.
6. **Ritmo do Diário** (só se o Diário está ligado): todo dia, 3x, 2x, dias certos ou quando der (E1).
7. **Barra e cor:** o jeito da barra (favorito no mesmo lugar, ao lado do Início ou no centro), com prévia na Agenda, e a cor de destaque.
8. **Jornada (opcional):** um cartão explica o modo jogo:
   - cada hábito cumprido, conta paga no prazo ou registro no Diário vira XP e ouro;
   - o personagem sobe de nível, ganha itens e pets e enfrenta chefes semanais;
   - **nunca tira pontos**, e libera depois de **14 dias de uso**.

   Duas escolhas:
   - **"Quero a Jornada":** mostra quantos dias faltam e avisa quando liberar;
   - **"Agora não":** o app fica sem jogo, o módulo Jornada fica oculto no Mais, e dá para ligar depois em Personalização.
9. **Tutorial da barra**, interativo, em 6 passos. A pessoa toca de verdade:
   1. "Estes são seus 3 favoritos" → tocar num;
   2. "A barra virou a do módulo" (o contorno marca a casa) → tocar numa ferramenta;
   3. "Voltar leva ao módulo" → voltar;
   4. "Trocar de módulo direto" → tocar de novo na casa e escolher outro;
   5. "Segure para ver o nome" → segurar um ícone;
   6. "Tudo o mais fica no Mais" (e Configurações › Personalização).
10. **Pronto:** resumo do que foi montado (inclui a escolha da Jornada) e "Ir para o Início".

## Regras
- **Pular:** usa o padrão (Finanças, Diário e Agenda; tudo à vista). O tutorial pode ser pulado sozinho.
- **Rever o tutorial:** Mais › **Como usar a barra**.
- **Quem já usa o app** (como o Leonardo) não fica de fora. Aparece **uma vez** no Início um cartão "Monte o app do seu jeito · 2 minutos", com dois botões:
  - **"Fazer agora"**: abre a mesma entrevista, **já preenchida com o que a pessoa usa hoje** (favoritos, módulos com dados, jeito da barra, cor, escolha da Jornada). Ela só ajusta. Nada é apagado: módulo desligado só fica guardado no Mais;
  - **"Só o tutorial da barra"**: abre direto o tutorial.
- **Refazer quando quiser:** Configurações › Personalização › **"Refazer a montagem do app"** e Mais › **"Como usar a barra"**.
- **A entrevista do Você** (rotina, metas, dinheiro) continua separada, para quando a pessoa quiser se aprofundar. Os primeiros passos dela (nome e áreas) passam a vir daqui.
- Tudo o que foi escolhido muda depois em **Configurações › Personalização**.

## Depende de / junta com
- **E1** (ocultar módulos e ritmo do Diário): entra junto, porque o passo 4 precisa de "módulo oculto".
- E10 e E13 (jeito da barra, Personalização): já prontos.

## Dados (rascunho)
```ts
settings: {
  hiddenModules: string[];            // módulos desligados (ficam no Mais)
  onboarding: { done: boolean; tutorialSeen: boolean; areas: string[] };
  journeyWanted: boolean | null;     // escolha da entrevista; null = não perguntado (quem já usa)
  journalRhythm: 'todo' | '3x' | '2x' | 'dias' | 'livre';
}
```

## Como ficou (v0.31)
- Código: `src/setup.ts` (regras, com testes em `src/setup.test.ts`) e `src/modules/Montagem.tsx` (telas, tutorial, convite e cartão do Diário).
- Campos novos em `settings`: `hiddenModules`, `setup` ('novo' | 'convite' | 'feito'), `tutorialSeen`, `setupAreas`, `journeyWanted`, `journalRhythm` ({ mode, perWeek, days }). Todos com padrão em `normalize()`; quem já usava fica com tudo à vista e Diário "quando der".
- Módulo guardado: sai do menu ☰, do "Seu dia", dos cartões do Início ligados a ele e da escolha de favoritos; continua no Mais (seção Guardados) e abre normalmente.
- O tutorial avança sozinho quando a pessoa faz o passo, mas "Próximo" e "Pular tutorial" sempre funcionam.
- Os "Três jeitos da barra" e a cor usam os mesmos componentes da Personalização.
- **Ficou para depois:** escolher a ordem dos módulos no Mais (E1) e o horário preferido do Diário.

## E94: Começo leve para quem é novo (27/12; parte 1 pronta na v0.358.0)
Pedido do Leonardo: só os módulos essenciais no começo, para não confundir.

**Como era antes (conferido no código):**
- **Pular** (`skip()` em `Montagem.tsx`): os **13 módulos** à vista e **24 cartões** ligados no Início (`homeToggles`; vários só aparecem quando há dados).
- **Entrevista sem escolher nada** (`modulesFromAreas([])`): Finanças, Diário, Agenda, Evolução, Notas e **Eventos**; falta Corpo e mente.

### Parte 1: o começo (M)
1. **6 essenciais:** Finanças, Agenda, Diário, Notas, Corpo e mente e Evolução. Vale para quem pula e já vem marcado na entrevista. Os outros 7 ficam em Guardados.
2. **Entrevista:** quem marca "Estudos" ou "Trabalho e carreira" recebe também esse módulo (foi escolha da pessoa). No passo Seus módulos, os essenciais em cima e os outros embaixo, em "Outros módulos", desligados.
3. **Jornada:** a pergunta sai da entrevista; a Jornada fica guardada e o convite aparece quando ela puder ser liberada (14 dias com registro).
4. **Início mais leve:** só com os 6 módulos ainda sobram 18 cartões ligados. Proposta: começar com 6 widgets (Seu dia, Humor do dia, Semana · Mês, Hábitos de hoje, Contas a vencer e Tarefas); os outros entram pelo + Adicionar widget.

### Parte 2: apresentar aos poucos (M, depois)
- Depois de uns 7 dias de uso, um convite no Início apresenta **um** módulo guardado por vez, com "Ligar" e "Agora não", no máximo um por semana.

### Cuidados
- **Quem já usa não muda:** nada em `normalize()`; a regra nova só roda na primeira abertura (`setup: 'novo'`).
- **Aparelho novo de quem já usa:** na sincronização vale o ajuste mais recente (`mergeData`), então pular no celular novo e depois entrar no Google esconderia módulos em todos os aparelhos. Ao juntar com uma conta que já tem dados, valem os módulos, os favoritos e o Início **da conta**.

### Ligações
Início (widgets e convites), gaveta (Guardados), Configurações › Ajustes dos módulos, avisos e busca (já respeitam módulo guardado), sincronização, Como usar o app (textos).

### Como ficou a parte 1 (v0.358.0)
- **Regras:** `src/comeco.ts` (testes em `src/comeco.test.ts`); `ESSENCIAIS` e `modulesFromAreas` em `src/setup.ts`; telas em `src/modules/Montagem.tsx`.
- **Início:** Hábitos de hoje, Contas a vencer e Tarefas nascem só como aviso; para quem é novo entram como **Os dois** (Início e sino). Widget de módulo guardado não aparece e volta com o módulo (v0.360.1, `cardOfHidden` em `src/homeCards.ts`).
- **Sincronização:** campo novo `settings.startedAt` (quando o começo foi montado; nulo para quem já usava). Dois começos diferentes: vale o **mais antigo** (`keepOldestStart` em `src/sync.ts`) para tudo o que a montagem grava. Depois de juntados, volta a valer a mudança mais recente. "Apagar tudo" mantém o `startedAt`, para o recomeço valer na conta inteira.
- **Jornada:** convite `jornadaligar` no Início, uma vez, com a Jornada já liberada, guardada e sem resposta.
- **Guardados:** para quem começou leve, o botão é **Ligar** (nos outros, continua "Trazer de volta").
- **Falta:** parte 2 (apresentar os módulos aos poucos), a aprovar.
