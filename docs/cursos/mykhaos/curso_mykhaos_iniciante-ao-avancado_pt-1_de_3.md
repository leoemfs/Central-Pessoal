---
formato: central-pessoal/curso
versao: 1
id: central-pessoal
nome: Como o MyKhaos foi feito, bloco por bloco
area: Desenvolvimento de software
catalogo: dev
notebook: MyKhaos, bloco por bloco
notebook_descricao: O código do MyKhaos por dentro, e o mini-khaos construído junto.
parte: 1
---

# Tema: Como o MyKhaos foi feito, na prática

## Trilha: O mapa do app e as ferramentas
Descrição: Como o MyKhaos é por dentro, onde mora cada coisa e as ferramentas que transformam código em app.

Neste curso você vai abrir o MyKhaos e montar, ao lado dele, um app pequeno seu: o **mini-khaos**, que guarda gastos. Primeiro você vê o bloco **no código real**; depois faz a versão pequena dele, com as próprias mãos.

O curso inteiro tem 7 trilhas, em 3 partes:

- **Parte 1 (esta):** o mapa e as ferramentas · os dados · as regras e os testes.
- **Parte 2:** as telas · a navegação.
- **Parte 3:** um módulo do zero, ligando tudo · publicar e trabalhar com o Claude.

As próximas partes chegam por este mesmo link: importe de novo e o app acrescenta só o que falta.

Toda aula abre com a **ficha do bloco**: se ele é **tela**, **regra**, **dados** ou **ferramenta**, em que arquivo mora e com o que se liga. É assim que você aprende a dizer onde mexer.

> Os trechos que começam com `// src/...` ou com o nome de um arquivo do MyKhaos são reais. Só quebrei as linhas para caber no celular; `// …` marca um pedaço que pulei. Os que começam com `// mini-khaos/...` são seus, para digitar.

> No MyKhaos, os nomes no código são em inglês (`expense`, `paidAt`). No mini-khaos são em português (`gasto`, `pagoEm`). Assim você sabe sempre qual é qual.

> Precisa de um computador para construir. No celular dá para ler, responder os questionários e revisar.

### Tópico: O app por dentro: o caminho de um toque
Fontes: https://pt-br.react.dev/learn/thinking-in-react, https://github.com/leoemfs/Central-Pessoal

#### Ficha do bloco
- **É:** o mapa geral, com tela, regra e dados juntos.
- **Mora em:** `src/modules/` (telas), `src/*.ts` (regras) e `src/store.tsx` (dados).
- **Liga com:** todas as aulas do curso.

#### Explicação
Um app parece uma coisa só. Por dentro, o MyKhaos são três camadas, e cada uma tem um trabalho:

- **Tela:** o que você vê e toca. Mostra informação e percebe o toque. Não faz conta.
- **Regra:** a parte que pensa. Recebe dados e devolve uma resposta: quanto falta pagar, em que fatura a compra entra.
- **Dados:** o que fica guardado no aparelho, e o cuidado para não perder nada.

As camadas conversam numa ordem só. O toque nasce na tela, a tela chama uma regra, a regra devolve os dados novos, os dados são guardados e a tela se redesenha com eles.

Por que separar? Porque cada camada quebra de um jeito. Botão torto é tela. Total errado é regra. Nota que sumiu são dados. Quem sabe a camada procura num lugar só, em vez de em todos.

#### Exemplo
Você abre a conta de luz e toca em **Marcar como paga**. A tela faz só isto:

```
// ExpenseDetail.tsx
onConfirm={
  (date, cents, accountId) => {
    update((d) =>
      payExpense(d, id, date,
        cents / 100, accountId));
```

Leia de dentro para fora:

1. `payExpense` é a **regra**. Mora em `src/finance.ts` e sabe o que significa pagar.
2. `update` é a porta dos **dados**. Recebe a regra e aplica no que está guardado.
3. O resto é **tela**: avisar que o botão foi tocado.

Depois disso, o app grava no aparelho e o total do mês muda sozinho. Ninguém mandou o total mudar: ele é recalculado sempre que os dados mudam.

#### Vamos construir
Hoje, sem código. Pegue papel, ou uma nota do MyKhaos, e desenhe o caminho com cinco caixas em linha:

```
toque → tela → regra → dados
                         ↓
        tela se redesenha
```

Embaixo de cada caixa, escreva o que acontece quando você marca a conta de luz como paga. Guarde o desenho: nas próximas aulas, cada caixa vira um arquivo seu.

#### Exercício
1. Escolha três coisas que você faz no app: marcar um hábito, escrever no diário, mudar o tema.
2. Para cada uma, escreva em uma linha o que é tela, o que é regra e o que são dados.
3. Lembre do último problema que você viu no app. Em que camada ele estava?

> Dica: na dúvida entre tela e regra, pergunte: se eu trocasse o desenho todo, isso continuaria valendo? Se sim, é regra.

#### Perguntas
- Quais são as três camadas do MyKhaos? | Tela, regra e dados
- O que a camada de regra faz? | Recebe dados, pensa e devolve uma resposta ou dados novos
- Por que o total do mês muda sozinho depois de pagar? | Porque é recalculado sempre que os dados mudam

#### Questionário
1. O total de dezembro aparece somado errado. Em qual camada você procura primeiro?
- [ ] Na tela, onde o número aparece
- [ ] Nos dados, que guardam os valores
- [x] Na regra, que recebe os valores e soma
> A tela só mostra o que recebeu. Quem soma é a regra.
2. No trecho do botão de pagar, qual é o papel de update?
- [ ] Desenhar de novo o botão com a cor de conta paga
- [ ] Conferir se a pessoa tem saldo antes de pagar
- [x] Aplicar a regra nos dados que estão guardados
> O update é a porta dos dados: recebe uma regra e aplica no que está guardado.
3. Alguém quer trocar a cor do botão Marcar como paga. O que muda?
- [x] A tela, e mais nenhuma camada
- [ ] A tela e a regra payExpense
- [ ] Os dados, porque a cor fica gravada em cada conta
> Pagar continua significando a mesma coisa com qualquer cor.

### Tópico: As pastas: onde mora cada coisa
Fontes: https://github.com/leoemfs/Central-Pessoal, https://git-scm.com/docs/git-grep

#### Ficha do bloco
- **É:** ferramenta, o mapa dos arquivos.
- **Mora em:** a pasta inteira do projeto.
- **Liga com:** a camada de cada bloco: a pasta já diz qual é.

#### Explicação
O projeto tem centenas de arquivos, e ninguém decora. O que se aprende é o **endereço**: pelo lugar, você já sabe o que esperar.

```
index.html     a porta de entrada
package.json   peças e comandos
vite.config.ts a montagem do app
public/        ícones e arquivos
               servidos como estão
docs/          Central, planos,
               cursos
scripts/       ajudantes que rodam
               no computador
src/           o app
  *.ts         regras
  *.test.ts    testes das regras
  types.ts     o desenho dos dados
  data.ts      a porta dos dados
  store.tsx    a loja
  ui.tsx       peças de tela
  modules/     as telas
```

Repare nas duas terminações. `.ts` é TypeScript puro: regra ou dados. `.tsx` é TypeScript com pedaços de tela dentro. Só pela terminação você já separa quem desenha de quem pensa.

#### Exemplo
Finanças mora em dois lugares, de propósito:

```
src/finance.ts
src/finance.test.ts
src/modules/financas/Financas.tsx
src/modules/financas/PaySheet.tsx
```

O primeiro é a regra, o segundo é a prova de que ela funciona, os outros dois são telas. Para ajustar a conta da fatura, você abre só o primeiro. Para ajustar a janela de pagamento, só o último.

E para achar um texto sem saber o arquivo? Procure pelas palavras que aparecem na tela:

```
git grep -n "Marcar como paga"
```

A resposta traz o arquivo e a linha. É o que o Claude faz antes de mexer em qualquer coisa, e por isso ele não precisa ler o projeto todo.

#### Vamos construir
O mini-khaos vai ter este mapa. Copie para uma nota: cada linha é uma aula.

```
mini-khaos/src/
  main.tsx      liga tudo
  App.tsx       a tela
  tipos.ts      desenho dos dados
  dados.ts      a porta dos dados
  banco.ts      guarda no aparelho
  loja.tsx      a loja
  util.ts       datas
  dinheiro.ts   contas de dinheiro
  regras.ts     as regras
  *.test.ts     os testes
```

Os nomes são quase os mesmos do MyKhaos. Quem entende um, se acha no outro.

#### Exercício
1. Abra o repositório do MyKhaos no site do GitHub e entre em `src`.
2. Ache `mood.ts`, `mood.test.ts` e `modules/Humor.tsx`. Qual é a regra, qual é o teste e qual é a tela?
3. No site, aperte a tecla **T** e digite `agenda`. Separe os resultados em telas e regras, só pela pasta e pela terminação.

> Dica: num pedido, cite o que você vê: "a janela que abre em Marcar como paga". Com esse texto, uma busca acha o arquivo em segundos.

#### Perguntas
- Qual a diferença entre .ts e .tsx? | .tsx tem pedaços de tela dentro; .ts é só regra ou dados
- Onde moram as telas do MyKhaos? | Em src/modules
- Como achar um texto sem saber o arquivo? | git grep com as palavras que aparecem na tela

#### Questionário
1. Você quer mudar a regra que decide em que fatura a compra entra. Que arquivo abre?
- [ ] src/ui.tsx
- [x] src/finance.ts
- [ ] src/modules/financas/InvoiceSheet.tsx
> Regra mora em src, em arquivo .ts. Os outros dois são telas.
2. Para que serve a pasta public?
- [ ] Para as telas abertas sem senha
- [ ] Para o código que já foi conferido
- [x] Para arquivos servidos como estão, como os ícones
> O que está em public vai para o site sem passar pela montagem.
3. Que terminação tem um arquivo de teste no MyKhaos?
Resposta: .test.ts
> O teste fica ao lado da regra, com o mesmo nome: finance.ts e finance.test.ts.

### Tópico: Node e npm: o motor e a loja de peças
Fontes: https://nodejs.org/pt-br/download, https://nodejs.org/pt-br/learn/getting-started/introduction-to-nodejs, https://nodejs.org/pt-br/learn/getting-started/an-introduction-to-the-npm-package-manager, https://docs.npmjs.com/cli/v11/configuring-npm/package-json/, https://docs.npmjs.com/about-semantic-versioning/

#### Ficha do bloco
- **É:** ferramenta.
- **Mora em:** `package.json` e `package-lock.json`.
- **Liga com:** tudo o que você digita no terminal: rodar, testar e montar o app.

#### Explicação
O navegador sabe rodar JavaScript. O **Node** é um programa que faz o mesmo **fora** dele, no terminal. O MyKhaos usa o Node para testar as regras e montar o app; no celular de quem usa, ele não existe.

Junto com o Node vem o **npm**, a loja de peças. Uma peça é código pronto de outra pessoa: o React, por exemplo. O projeto anota as peças em dois arquivos:

- `package.json`: a lista de compras. Diz o que o projeto precisa e quais comandos ele tem.
- `package-lock.json`: a nota fiscal. Diz a versão **exata** de cada peça, inclusive as peças das peças.

A pasta `node_modules` é a sacola: as peças baixadas. É grande, não vai para o GitHub e pode ser apagada sem medo, porque `npm install` traz tudo de volta.

#### Exemplo
A lista de comandos do MyKhaos:

```
// package.json
"scripts": {
  "dev": "vite",
  "build":
    "tsc --noEmit && vite build",
```

`npm run dev` procura "dev" nessa lista e roda o que está do lado. É só um apelido. O `&&` quer dizer "se deu certo, siga": o app só é montado se a conferência dos tipos passar.

E uma peça, com a versão:

```
// package.json
"react": "^19.3.1",
```

A versão tem três números: grande mudança, novidade, conserto. O `^` aceita novidade e conserto, mas não a grande mudança, que pode quebrar o app.

#### Vamos construir
Instale o Node pela página de download, na versão marcada como **LTS** (a de suporte longo). Depois, no terminal:

```
node --version
npm --version
```

Precisa aparecer `v22.18` ou maior no primeiro. A partir dela o Node roda TypeScript direto, e o curso usa isso.

Experimente o motor sem criar arquivo nenhum:

```
node -p "150 + 99.9"
```

O `-p` quer dizer "mostre o resultado". Saiu `249.9`? O motor está ligado.

#### Exercício
1. Abra o `package.json` do MyKhaos no GitHub. Quais comandos existem além de `dev` e `build`?
2. Conte as peças em `dependencies`. Elas são as que vão para o celular de quem usa.
3. Ache em `devDependencies` a peça que confere os tipos. Por que ela não precisa ir para o celular?

> Dica: antes de instalar qualquer peça, pergunte se ela é mesmo necessária. O MyKhaos tem menos de vinte: cada peça a mais é código de fora que alguém precisa acompanhar.

#### Perguntas
- O que é o Node? | Um programa que roda JavaScript fora do navegador
- Para que serve o package-lock.json? | Guarda a versão exata de cada peça
- Posso apagar node_modules? | Sim, npm install baixa tudo de novo

#### Questionário
1. Você baixou um projeto do GitHub e ele não roda: faltam as peças. O que fazer?
- [x] Rodar npm install na pasta do projeto
- [ ] Pedir ao dono a pasta node_modules
- [ ] Instalar o Node outra vez
> A pasta node_modules nunca vai para o GitHub. O npm lê a lista e baixa tudo.
2. O que acontece se a conferência de tipos falhar no comando build do MyKhaos?
- [x] A montagem nem começa, e o terminal mostra o erro
- [ ] A montagem segue e avisa no fim
- [ ] O npm conserta o tipo e tenta de novo
> O && só passa para o próximo comando se o anterior deu certo.
3. Uma peça está anotada como ^19.3.1. Qual versão o npm não vai instalar sozinho?
- [ ] 19.3.2
- [x] 20.0.0
- [ ] 19.4.0
> O ^ segura o primeiro número, o das mudanças que podem quebrar o app.

### Tópico: Criar o mini-khaos com o Vite
Fontes: https://vite.dev/guide/, https://nodejs.org/pt-br/download

#### Ficha do bloco
- **É:** ferramenta.
- **Mora em:** `vite.config.ts` e `index.html`.
- **Liga com:** `src/main.tsx`, por onde o app começa.

#### Explicação
O navegador não entende TypeScript nem os pedaços de tela do React. Alguém precisa traduzir. No MyKhaos, esse alguém é o **Vite**, que faz dois trabalhos bem diferentes:

- **Enquanto você constrói** (`npm run dev`): abre o app num endereço do seu computador e traduz só o arquivo que mudou. Salvou, a tela muda.
- **Na hora de publicar** (`npm run build`): traduz tudo, junta, encolhe e guarda numa pasta pronta para o site.

Nesta aula, o primeiro. O segundo tem uma aula só dele.

#### Exemplo
A configuração do MyKhaos acaba assim:

```
// vite.config.ts
export default defineConfig({
  base: './',
  plugins: [
    react(), offlineList(),
    csp()],
```

O `react()` ensina o Vite a traduzir telas do React. Os outros dois foram escritos para o MyKhaos: um guarda os arquivos para abrir **sem internet**, o outro põe a trava de segurança que só deixa rodar código do próprio app. Os dois aparecem na parte 3.

#### Vamos construir
Escolha uma pasta e rode:

```
npm create vite@latest mini-khaos
```

Ele faz algumas perguntas. Escolha **React** e depois **TypeScript**; no resto, fique com o que já vem marcado. Se ele oferecer para instalar e abrir na hora, pode aceitar. Se não:

```
cd mini-khaos
npm install
npm run dev
```

Aparece algo assim:

```
VITE ready in 151 ms
Local: http://localhost:5173/
```

Abra esse endereço no navegador. O `localhost` é o seu próprio computador: ninguém de fora vê. Para desligar, aperte **Ctrl + C** no terminal.

Agora abra a pasta num editor de código e faça uma limpeza. Apague:

- `src/App.css`
- `src/index.css`
- a pasta `src/assets`

A tela vai reclamar que faltam arquivos. É esperado: a próxima aula conserta.

#### Exercício
1. Antes da limpeza, com o app aberto, mude um texto em `src/App.tsx` e salve. Precisou recarregar a página?
2. Abra `vite.config.ts` do mini-khaos. O que ele tem em comum com o do MyKhaos?
3. Desligue com **Ctrl + C** e recarregue o navegador. O que aconteceu, e por quê?

> Dica: guarde o mini-khaos no Git desde o primeiro dia: `git init`, `git add .` e `git commit -m "Começo"`. Assim, qualquer aula que der errado se desfaz.

#### Perguntas
- Quais são os dois trabalhos do Vite? | Mostrar o app enquanto se constrói e montar a versão de publicar
- O que é localhost? | O seu próprio computador
- Como desligar o npm run dev? | Ctrl + C no terminal

#### Questionário
1. Você salvou um arquivo com npm run dev ligado. O que o Vite faz?
- [x] Traduz o arquivo que mudou e atualiza a tela
- [ ] Monta o app inteiro e publica no site
- [ ] Espera o próximo npm run build
> No modo de construir, ele traduz só o que mudou. Por isso é tão rápido.
2. Um amigo tenta abrir http://localhost:5173 no celular dele e não abre. Por quê?
- [ ] O Vite só aceita uma pessoa por vez no mesmo endereço
- [ ] Falta publicar o endereço no GitHub para ele funcionar fora
- [x] O localhost dele é o celular dele, não o seu computador
> Em cada aparelho, localhost quer dizer "eu mesmo".
3. Para que serve o react() dentro de plugins?
- [ ] Baixar a versão mais nova do React
- [x] Ensinar o Vite a traduzir as telas do React
- [ ] Abrir o app no navegador sozinho
> Sem ele, o Vite não saberia o que fazer com os pedaços de tela.

### Tópico: Do index.html à primeira tela
Fontes: https://pt-br.react.dev/learn/your-first-component, https://vite.dev/guide/

#### Ficha do bloco
- **É:** tela, o ponto de partida dela.
- **Mora em:** `index.html` e `src/main.tsx`.
- **Liga com:** `App.tsx` e, na próxima trilha, a loja de dados.

#### Explicação
O navegador só sabe abrir uma página HTML. A do MyKhaos é quase vazia. Tem o título, os ícones e estas duas linhas, que são o segredo:

```
// index.html
<div id="root"></div>
<script type="module"
  src="/src/main.tsx"></script>
```

A primeira é uma **moldura vazia**, chamada `root`. A segunda manda rodar o `main.tsx`. É esse arquivo que pega a moldura e põe o app dentro.

Por isso, quando algo quebra logo na abertura, a tela fica toda preta ou branca: a moldura está lá, mas ninguém a preencheu.

#### Exemplo
O miolo do `main.tsx` do MyKhaos:

```
// src/main.tsx
createRoot(
  document.getElementById('root')!
).render(
  <StrictMode>
    <ErrorBoundary scope="app">
      <DataProvider>
        <Cadeado>
          <App />
        </Cadeado>
      </DataProvider>
    </ErrorBoundary>
  </StrictMode>,
);
```

Leia como caixas, uma dentro da outra. Cada caixa cuida do que está dentro dela:

- `ErrorBoundary`: se algo quebrar, mostra uma saída em vez da tela vazia.
- `DataProvider`: abre os dados guardados e entrega para todo mundo. É a **loja**.
- `Cadeado`: se você pôs PIN, só deixa passar depois dele.
- `App`: as telas.

A ordem é uma decisão. O Cadeado fica **dentro** dos dados, porque precisa deles, e **fora** do App, para nada aparecer antes do PIN.

#### Vamos construir
Troque todo o conteúdo de `src/main.tsx` por este:

```
// mini-khaos/src/main.tsx
import {
  StrictMode,
} from 'react';
import {
  createRoot,
} from 'react-dom/client';
import App from './App.tsx';

const raiz = document
  .getElementById('root')!;

createRoot(raiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

E o de `src/App.tsx` por este:

```
// mini-khaos/src/App.tsx
export default function App() {
  return <h1>mini-khaos</h1>;
}
```

Salve os dois. No navegador aparece só o nome, em letras grandes. Parece pouco, mas o caminho inteiro está de pé: HTML, `main`, `App`.

Abra também o `index.html` do mini-khaos e troque `lang="en"` por `lang="pt-BR"`. Sem isso, o navegador pode oferecer para traduzir o seu app.

#### Exercício
1. Troque `'root'` por `'raiz'` só no `main.tsx` e salve. O que aparece? Aperte **F12**, abra **Console** e leia o erro. Depois desfaça.
2. No `App.tsx`, ponha um `<p>` com uma frase embaixo do `<h1>`. Deu erro? Envolva os dois num `<main>` e tente de novo.
3. Explique com suas palavras por que o Cadeado do MyKhaos fica fora do App.

> Dica: tela toda vazia? Aperte **F12** e olhe o **Console** antes de qualquer coisa. A primeira linha vermelha costuma dizer o arquivo.

#### Perguntas
- O que é o div com id root? | A moldura vazia onde o app é colocado
- O que o main.tsx faz? | Pega a moldura e põe o app dentro
- Para que serve o ErrorBoundary? | Mostrar uma saída quando algo quebra, em vez da tela vazia

#### Questionário
1. O app abre com a tela inteira vazia. O que isso costuma indicar?
- [ ] O index.html foi apagado do site
- [x] Algo quebrou antes de o app preencher a moldura
- [ ] Os dados do aparelho foram apagados pelo navegador
> A página abriu, mas o código que preenche o root parou no caminho.
2. Por que o Cadeado fica dentro do DataProvider?
- [ ] Porque assim o PIN vai ao GitHub
- [ ] Porque o React só aceita um componente por arquivo
- [x] Porque ele precisa dos dados para funcionar
> Quem está dentro da caixa pode usar o que ela entrega.
3. Um componente devolve um h1 e um p, soltos, um embaixo do outro. O que falta?
- [ ] Um arquivo separado para cada um dos dois
- [x] Uma caixa só em volta dos dois
- [ ] Um id em cada um
> Um componente devolve uma peça única. Duas peças precisam de um pai.

### Tópico: TypeScript: etiquetas que pegam erro cedo
Fontes: https://www.typescriptlang.org/pt/docs/handbook/typescript-from-scratch.html, https://www.typescriptlang.org/docs/handbook/2/everyday-types.html, https://www.typescriptlang.org/pt/play/, https://www.youtube.com/watch?v=QoqDr4H2G8U

#### Ficha do bloco
- **É:** ferramenta, e o começo dos dados.
- **Mora em:** `src/types.ts`.
- **Liga com:** todos os arquivos: cada um usa essas etiquetas.

#### Explicação
JavaScript aceita quase tudo. Some um número com um texto e ele não reclama: devolve um resultado estranho, e você descobre semanas depois, num total errado.

**TypeScript** é JavaScript com etiquetas. Você diz o que cada coisa é, e um conferente aponta o erro **antes** de o app rodar. As etiquetas não vão para o celular: na montagem elas são jogadas fora. Servem só para quem constrói.

As que você mais vai ver:

- `string`: texto. `number`: número. `boolean`: sim ou não.
- `string[]`: uma lista de textos.
- `string | null`: texto **ou** nada. A barra quer dizer "ou".
- `interface`: a ficha de um objeto, com todos os campos.

O `null` merece atenção. Ele é um "vazio de propósito", e o TypeScript obriga você a pensar nele: se uma data pode ser nula, não dá para usar sem conferir antes.

#### Exemplo
As formas de pagar, no MyKhaos:

```
// src/types.ts
export type PaymentMethod =
  'pix' | 'debito' | 'dinheiro'
  | 'boleto' | 'cartao' | 'vale';
```

Não é "um texto qualquer". É **um destes seis**. Se alguém escrever `'cartão'`, com til, o conferente barra na hora. Sem a etiqueta, a compra seria salva e sumiria da fatura, sem aviso nenhum.

#### Vamos construir
Crie `src/tipos.ts`. É a ficha de um gasto:

```
// mini-khaos/src/tipos.ts
export type Forma =
  | 'pix'
  | 'dinheiro'
  | 'boleto';

export interface Gasto {
  id: string;
  nome: string;
  valor: number;
  forma: Forma;
  /** Dia em que vence. */
  vence: string;
  /** null = em aberto. */
  pagoEm: string | null;
  criadoEm: string;
}
```

O `/** ... */` é um comentário especial: o editor mostra o texto quando você passa o mouse no campo.

Agora veja o conferente trabalhar. Crie `src/teste.ts` com um erro de propósito:

```
import type {
  Forma,
} from './tipos.ts';

export const f: Forma = 'pixx';
```

Rode `npm run build`. Ele para e mostra:

```
Type '"pixx"' is not assignable
to type 'Forma'.
Did you mean '"pix"'?
```

Em português: `pixx` não serve para `Forma`; você quis dizer `pix`? Apague o `src/teste.ts`.

#### Exercício
1. No editor, passe o mouse em cima de `vence` e de `pagoEm`. O que aparece?
2. Crie de novo o `teste.ts`, agora com um `Gasto` sem o campo `valor`. Leia a mensagem inteira antes de olhar o código.
3. Por que `pagoEm` é `string | null`, e não um `boolean` chamado `pago`? Escreva o que se perderia.

> Dica: leia o erro do TypeScript de trás para a frente. A última linha costuma ser a mais concreta, e muitas vezes já traz a resposta.

#### Perguntas
- Quando o TypeScript aponta o erro? | Antes de o app rodar
- O que quer dizer string | null? | Texto ou vazio de propósito
- As etiquetas vão para o celular? | Não, são jogadas fora na montagem

#### Questionário
1. Por que PaymentMethod lista seis palavras em vez de aceitar qualquer texto?
- [x] Para barrar uma palavra errada antes de o app rodar
- [ ] Para o app ocupar menos espaço no aparelho
- [ ] Para traduzir sozinho as formas de pagar em outra língua
> Com a lista fechada, um erro de digitação vira aviso, e não um dado perdido.
2. O campo pagoEm guarda uma data ou null. O que se ganha em relação a um simples sim ou não?
- [ ] Gravar mais rápido no aparelho
- [ ] Deixar o campo de fora quando a conta é um boleto
- [x] Saber também o dia em que foi pago
> Null já diz que está em aberto, e a data conta quando foi pago.
3. O TypeScript encontrou um erro e parou a montagem. O que aconteceu com quem usa o app?
- [ ] Ficou sem o app até o conserto
- [ ] Recebeu a versão nova com um aviso
- [x] Nada: a versão com erro nem foi publicada
> É para isso que ele serve: o erro fica com quem constrói.

### Tópico: Arquivos que se emprestam: import e export
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Modules, https://nodejs.org/pt-br/learn/typescript/run-natively

#### Ficha do bloco
- **É:** ferramenta, a cola entre os arquivos.
- **Mora em:** no topo de quase todo arquivo.
- **Liga com:** é a própria ligação: o `import` diz de quem o bloco depende.

#### Explicação
Cada arquivo é uma caixa fechada. O que está dentro só existe ali, a não ser que ele **empreste**:

- `export` põe algo na vitrine: "outros podem usar".
- `import` pega emprestado: "quero aquilo, daquele arquivo".

Por isso as primeiras linhas de um arquivo são uma pista preciosa. Antes de ler o código, leia os imports: eles contam com o que o bloco se liga. Um arquivo que importa `react` é tela ou loja. Um que importa só `types` e `utils` é regra.

O caminho começa com `./` quando o arquivo é do projeto (`./utils.ts`) e sem nada quando é uma peça de fora (`react`).

#### Exemplo
O topo do arquivo de regras de Finanças:

```
// src/finance.ts
import {
  addMonths, clampDay, dayOf,
  monthKey, pad, sum, todayISO,
  stableId, uid
} from './utils.ts';
```

Só com isso você já sabe: ele mexe com meses, dias, somas e a data de hoje, e **não** toca em tela. E este é um dos emprestados:

```
// src/utils.ts
export const pad = (n: number) =>
  String(n).padStart(2, '0');
```

`pad` põe um zero na frente: 5 vira `05`. Uma linha, usada em muitos lugares. Se cada tela tivesse a sua, um dia uma delas estaria diferente.

O `=>` é um jeito curto de escrever uma função. Leia "recebe `n` e devolve isto".

#### Vamos construir
Crie `src/util.ts`, com o seu `pad` e a data de hoje:

```
// mini-khaos/src/util.ts
export const pad = (n: number) =>
  String(n).padStart(2, '0');

export function hoje(): string {
  const d = new Date();
  const mes = d.getMonth() + 1;
  return [
    d.getFullYear(),
    pad(mes),
    pad(d.getDate()),
  ].join('-');
}
```

Dois detalhes que pegam todo mundo:

- `getMonth()` conta a partir do **zero**: janeiro é 0. Daí o `+ 1`.
- O `pad` não tira nada: em novembro, 11 continua 11.

Quer ver funcionando sem tela? O Node roda TypeScript direto. Crie `src/rascunho.ts`:

```
// mini-khaos/src/rascunho.ts
import {
  hoje,
} from './util.ts';

console.log(hoje());
```

E rode, na pasta do projeto:

```
node src/rascunho.ts
```

Sai a data de hoje, como `2026-12-27`. Esse `rascunho.ts` vai ser a sua bancada: troque o conteúdo dele à vontade durante o curso.

#### Cuidados
- Dois arquivos que se importam um ao outro viram um nó. Se acontecer, mova o que os dois usam para um terceiro.
- Para importar só uma etiqueta, use `import type`. O Node precisa disso para saber o que jogar fora.

#### Exercício
1. Tire o `export` do `pad` e tente importá-lo no rascunho. Leia o erro e devolva.
2. Tire o `+ 1` do mês e rode. Que data saiu? Devolva.
3. Abra `src/mood.ts` do MyKhaos no GitHub e leia só os imports. É tela, regra ou dados?

> Dica: antes de criar uma função, procure se ela já existe. No MyKhaos, quase tudo de data está em `utils.ts`. Função repetida é defeito esperando a hora.

#### Perguntas
- O que faz o export? | Deixa outros arquivos usarem aquilo
- O que os imports de um arquivo contam? | Com o que ele se liga
- Por que getMonth() pede + 1? | Porque os meses são contados a partir do zero

#### Questionário
1. Um arquivo importa só ./types.ts e ./utils.ts. O que ele deve ser?
- [x] Uma regra
- [ ] Uma tela
- [ ] A loja de dados, porque usa os tipos do app inteiro
> Sem React no topo, ele não desenha nada. Só pensa.
2. O que quer dizer o ./ no começo do caminho?
- [x] Que o arquivo é do próprio projeto
- [ ] Que o arquivo só pode ser lido
- [ ] Que a peça vai ser baixada da loja do npm na hora
> Sem o ./, o caminho aponta para uma peça de fora, como react.
3. Em janeiro, que número o getMonth() devolve?
Resposta: 0
> Os meses vão de 0 a 11. Por isso a função hoje() soma 1.

### Tópico: React em uma aula: componente e estado
Fontes: https://pt-br.react.dev/learn, https://pt-br.react.dev/learn/state-a-components-memory, https://pt-br.react.dev/learn/rendering-lists, https://pt-br.react.dev/learn/your-first-component

#### Ficha do bloco
- **É:** tela.
- **Mora em:** `src/ui.tsx` (peças) e `src/modules/` (telas).
- **Liga com:** as regras, que ela chama, e a loja, de onde lê.

#### Explicação
A parte 2 do curso é toda sobre telas. Aqui vai só o necessário para enxergar o que você constrói. São duas ideias.

**Componente** é uma função que devolve um pedaço de tela. Você junta componentes como peças de montar: o botão entra no cartão, o cartão entra na tela.

**Estado** é a memória de um componente: o que está escrito no campo, se a janela está aberta. A frase que resume o React é esta: **você muda o estado, e a tela se redesenha sozinha**. Ninguém escreve "agora apague aquela linha e ponha outra".

O estado vem em par:

- o valor de agora;
- a função que troca o valor.

#### Exemplo
Um componente de verdade, o menor de todos. É o texto cinza de "nada por aqui":

```
// src/ui.tsx
export function Empty(
  { children }:
  { children: ReactNode }
) {
  return <p className="empty">
    {children}
  </p>;
}
```

`children` é o que você põe dentro dele. Todas as listas vazias do app usam essa peça. Mudou a cor aqui, mudou em todas.

E um estado, na tela de uma despesa: a janela de pagamento está aberta?

```
// ExpenseDetail.tsx
const [paying, setPaying] =
  useState(false);
```

Começa em `false`, fechada. O botão **Marcar como paga** só faz `setPaying(true)`, e a janela aparece.

#### Vamos construir
Troque o `src/App.tsx` por este. É um campo, um botão e uma lista:

```
// mini-khaos/src/App.tsx
import { useState } from 'react';
import { hoje } from './util.ts';

export default function App() {
  const [itens, setItens] =
    useState<string[]>([]);
  const [nome, setNome] =
    useState('');

  function guardar() {
    const limpo = nome.trim();
    if (!limpo) return;
    setItens([...itens, limpo]);
    setNome('');
  }

  return (
    <main>
      <h1>mini-khaos</h1>
      <p>Hoje: {hoje()}</p>
      <input
        value={nome}
        onChange={(e) =>
          setNome(e.target.value)
        }
      />
      <button onClick={guardar}>
        Guardar
      </button>
      <ul>
        {itens.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </main>
  );
}
```

Leia as partes:

- Dois estados: a lista `itens` e o texto `nome`.
- `guardar` limpa os espaços, recusa o vazio e põe o nome novo no fim da lista.
- `value` e `onChange` são o vaivém do campo: mostra o estado, e avisa quando você digita.
- As chaves `{ }` abrem uma janela de código dentro da tela.
- `map` transforma cada nome numa linha. O `key` é o crachá da linha.

Digite "Luz", toque em **Guardar**. Digite "Internet", guarde de novo. Funciona!

Agora recarregue a página. **Sumiu tudo.** O estado vive na memória da tela, e a memória some quando ela fecha. Resolver isso é a próxima trilha inteira.

#### Exercício
1. Guarde "Luz" duas vezes e olhe o **Console** (tecla **F12**). O React reclama do quê?
2. Mostre embaixo do botão quantos itens há: `{itens.length}`. Precisou mandar o número mudar?
3. Tire o `setNome('')`. O que muda no uso?

> Dica: se a tela não muda quando deveria, quase sempre alguém mexeu no valor direto, sem usar a função que troca. É a função que avisa o React.

#### Perguntas
- O que é um componente? | Uma função que devolve um pedaço de tela
- O que acontece quando o estado muda? | O React redesenha a tela sozinho
- Por que a lista some ao recarregar? | Porque o estado vive só na memória da tela

#### Questionário
1. Você mudou a cor do componente Empty. Quantas telas mudam?
- [ ] Só a que estava aberta
- [x] Todas as que usam essa peça
- [ ] Nenhuma, até cada tela ser aberta e salva de novo
> É a vantagem da peça única: um lugar para mudar.
2. O que o par de useState entrega?
- [x] O valor de agora e a função que troca
- [ ] O valor antigo e o valor novo
- [ ] O valor de agora e uma cópia guardada no aparelho
> Você lê o primeiro e chama a segunda quando algo muda.
3. Com dois itens chamados Luz, o React reclama. Por quê?
- [ ] Porque uma lista não aceita dois textos iguais
- [ ] Porque o campo não foi limpo depois do primeiro
- [x] Porque os dois ficaram com o mesmo crachá
> O key precisa ser único. Na próxima trilha, cada gasto ganha um id só dele.

### Tópico: Compilar: do código ao site
Fontes: https://vite.dev/guide/build, https://docs.npmjs.com/cli/v11/commands/npm-ci/, https://docs.github.com/pt/actions/get-started/understand-github-actions

#### Ficha do bloco
- **É:** ferramenta.
- **Mora em:** `package.json`, `vite.config.ts` e `.github/workflows/deploy.yml`.
- **Liga com:** o site publicado, que é o resultado dela.

#### Explicação
O que você escreve não é o que o celular recebe. No meio, há a **montagem** (em inglês, build):

1. O TypeScript confere as etiquetas. Achou erro? Para tudo.
2. O Vite traduz `.ts` e `.tsx` para JavaScript comum.
3. Junta as centenas de arquivos em poucos e tira espaços e comentários.
4. Dá a cada um um nome com código, como `index-C5dvqDCy.js`.

Esse código no nome é uma **impressão digital** do conteúdo. Mudou uma vírgula, muda o nome. Assim o navegador nunca confunde a versão guardada com a nova: nome novo, arquivo novo.

O resultado vai para a pasta `dist`. Ela não vai para o GitHub, porque sempre dá para gerar de novo.

#### Exemplo
Quando um PR do MyKhaos é mesclado, um computador do GitHub faz o que você faria à mão:

```
// deploy.yml
- run: npm ci
- run: npm test
- run: npm run build
```

`npm ci` instala as peças exatamente como na nota fiscal (`package-lock.json`). Depois vêm os testes. Só se todos passarem o app é montado e publicado. Um erro em qualquer linha para a fila, e o site continua na versão anterior, funcionando.

Outra decisão, no `vite.config.ts`:

```
// vite.config.ts
base: './',
```

O site do MyKhaos mora numa subpasta, `/Central-Pessoal/`, e não na raiz. O `./` diz "procure os arquivos perto da página". Sem isso, ele procuraria na raiz, não acharia nada, e a tela ficaria vazia.

#### Vamos construir
Monte o mini-khaos:

```
npm run build
```

Procure a pasta `dist`. Dentro há um `index.html` e uma pasta `assets`, com um arquivo `.js`. Abra esse arquivo: seu código está lá, espremido.

Para ver a versão montada funcionando:

```
npm run preview
```

Agora prepare a subpasta. Em `vite.config.ts`, acrescente a linha `base`:

```
// mini-khaos/vite.config.ts
export default defineConfig({
  base: './',
  plugins: [react()],
})
```

Monte de novo e olhe o `dist/index.html`: os endereços passaram a começar com `./`.

#### Cuidados
- O `npm run dev` **não** confere os tipos: ele só traduz. Por isso, antes de dar algo por pronto, rode o `build`.
- Nunca mexa direto na `dist`. A próxima montagem apaga tudo.

#### Exercício
1. Anote o nome do arquivo em `dist/assets`. Mude um texto no `App.tsx`, monte de novo e compare.
2. Monte outra vez sem mudar nada. O nome mudou?
3. O que aconteceria com o site do MyKhaos se um teste falhasse depois do merge?

> Dica: publicou e continua vendo a versão antiga? Antes de procurar defeito, feche o app de verdade e abra de novo.

#### Perguntas
- O que a montagem faz primeiro? | Confere os tipos; com erro, para tudo
- Por que os arquivos têm um código no nome? | Para o navegador saber quando o conteúdo mudou
- Para que serve base: './'? | Para o app funcionar dentro de uma subpasta

#### Questionário
1. O mini-khaos funciona no npm run dev, mas o npm run build para com erro de tipo. Como pode?
- [ ] O build usa o código do GitHub
- [x] O dev só traduz; quem confere os tipos é o build
- [ ] O dev esconde os erros de propósito
> Por isso o build é a prova final antes de publicar.
2. Um teste falhou na publicação do MyKhaos. O que quem usa o app vê?
- [ ] Uma tela de manutenção
- [ ] A versão nova, sem a parte que falhou no teste
- [x] A versão anterior, funcionando
> A fila para no erro, e o site só é trocado no fim dela.
3. Por que a pasta dist não vai para o GitHub?
- [ ] Porque o GitHub recusa essa pasta
- [x] Porque dá para gerar de novo a qualquer hora
- [ ] Porque ela guarda os dados pessoais de quem usa o app
> Só se guarda o que não dá para refazer: o código que você escreveu.

### Tópico: Tela, regra ou dados? Pedir com precisão
Fontes: https://github.com/leoemfs/Central-Pessoal, https://pt-br.react.dev/learn/thinking-in-react

#### Ficha do bloco
- **É:** jeito de trabalhar.
- **Mora em:** no pedido que você faz ao Claude.
- **Liga com:** as três camadas da primeira aula.

#### Explicação
Você não precisa escrever o código do MyKhaos para mandar bem nele. Precisa **localizar** o problema. Um pedido que diz a camada, o lugar e o esperado economiza uma investigação inteira.

As perguntas que localizam:

- **O número ou o texto está errado?** Provavelmente é regra.
- **Está certo, mas feio, cortado ou fora do lugar?** É tela.
- **Sumiu, voltou ou apareceu dobrado?** São dados.
- **Está certo num aparelho e errado no outro?** São dados, na parte de juntar as cópias.
- **Só aconteceu depois de atualizar?** Pode ser a versão guardada pelo navegador.

E o pedido completo tem quatro pedaços: **onde** (a tela, com as palavras que aparecem nela), **o que aconteceu**, **o que devia acontecer** e **como repetir**.

#### Exemplo
O mesmo problema, em dois pedidos:

> A fatura está errada, arruma aí.

> Em Finanças, comprei no cartão no dia 10. O cartão fecha dia 10. A compra entrou na fatura de novembro e devia entrar na de dezembro. Parece regra. Repete com qualquer compra no dia do fechamento.

O segundo leva direto a uma função de quatro linhas, com o caso de teste já pronto. E é mesmo uma decisão que está no código: compra **no dia** do fechamento vai para a próxima.

```
// src/finance.ts
const closeMonth =
  dayOf(purchaseDate)
    < closingThisMonth
    ? month
    : addMonths(month, 1);
```

O `<` é a regra inteira. Se fosse `<=`, a compra do dia 10 entraria na outra fatura.

#### Vamos construir
Abra uma nota e crie o seu modelo de pedido, para copiar sempre:

```
Onde: (tela e palavras da tela)
Aconteceu:
Esperado:
Como repetir:
Camada: tela, regra ou dados?
Não mexer em:
```

A última linha protege o resto do app. Quem constrói tende a arrumar o que vê pelo caminho.

#### Exercício
1. Pegue três itens antigos da sua lista de ideias ou defeitos e reescreva no modelo.
2. Diga a camada de cada um: "a barra cobre o último item da lista", "o total do ano não bate com a soma dos meses", "apaguei uma nota no celular e ela voltou".
3. Mostre um dos pedidos ao Claude e pergunte só isto: o que ainda falta aqui?

> Dica: não sabe a camada? Diga o que você viu e escreva "não sei a camada". É mais útil que um palpite com cara de certeza.

#### Prompt para praticar
> Vou descrever cinco problemas de um app, um por vez. Para cada um, espere eu dizer se é tela, regra ou dados e por quê. Depois me corrija em duas frases e diga que pergunta eu poderia ter feito para ter certeza. Comece pedindo o primeiro.

#### Perguntas
- Algo sumiu ou apareceu dobrado: que camada? | Dados
- Quais são os quatro pedaços de um bom pedido? | Onde, o que aconteceu, o esperado e como repetir
- Para que serve a linha "Não mexer em"? | Para proteger o resto do app de mudanças fora do pedido

#### Questionário
1. Apaguei uma nota no celular, e ela voltou quando abri o computador. Que camada é essa?
- [ ] Tela
- [ ] Regra
- [x] Dados
> Duas cópias foram juntadas, e a exclusão se perdeu no caminho.
2. Qual destes pedidos economiza mais tempo?
- [x] Em Agenda, no dia 31, o botão Repetir todo mês pula fevereiro; devia usar o dia 28
- [ ] A repetição da Agenda não funciona direito e precisa ser refeita por completo, com cuidado
- [ ] Quando puder, olhe a Agenda inteira, porque acho que há vários erros de data espalhados nela
> Ele diz onde, o que aconteceu, o esperado e como repetir.
3. O cartão fecha dia 10. No MyKhaos, uma compra no próprio dia 10 entra em qual fatura?
- [ ] Na que está fechando, porque o dia 10 ainda conta
- [x] Na próxima
- [ ] Na que tiver mais limite livre naquele momento
> O código usa menor que, e não menor ou igual: no dia do fechamento já é a próxima.

# Prova: O mapa do app e as ferramentas
1. O que acontece logo depois que uma regra devolve os dados novos?
- [ ] A regra desenha a tela com o resultado
- [x] Os dados são guardados e a tela se redesenha
- [ ] A tela pede para a pessoa confirmar a gravação
> Tela, regra, dados e tela de novo: o caminho é sempre esse.
2. Você achou um arquivo em src/modules com final .tsx. O que ele é?
- [ ] Um teste
- [x] Uma tela
- [ ] Uma configuração da montagem do app
> A pasta e a terminação já contam a camada.
3. Qual arquivo garante que todos instalem exatamente as mesmas versões das peças?
- [ ] package.json
- [ ] node_modules, que guarda as peças já baixadas
- [x] package-lock.json
> O package.json aceita uma faixa de versões; o lock anota a exata.
4. Qual a diferença entre npm run dev e npm run build?
- [x] O dev mostra o app enquanto se constrói; o build monta a versão de publicar
- [ ] O dev é para o celular e o build é para o computador
- [ ] O dev guarda os dados de verdade; o build usa dados inventados para testar
> São os dois trabalhos do Vite.
5. No MyKhaos, o que envolve o App para tratar um erro sem deixar a tela vazia?
- [x] O ErrorBoundary
- [ ] O DataProvider
- [ ] O StrictMode
> Ele é a rede de proteção: mostra uma saída quando algo quebra.
6. O que o TypeScript faz com a palavra 'cartão' num campo que só aceita 'cartao'?
- [ ] Troca pela palavra mais parecida
- [x] Aponta o erro antes de o app rodar
- [ ] Aceita, e avisa só na hora de salvar
> Ele até sugere a parecida, mas quem conserta é você.
7. Para saber com o que um arquivo se liga, o que você lê primeiro?
- [ ] O nome das funções, do fim para o começo
- [x] Os imports, no topo
- [ ] Os comentários espalhados pelo código
> Eles são a lista do que o arquivo pega emprestado.
8. Que pasta a montagem cria com o app pronto para publicar?
Resposta: dist
> Ela não vai para o GitHub, porque sempre dá para gerar de novo.

## Trilha: Dados: guardar sem perder
Descrição: O desenho dos dados, a porta que conserta o que chega, o armário do navegador e a loja que entrega tudo às telas.

O mini-khaos esquece tudo ao recarregar. Esta trilha resolve isso, e resolve do jeito do MyKhaos: sem servidor, com tudo guardado **no aparelho** da pessoa.

Isso muda o peso das coisas. Se um site comum erra, o dono arruma no servidor. Aqui o único exemplar dos dados está no celular de quem usa. Por isso metade desta trilha é sobre **não perder nada**: registro com defeito, versão antiga, app fechado no meio da gravação, dois aparelhos.

A ordem é a da construção: primeiro o desenho, depois a porta de entrada, depois o armário e a loja, e por último os cuidados.

> Vá fazendo as aulas em ordem. Cada uma usa o arquivo da anterior, e no fim da trilha o seu app abre, guarda e faz cópia.

### Tópico: O desenho dos dados: uma ficha para cada coisa
Fontes: https://www.typescriptlang.org/docs/handbook/2/everyday-types.html, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Working_with_objects, https://www.youtube.com/watch?v=OHSOGU4qTb8

#### Ficha do bloco
- **É:** dados.
- **Mora em:** `src/types.ts`.
- **Liga com:** tudo. Regra, tela e gravação usam as mesmas fichas.

#### Explicação
Antes de qualquer tela, decida **o que o app precisa lembrar**. É a decisão mais cara do projeto, porque tela se refaz numa tarde, e dado guardado no celular das pessoas fica lá por anos.

Três regras de desenho que o MyKhaos segue:

- **Cada coisa tem a sua ficha.** Gasto, cartão, nota, hábito: um `interface` para cada.
- **Ficha aponta para ficha pelo id.** A despesa não guarda o nome da categoria: guarda o `categoryId`. Mudou o nome da categoria? Muda em todas as despesas, sem tocar nelas.
- **O que dá para calcular não se guarda.** O total do mês não está em lugar nenhum. Se estivesse, um dia ele não bateria com a soma, e ninguém saberia qual dos dois está certo.

No topo, uma ficha junta todas: `AppData`, com tudo o que o app sabe.

#### Exemplo
Um pedaço da ficha de despesa. Os comentários estão assim no código:

```
// src/types.ts
export interface Expense {
  id: string;
  kind: ExpenseKind;
// …
  description: string;
  categoryId: string;
  amount: number;
  method: PaymentMethod;
  cardId: string | null;
  /** Vencimento. No cartão, é o
      vencimento da fatura. */
  dueDate: string;
```

E a ficha que junta todas:

```
// src/types.ts
export interface AppData {
  version: 2;
  tasks: Task[];
  events: CalendarEvent[];
// …
  expenses: Expense[];
```

O `version` parece detalhe e é um seguro: se um dia o desenho mudar muito, o app sabe de que época são os dados que abriu.

#### Vamos construir
Você já tem a ficha `Gasto`. Falta a que junta tudo. No fim de `src/tipos.ts`, acrescente:

```
// mini-khaos/src/tipos.ts
/** Tudo o que o app guarda. */
export interface Dados {
  versao: 1;
  gastos: Gasto[];
  /** Com defeito, à parte. */
  descartados: unknown[];
}
```

O campo `descartados` é o lugar dos registros que chegarem quebrados. O tipo `unknown[]` quer dizer "uma lista de sei lá o quê": é honesto, porque se soubéssemos o que é, não estaria quebrado. Ele entra em ação daqui a cinco aulas.

#### Cuidados
- Dinheiro, data e "nada" pedem decisão desde o começo. Aqui: número em reais, data como texto `AAAA-MM-DD` e `null` para "ainda não".
- Não crie campo "para o futuro". Campo sem uso confunde, e acrescentar depois é fácil, como mostra a aula do campo novo.

#### Exercício
1. Desenhe no papel a ficha de um **empréstimo**: algo seu que está com outra pessoa. Quais campos? Quais podem ser `null`?
2. Você pôs um campo "está atrasado"? Pense de novo: isso se guarda ou se calcula?
3. No GitHub, abra `src/types.ts` e procure `interface Habit`. Ache dois campos que podem ser `null` e leia no comentário o que o `null` quer dizer em cada um.

> Dica: a pergunta que salva o desenho é: se esse valor ficar errado, consigo refazer a partir dos outros? Se sim, não guarde.

#### Perguntas
- Por que a despesa guarda o id da categoria e não o nome? | Para o nome mudar num lugar só
- O total do mês fica guardado? | Não, é calculado na hora
- Para que serve o version em AppData? | Para saber de que época são os dados

#### Questionário
1. A categoria Mercado virou Supermercado. Quantas despesas o app precisa alterar?
- [x] Nenhuma
- [ ] Todas
- [ ] Só as do mês atual, porque as antigas já fecharam
> Elas guardam o id da categoria. O nome mora num lugar só.
2. Um campo mesesAtrasados foi guardado em cada conta. Qual é o risco?
- [ ] Deixar a soma das contas mais lenta
- [ ] Impedir que a conta seja apagada
- [x] Ficar errado com o tempo, sem ninguém perceber
> O atraso muda todo dia. O que muda sozinho se calcula na hora.
3. O que unknown[] diz sobre descartados?
- [ ] Que a lista está sempre vazia
- [ ] Que só o TypeScript lê a lista
- [x] Que não sabemos o formato do que está lá
> Registro quebrado pode vir de qualquer jeito, e a etiqueta admite isso.

### Tópico: O app vazio: todo dado tem um começo
Fontes: https://www.typescriptlang.org/docs/handbook/2/everyday-types.html, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Working_with_objects

#### Ficha do bloco
- **É:** dados.
- **Mora em:** `src/data.ts`, na função `emptyData`.
- **Liga com:** a primeira abertura do app, o botão de apagar tudo e todos os testes.

#### Explicação
O que o app mostra para quem acabou de instalar? Se a resposta for "um erro", faltou esta aula.

O MyKhaos tem uma função que devolve o **app vazio, porém completo**: toda lista existe, sem nada dentro; toda configuração tem um valor escolhido. Assim nenhuma tela precisa perguntar "essa lista existe?". Existe sempre.

Vazio e inexistente são coisas diferentes:

- lista vazia: "não há nenhuma despesa". A tela mostra "nada por aqui".
- lista inexistente: "que lista?". A tela quebra.

Essa função única também evita discussão. O valor inicial de cada coisa está **num lugar só**. Quer saber se o tema começa claro ou escuro? É ali.

#### Exemplo
O começo da função real:

```
// src/data.ts
export function emptyData()
  : AppData {
  return {
    version: 2,
    tasks: [],
    events: [],
```

São dezenas de linhas assim, e o TypeScript confere: se alguém criar um campo em `AppData` e esquecer daqui, o app não monta.

Um detalhe fino. As categorias padrão (Contas de casa, Alimentação, Transporte…) **não** estão no vazio. Elas são plantadas uma vez, e o app anota que já plantou:

```
// src/data.ts
if (!next.settings
  .seededCategories) {
```

Sem essa anotação, quem apagasse a categoria Streaming veria ela voltar em toda abertura. O app estaria discutindo com a pessoa.

#### Vamos construir
Crie `src/dados.ts`:

```
// mini-khaos/src/dados.ts
import type {
  Dados,
} from './tipos.ts';

/** O app na primeira abertura. */
export function vazio(): Dados {
  return {
    versao: 1,
    gastos: [],
    descartados: [],
  };
}
```

O `: Dados` depois dos parênteses é uma promessa: "esta função devolve um `Dados`". Tire a linha `gastos: [],` e veja o editor cobrar a promessa. Depois devolva.

Por que uma **função**, e não um valor pronto? Porque cada chamada entrega um vazio **novo**. Com um valor só, dois pedaços do app dividiriam a mesma lista, e mexer numa mexeria na outra.

#### Exercício
1. Liste três telas do MyKhaos que você já viu vazias. O que cada uma dizia?
2. Escreva a frase que o mini-khaos vai mostrar quando não houver gasto. Ela deve dizer o que fazer, e não só "vazio".
3. Pense num app que perguntou coisas demais na primeira abertura. Quais daquelas perguntas podiam ter um valor inicial?

> Dica: teste sempre o app vazio. Quem constrói vive com a tela cheia de dados e esquece que todo mundo começa do zero.

#### Perguntas
- O que emptyData devolve? | O app vazio, mas com todos os campos
- Qual a diferença entre lista vazia e inexistente? | A vazia mostra "nada por aqui"; a inexistente quebra a tela
- Por que anotar que as categorias já foram criadas? | Para não voltarem se a pessoa apagar

#### Questionário
1. Alguém criou um campo novo em AppData e esqueceu de pôr no emptyData. O que acontece?
- [ ] O campo aparece vazio para todos
- [x] O TypeScript aponta e o app não monta
- [ ] Só a tela nova quebra
> A função prometeu um AppData completo, e o conferente cobra.
2. Uma pessoa apagou a categoria Lazer. O que impede a categoria de voltar?
- [x] A anotação de que as categorias padrão já foram criadas
- [ ] A lista de excluídos, que é consultada a cada toque
- [ ] O fato de o emptyData ser chamado uma vez por mês
> Com seededCategories ligado, o app não planta de novo.
3. Por que vazio é uma função, e não um valor pronto?
- [ ] Porque funções ocupam menos memória que valores
- [ ] Porque só funções podem ser usadas em outros arquivos
- [x] Porque cada chamada entrega uma cópia nova
> Assim ninguém mexe sem querer na lista do vizinho.

### Tópico: Id, data e carimbo: o crachá de cada registro
Fontes: https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Date

#### Ficha do bloco
- **É:** dados.
- **Mora em:** `src/utils.ts`.
- **Liga com:** a tela (o `key` das listas), a exclusão e a junção de dois aparelhos.

#### Explicação
Todo registro nasce com três marcas.

**O id é o crachá.** Nome repete, valor repete, data repete. O id não. É por ele que o app diz "apague esta", mesmo com duas contas chamadas Luz. Ele é sorteado, comprido e sem significado, de propósito: se fosse "luz-150", mudaria quando o valor mudasse.

**A data do dia é um texto**, no formato `AAAA-MM-DD`. Do maior para o menor: ano, mês, dia. Esse formato tem uma mágica: em ordem alfabética, ele já está em ordem de tempo. Dá para comparar duas datas com `<`, sem conta nenhuma.

**O carimbo é o instante exato** em que algo aconteceu, com hora e segundos. Serve para saber quem veio depois de quem.

#### Exemplo
O sorteio do id, no MyKhaos:

```
// src/utils.ts
return crypto.randomUUID();
```

E um caso especial, muito esperto. A conta fixa do mês que vem é criada pelo app, e não por você. Se o celular e o computador criarem cada um a sua, com ids sorteados, a conta aparece **dobrada** quando os dois se juntarem. Por isso, o que o app cria sozinho usa um id **calculado**:

```
// src/finance.ts
id: t.seriesId
  ? stableId(t.seriesId, k + 1)
  : uid(),
```

Mesma série, mesmo número, mesmo id em qualquer aparelho. Se tem série, calcula; senão, sorteia.

E a data do dia vem com um aviso no comentário:

```
// src/utils.ts
/** Data local (não UTC) no
    formato AAAA-MM-DD. */
```

#### Vamos construir
No topo de `src/dados.ts`, o import passa a trazer as duas fichas:

```
// mini-khaos/src/dados.ts
import type {
  Dados, Gasto,
} from './tipos.ts';
```

E no fim do arquivo, a função que faz nascer um gasto:

```
// mini-khaos/src/dados.ts
export function criarGasto(
  nome: string,
  valor: number,
  vence: string,
): Gasto {
  const agora = new Date();
  return {
    id: crypto.randomUUID(),
    nome,
    valor,
    forma: 'pix',
    vence,
    pagoEm: null,
    criadoEm: agora.toISOString(),
  };
}
```

Quem chama só diz o que sabe: nome, valor e vencimento. O resto, a função preenche.

#### Cuidados
- `toISOString()` devolve a hora de **Londres**, sem fuso. Ótimo para carimbo, péssimo para "que dia é hoje": no Brasil, depois das nove da noite, já daria amanhã. Por isso o `hoje()` monta a data com o relógio do aparelho.
- Nunca use a posição na lista como id. Apagou o primeiro, todos mudam de número.

#### Exercício
1. No `rascunho.ts`, crie dois gastos iguais e mostre os dois ids com `console.log`.
2. Compare `'2026-12-05' < '2026-12-10'` e depois `'5/12' < '10/12'`. Qual deu errado, e por quê?
3. Explique por que uma conta fixa usa id calculado e uma compra avulsa usa id sorteado.

> Dica: o texto `AAAA-MM-DD` também corta bem. Os sete primeiros caracteres são o mês, e a próxima trilha usa isso o tempo todo.

#### Perguntas
- Por que não usar o nome como id? | Porque nomes repetem e mudam
- Qual a vantagem do formato AAAA-MM-DD? | A ordem alfabética é a ordem do tempo
- Quando o MyKhaos calcula o id em vez de sortear? | Quando o próprio app cria o item, para não dobrar em dois aparelhos

#### Questionário
1. O celular e o computador criaram a conta fixa de janeiro, cada um a sua. Por que ela não dobra?
- [x] Porque os dois calcularam o mesmo id
- [ ] Porque só o celular pode criar contas fixas
- [ ] Porque o app compara os nomes e apaga a repetida
> Mesma série e mesmo número dão o mesmo id em qualquer aparelho.
2. Às 22h no Brasil, um app grava a data do dia com toISOString(). O que acontece?
- [ ] Grava o dia certo
- [ ] Grava sem data, porque a hora de Londres não serve aqui
- [x] Grava o dia seguinte
> Em Londres já é o outro dia. Data do dia se monta com o relógio do aparelho.
3. Qual destas datas, guardadas como texto, fica em ordem de tempo sem nenhuma conta?
- [x] 2026-12-27
- [ ] 27/12/2026
- [ ] 12-27-2026
> Do maior para o menor, a ordem das letras é a ordem do tempo.

### Tópico: Copiar em vez de mudar
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Spread_syntax, https://pt-br.react.dev/learn/updating-arrays-in-state, https://pt-br.react.dev/learn/updating-objects-in-state

#### Ficha do bloco
- **É:** dados, e um costume que vale para todas as regras.
- **Mora em:** todas as funções que mudam algo, como as de `src/finance.ts`.
- **Liga com:** a tela, que só se redesenha quando recebe um objeto novo.

#### Explicação
Imagine uma folha com os seus dados. Há dois jeitos de mudar uma linha: riscar a folha, ou fazer uma **folha nova** com a linha trocada e guardar a antiga.

O MyKhaos sempre faz a folha nova. Três motivos:

- **A tela percebe.** O React compara: é a mesma folha? Então nada mudou. Se você riscar a folha antiga, ele olha, vê a mesma e não redesenha.
- **Desfazer fica fácil.** A folha antiga continua inteira.
- **Dá para saber o que mudou.** Comparando a antiga com a nova, o app descobre o que gravar.

E não sai caro? Não, porque a cópia é esperta: as partes que não mudaram são **reaproveitadas**, e não copiadas. Só a linha trocada é nova.

O sinal para isso são os três pontinhos, `...`, que querem dizer "tudo o que havia aqui dentro".

- `{ ...g, valor: 200 }`: tudo do `g`, mas com outro valor.
- `[...lista, novo]`: tudo da lista, e mais um no fim.

#### Exemplo
Desmarcar um pagamento, no MyKhaos:

```
// src/finance.ts
return { ...d,
  expenses: d.expenses.map((x) =>
    (x.id === id
      ? { ...x, paidAt: null,
          updatedAt: stamp }
      : x)) };
```

Leia assim: devolva os mesmos dados, mas com outra lista de despesas. Nessa lista, a despesa com este id vira uma cópia com `paidAt` nulo. As outras passam **como estão**.

O `? :` é um "se" curto: se é ela, a cópia; senão, a própria.

#### Vamos construir
Crie `src/regras.ts` com a primeira regra que muda os dados:

```
// mini-khaos/src/regras.ts
import type {
  Dados, Gasto,
} from './tipos.ts';

export function adicionar(
  d: Dados,
  novo: Gasto,
): Dados {
  return {
    ...d,
    gastos: [...d.gastos, novo],
  };
}
```

Agora prove que ela não risca a folha. Troque o `src/rascunho.ts`:

```
// mini-khaos/src/rascunho.ts
import {
  criarGasto, vazio,
} from './dados.ts';
import {
  adicionar,
} from './regras.ts';

const a = vazio();
const luz = criarGasto(
  'Luz', 150, '2026-12-10',
);
const b = adicionar(a, luz);

console.log(a.gastos.length);
console.log(b.gastos.length);
console.log(a === b);
```

Rode com `node src/rascunho.ts`:

```
0
1
false
```

O `a` continua com zero gastos. O `b` tem um. E os dois não são a mesma folha.

#### Cuidados
- `push`, `sort` e `splice` mexem na própria lista. Copie antes, com `[...lista]`.
- Os três pontinhos copiam **um nível**. O que está mais dentro continua sendo o mesmo, e precisa da sua própria cópia se for mudar.

#### Exercício
1. No rascunho, troque a linha do `b` por `a.gastos.push(luz)` e compare os resultados. O que aconteceu com o `a`?
2. Escreva uma cópia da `luz` com o nome trocado para "Energia", usando `...`. A `luz` mudou?
3. Ache em `src/finance.ts`, no GitHub, três linhas com `{ ...d,`. O que cada uma troca?

> Dica: se a tela só atualiza quando você faz outra coisa, desconfie de folha riscada. Procure um `push` ou um `=` mexendo direto nos dados.

#### Perguntas
- Por que devolver uma cópia? | Para a tela perceber a mudança e nada antigo se perder
- O que { ...g, valor: 200 } faz? | Copia o g e troca só o valor
- O que push faz de perigoso? | Mexe na própria lista, em vez de criar outra

#### Questionário
1. Uma função fez d.gastos.push(novo) e devolveu o mesmo d. A tela não mudou. Por quê?
- [x] O React viu a mesma folha e achou que nada mudou
- [ ] O push só funciona com números
- [ ] O React espera a gravação terminar
> Ele compara o objeto, e não o que há dentro. Folha nova, tela nova.
2. Há 2.000 despesas e você desmarcou uma. Quantas fichas de despesa são criadas de novo?
- [ ] As duas mil, porque a lista foi copiada
- [ ] Nenhuma, só muda um campo
- [x] Só a da despesa que você desmarcou
> A lista é nova, mas as outras 1.999 fichas são as mesmas de antes.
3. O que [...lista, novo] devolve?
- [ ] Uma lista só com o item novo
- [x] Uma lista nova, com o novo no fim
- [ ] A mesma lista, com o novo no começo
> Os três pontinhos despejam os itens antigos, e o novo vem depois.

### Tópico: JSON: quando os dados viram texto
Fontes: https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Scripting/JSON, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse

#### Ficha do bloco
- **É:** dados.
- **Mora em:** no backup, na cópia da nuvem e na gravação de reserva (`src/db.ts`).
- **Liga com:** a porta de entrada, porque todo texto que volta precisa ser conferido.

#### Explicação
Dentro do app, os dados são objetos na memória. Para virar arquivo ou viajar pela internet, precisam virar **texto**. O formato mais usado no mundo para isso é o **JSON**.

São duas funções, uma para cada lado:

- `JSON.stringify(dados)`: objeto vira texto.
- `JSON.parse(texto)`: texto vira objeto.

Só que a viagem não é perfeita. O JSON conhece texto, número, sim ou não, `null`, lista e objeto. O resto se perde ou se transforma:

- um `Date` vira texto, e volta **como texto**;
- um campo com `undefined` some;
- `NaN`, o "não é um número", vira `null`.

Por isso o MyKhaos guarda datas já como texto e usa `null`, e não `undefined`, para "ainda não". O que entra na viagem é igual ao que sai.

#### Exemplo
Quando o armário principal do navegador falha, o MyKhaos guarda uma cópia de reserva. A reserva só aceita texto:

```
// src/db.ts
localStorage.setItem(
  FALLBACK_PREFIX + key,
  JSON.stringify(value));
```

E na volta:

```
// src/db.ts
return raw
  ? (JSON.parse(raw) as T)
  : undefined;
```

Repare no `as T`. É o programador dizendo ao TypeScript "confie, é deste tipo". Mas o conferente **não olha dentro do texto**: ele trabalha antes de o app rodar, e o texto só chega depois. Quem confere de verdade é a porta de entrada, daqui a duas aulas.

#### Vamos construir
Veja as perdas com os próprios olhos. Troque o rascunho:

```
// mini-khaos/src/rascunho.ts
const original = {
  nome: 'Luz',
  quando: new Date(0),
  nota: undefined,
};
const texto =
  JSON.stringify(original);
const volta = JSON.parse(texto);

console.log(texto);
console.log(typeof volta.quando);
console.log('nota' in volta);
```

A saída tem três linhas. A primeira é comprida e quebra na tela:

```
{"nome":"Luz","quando":
"1970-01-01T00:00:00.000Z"}
string
false
```

O `quando` entrou como data e voltou como `string`. O `nota` nem voltou. (O `new Date(0)` é o instante zero dos computadores, em 1970: serve para o resultado ser igual para todo mundo.)

#### Cuidados
- `JSON.parse` com um texto estragado dá **erro**, e não um objeto vazio. Quem abre arquivo escolhido pela pessoa precisa contar com isso.
- Backup é texto comum: qualquer um que abrir o arquivo lê tudo. No MyKhaos, dá para proteger a cópia com senha.

#### Exercício
1. No rascunho, rode `JSON.stringify({ v: NaN })`. O que saiu?
2. Rode `JSON.parse('{ nome: Luz }')`. Leia o erro e conserte o texto até funcionar.
3. Baixe um backup do seu MyKhaos e abra num editor de texto. Ache uma nota sua e a data em que foi criada.

> Dica: para ler um JSON sem sofrer, use `JSON.stringify(dados, null, 2)`. Ele põe cada campo numa linha.

#### Perguntas
- O que JSON.stringify faz? | Transforma os dados em texto
- O que acontece com um campo undefined no JSON? | Some
- O TypeScript confere o que vem de um JSON? | Não, ele só confere o código, antes de rodar

#### Questionário
1. Um objeto tinha um Date e passou por stringify e parse. O que voltou no lugar?
- [x] Um texto com a data
- [ ] A mesma data
- [ ] Nada, porque o JSON não aceita datas
> Por isso o MyKhaos já guarda datas como texto.
2. Por que usar null em vez de undefined para "ainda não pago"?
- [ ] Porque null é mais rápido de comparar que undefined
- [x] Porque null sobrevive à viagem em JSON
- [ ] Porque undefined ocupa espaço dentro do arquivo
> O campo undefined some do texto, e aí não dá para saber se ele existia.
3. O código diz JSON.parse(texto) as Dados. O que garante que o texto tem esse formato?
- [ ] O as, que transforma o texto no formato pedido
- [x] Nada, até alguém conferir
- [ ] O TypeScript, que confere o arquivo quando ele é aberto
> O as só cala o conferente. Conferir de verdade é trabalho da porta de entrada.

### Tópico: Registro com defeito: consertar ou separar
Fontes: https://www.typescriptlang.org/docs/handbook/2/narrowing.html, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing

#### Ficha do bloco
- **É:** dados.
- **Mora em:** `src/sanitize.ts`.
- **Liga com:** a porta de entrada (`normalize`), que chama este bloco para cada registro.

#### Explicação
De onde vem um registro quebrado? De um backup antigo, de um arquivo editado à mão, de uma versão com defeito. Vai acontecer. A questão é o que fazer.

Há dois jeitos ruins:

- **Deixar passar.** A tela tenta somar um valor que não existe, e o total do ano vira "não é um número".
- **Jogar fora calado.** A pessoa perde uma conta e nunca fica sabendo.

O MyKhaos faz o terceiro. Para cada registro, pergunta: **o essencial está aqui?**

- Falta só enfeite, como o nome? **Conserta**, com um valor padrão.
- Falta o essencial, como o valor ou a data? **Separa**, numa lista à parte, sem apagar. Ela vai junto no backup, e as Configurações avisam que ela existe.

A decisão do que é essencial é sua, não do computador. Uma despesa sem nome ainda conta no total. Sem valor, não é despesa.

#### Exemplo
O começo do conserto de uma despesa:

```
// src/sanitize.ts
export function fixExpense(
  r: Rec, now: string
): Expense | null {
  const amount = num(r.amount);
  if (amount === null
    || !isDate(r.dueDate))
    return null;
```

Devolve a despesa **ou** `null`. O `null` é o recado "este não tem conserto". Mais abaixo, os enfeites:

```
// src/sanitize.ts
description: str(r.description,
  'Sem descrição'),
```

"Pegue a descrição; se não for um texto, use esta frase."

#### Vamos construir
No fim de `src/dados.ts`, acrescente o seu conserto. É o maior bloco até aqui, e vem em dois pedaços. Primeiro, os ajudantes:

```
// mini-khaos/src/dados.ts
type Obj =
  Record<string, unknown>;

const ehObj = (
  x: unknown,
): x is Obj =>
  typeof x === 'object' &&
  x !== null &&
  !Array.isArray(x);

const DIA = /^\d{4}-\d{2}-\d{2}$/;

const txt = (
  x: unknown,
  padrao: string,
) => (typeof x === 'string'
  ? x
  : padrao);

const FORMAS = [
  'pix', 'dinheiro', 'boleto',
] as const;
```

- `ehObj` responde: isto é mesmo um objeto? No JavaScript, `null` e listas também dizem que são, e por isso os três testes.
- `DIA` é um molde: quatro números, traço, dois, traço, dois.
- `txt` devolve o texto, ou o padrão.

Agora, o conserto:

```
// mini-khaos/src/dados.ts
export function consertar(
  r: Obj,
): Gasto | null {
  const { id, valor, vence } = r;
  if (typeof id !== 'string')
    return null;
  if (typeof valor !== 'number')
    return null;
  if (typeof vence !== 'string')
    return null;
  if (!DIA.test(vence))
    return null;
  const forma = FORMAS.find(
    (f) => f === r.forma,
  );
  const pago = txt(r.pagoEm, '');
  return {
    id,
    nome: txt(r.nome, 'Sem nome'),
    valor,
    forma: forma ?? 'pix',
    vence,
    pagoEm: pago || null,
    criadoEm: txt(r.criadoEm, ''),
  };
}
```

O `??` quer dizer "se veio vazio, use este": forma desconhecida vira `pix`. Teste os dois casos no rascunho:

```
// mini-khaos/src/rascunho.ts
import {
  consertar,
} from './dados.ts';

const antigo = {
  id: 'g1',
  valor: 150,
  vence: '2026-12-10',
};

console.log(consertar(antigo));
console.log(
  consertar({ id: 'g2' }),
);
```

O primeiro volta inteiro, com `nome: 'Sem nome'` e `forma: 'pix'`. O segundo volta `null`.

#### Exercício
1. No rascunho, tente `valor: '150'`, entre aspas. Conserta ou separa? Você concorda com a decisão?
2. Tente `vence: '2026-13-45'`. Passou? O molde confere o formato, e não se o dia existe. Veja em `src/sanitize.ts` como o `isDate` do MyKhaos resolve.
3. Para uma **nota**, o que é essencial e o que é enfeite? Compare com o `fixNote` do MyKhaos.

> Dica: o valor padrão deve parecer padrão. "Sem nome" chama a atenção de quem vê; um espaço em branco esconde o problema.

#### Perguntas
- Quando o registro é consertado? | Quando falta só o que não é essencial
- Quando ele é separado? | Quando falta o essencial, como valor ou data
- O que acontece com o separado? | Fica guardado à parte e vai junto no backup

#### Questionário
1. Uma despesa chegou sem descrição, com valor e data certos. O que o MyKhaos faz?
- [x] Conserta, com a descrição padrão
- [ ] Pergunta à pessoa qual era
- [ ] Separa, porque uma despesa sem nome confunde a pessoa
> O nome é enfeite. O valor e a data são o essencial.
2. Por que não apagar logo o que não tem conserto?
- [ ] Porque apagar é mais lento que guardar à parte
- [ ] Porque o navegador não deixa apagar registro quebrado
- [x] Porque a pessoa perderia algo sem saber
> Guardado à parte, dá para investigar e até recuperar.
3. O que fixExpense devolve quando falta o valor?
- [x] null
- [ ] Uma despesa com valor zero
- [ ] Um erro que para a abertura do app
> É o recado combinado de "sem conserto". Quem chamou decide onde guardar.

### Tópico: A porta de entrada: normalize
Fontes: https://www.typescriptlang.org/docs/handbook/2/narrowing.html, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse

#### Ficha do bloco
- **É:** dados.
- **Mora em:** `src/data.ts`, na função `normalize`.
- **Liga com:** a abertura do app, o backup, a nuvem e outra aba aberta.

#### Explicação
Os dados chegam de muitos lugares: do armário do aparelho, de um backup de meses atrás, da nuvem, de outra aba. Conferir em cada lugar seria pedir para esquecer um.

A solução é um prédio com **uma porta só**. Tudo o que vem de fora passa por `normalize`, e ela promete: entra qualquer coisa, sai um `AppData` completo e certo. Da porta para dentro, ninguém mais precisa desconfiar.

O tipo da entrada conta essa história. Ela recebe `unknown`, "não sei o que é". O TypeScript então proíbe usar qualquer campo antes de conferir. É a etiqueta trabalhando a seu favor.

O que ela faz, em ordem:

1. Não é nem um objeto? Trata como vazio.
2. Parte do app vazio, com todos os valores iniciais.
3. Passa cada registro pelo conserto.
4. Guarda à parte os que não têm conserto.

#### Exemplo
O começo da porta real:

```
// src/data.ts
export function normalize(
  raw: unknown): AppData {
  const r = isRec(raw) ? raw : {};
  const base = emptyData();
```

E depois, uma linha por parte do app:

```
// src/data.ts
expenses: check('expenses',
  fixExpense),
```

O `check` passa a lista toda pelo conserto e separa os quebrados. Para uma configuração, o jeito é outro, mais curto:

```
// src/data.ts
notesView:
  settings.notesView === 'lista'
    ? 'lista' : 'grade',
```

Só `'lista'` vira lista. Qualquer outra coisa, inclusive nada, vira `'grade'`. Um backup de antes dessa opção existir entra sem problema nenhum.

#### Vamos construir
Feche o `src/dados.ts` com a sua porta:

```
// mini-khaos/src/dados.ts
const lista = (
  x: unknown,
): unknown[] =>
  Array.isArray(x) ? x : [];

export function normalizar(
  bruto: unknown,
): Dados {
  const r = ehObj(bruto)
    ? bruto
    : {};
  const d = vazio();
  d.descartados = [
    ...lista(r.descartados),
  ];
  const todos = lista(r.gastos);
  for (const x of todos) {
    const g = ehObj(x)
      ? consertar(x)
      : null;
    if (g) d.gastos.push(g);
    else d.descartados.push(x);
  }
  return d;
}
```

E teste com lixo de verdade:

```
// mini-khaos/src/rascunho.ts
import {
  normalizar,
} from './dados.ts';

const antigo = {
  id: 'g1',
  valor: 150,
  vence: '2026-12-10',
};

console.log(normalizar('lixo'));
const d = normalizar({
  gastos: [antigo, { id: 'g2' }],
});
console.log(d.gastos.length);
console.log(d.descartados);
```

Saída:

```
{
  versao: 1,
  gastos: [],
  descartados: []
}
1
[ { id: 'g2' } ]
```

Um texto qualquer virou o app vazio, sem quebrar. O gasto bom entrou, e o ruim foi para o lado, inteiro.

Reparou que aqui há `push`, e a outra aula disse para copiar? Aqui pode: o `d` **nasceu dentro** da função e ninguém mais o conhece. A regra é não riscar a folha dos outros.

#### Cuidados
- Passar duas vezes pela porta tem que dar no mesmo que passar uma. Se a segunda passagem mudar algo, os dados vão se transformando a cada abertura.
- Nunca use um dado de fora sem passar por ela, nem "só desta vez".

#### Exercício
1. No rascunho, passe `null`, `[]` e `{ gastos: 'oi' }` pela porta. Alguma quebra?
2. Passe o resultado pela porta de novo e compare. Os descartados dobraram?
3. No GitHub, abra `src/sanitize.test.ts` e leia só os nomes dos testes. Qual deles cuida da pergunta 2?

> Dica: quando um dado aparecer estranho numa tela, a primeira pergunta é se ele passou pela porta. Se passou, o conserto é na porta, e vale para o app todo.

#### Perguntas
- O que normalize promete? | Entra qualquer coisa, sai um AppData completo e certo
- Por que ela recebe unknown? | Para o TypeScript obrigar a conferir antes de usar
- Quem precisa passar por ela? | Tudo o que vem de fora: armário, backup, nuvem e outra aba

#### Questionário
1. Um backup de antes de existir a opção Notas em lista é aberto hoje. O que acontece?
- [ ] O app recusa o backup antigo
- [x] A opção entra com o valor padrão, grade
- [ ] As notas somem até escolher um jeito
> Tudo o que não for exatamente lista vira grade, inclusive nada.
2. Por que dentro de normalizar pode usar push?
- [ ] Porque push é seguro quando a lista é pequena
- [x] Porque a lista nasceu ali dentro
- [ ] Porque a porta roda antes de o React existir na página
> O problema é riscar a folha de outra pessoa. Esta ainda não saiu da função.
3. Uma tela lê um arquivo e usa os dados direto, sem passar pela porta. Qual é o risco?
- [ ] O arquivo ser apagado depois
- [ ] O TypeScript deixar de conferir o resto do projeto
- [x] Um campo faltando quebrar a tela
> Da porta para dentro todos confiam. Quem pula a porta leva o defeito junto.

### Tópico: IndexedDB: o armário do navegador
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/API/IndexedDB_API/Using_IndexedDB, https://web.dev/articles/indexeddb, https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Extensions/Client-side_APIs/Client-side_storage, https://web.dev/articles/persistent-storage

#### Ficha do bloco
- **É:** dados.
- **Mora em:** `src/db.ts`.
- **Liga com:** só com a loja. Nenhuma tela e nenhuma regra fala direto com ele.

#### Explicação
Todo navegador tem um lugar para o site guardar coisas no aparelho. Na verdade, dois:

- **localStorage:** um bloquinho. Só texto, uns 5 MB, e trava a tela enquanto grava.
- **IndexedDB:** um armário. Guarda objetos inteiros, até fotos, cabe muito mais e trabalha sem travar.

O MyKhaos usa o armário, e deixa o bloquinho de reserva para emergência.

O armário tem três palavras novas:

- **Loja de objetos** (`objectStore`): uma gaveta. Cada coisa entra com uma chave, que é a etiqueta dela.
- **Transação:** um conjunto de pedidos que vale **por inteiro ou não vale**. Se a bateria acabar no meio, fica tudo como antes, e não pela metade.
- **Promessa** (`Promise`): o armário responde depois, e não na hora. A promessa é a senha da fila: "quando ficar pronto, eu aviso".

Para esperar uma promessa, usa-se `await`. A função que espera leva `async` na frente.

#### Exemplo
A abertura do armário no MyKhaos:

```
// src/db.ts
const req =
  indexedDB.open(DB_NAME, 1);
req.onupgradeneeded = () =>
  req.result
    .createObjectStore(STORE);
req.onsuccess = () =>
  resolve(req.result);
```

O `onupgradeneeded` roda só na **primeira vez**, para montar a gaveta. O `1` é a versão do armário.

E um cuidado que vale ouro:

```
// src/db.ts
if (await navigator.storage
  .persisted()) return true;
return await navigator.storage
  .persist();
```

Quando falta espaço, o navegador pode limpar os sites. Aqui o app pede: "estes dados são importantes, não apague".

#### Vamos construir
Crie `src/banco.ts`. Primeiro, abrir:

```
// mini-khaos/src/banco.ts
const BANCO = 'mini-khaos';
const GAVETA = 'kv';

function criar(db: IDBDatabase) {
  db.createObjectStore(GAVETA);
}

function abrir() {
  return new Promise<IDBDatabase>(
    (ok, erro) => {
      const p =
        indexedDB.open(BANCO, 1);
      p.onupgradeneeded = () =>
        criar(p.result);
      p.onsuccess = () =>
        ok(p.result);
      p.onerror = () =>
        erro(p.error);
    },
  );
}
```

Depois, ler:

```
// mini-khaos/src/banco.ts
export async function ler(
  chave: string,
): Promise<unknown> {
  const db = await abrir();
  const tx = db.transaction(
    GAVETA, 'readonly',
  );
  const p = tx
    .objectStore(GAVETA)
    .get(chave);
  return new Promise(
    (ok, erro) => {
      tx.oncomplete = () =>
        ok(p.result);
      tx.onerror = () =>
        erro(tx.error);
    },
  );
}
```

E gravar:

```
// mini-khaos/src/banco.ts
export async function gravar(
  chave: string,
  valor: unknown,
): Promise<void> {
  const db = await abrir();
  const tx = db.transaction(
    GAVETA, 'readwrite',
  );
  tx.objectStore(GAVETA)
    .put(valor, chave);
  return new Promise(
    (ok, erro) => {
      tx.oncomplete = () => ok();
      tx.onerror = () =>
        erro(tx.error);
    },
  );
}
```

Repare que a resposta só vem no `oncomplete` **da transação**, e não quando o pedido foi aceito. Aceito não é gravado.

Ainda não dá para testar com o Node: o armário é do navegador. Com o `npm run dev` ligado, a próxima aula põe para funcionar.

#### Cuidados
- O armário é do **endereço**. O app em `localhost` e o app publicado não enxergam os dados um do outro.
- Apagar os dados do site, ou desinstalar o app, leva o armário junto. É por isso que existe backup.

#### Exercício
1. Abra o MyKhaos no computador, aperte **F12**, vá em **Aplicativo** (Application) e ache **IndexedDB**. Que chaves você vê na gaveta? Só olhe, não apague.
2. Em Finanças, mude algo e volte lá. Que parte mudou?
3. Explique com suas palavras: por que gravar duas coisas na mesma transação é mais seguro?

> Dica: o que é gravado junto deve ir na mesma transação. Se uma conta sai de um lugar e entra em outro, nunca grave só a saída.

#### Perguntas
- O que é o IndexedDB? | O armário do navegador, que guarda os dados no aparelho
- O que é uma transação? | Pedidos que valem todos juntos ou não valem
- Para que serve await? | Para esperar a resposta de uma promessa

#### Questionário
1. A bateria acabou no meio de uma gravação do MyKhaos. Como ficam os dados?
- [ ] Pela metade
- [ ] Apagados, à espera da nuvem
- [x] Como estavam antes daquela gravação
> A transação vale por inteiro ou não vale.
2. Por que o MyKhaos não guarda tudo no localStorage?
- [ ] Porque ele apaga tudo quando o navegador é fechado
- [x] Porque ele é pequeno, só aceita texto e trava a tela
- [ ] Porque ele manda os dados para o servidor do navegador
> Ele fica só de reserva, para quando o armário principal falha.
3. Seus gastos do mini-khaos em localhost vão aparecer no app publicado?
- [ ] Sim, se for o mesmo navegador
- [ ] Sim, depois do npm run build
- [x] Não, cada endereço tem o seu armário
> O armário pertence ao endereço, e não ao aparelho inteiro.

### Tópico: A loja: um lugar só para ler e mudar
Fontes: https://pt-br.react.dev/learn/passing-data-deeply-with-context, https://pt-br.react.dev/learn/synchronizing-with-effects

#### Ficha do bloco
- **É:** dados, com um pé na tela.
- **Mora em:** `src/store.tsx`.
- **Liga com:** o armário e a porta de entrada, de um lado; todas as telas, do outro.

#### Explicação
Muitas telas precisam dos mesmos dados. Se cada uma tivesse a sua cópia, você pagaria a luz numa tela e a outra continuaria dizendo que falta pagar.

A **loja** resolve. Ela guarda **uma cópia só**, e qualquer tela pede duas coisas a ela:

- `data`: os dados de agora, para ler.
- `update`: a porta para mudar.

O `update` não recebe os dados novos. Recebe uma **regra**: "pegue os dados de agora e faça isto". A diferença parece boba e evita um defeito clássico. Se duas mudanças chegam juntas, cada uma parte do resultado da anterior, e nenhuma atropela a outra.

Como a loja chega a todas as telas sem passar de mão em mão? Pelo **contexto** do React: quem está dentro da caixa `DataProvider` pode pedir. Lembra dela no `main.tsx`?

#### Exemplo
O pedido, em qualquer tela do MyKhaos:

```
// ExpenseDetail.tsx
update((d) => unpayExpense(d, id))
```

E o que o `update` faz por dentro, bem no começo:

```
// src/store.tsx
if (!d) return d;
const next = fn(d);
```

Aplica a regra e recebe os dados novos. Só isso já justificaria a loja, mas há mais. Como **toda** mudança passa por aqui, é aqui que ficam os cuidados gerais: anotar a data da alteração, manter a Agenda e a rotina iguais, contar o dia de uso. Nenhuma tela precisa lembrar disso.

#### Vamos construir
Crie `src/loja.tsx`. Primeiro, a caixa:

```
// mini-khaos/src/loja.tsx
import {
  createContext, useContext,
  useEffect, useState,
} from 'react';
import type {
  ReactNode,
} from 'react';
import { ler } from './banco.ts';
import {
  normalizar,
} from './dados.ts';
import type {
  Dados,
} from './tipos.ts';

type Muda = (d: Dados) => Dados;

interface Loja {
  dados: Dados;
  mudar: (fn: Muda) => void;
}

const Contexto =
  createContext<Loja | null>(
    null,
  );

export function LojaProvider(
  { children }:
  { children: ReactNode },
) {
  const [dados, setDados] =
    useState<Dados | null>(null);

  useEffect(() => {
    ler('dados').then((x) =>
      setDados(normalizar(x)),
    );
  }, []);

  const mudar = (fn: Muda) =>
    setDados((d) => d && fn(d));

  if (!dados)
    return <p>Abrindo…</p>;
  return (
    <Contexto.Provider
      value={{ dados, mudar }}
    >
      {children}
    </Contexto.Provider>
  );
}
```

Depois, o pedido:

```
// mini-khaos/src/loja.tsx
export function useLoja(): Loja {
  const l = useContext(Contexto);
  if (!l)
    throw new Error('Sem a loja');
  return l;
}
```

O `useEffect` com `[]` no fim quer dizer "faça isto uma vez, quando a tela abrir": lê o armário e passa pela porta. Enquanto não chega, mostra "Abrindo…".

No `src/main.tsx`, importe a caixa e ponha o app dentro dela:

```
// mini-khaos/src/main.tsx
import {
  StrictMode,
} from 'react';
import {
  createRoot,
} from 'react-dom/client';
import App from './App.tsx';
import {
  LojaProvider,
} from './loja.tsx';

const raiz = document
  .getElementById('root')!;

createRoot(raiz).render(
  <StrictMode>
    <LojaProvider>
      <App />
    </LojaProvider>
  </StrictMode>,
);
```

E o `src/App.tsx` passa a usar a loja:

```
// mini-khaos/src/App.tsx
import { useState } from 'react';
import {
  criarGasto,
} from './dados.ts';
import {
  useLoja,
} from './loja.tsx';
import {
  adicionar,
} from './regras.ts';
import { hoje } from './util.ts';

export default function App() {
  const { dados, mudar } =
    useLoja();
  const [nome, setNome] =
    useState('');
  const [valor, setValor] =
    useState('');

  function guardar() {
    const limpo = nome.trim();
    const n = Number(
      valor.replace(',', '.'),
    );
    const certo = limpo && n > 0;
    if (!certo) return;
    const novo = criarGasto(
      limpo, n, hoje(),
    );
    mudar((d) =>
      adicionar(d, novo),
    );
    setNome('');
    setValor('');
  }

  return (
    <main>
      <h1>mini-khaos</h1>
      <input
        placeholder="Nome"
        value={nome}
        onChange={(e) =>
          setNome(e.target.value)
        }
      />
      <input
        placeholder="Valor"
        value={valor}
        onChange={(e) =>
          setValor(e.target.value)
        }
      />
      <button onClick={guardar}>
        Guardar
      </button>
      <ul>
        {dados.gastos.map((g) => (
          <li key={g.id}>
            {g.nome}: {g.valor}
          </li>
        ))}
      </ul>
    </main>
  );
}
```

Compare com o anterior. A lista saiu do `useState` e veio da loja. O que ficou no `useState` é só o que está sendo digitado: **rascunho é da tela, dado é da loja**.

Funciona? Sim. Sobrevive ao recarregar? Ainda não: a loja lê, mas ninguém grava. É a próxima aula.

#### Exercício
1. Guarde dois gastos com o mesmo nome. O React ainda reclama no **Console**? Por quê?
2. Tire o `LojaProvider` do `main.tsx`. Que erro aparece, e quem o escreveu?
3. No MyKhaos, uma janela aberta, um texto pela metade e o tema escuro: qual mora na tela e qual mora na loja?

> Dica: para decidir se algo vai para a loja, pergunte: a pessoa ficaria brava se isso sumisse ao fechar o app? Se sim, loja.

#### Perguntas
- O que a loja guarda? | A cópia única dos dados que todas as telas usam
- O que update recebe? | Uma regra que transforma os dados de agora nos novos
- O que fica no useState da tela? | Só o rascunho, como o texto sendo digitado

#### Questionário
1. Duas mudanças chegam ao mesmo tempo na loja. Por que nenhuma se perde?
- [x] Cada regra parte do resultado da anterior
- [ ] A loja recusa a segunda e pede para tentar de novo
- [ ] As duas são gravadas em gavetas separadas do armário
> Por isso o update recebe uma regra, e não os dados prontos.
2. Onde deve ficar o texto que a pessoa ainda está digitando no campo Nome?
- [x] No estado da própria tela
- [ ] Na loja, para não se perder nenhuma letra
- [ ] No armário, gravado a cada tecla apertada
> É rascunho. Vira dado quando a pessoa guarda.
3. O MyKhaos anota a data de cada alteração. Onde está esse código?
- [x] Na loja, por onde passa toda mudança
- [ ] Em cada tela, ao salvar
- [ ] Em cada regra, ao devolver os dados
> Toda mudança passa por ela, então basta um lugar.

### Tópico: Gravar na hora certa
Fontes: https://pt-br.react.dev/learn/synchronizing-with-effects, https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event

#### Ficha do bloco
- **É:** dados.
- **Mora em:** `src/store.tsx` (quando gravar) e `src/dados.ts` (o que gravar).
- **Liga com:** a loja, o armário e a cópia na nuvem.

#### Explicação
Gravar a cada letra digitada? Uma nota de mil letras seriam mil gravações. Gravar só no fim? E se o app fechar antes?

O MyKhaos junta os dois lados:

- **Espera um respiro.** A mudança fica em espera por um quarto de segundo. Se vier outra, a contagem recomeça. Você digita uma frase inteira, e ele grava uma vez.
- **Grava na saída.** Se a pessoa trocar de app ou apagar a tela, ele não espera: despeja na hora o que estava em espera.

Fica faltando um cuidado: **gravar só o que mudou**. Marcar um hábito não deveria regravar anos de diário. Cada parte dos dados tem a sua gaveta, e só vai para o armário a parte que ficou diferente. Lembra da aula de copiar em vez de mudar? É ela que torna isso barato: se é o mesmo objeto, não mudou.

#### Exemplo
A espera, na loja:

```
// src/store.tsx
window.clearTimeout(
  timer.current);
timer.current =
  window.setTimeout(flush, 250);
```

Cancela a contagem anterior e começa outra. O `flush` é o "despejar".

E a saída:

```
// src/store.tsx
if (document.visibilityState
  !== 'hidden') return;
flush();
```

No celular, ninguém "fecha" um app com um botão de sair: troca de app, e ele some. Esse sumiço (`hidden`) é a melhor chance de gravar: a página ainda está viva, e pode ser que não volte.

#### Vamos construir
Crie `src/gravador.ts`:

```
// mini-khaos/src/gravador.ts
import { useEffect } from 'react';
import {
  gravar,
} from './banco.ts';
import type {
  Dados,
} from './tipos.ts';

let espera: Dados | null = null;

function despejar() {
  const d = espera;
  espera = null;
  if (d) gravar('dados', d);
}

export function useGravador(
  dados: Dados | null,
) {
  useEffect(() => {
    if (!dados) return;
    espera = dados;
    const t =
      setTimeout(despejar, 250);
    return () => clearTimeout(t);
  }, [dados]);

  useEffect(() => {
    const doc = document;
    const ev = 'visibilitychange';
    doc.addEventListener(
      ev, despejar,
    );
    return () =>
      doc.removeEventListener(
        ev, despejar,
      );
  }, []);
}
```

A linha `return () => clearTimeout(t)` é a faxina: antes de rodar o efeito de novo, o React chama essa função e cancela a contagem velha.

Ligue o gravador na loja. Em `src/loja.tsx`, o import:

```
// mini-khaos/src/loja.tsx
import {
  normalizar,
} from './dados.ts';
import {
  useGravador,
} from './gravador.ts';
```

E a chamada, logo antes do `const mudar`:

```
// mini-khaos/src/loja.tsx
  useGravador(dados);
```

Agora o teste que importa: guarde dois gastos, espere um segundo e **recarregue a página**.

Eles continuam lá. O mini-khaos tem memória.

#### Cuidados
- Recarregar derruba a página antes de o armário responder: o que ainda estava em espera se perde. É por isso que a espera é de um quarto de segundo, e não de cinco.
- O React não deixa chamar um `use...` dentro de um "se". Por isso o gravador recebe `dados` mesmo quando ainda é nulo, e confere por dentro.
- Se a gravação falhar, alguém precisa saber. O MyKhaos tenta a reserva e, se nem ela aceitar, mostra um aviso.

#### Exercício
1. Mude 250 para 5000. Guarde um gasto, troque de aba por um segundo, volte e recarregue: ele ficou? Agora guarde outro e recarregue **na mesma hora**. Volte para 250 no fim.
2. Abra **F12**, **Aplicativo**, **IndexedDB** e ache o `mini-khaos`. Confira a gaveta depois de guardar.
3. Com o `npm run dev` ligado, abra o app em duas abas. Guarde algo em cada uma e recarregue as duas. O que se perdeu? O MyKhaos trata isso: uma aba avisa a outra.

> Dica: para testar gravação, seja mau com o app. Digite e feche na mesma hora, troque de aba no meio, apague a tela. É o que as pessoas fazem.

#### Perguntas
- Por que esperar um pouco antes de gravar? | Para juntar mudanças seguidas numa gravação só
- Quando o app grava sem esperar? | Quando a pessoa sai ou apaga a tela
- O que é gravado a cada mudança? | Só as partes que ficaram diferentes

#### Questionário
1. Você digita uma frase sem parar por quatro segundos numa nota. Quando o MyKhaos grava?
- [ ] A cada letra, para não perder nada do texto
- [ ] Dezesseis vezes, uma a cada quarto de segundo
- [x] Um quarto de segundo depois da última letra
> Cada letra recomeça a contagem.
2. Por que o app não espera a pessoa apertar um botão de sair?
- [ ] Porque o botão ocuparia espaço demais no celular
- [x] Porque no celular as pessoas só trocam de app
- [ ] Porque o navegador proíbe gravar depois do toque
> Quando a tela some, é a melhor chance de gravar: talvez ela não volte.
3. Você marcou um hábito. Por que o diário inteiro não é regravado?
- [ ] Porque o diário só é gravado uma vez por dia
- [ ] Porque texto e hábito ficam em aparelhos diferentes
- [x] Porque só vai para o armário a parte que mudou
> Cada parte tem a sua gaveta, e a do diário continua igual.

### Tópico: Um campo novo sem quebrar os antigos
Fontes: https://www.typescriptlang.org/docs/handbook/2/everyday-types.html, https://github.com/leoemfs/Central-Pessoal

#### Ficha do bloco
- **É:** dados.
- **Mora em:** `src/types.ts` e `src/data.ts`, sempre os dois.
- **Liga com:** a tela que vai usar o campo e o teste que protege quem já tem dados.

#### Explicação
O app está no ar, cheio de dados de verdade. Você quer um campo novo. O perigo é este: **os registros antigos não têm o campo**, e ninguém vai preenchê-los à mão.

A receita do MyKhaos tem sempre os mesmos passos, na mesma ordem:

1. **A ficha:** acrescente o campo no tipo.
2. **O começo:** diga o valor de quem está começando.
3. **A porta:** diga o que fazer quando o campo não vier.
4. **O teste:** prove que um dado antigo entra e ganha o valor.
5. **A tela:** só agora, use.

E o TypeScript ajuda. Depois do passo 1, ele aponta todo lugar onde falta o campo novo. Os erros viram a sua **lista de tarefas**.

#### Exemplo
Quando Notas ganhou a opção de ver em lista, foram três linhas de dados. A ficha:

```
// src/types.ts
notesView: 'grade' | 'lista';
```

O começo:

```
// src/data.ts
notesView: 'grade',
```

A porta, que você já conhece:

```
// src/data.ts
notesView:
  settings.notesView === 'lista'
    ? 'lista' : 'grade',
```

Quem nunca ouviu falar da opção continua vendo em grade, como sempre viu. Essa é a prova de um bom valor padrão: **quem não pediu nada não percebe nada**.

#### Vamos construir
O gasto vai ganhar um **grupo**: Casa, Comida, Lazer. Passo 1, em `src/tipos.ts`, no fim da ficha `Gasto`:

```
  grupo: string;
```

Salve e rode `npm run build`. Dois erros, os dois em `dados.ts`. É a lista de tarefas.

Passo 2, em `criarGasto`: o grupo entra como último pedido, já com um valor de reserva, e depois na ficha devolvida.

```
// mini-khaos/src/dados.ts
export function criarGasto(
  nome: string,
  valor: number,
  vence: string,
  grupo = 'Outros',
): Gasto {
  const agora = new Date();
  return {
    id: crypto.randomUUID(),
    nome,
    valor,
    forma: 'pix',
    vence,
    pagoEm: null,
    criadoEm: agora.toISOString(),
    grupo,
  };
}
```

Passo 3, em `consertar`, depois de `criadoEm`:

```
    grupo: txt(r.grupo, 'Outros'),
```

Monte de novo: sem erros. Abra o app: os gastos de antes continuam lá, agora com o grupo "Outros". O passo 4, o teste, você escreve na próxima trilha.

#### Cuidados
- **Nunca mude o nome** de um campo que já está no ar. Para os dados antigos, é apagar um e criar outro. Se precisar mesmo, a porta lê o nome velho e grava no novo.
- Não mude o **significado** também. Se `valor` era em reais e passar a ser em centavos, cada conta antiga encolhe cem vezes.

#### Exercício
1. Acrescente um campo `nota` ao gasto, com texto vazio como padrão, seguindo os três passos. Deixe o build dizer onde falta.
2. Desfaça o passo 3 e tente montar. O TypeScript pegou?
3. Escreva como a porta trataria uma troca de nome: dados antigos com `grupo`, dados novos com `categoria`.

> Dica: ao pedir um campo novo ao Claude, diga o que os registros antigos devem mostrar. É a parte que mais se esquece, e a única que afeta quem já usa.

#### Perguntas
- Quais são os passos de um campo novo? | Ficha, começo, porta, teste e tela
- Como saber onde falta o campo? | O TypeScript aponta cada lugar
- O que é um bom valor padrão? | O que faz quem não pediu nada não perceber nada

#### Questionário
1. Você acrescentou o campo na ficha, e o build deu dois erros. O que isso quer dizer?
- [ ] Que o campo não pode ser criado com esse nome
- [ ] Que os dados antigos do aparelho foram estragados
- [x] Que há dois lugares esperando o campo novo
> Os erros são a lista de tarefas.
2. Qual é o melhor valor padrão para uma opção que muda o jeito de ver as Notas?
- [ ] O jeito novo, para todo mundo conhecer a novidade
- [x] O jeito que já era antes
- [ ] Nenhum, para a pessoa escolher na próxima abertura
> Quem não pediu a mudança não deve ser surpreendido por ela.
3. Um campo chamado valor passou de reais para centavos sem mudar de nome. O que acontece com uma conta antiga de 150?
- [ ] O app converte sozinho
- [ ] Ela é separada como registro com defeito
- [x] Vira 1 real e 50 centavos
> O número é o mesmo, mas o significado mudou. Nada no app tem como perceber.

### Tópico: Backup, exclusões e dois aparelhos
Fontes: https://github.com/leoemfs/Central-Pessoal, https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Scripting/JSON, https://web.dev/articles/persistent-storage

#### Ficha do bloco
- **É:** dados.
- **Mora em:** `src/sync.ts` (juntar) e na tela de Configurações (backup).
- **Liga com:** a loja, o id de cada registro e a porta de entrada.

#### Explicação
Dados só no aparelho têm um ponto fraco: o aparelho cai no chão. Há duas respostas.

**Backup** é uma foto: um arquivo com tudo, de um certo momento. Restaurar troca o que existe pela foto.

**Sincronizar** é mais difícil: dois aparelhos mudaram coisas diferentes, e nada pode se perder. O MyKhaos junta **registro por registro**, pelo id:

- Só existe num lado? Entra.
- Existe nos dois? Vale o **alterado por último**.
- Foi apagado num lado? Aí mora o problema.

Pense: o celular apagou uma nota. O computador ainda tem. Na hora de juntar, a nota "só existe num lado". Entra de novo? Ela ressuscitaria.

A saída é **anotar as exclusões**. Apagar não é só tirar da lista: é escrever "a nota tal foi apagada, tal hora". Quem encontra essa anotação sabe que a ausência é de propósito.

#### Exemplo
Toda exclusão de despesa deixa o recado:

```
// src/finance.ts
const deleted = { ...d.deleted };
for (const x of ids)
  deleted[x] = stamp;
```

E na hora de juntar:

```
// src/sync.ts
if (del && del >= stamp)
  continue;
```

"Se foi apagado **depois** da última mudança, não traga de volta." E se alguém editou depois de o outro apagar? A edição vence, e o registro fica. Na dúvida entre perder e manter, o app mantém.

As anotações não ficam para sempre:

```
// src/sync.ts
export const DELETED_KEEP_DAYS
  = 90;
```

Depois de 90 dias, os aparelhos já se falaram, e o recado pode sair.

#### Vamos construir
O mini-khaos vai ter backup. Crie `src/Backup.tsx`:

```
// mini-khaos/src/Backup.tsx
import type {
  ChangeEvent,
} from 'react';
import {
  normalizar,
} from './dados.ts';
import {
  useLoja,
} from './loja.tsx';

type Troca =
  ChangeEvent<HTMLInputElement>;

function baixar(texto: string) {
  const b = new Blob([texto]);
  const a =
    document.createElement('a');
  a.href = URL.createObjectURL(b);
  a.download = 'mini-khaos.json';
  a.click();
}

export function Backup() {
  const { dados, mudar } =
    useLoja();

  const guardar = () =>
    baixar(
      JSON.stringify(dados),
    );

  async function abrir(e: Troca) {
    const f = e.target.files?.[0];
    if (!f) return;
    const texto = await f.text();
    const d = normalizar(
      JSON.parse(texto),
    );
    mudar(() => d);
  }

  return (
    <p>
      <button onClick={guardar}>
        Baixar cópia
      </button>
      <input
        type="file"
        onChange={abrir}
      />
    </p>
  );
}
```

Para baixar, o app fabrica um link invisível e clica nele. Para abrir, lê o texto do arquivo e passa... pela **porta**. Backup velho, editado à mão ou com defeito: a porta já sabe o que fazer.

No `src/App.tsx`, importe o `Backup` e ponha a peça depois da lista:

```
// mini-khaos/src/App.tsx
      </ul>
      <Backup />
```

Teste de verdade: baixe a cópia, abra o app numa janela anônima (armário vazio) e escolha o arquivo. Os gastos aparecem.

#### Cuidados
- Backup que nunca foi restaurado é só uma esperança. Teste a volta, e não só a ida.
- O arquivo tem os seus dados abertos. Não deixe em pasta pública nem mande em grupo.

#### Exercício
1. Abra a cópia num editor, apague o `valor` de um gasto e abra o arquivo no app. Onde ele foi parar? Olhe no **F12**.
2. Escolha um arquivo que não é JSON. O que acontece? Como o app deveria avisar?
3. Celular e computador, sem internet: um apaga a nota, o outro corrige uma palavra nela uma hora depois. Quem vence no MyKhaos? Você concorda?

> Dica: antes de qualquer mudança grande nos seus dados de verdade, baixe um backup. Leva dez segundos e transforma um desastre num susto.

#### Prompt para praticar
> Me ajude a entender sincronização com um jogo. Você é o celular e eu sou o computador, os dois com a mesma lista de três contas. A cada rodada, cada um muda alguma coisa sem o outro ver. Depois juntamos com estas regras: vale o alterado por último, e exclusão só vence se veio depois da última alteração. Me pergunte o resultado antes de contar.

#### Perguntas
- Qual a diferença entre backup e sincronizar? | Backup é uma foto que troca tudo; sincronizar junta registro por registro
- Por que anotar as exclusões? | Para o registro apagado não voltar do outro aparelho
- Mesmo registro mudado nos dois aparelhos: qual vale? | O alterado por último

#### Questionário
1. O celular apagou uma nota às 10h. O computador, sem internet, editou a mesma nota às 11h. Ao juntar, o que acontece?
- [ ] Ela some, porque exclusão sempre vence
- [x] Ela fica, porque a edição é mais nova que a exclusão
- [ ] O app cria duas cópias e pergunta qual fica
> A edição veio depois. Na dúvida entre perder e manter, o app mantém.
2. Um app apaga tirando da lista e não anota nada. O que acontece na sincronização?
- [x] O registro volta do outro aparelho
- [ ] O outro aparelho apaga também
- [ ] A junção para com erro, porque as listas não batem
> Para quem junta, ele só existe num lado, e parece novo.
3. O arquivo de backup foi editado à mão e ficou com um gasto sem valor. Quem cuida disso no mini-khaos?
- [ ] A função baixar
- [x] A função normalizar
- [ ] O IndexedDB, que recusa gasto sem valor
> Tudo o que vem de fora passa pela porta, inclusive backup.

# Prova: Dados: guardar sem perder
1. Qual destes valores não deve ser guardado, e sim calculado?
- [ ] A data em que a conta foi paga
- [ ] O nome que a pessoa deu à conta
- [x] O total que falta pagar no mês
> Ele sai da soma das contas. Guardado, um dia ficaria errado.
2. Por que emptyData devolve listas vazias em vez de deixar os campos de fora?
- [ ] Para o app abrir mais rápido na primeira vez
- [x] Para nenhuma tela quebrar procurando uma lista
- [ ] Para o backup de quem não tem nada ficar menor
> Lista vazia é uma resposta; lista inexistente é um tombo.
3. Para que serve um id calculado, igual em todos os aparelhos?
- [x] Para o que o app cria sozinho não aparecer dobrado
- [ ] Para a pessoa conseguir decorar o id das contas
- [ ] Para o registro nunca mais poder ser apagado
> O celular e o computador chegam ao mesmo id para a mesma conta fixa.
4. Uma regra precisa trocar o valor de um gasto. Qual é o jeito certo?
- [ ] Mudar o valor direto no gasto e devolver a mesma lista
- [x] Devolver uma lista nova, com uma cópia do gasto já trocada
- [ ] Apagar o gasto da lista e criar outro, com id novo
> Folha nova: a tela percebe, e o antigo continua inteiro.
5. Um registro chegou sem data. No MyKhaos, para onde ele vai?
- [ ] Para a lista normal, com a data de hoje
- [ ] Para a lixeira, de onde some depois de 90 dias
- [x] Para uma lista à parte, sem ser apagado
> A data é essencial. Sem ela não há conserto, mas nada se joga fora calado.
6. O que faz o update da loja?
- [x] Recebe uma regra e aplica nos dados de agora
- [ ] Grava na hora os dados que a tela mandou prontos
- [ ] Avisa as outras telas para lerem o armário de novo
> Assim duas mudanças seguidas não se atropelam.
7. Um campo novo foi para a ficha e para o começo, mas a porta não cuida dele. Quem sofre?
- [x] Quem já tem dados antigos
- [ ] Quem instalar hoje
- [ ] Ninguém, porque o TypeScript completa sozinho
> A instalação nova recebe o valor do começo. O registro antigo precisa da porta.
8. Qual função do MyKhaos é a porta por onde passa tudo o que vem de fora?
Resposta: normalize
> Armário, backup, nuvem e outra aba: tudo entra por ela.

## Trilha: Regras puras e testes
Descrição: A parte que pensa: contas de dinheiro e de data, a situação de cada conta, e os testes que provam que tudo continua certo.

O mini-khaos já guarda. Agora ele vai **pensar**: quanto falta pagar, o que venceu, o que é deste mês.

É a parte do MyKhaos com mais arquivos, e a mais fácil de confiar. Uma regra é uma função que recebe dados e devolve uma resposta, sem tocar em mais nada. Isso permite algo que tela nenhuma permite: **provar** que ela está certa, em milésimos de segundo, quantas vezes você quiser.

Na primeira metade da trilha você escreve as regras. Na segunda, os testes. No fim, a tela ganha o mês, o resumo e o botão de pagar.

> Mesmo que você nunca escreva uma regra sozinho, aprender a **ler um teste** muda tudo: ele é a única parte do código que diz, em português, o que o app promete.

### Tópico: O que é uma regra pura
Fontes: https://pt-br.react.dev/learn/keeping-components-pure, https://developer.mozilla.org/pt-BR/docs/Learn_web_development

#### Ficha do bloco
- **É:** regra.
- **Mora em:** `src/*.ts`, um arquivo por assunto (`finance.ts`, `habits.ts`, `mood.ts`).
- **Liga com:** os dados que recebe. A tela é quem a chama; ela não sabe que a tela existe.

#### Explicação
Uma regra é **pura** quando cumpre duas promessas:

1. **Mesma entrada, mesma saída.** Dois mais dois é quatro hoje, amanhã, no celular e no computador.
2. **Não mexe em nada fora dela.** Não grava, não mostra aviso, não muda o que recebeu.

Compare com uma receita e um cozinheiro. A receita diz o que fazer com os ingredientes, e o resultado depende só deles. O cozinheiro abre a geladeira, acende o fogo, suja a pia. O app precisa dos dois, mas em arquivos separados.

O que se ganha:

- **Dá para testar** sem abrir o app.
- **Dá para usar em qualquer lugar.** A mesma regra atende a tela de Finanças, o cartão do Início e o aviso do sino. Os três dizem o mesmo número.
- **Dá para confiar.** Se o resultado está errado, o erro está ali dentro ou nos dados que entraram. Não há terceira opção.

#### Exemplo
A abertura do arquivo de Finanças é um contrato:

```
// src/finance.ts
/**
 * Regras do módulo financeiro,
 * sem nenhuma dependência de
 * interface.
 * Todas as funções recebem o
 * estado e devolvem um novo
 * estado (sem mutação).
 */
```

"Estado" são os dados; "sem mutação" é a folha que não se risca. E uma das menores regras do projeto, que tira o dia de uma data:

```
// src/utils.ts
export function dayOf(
  s: string): number {
  return Number(s.slice(8, 10));
}
```

Entra `2026-12-10`, sai `10`. Sempre. Não há como ela falhar numa terça e acertar numa quarta.

#### Vamos construir
No fim de `src/regras.ts`, a sua primeira regra que responde:

```
// mini-khaos/src/regras.ts
export function emAberto(
  g: Gasto,
): boolean {
  return g.pagoEm === null;
}
```

Uma linha, e vale a pena ter nome. Se amanhã "em aberto" ganhar outra condição, você muda aqui, e todas as telas acompanham.

Agora um exemplo **ruim**, só para ler:

```
function emAbertoRuim() {
  const g = ler('dados');
  alert('Conferindo...');
  return g.pagoEm === null;
}
```

Ela busca os dados sozinha, mostra um aviso e só funciona no navegador. Para testar, você precisaria abrir o app, criar um gasto e fechar o aviso.

#### Exercício
1. Escreva `ehCaro(g, limite)`, que diz se o valor do gasto passa do limite. Por que o limite entra como pedido, e não fica fixo dentro?
2. Diga se é pura: "sorteia uma frase do dia", "conta os hábitos feitos numa lista", "grava a nota", "põe uma data por extenso".
3. No GitHub, abra três arquivos de `src` que não sejam `.tsx` e leia só o comentário do topo de cada um.

> Dica: se para explicar uma função você usa "e também", ela faz duas coisas. Separe.

#### Perguntas
- Quais são as duas promessas de uma regra pura? | Mesma entrada, mesma saída, e não mexer em nada fora dela
- Por que uma regra pura é fácil de testar? | Porque não precisa abrir o app
- O que quer dizer "sem mutação"? | Não mudar o que recebeu; devolver uma cópia

#### Questionário
1. Qual destas funções é pura?
- [x] A que recebe uma lista de contas e devolve a soma
- [ ] A que grava a nota no aparelho e devolve ok
- [ ] A que sorteia uma frase diferente a cada abertura do Início
> Mesma lista, mesma soma, e nada fora dela muda.
2. O cartão do Início e a tela de Finanças mostram o mesmo total. O que garante isso?
- [ ] Os dois guardam o total na mesma gaveta do armário
- [ ] Um copia o número do outro quando a tela abre
- [x] Os dois chamam a mesma regra
> A conta mora num lugar só.
3. Uma regra pura devolveu um resultado errado. Onde pode estar o defeito?
- [ ] Na tela que mostrou o resultado
- [ ] Na internet, se o aparelho estava sem sinal na hora
- [x] Na regra ou nos dados que entraram
> Ela não depende de mais nada. Por isso é tão fácil investigar.

### Tópico: Dinheiro sem perder centavo
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Number, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Math/round, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat

#### Ficha do bloco
- **É:** regra.
- **Mora em:** `src/utils.ts` (`sum`) e `src/finance.ts` (`splitAmount`).
- **Liga com:** todo total que aparece no app: Finanças, metas, orçamento e listas de compras.

#### Explicação
Pergunte a um computador quanto é 0,1 + 0,2. A resposta é `0.30000000000000004`.

Não é defeito. O computador conta em base 2, e um décimo não cabe certinho nela, do mesmo jeito que um terço não cabe certinho em base 10 (0,333…). Sobra uma poeira no fim. Numa conta ninguém vê; em centenas, a poeira junta e um centavo aparece ou some.

O MyKhaos limpa a poeira **em toda soma**: multiplica por cem, arredonda para inteiro e divide de volta. Em centavos inteiros não há poeira.

Dividir tem outro problema. Cem reais em três parcelas dá 33,33. Só que três vezes 33,33 é 99,99. Para onde foi o centavo? Alguém tem que decidir, e no MyKhaos a decisão é: **vai para a última parcela**.

#### Exemplo
A soma que o app inteiro usa:

```
// src/utils.ts
export const sum =
  (xs: number[]) =>
    Math.round(
      xs.reduce((a, b) =>
        a + b, 0) * 100) / 100;
```

O `reduce` percorre a lista carregando um acumulado: começa em 0 e vai somando.

E a divisão em parcelas:

```
// src/finance.ts
const cents =
  Math.round(total * 100);
const base =
  Math.floor(cents / n);
const rest = cents - base * n;
```

Trabalha em centavos, arredonda cada parcela **para baixo** e guarda a sobra em `rest`, que vai para a última.

#### Vamos construir
Crie `src/dinheiro.ts`. Primeiro, mostrar e somar:

```
// mini-khaos/src/dinheiro.ts
const moeda =
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

export const reais =
  (n: number) => moeda.format(n);

export function somar(
  xs: number[],
): number {
  const t = xs.reduce(
    (a, b) => a + b, 0,
  );
  return Math.round(t * 100)
    / 100;
}
```

O `Intl.NumberFormat` já sabe escrever dinheiro do Brasil: ponto no milhar, vírgula nos centavos, R$ na frente. Nunca monte isso na mão.

Depois, dividir:

```
// mini-khaos/src/dinheiro.ts
export function dividir(
  total: number,
  vezes: number,
): number[] {
  const cent =
    Math.round(total * 100);
  const base =
    Math.floor(cent / vezes);
  const sobra =
    cent - base * vezes;
  const xs = Array<number>(vezes)
    .fill(base);
  xs[vezes - 1] += sobra;
  return xs.map((c) => c / 100);
}
```

Experimente no rascunho:

```
// mini-khaos/src/rascunho.ts
import {
  dividir, reais, somar,
} from './dinheiro.ts';

console.log(0.1 + 0.2);
console.log(somar([0.1, 0.2]));
console.log(dividir(100, 3));
console.log(reais(1234.5));
```

Saída:

```
0.30000000000000004
0.3
[ 33.33, 33.33, 33.34 ]
R$ 1.234,50
```

#### Cuidados
- Não compare dinheiro calculado com `===` sem arredondar antes: `0.1 + 0.2 === 0.3` é falso.
- Arredonde o **total**, e não cada pedaço no meio do caminho. Muitos arredondamentos pequenos também somam erro.

#### Exercício
1. Sem rodar: quanto dá `dividir(10, 4)`? E `dividir(0.05, 3)`? Confira no rascunho.
2. A sobra vai para a última parcela. Que argumento haveria para pôr na primeira?
3. Some `[19.9, 5.1, 0.3]` com `+` e com `somar`. Houve diferença?

> Dica: ao conferir uma conta de parcelas, some as partes e compare com o total. É a prova mais simples, e vira um teste na aula dos casos de borda.

#### Perguntas
- Quanto dá 0.1 + 0.2 no computador? | 0.30000000000000004
- Como o MyKhaos limpa essa sobra? | Arredonda em centavos inteiros a cada soma
- Para onde vai o centavo que sobra nas parcelas? | Para a última

#### Questionário
1. Por que 0,1 + 0,2 não dá exatamente 0,3 no computador?
- [x] Porque um décimo não cabe certinho em base 2
- [ ] Porque o JavaScript tem um defeito antigo nas somas
- [ ] Porque ele arredonda todo número para baixo ao somar
> É como um terço em base 10: sempre sobra um pouquinho.
2. R$ 200,00 em 3 parcelas, pela regra do MyKhaos. Quanto é a última?
- [ ] R$ 66,66
- [x] R$ 66,68
- [ ] R$ 66,67
> As duas primeiras são de 66,66, e os dois centavos que sobram vão para a última.
3. Uma tela mostra o preço juntando "R$ " com o número. O que tende a sair errado?
- [x] A vírgula e o ponto do milhar
- [ ] O símbolo do real
- [ ] O total, porque o número vira texto antes da soma
> Quem sabe o formato brasileiro é o Intl.NumberFormat.

### Tópico: Contas com datas: viradas e dia 31
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Date, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/map

#### Ficha do bloco
- **É:** regra.
- **Mora em:** `src/utils.ts`.
- **Liga com:** contas fixas, parcelas, faturas, Agenda, hábitos. Quase tudo tem data.

#### Explicação
Data parece fácil até fevereiro. O calendário é cheio de exceções: meses de 28 a 31 dias, ano bissexto, dezembro que vira janeiro **do outro ano**.

O JavaScript tem uma ferramenta de datas com um costume perigoso: se você pede um dia que não existe, ela **não reclama**. Peça 31 de fevereiro e recebe 3 de março, caladinha. Uma conta que vence dia 31 pularia fevereiro e apareceria duas vezes em março.

A defesa do MyKhaos é dividir em regras pequenas, cada uma com um trabalho:

- de que mês é esta data;
- qual é o mês daqui a tantos meses;
- qual é o dia certo dentro deste mês, sem passar do fim.

Conta de mês se faz com o **mês**, um texto `AAAA-MM`, e nunca com o dia no meio.

#### Exemplo
O dia que não passa do fim do mês:

```
// src/utils.ts
export function clampDay(
  month: string, day: number
): string {
  return `${month}-${pad(
    Math.min(Math.max(day, 1),
      daysInMonth(month)))}`;
}
```

`Math.min` pega o menor entre o dia pedido e o último dia do mês. Pediu 31 em fevereiro? O menor é 28.

O texto entre crases é um molde: o que está em `${ }` é trocado pelo valor.

É esta regra que faz a sua conta do dia 31 vencer no dia 28 em fevereiro e **voltar ao 31** em março. O app guarda o 31, e só ajusta na hora de usar.

#### Vamos construir
No fim de `src/util.ts`, acrescente:

```
// mini-khaos/src/util.ts
export const mesDe =
  (d: string) => d.slice(0, 7);

export function somaMes(
  mes: string,
  n: number,
): string {
  const [a, m] = mes
    .split('-')
    .map(Number);
  const d =
    new Date(a, m - 1 + n, 1);
  return [
    d.getFullYear(),
    pad(d.getMonth() + 1),
  ].join('-');
}

export function diaNoMes(
  mes: string,
  dia: number,
): string {
  const [a, m] = mes
    .split('-')
    .map(Number);
  const ultimo =
    new Date(a, m, 0).getDate();
  const d = Math.min(dia, ultimo);
  return `${mes}-${pad(d)}`;
}
```

O truque do último dia: `new Date(a, m, 0)` pede o dia **zero** do mês seguinte, e o dia zero é a véspera do primeiro. Aqui, o costume de não reclamar trabalha para nós.

Rascunho:

```
// mini-khaos/src/rascunho.ts
import {
  diaNoMes, mesDe, somaMes,
} from './util.ts';

const ruim =
  new Date(2027, 1, 31);
console.log(ruim.getMonth() + 1);

const mes = mesDe('2027-01-31');
const prox = somaMes(mes, 1);
console.log(prox);
console.log(diaNoMes(prox, 31));
```

Saída:

```
3
2027-02
2027-02-28
```

O `3` é o 31 de fevereiro que virou março. O resto é o jeito certo.

#### Cuidados
- Some meses a partir do dia **1º**, como o `somaMes` faz. Somar um mês a 31 de janeiro cai em março.
- Guarde sempre o dia que a pessoa escolheu. Se gravar o 28 ajustado, em março ele continua 28, e o 31 se perde para sempre.

#### Exercício
1. Quanto dá `somaMes('2026-11', 3)`? E `somaMes('2027-01', -1)`? Responda antes de rodar.
2. Teste `diaNoMes('2028-02', 31)`. Por que o resultado é outro?
3. Escreva `diasAte(vence, dia)`, que diz quantos dias faltam. Dica: subtrair duas datas dá milésimos de segundo, e um dia tem 86.400.000 deles.

> Dica: ao pedir algo com repetição mensal, diga já o que fazer com os dias 29, 30 e 31. É a primeira pergunta que vai aparecer.

#### Perguntas
- O que o JavaScript faz com 31 de fevereiro? | Vira 3 de março, sem avisar
- O que clampDay faz? | Não deixa o dia passar do fim do mês
- Por que guardar o dia 31 original? | Para a conta voltar ao 31 nos meses que têm

#### Questionário
1. Uma conta vence todo dia 31. Em março de 2027, depois de fevereiro, que dia ela vence no MyKhaos?
- [ ] 28
- [ ] 3
- [x] 31
> O app guarda o 31 e ajusta só no mês em que precisa.
2. O que new Date(2027, 1, 31) devolve?
- [ ] Um erro
- [x] 3 de março de 2027
- [ ] 28 de fevereiro de 2027, o último dia que existe
> Meses contam do zero, então 1 é fevereiro. Os dias que sobram passam para março.
3. Por que somar meses usando sempre o dia 1º?
- [ ] Porque as contas do app vencem no começo do mês
- [x] Porque todo mês tem dia 1º
- [ ] Porque o JavaScript só soma meses a partir do dia 1º
> Assim nenhuma soma cai num dia que não existe.

### Tópico: Regras que respondem: a situação da conta
Fontes: https://www.typescriptlang.org/docs/handbook/2/everyday-types.html, https://www.typescriptlang.org/docs/handbook/2/narrowing.html

#### Ficha do bloco
- **É:** regra.
- **Mora em:** `src/finance.ts`, na função `billStatus`.
- **Liga com:** a cor da etiqueta na tela, o sino de avisos e o cartão de contas do Início.

#### Explicação
Uma conta está paga, vencida, vence hoje ou ainda vai vencer. Quatro respostas, e a tela escolhe a cor de cada uma.

Repare em quem faz o quê. A regra **não** diz "vermelho". Diz `vencida`. Vermelho é assunto da tela. Se um dia o tema mudar, a regra nem fica sabendo.

Duas decisões que valem para toda regra desse tipo:

**A ordem das perguntas importa.** Primeiro: está paga? Só depois se olha a data. Ao contrário, uma conta paga com atraso apareceria como vencida para sempre.

**O dia de hoje entra como pedido.** Parece estranho, já que o computador sabe que dia é. Mas uma regra que olha o relógio dá respostas diferentes para a mesma entrada: deixou de ser pura. Recebendo o dia, você pode perguntar "como essa conta estaria no dia 20?", e testar sem esperar o dia 20 chegar.

#### Exemplo
A regra real, inteira:

```
// src/finance.ts
export function billStatus(
  b: Pick<Bill,
    'paidAt' | 'dueDate'>,
  today: string = todayISO()
): BillStatus {
  if (b.paidAt) return 'pago';
  if (b.dueDate < today)
    return 'vencida';
  if (b.dueDate === today)
    return 'hoje';
  return 'pendente';
}
```

Duas espertezas:

- `today: string = todayISO()` quer dizer "se ninguém disser o dia, use hoje". A tela chama sem dizer nada; o teste diz a data que quiser. Esse mesmo truque aparece em mais de cem funções do MyKhaos.
- `Pick` diz "só preciso destes dois campos". Serve para despesa, fatura ou qualquer coisa que tenha os dois.

#### Vamos construir
No fim de `src/regras.ts`:

```
// mini-khaos/src/regras.ts
export type Situacao =
  | 'pago'
  | 'vencido'
  | 'hoje'
  | 'a vencer';

export function situacao(
  g: Gasto,
  dia: string,
): Situacao {
  if (g.pagoEm) return 'pago';
  if (g.vence < dia)
    return 'vencido';
  if (g.vence === dia)
    return 'hoje';
  return 'a vencer';
}
```

Não há `else`. Cada `return` encerra a função: quem chegou à última linha já passou por todas as perguntas.

#### Exercício
1. Troque a ordem: pergunte primeiro se venceu, depois se foi pago. Que conta passa a aparecer errada?
2. Acrescente a resposta `'amanhã'`. O que você precisa mudar além da função? Desfaça depois.
3. Procure no app quantos lugares mostram que uma conta venceu. Todos deveriam vir da mesma regra.

> Dica: quando uma regra tem mais de duas respostas, escreva primeiro a lista delas, em português. Se você não consegue listar, ainda não dá para programar.

#### Perguntas
- Por que a regra diz "vencida" e não "vermelho"? | Porque cor é assunto da tela
- Por que o dia de hoje entra como pedido? | Para a regra continuar pura e poder ser testada em qualquer dia
- Por que perguntar primeiro se está paga? | Para uma conta paga com atraso não aparecer como vencida

#### Questionário
1. Uma conta venceu dia 5 e foi paga dia 8. O que billStatus responde no dia 20?
- [ ] vencida
- [x] pago
- [ ] hoje
> Paga é a primeira pergunta. Respondeu, acabou.
2. O que quer dizer today: string = todayISO() nos pedidos da função?
- [ ] Que o dia é gravado junto com a conta
- [x] Que, se ninguém disser o dia, vale o de hoje
- [ ] Que a função só aceita ser chamada com o dia de hoje
> A tela aproveita o padrão, e o teste escolhe a data.
3. A designer quer trocar o vermelho das vencidas por laranja. O que muda em billStatus?
- [ ] A ordem das perguntas
- [ ] A resposta vencida, que vira laranja
- [x] Nada, porque a regra só diz a situação
> A regra diz a situação. A cor é escolhida pela tela.

### Tópico: Juntar regras: o resumo do mês
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/filter, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/map, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce

#### Ficha do bloco
- **É:** regra, feita de outras regras.
- **Mora em:** `src/finance.ts`, em `monthBills` e `summarize`.
- **Liga com:** a tela de Finanças e o cartão de contas do Início.

#### Explicação
Regra grande se faz com regra pequena. O resumo do mês é uma **linha de montagem**, e cada estação faz uma coisa:

1. pegar só as contas do mês;
2. pôr em ordem de vencimento;
3. somar o total;
4. somar o que já foi pago;
5. a diferença é o que falta.

As estações usam três ferramentas que você vai encontrar em toda parte:

- `filter`: a peneira. Fica quem responde sim.
- `map`: a transformação. Entra gasto, sai valor.
- `sort`: a ordem.

Cada uma devolve uma lista nova, pronta para a próxima. Menos o `sort`, que mexe na própria lista. Depois de um `filter` não há problema, porque a lista já é uma cópia.

#### Exemplo
O resumo real:

```
// src/finance.ts
export function summarize(
  bills: Bill[]) {
  const total = sum(
    bills.map((b) => b.amount));
  const paid = sum(
    bills.map((b) =>
      (b.paidAt ? b.amount
        : (b.paidPart ?? 0))));
  const open =
    sum([total, -paid]);
```

O `paidPart` cuida da fatura paga em parte: conta só o pedaço que já saiu. E a última linha é uma subtração feita com `sum`, para passar pela mesma limpeza de centavos.

Repare que `summarize` recebe a lista pronta. Ela não sabe se é um mês, um ano ou uma categoria. Quem filtra é outra regra, e por isso o mesmo resumo serve para tudo.

#### Vamos construir
As regras novas usam as dos outros arquivos. Troque o começo de `src/regras.ts` por:

```
// mini-khaos/src/regras.ts
import {
  somar,
} from './dinheiro.ts';
import type {
  Dados, Gasto,
} from './tipos.ts';
import { mesDe } from './util.ts';
```

E no fim do arquivo:

```
// mini-khaos/src/regras.ts
const porVencer = (
  a: Gasto,
  b: Gasto,
) =>
  a.vence
    .localeCompare(b.vence);

export function doMes(
  d: Dados,
  mes: string,
): Gasto[] {
  return d.gastos
    .filter((g) =>
      mesDe(g.vence) === mes,
    )
    .sort(porVencer);
}

const total = (gastos: Gasto[]) =>
  somar(
    gastos.map((g) => g.valor),
  );

export function resumo(
  gastos: Gasto[],
) {
  const tudo = total(gastos);
  const falta = total(
    gastos.filter(emAberto),
  );
  const pago =
    somar([tudo, -falta]);
  return { tudo, pago, falta };
}
```

`localeCompare` compara dois textos e diz quem vem antes. Como a data é `AAAA-MM-DD`, ordem de texto é ordem de tempo.

Repare em `filter(emAberto)`: a regra da primeira aula entra como peneira, só pelo nome. É para isso que ela tinha nome.

Prove no rascunho:

```
// mini-khaos/src/rascunho.ts
import {
  criarGasto, vazio,
} from './dados.ts';
import {
  adicionar, doMes, pagar,
  resumo,
} from './regras.ts';

const luz = criarGasto(
  'Luz', 150, '2026-12-10',
);
const net = criarGasto(
  'Internet', 99.9, '2026-12-05',
);
let d = adicionar(vazio(), luz);
d = adicionar(d, net);
d = pagar(
  d, luz.id, '2026-12-09',
);

const mes = doMes(d, '2026-12');
console.log(
  mes.map((g) => g.nome),
);
console.log(resumo(mes));
```

O `pagar` ainda não existe: ele é a próxima aula. Por enquanto, tire as três linhas `d = pagar(...)` e o nome do import, rode e confira se falta 249.9.

#### Exercício
1. Faça a conta no papel: Luz de 150 e Internet de 99,90. Quais são os três números do resumo se só a Luz foi paga?
2. Escreva `doGrupo(d, grupo)`, igual ao `doMes`, mas com outra peneira. O `resumo` funciona com ela sem mudar nada?
3. O que `resumo([])` devolve? Está certo?

> Dica: quando uma regra ficar comprida, leia em voz alta. Cada "depois" da frase costuma ser uma regra menor esperando para sair.

#### Perguntas
- O que filter faz? | Deixa passar só quem responde sim
- O que map faz? | Transforma cada item e devolve uma lista nova
- Por que summarize recebe a lista pronta? | Para servir a qualquer mês, ano ou categoria

#### Questionário
1. Você quer os valores de uma lista de contas, para somar. Qual ferramenta usa?
- [x] map
- [ ] filter, porque separa os números do resto da conta
- [ ] sort, porque a soma precisa dos valores em ordem
> O map transforma cada conta no valor dela.
2. Por que o sort é seguro logo depois de um filter?
- [x] Porque o filter já devolveu uma lista nova
- [ ] Porque o filter trava a lista
- [ ] Porque o sort ignora listas pequenas
> O sort mexe na lista que recebe. Ali, ela é uma cópia que ninguém mais usa.
3. Pediram o resumo de um ano inteiro. O que muda em summarize?
- [ ] O nome dos campos, de mês para ano
- [x] Nada
- [ ] A soma, que precisa separar mês por mês antes
> Ela soma a lista que recebe. Muda só a peneira que vem antes.

### Tópico: Regras que mudam: pagar e reabrir
Fontes: https://pt-br.react.dev/learn/updating-arrays-in-state, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Spread_syntax

#### Ficha do bloco
- **É:** regra, do tipo que devolve dados novos.
- **Mora em:** `src/finance.ts`, em `payExpense` e `unpayExpense`.
- **Liga com:** a loja (`update`) e todas as telas que têm botão de pagar.

#### Explicação
Até aqui as regras responderam perguntas. Estas **mudam** os dados, sem deixar de ser puras: recebem os dados de agora e devolvem outros, sem gravar nada. Quem grava é a loja.

Toda ação do MyKhaos que muda algo tem o mesmo formato:

> recebe os dados e o que fazer, devolve os dados.

Esse formato repetido é o que permite encaixar qualquer regra no `update`.

Duas perguntas que toda regra dessas precisa responder:

- **E se o item não existir?** Pode ter sido apagado em outro aparelho um segundo antes. A resposta certa é devolver os dados **como vieram**, e não quebrar.
- **Mudar isto muda mais alguma coisa?** Às vezes, sim. Aí o efeito mora na regra, e não na tela, para valer de onde quer que o botão seja tocado.

#### Exemplo
As primeiras linhas da regra de pagar:

```
// src/finance.ts
const e = d.expenses.find(
  (x) => x.id === id);
if (!e || e.cardId) return d;
```

Não achou? Devolve tudo igual. É compra no cartão? Também: quem se paga é a fatura, e não a compra.

E um efeito que você já sentiu no app:

```
// src/finance.ts
const propagate =
  e.kind === 'fixa'
  && e.seriesId !== null
  && amount !== old;
```

A conta de luz veio com outro valor? Se é uma conta fixa e o valor pago mudou, ele vira a **previsão dos próximos meses** ainda não pagos. Isso está na regra. Por isso vale igual em Finanças e no botão de pagar da Jornada.

#### Vamos construir
No fim de `src/regras.ts`:

```
// mini-khaos/src/regras.ts
function trocar(
  d: Dados,
  id: string,
  pagoEm: string | null,
): Dados {
  return {
    ...d,
    gastos: d.gastos.map((g) =>
      g.id === id
        ? { ...g, pagoEm }
        : g,
    ),
  };
}

export const pagar = (
  d: Dados,
  id: string,
  dia: string,
) => trocar(d, id, dia);

export const reabrir = (
  d: Dados,
  id: string,
) => trocar(d, id, null);
```

Pagar e reabrir são a mesma troca com valores diferentes. O `trocar` não tem `export`: é um ajudante da casa, e ninguém de fora precisa dele.

E se o id não existir? O `map` passa por todos, ninguém é o procurado, e a lista sai igual. O caso já está resolvido.

Volte ao rascunho da aula anterior, agora completo, e rode:

```
[ 'Internet', 'Luz' ]
{
  tudo: 249.9,
  pago: 150,
  falta: 99.9
}
```

A Internet vem primeiro porque vence antes.

#### Exercício
1. Escreva `excluir(d, id)` com `filter`. Qual é a pergunta da peneira?
2. Escreva `renomear(d, id, nome)`. Dá para reaproveitar o `trocar`? O que precisaria mudar nele?
3. No MyKhaos, excluir uma despesa também anota algo. O quê, e para quê? (Está na última aula da trilha de dados.)

> Dica: dê à regra o nome da ação da pessoa: `pagar`, `reabrir`, `adicionar`. "atualizarGasto" esconde o que acontece.

#### Perguntas
- Qual o formato de toda regra que muda os dados? | Recebe os dados e o que fazer, e devolve dados novos
- O que fazer se o item não existir? | Devolver os dados como vieram
- Por que o efeito nos próximos meses mora na regra? | Para valer em qualquer tela que tenha o botão

#### Questionário
1. Você tocou em pagar, mas a conta tinha acabado de ser apagada em outro aparelho. O que payExpense faz?
- [x] Devolve os dados do jeito que vieram
- [ ] Mostra um erro
- [ ] Cria a conta de novo, já paga
> Sem conta, não há o que mudar, e quebrar não ajudaria ninguém.
2. A conta de luz fixa era 150 e você pagou 182,40. O que muda nos próximos meses?
- [ ] Nada, cada mês tem o seu valor
- [ ] Todos os meses viram 182,40, inclusive os que já foram pagos
- [x] A previsão dos não pagos vira 182,40
> O último valor é o melhor palpite. O que já foi pago é história e não muda.
3. Quem grava no aparelho depois que a regra pagar devolve os dados?
- [ ] A tela
- [ ] A própria regra, antes de terminar
- [x] A loja
> A regra só devolve. Gravar é trabalho de quem a chamou.

### Tópico: O primeiro teste
Fontes: https://nodejs.org/en/learn/test-runner/introduction, https://nodejs.org/api/test.html, https://nodejs.org/api/assert.html

#### Ficha do bloco
- **É:** teste, a prova de uma regra.
- **Mora em:** `src/*.test.ts`, ao lado da regra de mesmo nome.
- **Liga com:** a regra que ele prova e a publicação, que só acontece se todos passarem.

#### Explicação
Você testa o tempo todo: abre o app, cria uma conta, olha se apareceu. Funciona, mas cansa, e ninguém refaz tudo a cada mudança.

Um **teste** é essa conferência escrita uma vez só. É um arquivo que chama a regra com uma entrada conhecida e compara a resposta com a esperada. Roda em milésimos de segundo, para sempre.

Todo teste tem três partes:

1. **Preparar:** os dados de entrada.
2. **Fazer:** chamar a regra.
3. **Conferir:** a resposta é a esperada?

E tem um **nome**, que é uma frase. Leia os nomes em sequência e você tem o manual da regra. Nenhum outro pedaço do código faz isso tão bem.

O Node já vem com tudo: `test`, para dar o nome, e `assert`, para conferir. O MyKhaos não instala nenhuma peça para testar.

#### Exemplo
O teste das parcelas chama-se `parcelas: centavos que sobram vão para a última`. É a regra em português. Por dentro:

```
// src/finance.test.ts
assert.deepEqual(
  splitAmount(100, 3),
  [33.33, 33.33, 33.34]);
assert.deepEqual(
  splitAmount(600, 6),
  [100, 100, 100,
   100, 100, 100]);
```

Dois casos: um em que sobra, outro em que a conta é exata. O `equal` compara valores simples; o `deepEqual` olha **dentro** de listas e objetos.

O projeto tem mais de 150 arquivos como esse. Todos rodam a cada PR, em menos tempo do que você leva para abrir o app e conferir uma conta à mão.

#### Vamos construir
Dois preparos, uma vez só. Em `tsconfig.app.json`, ensine ao TypeScript as etiquetas do Node:

```
"types": ["vite/client", "node"],
```

Em `package.json`, dentro de `scripts`, crie o comando (ponha uma vírgula na linha de cima):

```
"test":
  "node --test src/*.test.ts"
```

Agora o teste. Crie `src/regras.test.ts`:

```
// mini-khaos/src/regras.test.ts
import { test } from 'node:test';
import assert
  from 'node:assert/strict';
import {
  criarGasto,
} from './dados.ts';
import {
  situacao,
} from './regras.ts';

const luz = criarGasto(
  'Luz', 150, '2026-12-10',
);

test('no dia, vence hoje', () => {
  assert.equal(
    situacao(luz, '2026-12-10'),
    'hoje',
  );
});

test('um dia depois', () => {
  assert.equal(
    situacao(luz, '2026-12-11'),
    'vencido',
  );
});

test('pago não vence', () => {
  const paga = {
    ...luz,
    pagoEm: '2026-12-09',
  };
  assert.equal(
    situacao(paga, '2026-12-20'),
    'pago',
  );
});
```

Rode:

```
npm test
```

Saída:

```
✔ no dia, vence hoje
✔ um dia depois
✔ pago não vence
```

Mais embaixo, `pass 3` e `fail 0`. A sua regra está provada em três situações, uma delas uma data em que você nem estava olhando.

#### Exercício
1. Escreva um quarto teste: na véspera, a resposta é `'a vencer'`.
2. Escreva um teste para `emAberto`, com um gasto pago e outro em aberto.
3. Abra `src/finance.test.ts` no GitHub e leia só os nomes dos testes. O que você aprendeu sobre faturas sem ler uma linha de regra?

> Dica: escreva o nome do teste antes do teste. Se a frase não sai, a regra ainda não está clara na sua cabeça.

#### Perguntas
- Quais são as três partes de um teste? | Preparar, fazer e conferir
- Qual a diferença entre equal e deepEqual? | deepEqual olha dentro de listas e objetos
- Onde fica o teste de finance.ts? | Ao lado, em finance.test.ts

#### Questionário
1. Você quer conferir se dividir(100, 3) devolve a lista certa. O que usa?
- [x] assert.deepEqual
- [ ] assert.equal
- [ ] console.log
> Duas listas só são iguais por dentro, e é ali que o deepEqual olha.
2. Qual é o melhor nome para um teste?
- [ ] billStatus funciona
- [x] conta paga com atraso não aparece vencida
- [ ] teste da função billStatus, parte 2
> O nome é a promessa do app em uma frase. Se falhar, você já sabe o que quebrou.
3. O que o MyKhaos instala para rodar os testes?
- [ ] O React, que confere as telas
- [ ] Uma peça de testes, baixada junto com o Vite
- [x] Nada, porque o Node já traz tudo
> O test e o assert vêm com o Node.

### Tópico: Ler um teste vermelho
Fontes: https://nodejs.org/en/learn/test-runner/using-test-runner, https://nodejs.org/api/assert.html

#### Ficha do bloco
- **É:** teste.
- **Mora em:** no terminal, e na página do PR quando roda no GitHub.
- **Liga com:** a regra que mudou, ou a promessa que envelheceu.

#### Explicação
Teste vermelho assusta, mas é a melhor notícia possível: o defeito foi achado **antes** de chegar a alguém.

A mensagem parece grande, e só três coisas importam:

1. **Qual promessa quebrou?** O nome do teste, na linha com `✖`.
2. **O que veio e o que era esperado?** Uma linha com os dois valores.
3. **Onde?** O arquivo e a linha.

Com isso na mão, vem a pergunta que decide tudo: **quem está errado, a regra ou o teste?**

- Você não queria mudar esse comportamento? A regra está errada. Conserte a regra.
- Você mudou de propósito, e a promessa agora é outra? O teste envelheceu. Atualize o teste.

O que nunca se faz é mudar o teste **só para ficar verde**. Seria tapar a luz do painel com fita.

#### Exemplo
No MyKhaos, o conserto da compra feita depois de a fatura ser paga ganhou testes próprios. Se alguém mexer ali daqui a um ano, sem lembrar do caso, o teste lembra. O comentário na regra também conta a história:

```
// src/finance.ts
// C23: compra feita depois do
// pagamento (fatura paga antes
// de fechar) continua em aberto.
```

O `C23` é o número do item na Central. Do código dá para chegar ao motivo.

#### Vamos construir
Quebre de propósito. Em `situacao`, troque `<` por `<=`:

```
  if (g.vence <= dia)
    return 'vencido';
```

Rode `npm test`. No meio da mensagem:

```
✖ no dia, vence hoje
  Expected values to be
  strictly equal:

  'vencido' !== 'hoje'
```

Leia: a promessa era "no dia, vence hoje". O que **veio** foi `'vencido'`, à esquerda. O **esperado** era `'hoje'`, à direita. O `!==` quer dizer "diferente de".

Agora repare nos outros dois: continuam verdes. Um caractere trocado derrubou só o caso exato do dia. Sem esse teste, você descobriria pela reclamação de alguém, no dia do vencimento.

Desfaça a troca e veja tudo verde de novo.

#### Cuidados
- Muitos testes vermelhos de uma vez costumam ter **uma causa só**. Leia o primeiro, conserte e rode de novo.
- Vermelho que some rodando outra vez é pior que vermelho fixo: em geral, o teste depende do dia ou da hora.

#### Exercício
1. Quebre o `somar`, tirando o arredondamento, e rode. Algum teste reclama? Se não, o que isso diz?
2. Quebre o `return 'pago'`, trocando por `'pagou'`. Quem reclama primeiro, o teste ou o TypeScript?
3. Escreva em uma frase o que você diria ao Claude ao colar um teste vermelho.

> Dica: desconfie de teste que nunca ficou vermelho. Quebre a regra uma vez, de propósito, para provar que ele enxerga.

#### Prompt para praticar
> Vou colar a saída de um teste que falhou. Antes de propor conserto, responda em três linhas: que promessa quebrou, o que veio e o que era esperado. Depois me pergunte se a mudança foi de propósito. Só então diga se o errado é a regra ou o teste.

#### Perguntas
- Quais são as três coisas a ler num teste vermelho? | O nome, o que veio contra o esperado, e o lugar
- Quando se muda o teste em vez da regra? | Quando a promessa mudou de propósito
- Por que quebrar a regra de propósito? | Para provar que o teste enxerga o erro

#### Questionário
1. A saída diz 'vencido' !== 'hoje'. O que a regra devolveu?
- [ ] hoje
- [ ] Nenhum dos dois, porque o teste parou antes
- [x] vencido
> O que veio fica à esquerda; o esperado, à direita.
2. Um teste ficou vermelho depois de uma mudança que você não queria que mexesse ali. O que fazer?
- [x] Consertar a regra
- [ ] Apagar o teste
- [ ] Atualizar o teste com o valor novo
> A promessa continua valendo. Quem saiu do lugar foi a regra.
3. Você trocou o < por <= e dois testes continuaram verdes. O que isso ensina?
- [ ] Que esses dois testes não servem e podem sair
- [x] Que cada teste protege só o caso que ele descreve
- [ ] Que a troca não fazia diferença para quem usa o app
> Só o teste do dia exato enxerga essa mudança. Por isso o caso exato precisa do seu.

### Tópico: Casos de borda: onde os defeitos moram
Fontes: https://nodejs.org/en/learn/test-runner/using-test-runner, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Date

#### Ficha do bloco
- **É:** teste.
- **Mora em:** `src/*.test.ts`.
- **Liga com:** as regras de dinheiro e de data, as que mais têm borda.

#### Explicação
Defeito quase nunca mora no meio. O dia 15 funciona sempre. Quem quebra é o dia 31, a lista vazia, o valor exato do limite.

Esses são os **casos de borda**. Você não precisa adivinhar: a lista se repete em qualquer app.

- **Nada:** lista vazia, texto em branco, zero.
- **Um só:** uma parcela, um item.
- **O exato:** no dia do vencimento, no dia do fechamento, no limite.
- **A virada:** meia-noite, fim do mês, dezembro para janeiro.
- **O torto:** 29 de fevereiro, dia 31, divisão que não fecha.
- **O repetido:** dois com o mesmo nome, tocar duas vezes no botão.

Um bom teste de regra cobre um caso comum e todas as bordas que fizerem sentido. É também a lista de perguntas a fazer quando você descreve uma ideia: "e se for dia 31?".

#### Exemplo
Um cartão que fecha no dia 31, em fevereiro:

```
// src/finance.test.ts
const c =
  { closingDay: 31, dueDay: 10 };
assert.equal(
  invoiceMonthFor(c,
    '2027-02-27'), '2027-03');
assert.equal(
  invoiceMonthFor(c,
    '2027-02-28'), '2027-04');
```

Fevereiro não tem 31, então o cartão fecha no último dia: 28. Compra no dia 27 entra na fatura de março; no dia 28, já é a de abril. Duas datas vizinhas, uma de cada lado da borda. **Teste sempre os dois lados.**

#### Vamos construir
Crie `src/util.test.ts`, com a virada e o torto:

```
// mini-khaos/src/util.test.ts
import { test } from 'node:test';
import assert
  from 'node:assert/strict';
import {
  diaNoMes, somaMes,
} from './util.ts';

test('virada do ano', () => {
  assert.equal(
    somaMes('2026-12', 1),
    '2027-01',
  );
});

test('31 em fevereiro', () => {
  assert.equal(
    diaNoMes('2027-02', 31),
    '2027-02-28',
  );
  assert.equal(
    diaNoMes('2028-02', 31),
    '2028-02-29',
  );
});
```

E `src/dinheiro.test.ts`:

```
// mini-khaos/src/dinheiro.test.ts
import { test } from 'node:test';
import assert
  from 'node:assert/strict';
import {
  dividir, somar,
} from './dinheiro.ts';

test('sobra na última', () => {
  assert.deepEqual(
    dividir(100, 3),
    [33.33, 33.33, 33.34],
  );
});

test('partes dão o total', () => {
  for (const n of [1, 3, 7, 12]) {
    const p = dividir(99.99, n);
    assert.equal(somar(p), 99.99);
  }
});

test('vazia soma zero', () => {
  assert.equal(somar([]), 0);
});
```

O do meio é diferente. Ele não confere um valor, e sim uma **verdade que vale sempre**: divida como quiser, as partes somam o total. O `for` repete para 1, 3, 7 e 12 parcelas. Um teste assim pega erros que você nem imaginou.

Rode `npm test`: oito verdes, fora os que você criou nos exercícios.

#### Exercício
1. Que bordas tem `doMes`? Escreva um teste para o primeiro e o último dia do mês.
2. Escreva um teste para `resumo([])`. O que ele deve devolver?
3. Chame `pagar` com um id que não existe e prove que nada mudou.

> Dica: ao pedir uma regra ao Claude, mande as bordas junto: "teste com lista vazia, dia 31 e virada do ano". Você descreve melhor a ideia e recebe o teste pronto.

#### Perguntas
- O que é um caso de borda? | Uma situação no limite: vazio, exato, virada, dia 31
- Por que testar os dois lados da borda? | Porque o erro costuma ser de um para o lado
- O que é um teste de "verdade que vale sempre"? | O que confere uma propriedade, como as partes somarem o total

#### Questionário
1. A regra diz: frete grátis a partir de R$ 100. Quais valores testar primeiro?
- [x] 99,99 e 100
- [ ] 50 e 200
- [ ] 10, 20 e 30
> São os dois lados da borda. É ali que um sinal trocado aparece.
2. Por que o teste das partes usa somar, e não um valor fixo?
- [ ] Porque somar é mais rápido que comparar listas
- [x] Porque confere algo que vale para qualquer divisão
- [ ] Porque o valor de cada parcela muda a cada vez que roda
> Não importa quanto dá cada parte: juntas, elas têm que dar o total.
3. Qual destes é um caso de borda para somaMes?
- [ ] De março para abril
- [ ] De junho para agosto
- [x] De dezembro para janeiro
> É a única virada em que o ano também muda.

### Tópico: Testar a porta dos dados
Fontes: https://nodejs.org/api/assert.html, https://github.com/leoemfs/Central-Pessoal

#### Ficha do bloco
- **É:** teste, o mais importante de todos.
- **Mora em:** `src/sanitize.test.ts`.
- **Liga com:** `normalize`, a porta por onde passam os dados de quem já usa o app.

#### Explicação
Um botão torto se conserta amanhã. Um dado perdido, não. Se fosse para testar uma coisa só no app, seria a porta de entrada.

São quatro promessas, e elas servem para qualquer app que guarda algo:

1. **O nada entra.** Primeira abertura: sai o app vazio, sem quebrar.
2. **O antigo entra.** Dado de antes de um campo existir ganha o valor padrão.
3. **O quebrado não derruba o resto.** Vai para o lado, e os bons continuam.
4. **O bom não muda.** Registro certo passa **sem nenhuma alteração**.

A quarta é a mais esquecida e a mais traiçoeira. Uma porta que "arruma" o que estava certo estraga os dados aos poucos, a cada abertura, e ninguém percebe até ser tarde.

#### Exemplo
A quarta promessa, no MyKhaos. O teste chama-se `registros que já estavam bons passam sem mudança`:

```
// src/sanitize.test.ts
const d = normalize({
  version: 2, expenses: [exp] });
assert.deepEqual(
  d.expenses[0], exp);
```

E a terceira, em `despesa só com id é separada, não derruba o resto`:

```
// src/sanitize.test.ts
assert.deepEqual(
  d.expenses.map((e) => e.id),
  ['boa']);
assert.equal(
  discardedCount(d), 1);
```

Entraram duas, uma quebrada. Ficou a boa, e a outra está contada entre as separadas. Nada sumiu.

#### Vamos construir
Crie `src/dados.test.ts`, com as quatro promessas na ordem:

```
// mini-khaos/src/dados.test.ts
import { test } from 'node:test';
import assert
  from 'node:assert/strict';
import {
  criarGasto, normalizar, vazio,
} from './dados.ts';

const antigo = {
  id: 'g1',
  valor: 150,
  vence: '2026-12-10',
};

test('nada vira vazio', () => {
  assert.deepEqual(
    normalizar(undefined),
    vazio(),
  );
});

test('antigo ganha grupo', () => {
  const d = normalizar({
    gastos: [antigo],
  });
  const [g] = d.gastos;
  assert.equal(g.grupo, 'Outros');
  assert.equal(
    g.nome, 'Sem nome',
  );
});

test('defeito à parte', () => {
  const ruim = { id: 'g2' };
  const d = normalizar({
    gastos: [ruim, antigo],
  });
  const n = d.gastos.length;
  assert.equal(n, 1);
  assert.deepEqual(
    d.descartados, [ruim],
  );
});

test('o bom não muda', () => {
  const g = criarGasto(
    'Luz', 150, '2026-12-10',
  );
  const d = {
    ...vazio(),
    gastos: [g],
  };
  assert.deepEqual(
    normalizar(d), d,
  );
});
```

O `antigo` é um gasto de **antes** do campo `grupo`. É o passo 4 da receita do campo novo, que tinha ficado para depois.

Rode `npm test`: mais quatro verdes.

Agora a prova de fogo. Em `consertar`, apague a linha do `grupo` e rode só este arquivo:

```
node --test src/dados.test.ts
```

O segundo e o quarto reclamam. Devolva a linha.

#### Exercício
1. Escreva a quinta promessa: passar duas vezes pela porta dá o mesmo que passar uma.
2. Pegue um backup seu do mini-khaos e transforme um gasto dele no `antigo` do teste, tirando campos.
3. Imagine que `valor` virou obrigatoriamente positivo. Que teste você escreveria **antes** de mexer na porta?

> Dica: a cada campo novo no ar, um registro antigo no teste. Em um ano, esse arquivo conta a história do app, e garante que ninguém ficou para trás.

#### Perguntas
- Quais são as quatro promessas da porta? | O nada entra, o antigo entra, o quebrado não derruba o resto, o bom não muda
- Por que testar que o bom não muda? | Para a porta não ir estragando os dados a cada abertura
- Qual é o teste de um campo novo? | Um registro antigo, sem o campo, entra e ganha o padrão

#### Questionário
1. A porta passou a tirar os espaços das descrições, inclusive das que já estavam certas. Que promessa ela quebrou?
- [ ] O nada entra
- [x] O bom não muda
- [ ] O quebrado não derruba o resto
> Registro certo passa sem alteração. Arrumar o que já estava certo também é estragar.
2. Entraram três despesas, uma delas sem valor. O que o teste deve conferir?
- [ ] Só que o app abriu sem erro
- [ ] Que as três ficaram na lista, a ruim com valor zero
- [x] Que duas ficaram e uma foi separada
> Conferir só as que ficaram esconderia uma perda.
3. Por que os testes da porta são os mais importantes do app?
- [ ] Porque são os mais demorados de rodar
- [ ] Porque sem eles o TypeScript não confere os tipos
- [x] Porque dado perdido não volta
> Tela errada se conserta na próxima versão. O que a pessoa escreveu, não.

### Tópico: Defeito se conserta começando pelo teste
Fontes: https://nodejs.org/en/learn/test-runner/using-test-runner, https://docs.github.com/pt/actions/tutorials/build-and-test-code/nodejs, https://docs.github.com/pt/actions/get-started/understand-github-actions

#### Ficha do bloco
- **É:** jeito de trabalhar, com regra e teste.
- **Mora em:** no teste primeiro, na regra depois.
- **Liga com:** o PR, onde todos os testes rodam sozinhos.

#### Explicação
Achou um defeito? A vontade é sair consertando. Segure um minuto e escreva o teste que **mostra** o defeito. A ordem é esta:

1. **Vermelho:** um teste com o caso que falhou. Ele falha, e isso prova que você entendeu o problema.
2. **Verde:** a menor mudança na regra que faz o teste passar.
3. **Tudo:** rode os outros. O conserto quebrou mais alguma coisa?

O que se ganha é que esse defeito **não volta**. Sem o teste, alguém arruma outra coisa daqui a meses e traz o antigo junto.

E se o defeito está numa conta que mora **dentro da tela**? Aí não dá para testar, e essa é a pista: aquela conta era uma regra no lugar errado. Tire de lá primeiro.

#### Exemplo
No mini-khaos, digite `1.150,40` no valor e toque em **Guardar**. Nada acontece. Sem erro, sem aviso: o pior tipo de defeito.

A culpada é esta linha, dentro da tela:

```
valor.replace(',', '.')
```

`1.150,40` vira `1.150.40`, que não é um número. O MyKhaos evita o problema pela raiz. O campo de dinheiro aceita **só os dígitos** e põe a vírgula sozinho:

```
// src/ui.tsx
const digits = e.target.value
  .replace(/\D/g, '')
  .replace(/^0+/, '')
  .slice(0, 11);
```

Você digita 115040 e vê R$ 1.150,40. Não há jeito de escrever errado. Às vezes o melhor conserto é deixar o erro impossível.

#### Vamos construir
Aqui vamos pelo caminho da regra. **Vermelho:** em `src/dinheiro.test.ts`, acrescente `lerValor` ao import e, no fim, os casos:

```
// mini-khaos/src/dinheiro.test.ts
test('valor com milhar', () => {
  assert.equal(
    lerValor('1.234,56'),
    1234.56,
  );
});

test('valor sem milhar', () => {
  const v = lerValor('10,50');
  assert.equal(v, 10.5);
  const p = lerValor('10.50');
  assert.equal(p, 10.5);
});

test('texto não é valor', () => {
  assert.equal(
    lerValor('abc'), null,
  );
  assert.equal(
    lerValor(''), null,
  );
});
```

Rode. Falha: `lerValor` nem existe. **Verde:** no fim de `src/dinheiro.ts`:

```
// mini-khaos/src/dinheiro.ts
const MIL = /\.(?=\d{3}(\D|$))/g;

export function lerValor(
  texto: string,
): number | null {
  const n = Number(
    texto
      .replace(MIL, '')
      .replace(',', '.'),
  );
  return n > 0 ? n : null;
}
```

O molde `MIL` acha só o ponto seguido de **exatamente três dígitos**, que é o ponto do milhar. Em `10.50` ele não mexe.

Rode de novo: verde. Agora a tela. No `src/App.tsx`, importe `lerValor` de `./dinheiro.ts`, tire a conta de dentro do `guardar` e chame a regra:

```
// mini-khaos/src/App.tsx
    const n = lerValor(valor);
    if (!limpo || !n) return;
```

Digite `1.150,40` outra vez. Guardou.

No MyKhaos, quem não deixa um teste vermelho passar é o GitHub:

```
// testes.yml
on:
  pull_request:
```

A cada PR, um computador de lá roda **todos** os testes e a montagem. Aqui, enquanto constrói, basta o arquivo do que você mexeu.

#### Cuidados
- Não conserte outras coisas junto. Um defeito, um teste, uma mudança.
- Se o teste do defeito passar **antes** do conserto, você ainda não achou o defeito.

#### Exercício
1. Escreva o teste vermelho para este defeito: "um valor com espaço no fim não guarda". Ele falha mesmo? O que isso ensina?
2. O campo aceita `1e3`? Decida se devia, escreva o teste e ajuste.
3. Pegue um defeito antigo do MyKhaos e escreva só o **nome** do teste que ele merecia.

> Dica: ao relatar um defeito ao Claude, peça assim: "primeiro escreva um teste que falha por causa disso, me mostre, e só depois conserte".

#### Perguntas
- Qual é a ordem para consertar um defeito? | Teste vermelho, conserto, todos os testes
- O que quer dizer se o teste já passa antes do conserto? | Que você ainda não achou o defeito
- O que fazer com uma conta presa na tela? | Tirar de lá e transformar em regra

#### Questionário
1. Você escreveu o teste do defeito e ele passou de primeira, antes do conserto. O que concluir?
- [ ] Que o defeito se consertou sozinho na última versão
- [x] Que o teste ainda não mostra o defeito
- [ ] Que a regra está certa e o defeito é da tela, com certeza
> Primeiro reproduza. Teste que não falha não prova nada sobre o problema.
2. Por que o campo de dinheiro do MyKhaos aceita só os dígitos?
- [x] Para não existir jeito de digitar o formato errado
- [ ] Para o número ocupar menos espaço quando é gravado
- [ ] Para o teclado do celular abrir mais depressa
> A vírgula é posta pelo app. O erro deixa de ser possível.
3. Quando a suíte completa de testes do MyKhaos roda sozinha?
- [ ] Uma vez por semana, no domingo
- [x] A cada PR
- [ ] Quando alguém abre o app publicado no celular
> E outra vez antes de publicar. Vermelho em qualquer uma segura a mudança.

### Tópico: Da regra à tela: o mini-khaos do mês
Fontes: https://pt-br.react.dev/learn/thinking-in-react, https://pt-br.react.dev/learn/rendering-lists, https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/input/date

#### Ficha do bloco
- **É:** tela, ligando tudo o que você fez.
- **Mora em:** `src/modules/financas/Financas.tsx`, no MyKhaos.
- **Liga com:** a loja, para ler e mudar, e as regras, para pensar.

#### Explicação
Chegou a hora de ver as camadas trabalhando juntas. Uma tela bem feita segue quatro passos, quase sempre nesta ordem:

1. **Pega** os dados na loja.
2. **Pergunta** às regras.
3. **Mostra** as respostas.
4. **Avisa** a loja quando a pessoa toca em algo.

Se aparecer uma conta no meio do passo 3, ela fugiu de casa. Mande de volta para as regras.

Reparou que a tela não guarda o total em lugar nenhum? Ela pergunta de novo a cada vez que é desenhada. Pagou uma conta: a loja muda, a tela se redesenha, a pergunta é refeita, o total sai certo. Não existe "atualizar o total".

#### Exemplo
O mesmo desenho, na tela de Finanças:

```
// Financas.tsx
const bills = useMemo(() =>
  monthBills(data, month, today),
  [data, month, today]);
const summary = summarize(bills);
```

Pega (`data`), pergunta (`monthBills`, `summarize`) e depois mostra. O `useMemo` é uma economia: "só refaça a conta se `data`, `month` ou `today` mudarem". Com milhares de despesas, faz diferença. No mini-khaos não precisa.

#### Vamos construir
A tela vai virar três peças. Primeiro `src/Novo.tsx`, o formulário. É o que estava no App, mais a data do vencimento:

```
// mini-khaos/src/Novo.tsx
import { useState } from 'react';
import {
  criarGasto,
} from './dados.ts';
import {
  lerValor,
} from './dinheiro.ts';
import {
  useLoja,
} from './loja.tsx';
import {
  adicionar,
} from './regras.ts';
import { hoje } from './util.ts';

export function Novo() {
  const { mudar } = useLoja();
  const [nome, setNome] =
    useState('');
  const [valor, setValor] =
    useState('');
  const [vence, setVence] =
    useState(hoje());

  function guardar() {
    const limpo = nome.trim();
    const n = lerValor(valor);
    if (!limpo || !n) return;
    const novo = criarGasto(
      limpo, n, vence,
    );
    mudar((d) =>
      adicionar(d, novo),
    );
    setNome('');
    setValor('');
  }

  return (
    <p>
      <input
        placeholder="Nome"
        value={nome}
        onChange={(e) =>
          setNome(e.target.value)
        }
      />
      <input
        placeholder="Valor"
        value={valor}
        onChange={(e) =>
          setValor(e.target.value)
        }
      />
      <input
        type="date"
        value={vence}
        onChange={(e) =>
          setVence(e.target.value)
        }
      />
      <button onClick={guardar}>
        Guardar
      </button>
    </p>
  );
}
```

Depois `src/Linha.tsx`, um gasto da lista, com o botão que paga ou reabre:

```
// mini-khaos/src/Linha.tsx
import {
  reais,
} from './dinheiro.ts';
import {
  useLoja,
} from './loja.tsx';
import {
  pagar, reabrir, situacao,
} from './regras.ts';
import type {
  Gasto,
} from './tipos.ts';
import { hoje } from './util.ts';

export function Linha(
  { g }: { g: Gasto },
) {
  const { mudar } = useLoja();
  const dia = hoje();
  const como = situacao(g, dia);

  const tocar = () =>
    mudar((d) =>
      g.pagoEm
        ? reabrir(d, g.id)
        : pagar(d, g.id, dia),
    );

  return (
    <li>
      {g.nome}: {reais(g.valor)}
      {' '}({como}){' '}
      <button onClick={tocar}>
        {g.pagoEm
          ? 'Reabrir'
          : 'Pagar'}
      </button>
    </li>
  );
}
```

O estranho `{' '}` é um espaço. O React junta as linhas e come os espaços das pontas.

Por fim, o `src/App.tsx` inteiro:

```
// mini-khaos/src/App.tsx
import { useState } from 'react';
import {
  Backup,
} from './Backup.tsx';
import {
  reais,
} from './dinheiro.ts';
import {
  Linha,
} from './Linha.tsx';
import {
  useLoja,
} from './loja.tsx';
import { Novo } from './Novo.tsx';
import {
  doMes, resumo,
} from './regras.ts';
import {
  hoje, mesDe, somaMes,
} from './util.ts';

export default function App() {
  const { dados } = useLoja();
  const [mes, setMes] =
    useState(mesDe(hoje()));

  const lista = doMes(dados, mes);
  const r = resumo(lista);
  const ir = (n: number) =>
    setMes(somaMes(mes, n));

  return (
    <main>
      <h1>mini-khaos</h1>
      <Novo />
      <h2>
        <button
          onClick={() => ir(-1)}
        >
          ‹
        </button>
        {mes}
        <button
          onClick={() => ir(1)}
        >
          ›
        </button>
      </h2>
      <p>
        Total {reais(r.tudo)},
        falta {reais(r.falta)}
      </p>
      <ul>
        {lista.map((g) => (
          <Linha
            key={g.id}
            g={g}
          />
        ))}
      </ul>
      <Backup />
    </main>
  );
}
```

Rode as três conferências:

```
npm test
npm run build
npm run dev
```

Guarde uma conta de hoje, uma vencida e uma do mês que vem. Ande com as setas. Pague uma e veja o "falta" mudar. Recarregue. Está tudo lá.

Você tem um app com desenho de dados, porta de entrada, armário, loja, regras, testes e telas. São as mesmas peças do MyKhaos, em tamanho de bolso.

#### Exercício
1. Mostre "Nada para pagar neste mês" quando a lista estiver vazia. É tela ou regra?
2. Ponha o `excluir` que você escreveu num botão. Onde entra a pergunta "tem certeza?"
3. Faça o caminho do toque em **Pagar** no papel, com o nome de cada arquivo por onde ele passa. Compare com o desenho da primeira aula.

> Dica: guarde esta versão no Git com a mensagem "Parte 1". A parte 2 começa daqui e deixa esta tela com cara de app.

#### Perguntas
- Quais são os quatro passos de uma tela? | Pegar na loja, perguntar às regras, mostrar e avisar a loja
- Por que não existe "atualizar o total"? | Porque a tela pergunta de novo às regras cada vez que é desenhada
- Para que serve o useMemo? | Para refazer a conta só quando os dados dela mudam

#### Questionário
1. Você pagou uma conta, e o "falta pagar" mudou. Quem mandou o número mudar?
- [ ] O botão que você tocou
- [ ] A regra pagar, que também guarda o total do mês
- [x] Ninguém: ele foi recalculado
> Mudou o dado, a tela se redesenha e pergunta de novo.
2. Você achou uma soma de valores escrita no meio da tela. O que fazer?
- [x] Levar para uma regra e chamar de lá
- [ ] Deixar onde está
- [ ] Copiar para as outras telas
> Na regra ela ganha teste e serve a todas as telas.
3. Em Financas.tsx, quando o useMemo refaz a conta das contas do mês?
- [ ] Só na abertura da tela
- [ ] A cada minuto que passa
- [x] Quando mudam os dados, o mês ou o dia
> É a lista no fim: data, month e today.

# Prova: Regras puras e testes
1. O que faz uma regra deixar de ser pura?
- [x] Olhar o relógio por conta própria
- [ ] Receber mais de dois pedidos de uma vez
- [ ] Devolver uma lista em vez de um número
> Com o relógio dentro, a mesma entrada dá respostas diferentes.
2. R$ 10,00 em 3 parcelas, pela regra do MyKhaos. Como ficam?
- [ ] 3,34 · 3,33 · 3,33
- [x] 3,33 · 3,33 · 3,34
- [ ] 3,33 · 3,33 · 3,33
> Os centavos que sobram vão para a última, e a soma fecha em 10.
3. Uma conta fixa vence no dia 31. O que o app deve guardar em fevereiro?
- [ ] O 28, para valer em todos os meses
- [x] O 31, ajustando para 28 só na hora de usar
- [ ] Nada, porque ela não vence
> Guardando o 28, a conta nunca mais voltaria ao 31.
4. Por que billStatus pergunta primeiro se a conta está paga?
- [ ] Porque é a pergunta mais rápida de responder
- [ ] Porque a maioria das contas costuma já estar paga
- [x] Para conta paga com atraso não parecer vencida
> A ordem das perguntas faz parte da regra.
5. O que uma regra que muda os dados devolve?
- [x] Os dados novos, sem gravar nada
- [ ] Só o item alterado
- [ ] Um aviso de que a gravação deu certo
> Quem grava é a loja. Por isso a regra continua pura e dá para testar.
6. Um teste ficou vermelho porque você mudou a regra de propósito. O que fazer?
- [ ] Desfazer a mudança
- [x] Atualizar o teste para a promessa nova
- [ ] Apagar o teste, que já cumpriu o papel
> A promessa mudou, e o teste precisa contar a história de hoje.
7. Qual conjunto de casos testa melhor a regra "vence hoje"?
- [ ] Três dias quaisquer do mês
- [ ] Uma data bem antiga e uma data bem distante
- [x] A véspera, o dia e o dia seguinte
> São os dois lados da borda e o ponto exato.
8. Na tela, quem deve fazer a conta do total: a tela, a regra ou a loja?
Resposta: a regra
> A tela pergunta, a regra pensa, a loja guarda.

# Materiais
- [O repositório do MyKhaos](https://github.com/leoemfs/Central-Pessoal) | site | O código real de todas as aulas. No GitHub, ele se chama Central-Pessoal.
- [React: Pensando em React](https://pt-br.react.dev/learn/thinking-in-react) | doc | Como dividir uma tela em peças. Oficial, em português.
- [React: Aprenda React](https://pt-br.react.dev/learn) | curso | O começo oficial, em português.
- [React: Seu primeiro componente](https://pt-br.react.dev/learn/your-first-component) | doc
- [React: Estado, a memória de um componente](https://pt-br.react.dev/learn/state-a-components-memory) | doc
- [React: Renderizando listas](https://pt-br.react.dev/learn/rendering-lists) | doc
- [React: Atualizando objetos no estado](https://pt-br.react.dev/learn/updating-objects-in-state) | doc | Por que copiar em vez de mudar.
- [React: Atualizando arrays no estado](https://pt-br.react.dev/learn/updating-arrays-in-state) | doc
- [React: Passando dados com contexto](https://pt-br.react.dev/learn/passing-data-deeply-with-context) | doc | A peça por trás da loja.
- [React: Sincronizando com efeitos](https://pt-br.react.dev/learn/synchronizing-with-effects) | doc
- [React: Mantendo componentes puros](https://pt-br.react.dev/learn/keeping-components-pure) | doc | Traz a ideia de função pura, com receitas de cozinha.
- [TypeScript do zero](https://www.typescriptlang.org/pt/docs/handbook/typescript-from-scratch.html) | doc | Página oficial, em português.
- [TypeScript: os tipos do dia a dia](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) | doc | Oficial, em inglês. O navegador traduz bem.
- [TypeScript: conferir antes de usar (narrowing)](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) | doc | Em inglês.
- [TypeScript Playground](https://www.typescriptlang.org/pt/play/) | site | Para testar uma linha sem instalar nada.
- [TypeScript para iniciantes (Formare)](https://www.youtube.com/watch?v=OHSOGU4qTb8) | video | Em português.
- [Curso de TypeScript para iniciantes (Fernanda Kipper)](https://www.youtube.com/watch?v=QoqDr4H2G8U) | video | Em português.
- [Node: download](https://nodejs.org/pt-br/download) | site | Escolha a versão LTS.
- [Node: introdução](https://nodejs.org/pt-br/learn/getting-started/introduction-to-nodejs) | doc
- [Node: o que é o npm](https://nodejs.org/pt-br/learn/getting-started/an-introduction-to-the-npm-package-manager) | doc
- [Node: rodar TypeScript direto](https://nodejs.org/pt-br/learn/typescript/run-natively) | doc | Texto em inglês.
- [Node: introdução aos testes](https://nodejs.org/en/learn/test-runner/introduction) | doc | Em inglês.
- [Node: usar os testes](https://nodejs.org/en/learn/test-runner/using-test-runner) | doc | Em inglês.
- [Node: referência do test](https://nodejs.org/api/test.html) | doc | Para consultar, não para ler inteira.
- [Node: referência do assert](https://nodejs.org/api/assert.html) | doc | Todas as conferências: equal, deepEqual e outras.
- [npm: o package.json](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/) | doc | Em inglês.
- [npm: os números de versão](https://docs.npmjs.com/about-semantic-versioning/) | doc | Em inglês.
- [npm: o comando npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/) | doc | Em inglês.
- [Vite: guia](https://vite.dev/guide/) | doc | Em inglês.
- [Vite: montar para publicar](https://vite.dev/guide/build) | doc | Em inglês.
- [git grep: procurar no projeto](https://git-scm.com/docs/git-grep) | doc | Em inglês.
- [MDN: aprender desenvolvimento web](https://developer.mozilla.org/pt-BR/docs/Learn_web_development) | curso | HTML, CSS e JavaScript do zero, em português.
- [MDN: módulos (import e export)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Modules) | doc
- [MDN: trabalhar com objetos](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Working_with_objects) | doc
- [MDN: os três pontinhos (spread)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Spread_syntax) | doc
- [MDN: os dois pontos de interrogação](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing) | doc
- [MDN: trabalhando com JSON](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Scripting/JSON) | doc
- [MDN: JSON.parse](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse) | doc
- [MDN: JSON.stringify](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify) | doc
- [MDN: crypto.randomUUID](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID) | doc | Em inglês.
- [MDN: guardar dados no navegador](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Extensions/Client-side_APIs/Client-side_storage) | doc
- [MDN: usando o IndexedDB](https://developer.mozilla.org/pt-BR/docs/Web/API/IndexedDB_API/Using_IndexedDB) | doc
- [web.dev: IndexedDB na prática](https://web.dev/articles/indexeddb) | artigo | Em inglês.
- [web.dev: guardar para não ser apagado](https://web.dev/articles/persistent-storage) | artigo | Em inglês.
- [MDN: visibilitychange](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) | doc | O aviso de que a tela saiu de vista. Em inglês.
- [MDN: números](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Number) | doc
- [MDN: Math.round](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Math/round) | doc
- [MDN: Intl.NumberFormat](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) | doc | Dinheiro e números no formato de cada país.
- [MDN: datas](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Date) | doc
- [MDN: filter](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/filter) | doc
- [MDN: map](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/map) | doc
- [MDN: reduce](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce) | doc
- [MDN: o campo de data](https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/input/date) | doc
- [GitHub Docs: entender o GitHub Actions](https://docs.github.com/pt/actions/get-started/understand-github-actions) | doc
- [GitHub Docs: testar um projeto Node](https://docs.github.com/pt/actions/tutorials/build-and-test-code/nodejs) | doc

# Mapa: O MyKhaos por dentro
- MyKhaos
  - Tela
    - src/modules, arquivos .tsx
    - Mostra e percebe o toque
    - Pergunta às regras, não faz conta
  - Regra
    - src/*.ts, um assunto por arquivo
    - Pura: mesma entrada, mesma saída
    - Devolve dados novos, sem gravar
    - Teste ao lado, em .test.ts
  - Dados
    - types.ts: o desenho
    - data.ts: normalize, a porta
    - store.tsx: a loja
    - db.ts: o armário (IndexedDB)
    - sync.ts: dois aparelhos
  - Ferramentas
    - Node e npm: motor e peças
    - TypeScript: etiquetas
    - Vite: montagem
  - No GitHub
    - testes.yml: a cada PR
    - deploy.yml: publica o main

# Mapa: Onde está o problema?
- O que você viu?
  - Botão torto, texto cortado
    - Tela
    - Procure em src/modules
  - Número errado
    - Regra
    - Teste vermelho primeiro
    - Depois o conserto
  - Dado sumiu ou voltou
    - Dados
    - Passou pela porta?
    - Foi separado como defeito?
    - Excluído em outro aparelho?
  - Só num dia específico
    - Regra com data
    - Dia 31, virada, fevereiro
  - Nem abre
    - Build ou dado antigo
    - Leia o primeiro erro

# Mapa: Como construir um bloco novo
- Bloco novo
  - 1. Dados
    - Que ficha guarda isso?
    - Campo novo: padrão na porta
    - Entra no backup sozinho?
  - 2. Regra
    - Nome da ação: pagar, adicionar
    - O que responde, em lista
    - E se não existir?
  - 3. Teste
    - Caso comum
    - Bordas: vazio, exato, virada
    - Registro antigo
  - 4. Tela
    - Pega na loja
    - Pergunta às regras
    - Mostra e avisa a loja
  - 5. Conferir
    - Testes do que mudou
    - Build
    - Abrir no celular

# Ciclo: Ciclo 1: O mapa e as ferramentas | O mapa do app e as ferramentas

<!-- fim do curso -->
