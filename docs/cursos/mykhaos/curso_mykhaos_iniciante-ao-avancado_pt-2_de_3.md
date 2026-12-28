---
formato: central-pessoal/curso
versao: 1
id: central-pessoal
nome: Como o MyKhaos foi feito, bloco por bloco
area: Desenvolvimento de software
catalogo: dev
notebook: MyKhaos, bloco por bloco
notebook_descricao: O código do MyKhaos por dentro, e o mini-khaos construído junto.
parte: 2
---

# Tema: Como o MyKhaos foi feito, na prática

## Trilha: Telas: peças que se repetem
Descrição: As cores, os cartões, os campos, a janela de baixo, as abas, o ⋮ e a barra: as peças que deixam um app com cara de app.

Na parte 1 o mini-khaos aprendeu a guardar e a fazer contas. Funciona, mas tem cara de rascunho: letras soltas numa página branca. Nesta trilha ele ganha **cara de app**.

O segredo do MyKhaos aqui é simples. São centenas de telas e **um arquivo só de peças**, o `src/ui.tsx`. Cartão, janela, abas e campos são feitos uma vez e usados em todo lugar. É por isso que o app parece uma coisa só, e que um conserto na janela conserta todas.

Você vai montar a sua caixa de peças na mesma ordem: primeiro as cores, depois as peças pequenas, depois as que abrem por cima, e no fim a barra de baixo com três telas.

Continua valendo o combinado da parte 1: trecho que começa com `// src/...` ou com o nome de um arquivo do MyKhaos é real; o que começa com `// mini-khaos/...` é para digitar. Nos arquivos de estilo, a marca vem assim: `/* mini-khaos/... */`.

> Comece do mini-khaos como ele ficou no fim da parte 1. Se você mexeu nele pelos exercícios, tudo bem: quando a aula disser "o arquivo inteiro", troque pelo da aula.

> Termine cada aula com `npm run build`. E guarde no Git com o nome da aula: se a próxima der errado, você volta um passo, e não a trilha toda.

### Tópico: CSS em uma aula: a roupa da tela
Fontes: https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Styling_basics, https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Styling_basics/Box_model, https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties, https://web.dev/learn/css

#### Ficha do bloco
- **É:** tela, a parte da aparência.
- **Mora em:** `src/styles.css`.
- **Liga com:** todas as telas, pelos nomes que elas usam em `className`.

#### Explicação
O componente diz **o que** aparece: um título, um botão, uma lista. O **CSS** diz **como** aparece: cor, tamanho, espaço, lugar. São arquivos separados porque mudam por motivos diferentes.

Uma regra de CSS tem três partes:

- **Quem:** `.card` é "todo elemento com `className="card"`". Sem o ponto, `body` ou `button`, é a própria etiqueta.
- **O quê:** `background`, `padding`, `border-radius`.
- **Quanto:** `#000000`, `18px`.

Todo elemento é uma **caixa**. O `padding` é o espaço de dentro, entre a borda e o conteúdo. O `margin` é o de fora. O `gap` é o espaço entre os filhos.

E a ideia que organiza um app inteiro: a cor não é escrita em cada lugar. Ela ganha um **nome**, num lugar só, e todos usam o nome. É a **variável** do CSS: começa com dois traços e se lê com `var()`.

#### Exemplo
O começo do arquivo de estilo do MyKhaos:

```
/* src/styles.css */
:root {
  color-scheme: dark;
  --bg: #000000;
  --surface: #0f0f10;
  --raised: #1c1c1e;
```

`:root` é a página inteira. `--bg` é o fundo, `--surface` é o cartão, `--raised` é o que fica por cima do cartão. Três pretos diferentes, do mais fundo para o mais perto: é assim que uma tela escura mostra camadas sem precisar de sombra.

E o cartão, que você vê em todas as telas:

```
/* src/styles.css */
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px;
```

Não há nenhuma cor escrita ali. Só nomes. Isso vai valer ouro na próxima aula.

#### Vamos construir
Crie `src/estilo.css`:

```
/* mini-khaos/src/estilo.css */
:root {
  color-scheme: dark;
  --fundo: #000000;
  --cartao: #0f0f10;
  --alto: #1c1c1e;
  --borda: #2a2a2e;
  --texto: #f5f5f7;
  --fraco: #a1a1aa;
  --verde: #4ade80;
  --laranja: #fb923c;
  --vermelho: #f87171;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--fundo);
  color: var(--texto);
  font-family: system-ui,
    sans-serif;
  line-height: 1.45;
}

main {
  max-width: 640px;
  margin: 0 auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

h1, h2, p, ul {
  margin: 0;
}

button, input, select {
  font: inherit;
  color: inherit;
}
```

E avise o app que ele existe, na primeira linha de `src/main.tsx`:

```
// mini-khaos/src/main.tsx
import './estilo.css';
```

Salve. A página branca virou um app escuro. Leia o que cada pedaço fez:

- `max-width` com `margin: 0 auto` centraliza: no celular ocupa tudo, no computador para em 640 pontos.
- `display: flex` com `gap` empilha os filhos com o mesmo respiro entre eles. Ninguém precisa pôr margem em cada um.
- `box-sizing: border-box` faz a largura contar a borda e o espaço de dentro. Sem isso, uma caixa de 100% passa da tela.
- `font: inherit` conserta uma teimosia antiga: botões e campos usam letra própria se ninguém avisar.

#### Cuidados
- Não escreva cor solta fora do `:root`. Na primeira vez parece mais rápido; na décima, ninguém acha mais onde mudar.
- Nome de cor conta o **papel**, não a tinta. `--fundo` continua verdadeiro quando o fundo vira branco; `--preto`, não.

#### Exercício
1. Troque `--fundo` por um azul bem escuro e veja a tela inteira mudar. Desfaça.
2. Com **F12**, escolha a seta no canto e clique num botão do app. Na coluna de estilos, desmarque linhas e veja o que cada uma fazia.
3. Tire o `box-sizing`, ponha `width: 100%` num campo e observe a borda da direita.

> Dica: antes de mexer no arquivo, teste no **F12**. O que você muda ali vale só até recarregar, então dá para errar à vontade.

#### Perguntas
- O que é uma variável do CSS? | Um valor com nome, definido num lugar e usado em todos com var()
- Qual a diferença entre padding e margin? | Padding é o espaço de dentro da caixa; margin é o de fora
- Por que o nome da cor conta o papel? | Porque o papel continua certo quando a cor muda

#### Questionário
1. O cartão do MyKhaos usa var(--surface) no fundo. O que se ganha com isso?
- [x] Mudar a cor num lugar e ver mudar em todos os cartões
- [ ] O cartão abre mais rápido
- [ ] A cor não pode mais ser trocada por engano
> O cartão conhece só o nome. Quem decide a cor é o :root.
2. Os textos de um cartão estão colados na borda. O que aumentar?
- [ ] O margin do cartão, que afasta a borda dos textos
- [ ] O gap da tela
- [x] O padding do cartão
> Espaço de dentro, entre a borda e o conteúdo, é padding.
3. Qual nome de cor envelhece melhor?
- [ ] --cinza-escuro-2
- [x] --cartao
- [ ] --preto-quase-preto-do-fundo
> No tema claro o cartão é branco, e o nome continua dizendo a verdade.

### Tópico: Claro ou escuro: o tema
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme, https://web.dev/articles/prefers-color-scheme, https://developer.mozilla.org/pt-BR/docs/Web/API/Window/matchMedia

#### Ficha do bloco
- **É:** tela e dados juntos: a escolha fica guardada.
- **Mora em:** `src/styles.css` (as cores) e `src/App.tsx` (`useTheme`).
- **Liga com:** as configurações guardadas e o tema do próprio aparelho.

#### Explicação
Com as cores em variáveis, um tema novo é só **outra tabela de cores**. Nenhuma tela muda.

O caminho tem três passos:

1. A escolha da pessoa fica nos **dados**: claro, escuro ou igual ao aparelho.
2. O app põe uma **marca** na página: `data-theme="light"`.
3. O CSS tem uma tabela para cada marca.

"Igual ao aparelho" é uma pergunta que o navegador sabe responder: "este aparelho está em modo claro?". E ele também **avisa** quando a resposta muda, por exemplo quando o celular escurece sozinho à noite.

#### Exemplo
A tabela clara do MyKhaos:

```
/* src/styles.css */
:root[data-theme='light'] {
  color-scheme: light;
  --bg: #f4f5f7;
  --surface: #ffffff;
  --raised: #f0f1f4;
```

Os mesmos nomes, outros valores. E a marca é posta aqui:

```
// src/App.tsx
const root =
  document.documentElement;
root.dataset.theme = theme;
```

Repare num cuidado do MyKhaos. Os dados demoram um instante para sair do armário, e nesse instante o app não sabe o tema: quem usa o claro veria um **piscar preto** a cada abertura. Por isso ele guarda uma cópia da escolha no `localStorage`, que responde na hora, e o `index.html` põe a marca antes de tudo.

#### Vamos construir
É um campo novo nos dados. A receita você conhece: ficha, começo, porta, tela.

A ficha, em `src/tipos.ts`. Crie o tipo e ponha o campo dentro de `Dados`:

```
// mini-khaos/src/tipos.ts
export type Tema =
  | 'sistema'
  | 'claro'
  | 'escuro';
```

```
  tema: Tema;
```

Em `src/dados.ts`, o começo, dentro do `vazio`:

```
    tema: 'sistema',
```

E a porta. Antes de `normalizar`, a lista do que vale; dentro dele, antes do `return`, a conferência:

```
// mini-khaos/src/dados.ts
const TEMAS = [
  'sistema', 'claro', 'escuro',
] as const;
```

```
  d.tema = TEMAS.find(
    (t) => t === r.tema,
  ) ?? 'sistema';
```

A tabela clara, no fim de `src/estilo.css`:

```
/* mini-khaos/src/estilo.css */
:root[data-tema='claro'] {
  color-scheme: light;
  --fundo: #f4f5f7;
  --cartao: #ffffff;
  --alto: #f0f1f4;
  --borda: #d3d7dd;
  --texto: #111316;
  --fraco: #5b6270;
  --verde: #15803d;
  --laranja: #c2410c;
  --vermelho: #b91c1c;
}
```

Os verdes e vermelhos também mudam: o verde vivo do fundo preto quase some no branco.

Agora quem põe a marca. Crie `src/tema.ts`:

```
// mini-khaos/src/tema.ts
import { useEffect } from 'react';
import type {
  Tema,
} from './tipos.ts';

const CLARO =
  '(prefers-color-scheme: light)';

export function useTema(t: Tema) {
  useEffect(() => {
    const m = matchMedia(CLARO);
    const raiz =
      document.documentElement;

    const pintar = () => {
      const claro =
        t === 'sistema'
          ? m.matches
          : t === 'claro';
      raiz.dataset.tema = claro
        ? 'claro'
        : 'escuro';
    };

    pintar();
    m.addEventListener(
      'change', pintar,
    );
    return () =>
      m.removeEventListener(
        'change', pintar,
      );
  }, [t]);
}
```

O `matchMedia` faz a pergunta ao navegador; o `change` é o aviso de que a resposta mudou. O MyKhaos resolve o "igual ao aparelho" dentro do CSS, repetindo a tabela; aqui a conta fica no código, e a tabela é uma só.

Falta escolher. Crie `src/EscolherTema.tsx`:

```
// mini-khaos/src/EscolherTema.tsx
import {
  useLoja,
} from './loja.tsx';
import type {
  Tema,
} from './tipos.ts';

export function EscolherTema() {
  const { dados, mudar } =
    useLoja();

  const trocar = (tema: Tema) =>
    mudar((d) =>
      ({ ...d, tema }),
    );

  return (
    <select
      value={dados.tema}
      onChange={(e) =>
        trocar(
          e.target.value as Tema,
        )
      }
    >
      <option value="sistema">
        Igual ao aparelho
      </option>
      <option value="claro">
        Claro
      </option>
      <option value="escuro">
        Escuro
      </option>
    </select>
  );
}
```

No `src/App.tsx`, importe os dois, chame o `useTema` logo depois do `useLoja` e ponha a escolha embaixo do `Backup`:

```
// mini-khaos/src/App.tsx
  const { dados } = useLoja();
  useTema(dados.tema);
```

```
// mini-khaos/src/App.tsx
      <Backup />
      <EscolherTema />
```

Troque para **Claro** e recarregue. Ficou guardado, porque é um dado como os outros. Se notar um piscar escuro na abertura, você acabou de ver o problema que o `localStorage` resolve no MyKhaos.

#### Exercício
1. No **F12**, simule o aparelho: menu de três pontos, **Mais ferramentas**, **Renderização**, e troque `prefers-color-scheme`. Com "Igual ao aparelho", a tela acompanha?
2. Escreva o teste: `normalizar({ tema: 'roxo' })` devolve qual tema?
3. Abra uma cópia de segurança antiga, sem o campo `tema`. O que acontece, e por quê?

> Dica: tema claro não é o escuro invertido. Depois de criar um, olhe cada tela nos dois: texto cinza e cores de aviso são os primeiros a sumir.

#### Perguntas
- Como o CSS sabe qual tabela de cores usar? | Por uma marca na página, como data-theme
- O que o matchMedia faz? | Pergunta ao navegador como está o aparelho e avisa quando muda
- Por que o MyKhaos copia o tema no localStorage? | Para abrir já na cor certa, sem piscar

#### Questionário
1. Você criou um tema azul no MyKhaos. Quantas telas precisam mudar?
- [ ] Todas
- [x] Nenhuma
- [ ] Só as que a pessoa abre com o tema azul ligado
> As telas usam nomes de cor. Só entra uma tabela nova no CSS.
2. Um backup antigo não tem o campo tema. O que a porta faz?
- [ ] Recusa o arquivo, porque falta um campo da ficha
- [x] Põe sistema, o valor padrão
- [ ] Deixa vazio, e a tela decide a cor na hora de desenhar
> Campo novo sempre tem padrão na porta. Quem não escolheu segue o aparelho.
3. Quem usa o tema claro vê um piscar preto ao abrir. Qual é a causa?
- [ ] O CSS do tema claro está no fim do arquivo
- [ ] O celular escurece a tela para poupar bateria
- [x] A primeira tela aparece antes de os dados chegarem
> O armário responde com atraso. Uma cópia no localStorage responde na hora.

### Tópico: Peças com pedidos: o cartão
Fontes: https://pt-br.react.dev/learn/passing-props-to-a-component, https://pt-br.react.dev/learn/conditional-rendering, https://www.youtube.com/watch?v=K6FA15hrshc

#### Ficha do bloco
- **É:** tela, uma peça reaproveitável.
- **Mora em:** `src/ui.tsx`.
- **Liga com:** quase todas as telas do app.

#### Explicação
Um componente fica útil de verdade quando aceita **pedidos**. No React eles se chamam **props**: "quero um cartão com este título, com este botão no canto e com isto dentro".

Quem usa a peça escreve os pedidos como se fossem atributos. Quem fez a peça recebe tudo junto, num objeto só.

- **Pedido obrigatório:** sem ele a peça não faz sentido.
- **Pedido opcional:** leva `?` na etiqueta. Se não vier, a peça se vira.
- **children:** o que vai no meio, entre abrir e fechar. É o que faz uma peça virar **moldura**.

E quando criar uma peça? Uma boa medida: na **segunda** vez que você copiar o mesmo pedaço de tela. Antes disso, é adivinhação.

#### Exemplo
O cartão do MyKhaos:

```
// src/ui.tsx
<section
  className={`card ${className}`}>
  {(title || action) && (
    <div className="card-head">
      {title && <h2>{title}</h2>}
      {action}
    </div>
  )}
  {children}
</section>
```

O `&&` é o "só se" da tela: `title && <h2>` quer dizer "se veio título, desenhe o h2". Se não veio título nem botão, o cabeçalho inteiro nem existe, e o cartão não fica com um vão em cima.

E a etiqueta colorida, o "Pago" e o "Vencida" que você vê nas listas:

```
// src/ui.tsx
return <span
  className={`pill ${tone}`}>
  {children}
</span>;
```

A peça recebe o **tom**, e não a cor. Só existem seis tons no app inteiro, e o TypeScript recusa o sétimo.

#### Vamos construir
Crie `src/pecas.tsx`, a sua caixa de peças:

```
// mini-khaos/src/pecas.tsx
import type {
  ReactNode,
} from 'react';

interface CartaoProps {
  titulo?: string;
  children: ReactNode;
}

export function Cartao(
  { titulo, children }:
  CartaoProps,
) {
  return (
    <section className="cartao">
      {titulo && (
        <h2>{titulo}</h2>
      )}
      {children}
    </section>
  );
}

export function Vazio(
  { children }:
  { children: ReactNode },
) {
  return (
    <p className="vazio">
      {children}
    </p>
  );
}

export type Tom =
  | 'verde'
  | 'laranja'
  | 'vermelho'
  | 'cinza';

export function Etiqueta(
  { tom, children }:
  { tom: Tom;
    children: ReactNode },
) {
  const c = `etiqueta ${tom}`;
  return (
    <span className={c}>
      {children}
    </span>
  );
}
```

A roupa delas, no fim de `src/estilo.css`:

```
/* mini-khaos/src/estilo.css */
.cartao {
  background: var(--cartao);
  border: 1px solid var(--borda);
  border-radius: 20px;
  padding: 18px;
}

.cartao h2 {
  font-size: 1.05rem;
  margin-bottom: 12px;
}

.vazio {
  color: var(--fraco);
  text-align: center;
  padding: 20px 8px;
}

.etiqueta {
  --cor: var(--fraco);
  color: var(--cor);
  border: 1px solid var(--cor);
  border-radius: 999px;
  padding: 1px 8px;
  font-size: 0.75rem;
  white-space: nowrap;
}

.etiqueta.verde {
  --cor: var(--verde);
}

.etiqueta.laranja {
  --cor: var(--laranja);
}

.etiqueta.vermelho {
  --cor: var(--vermelho);
}
```

Viu o truque da etiqueta? Ela tem uma variável só dela, `--cor`. Cada tom troca a variável, e letra e borda mudam juntas.

No `src/App.tsx`, importe `Cartao` e `Vazio`. O pedaço que vai do `<p>` do total até o `</ul>` vira dois cartões:

```
// mini-khaos/src/App.tsx
      <Cartao titulo="Este mês">
        <p>
          Total {reais(r.tudo)},
          falta {reais(r.falta)}
        </p>
      </Cartao>
      <Cartao titulo="Contas">
        {lista.length === 0 && (
          <Vazio>
            Nada neste mês.
          </Vazio>
        )}
        <ul className="lista">
          {lista.map((g) => (
            <Linha
              key={g.id}
              g={g}
            />
          ))}
        </ul>
      </Cartao>
```

Ande até um mês sem contas: aparece o recado, em vez de um buraco.

#### Exercício
1. Tire o `titulo` de um dos cartões. Sobrou um espaço em cima? Por quê?
2. Peça uma `<Etiqueta tom="roxo">` e rode o build. Quem reclamou, e o que ele disse?
3. Acrescente ao `Cartao` um pedido opcional `canto`, para pôr um botão ao lado do título, como o `action` do MyKhaos.

> Dica: peça com pedidos demais vira um painel de avião. Se um componente já tem oito pedidos, talvez sejam dois componentes.

#### Perguntas
- O que são props? | Os pedidos que quem usa um componente faz a ele
- O que o && faz no meio da tela? | Desenha o que vem depois só se a condição valer
- Quando vale a pena criar uma peça? | Na segunda vez que o mesmo pedaço de tela se repete

#### Questionário
1. Por que a etiqueta do MyKhaos recebe um tom, e não uma cor?
- [ ] Porque o CSS não aceita receber cor de fora
- [x] Para o app inteiro usar só as cores combinadas
- [ ] Para a etiqueta mudar de cor sozinha
> Com seis tons possíveis, ninguém inventa um vermelho diferente por tela.
2. No cartão, o que acontece quando não vem title nem action?
- [ ] O TypeScript recusa, porque falta um pedido
- [ ] Aparece um cabeçalho vazio, do mesmo tamanho dos outros cartões
- [x] O cabeçalho não é desenhado
> É o trabalho do && em volta: sem título e sem botão, nada de cabeçalho.
3. O que faz um componente servir de moldura para outros?
- [x] Receber children e desenhar no meio
- [ ] Ter uma borda no CSS
- [ ] Ser importado por várias telas
> O children é o recheio: a peça cuida só do que está em volta.

### Tópico: Ícones e o botão que fala
Fontes: https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorials/SVG_from_scratch/Paths, https://developer.mozilla.org/pt-BR/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label, https://web.dev/articles/accessible-tap-targets, https://web.dev/learn/accessibility

#### Ficha do bloco
- **É:** tela.
- **Mora em:** `src/ui.tsx` (`Icon` e `IconButton`).
- **Liga com:** a barra, o topo, as listas e as categorias.

#### Explicação
Os ícones do MyKhaos não são imagens. São **desenhos escritos**, em SVG: uma receita de traços que o navegador desenha na hora. Isso dá três vantagens sobre uma foto:

- ficam nítidos em qualquer tamanho;
- pegam a cor do texto em volta, sozinhos;
- não precisam ser baixados: vão junto com o código.

A receita usa letras. `M` é "leve a caneta até aqui", `L` é "risque até ali", `h` e `v` são riscos na horizontal e na vertical, `z` fecha o desenho. A folha tem 24 por 24.

O outro assunto é o **botão só com ícone**. Quem enxerga entende o desenho. Quem usa um leitor de tela ouve "botão", e mais nada. Por isso todo botão de ícone precisa de um **nome falado**, o `aria-label`.

#### Exemplo
A folha onde todos os ícones são desenhados:

```
// src/ui.tsx
<svg className="icon"
  width={size} height={size}
  viewBox="0 0 24 24" fill="none"
  stroke="currentColor"
```

`viewBox` é o tamanho da folha; `width` é o tamanho na tela. E `currentColor` é a mágica: "use a cor do texto". O ícone dentro de um botão vermelho já sai vermelho.

O botão que usa isso:

```
// src/ui.tsx
onClick={onClick}
aria-label={label}
title={label}>
<Icon name={icon} size={18} />
```

No `IconButton`, `label` é **obrigatório** na etiqueta. Quem esquecer o nome falado não consegue nem montar o app. É um jeito de transformar um bom costume em regra.

#### Vamos construir
Crie `src/Icone.tsx`. Primeiro os desenhos:

```
// mini-khaos/src/Icone.tsx
const D = {
  mais: 'M12 5v14M5 12h14',
  fechar: 'M6 6l12 12M18 6 6 18',
  esq: 'm15 5-7 7 7 7',
  dir: 'm9 5 7 7-7 7',
  certo: 'm5 12.5 4.5 4.5L19 7.5',
  volta:
    'M4 9h10a5 5 0 0 1 0 10H8' +
    'M8 5 4 9l4 4',
  lixo:
    'M4 7h16M9 7V4h6v3' +
    'M6 7l1 13h10l1-13',
  pontos:
    'M12 5v.01M12 12v.01' +
    'M12 19v.01',
  casa:
    'M3 11.5 12 4l9 7.5' +
    'M5.5 10v10h13V10',
  lista:
    'M9 6h11M9 12h11M9 18h11' +
    'M4 6v.01M4 12v.01M4 18v.01',
  opcoes:
    'M4 8h16M4 16h16' +
    'M9 5v6M15 13v6',
};

export type NomeIcone =
  keyof typeof D;
```

Depois, as duas peças:

```
// mini-khaos/src/Icone.tsx
export function Icone(
  { nome }: { nome: NomeIcone },
) {
  return (
    <svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={D[nome]} />
    </svg>
  );
}

export function BotaoIcone(
  { nome, fala, onClick }:
  { nome: NomeIcone;
    fala: string;
    onClick: () => void },
) {
  return (
    <button
      type="button"
      className="bt-icone"
      onClick={onClick}
      aria-label={fala}
      title={fala}
    >
      <Icone nome={nome} />
    </button>
  );
}
```

`keyof typeof D` quer dizer "qualquer nome que exista na lista D". Pôs um desenho novo na lista, o nome já vale em todo lugar.

No `src/estilo.css`, os dois tipos de botão do app: o de ícone e o de texto.

```
/* mini-khaos/src/estilo.css */
button {
  cursor: pointer;
}

.bt-icone {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: var(--fraco);
}

.bt {
  min-height: 44px;
  padding: 8px 16px;
  border: 1px solid var(--borda);
  border-radius: 14px;
  background: var(--alto);
  font-weight: 600;
}

.bt.forte {
  background: var(--verde);
  border-color: var(--verde);
  color: var(--fundo);
}

.bt.perigo {
  color: var(--vermelho);
}

.bt:disabled {
  opacity: 0.4;
}
```

No `src/App.tsx`, as setas do mês passam a ser peças. Troque o `<h2>` inteiro:

```
// mini-khaos/src/App.tsx
      <div className="nav-mes">
        <BotaoIcone
          nome="esq"
          fala="Mês anterior"
          onClick={() => ir(-1)}
        />
        {mes}
        <BotaoIcone
          nome="dir"
          fala="Próximo mês"
          onClick={() => ir(1)}
        />
      </div>
```

```
/* mini-khaos/src/estilo.css */
.nav-mes {
  display: flex;
  align-items: center;
  justify-content:
    space-between;
}
```

#### Cuidados
- O **44** não é capricho: é o tamanho de um dedo. Botão menor que isso faz a pessoa acertar o vizinho. O desenho pode ser pequeno; a **área de toque**, não.
- O ícone leva `aria-hidden`, porque quem fala é o botão. Sem isso, alguns leitores anunciam os dois.

#### Exercício
1. Acrescente um ícone `lupa` à lista: um círculo e um risco. Dica para o círculo: `M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14`.
2. Apague o `fala` de um dos botões e rode o build. O que o TypeScript disse?
3. Passe o mouse em cima de uma seta e espere. De onde veio aquele texto?

> Dica: no pedido de um botão novo, diga também o nome falado dele: "um lápis, que diz Editar conta". Poupa uma ida e volta e já nasce acessível.

#### Perguntas
- Por que os ícones são SVG e não fotos? | Ficam nítidos em qualquer tamanho e pegam a cor do texto
- Para que serve o aria-label? | Dar um nome falado a um botão que só tem ícone
- Qual o tamanho mínimo de toque? | 44 por 44 pontos

#### Questionário
1. O ícone de lixeira dentro de um botão vermelho saiu vermelho sozinho. Por quê?
- [ ] Porque o botão pinta tudo o que está embaixo dele
- [x] Porque o traço usa currentColor
- [ ] Porque existe um desenho para cada cor
> currentColor quer dizer: use a cor do texto de onde eu estou.
2. No IconButton, label é obrigatório na etiqueta. O que isso evita?
- [x] Botão sem nome para quem usa leitor de tela
- [ ] Dois botões com o mesmo ícone na mesma tela
- [ ] Botão que muda de tamanho quando o texto é comprido demais
> O TypeScript não monta o app enquanto faltar o nome falado.
3. O desenho de um botão tem 18 pontos e a área de toque tem 44. Isso está certo?
- [ ] Não, os dois precisam ter o mesmo tamanho
- [ ] Só no computador, onde se usa o mouse
- [x] Sim, o dedo usa a área, e o olho vê o desenho
> Desenho delicado e toque folgado convivem bem.

### Tópico: A linha da lista
Fontes: https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/CSS_layout/Flexbox, https://developer.mozilla.org/pt-BR/docs/Web/CSS/Reference/Properties/text-overflow, https://www.youtube.com/watch?v=97MA0274Fn0, https://www.youtube.com/watch?v=YeGn9nGies0

#### Ficha do bloco
- **É:** tela.
- **Mora em:** `src/modules/financas/Financas.tsx` (`BillRow`).
- **Liga com:** a regra da situação da conta e as peças `Pill` e `Icon`.

#### Explicação
A linha de lista é a peça mais repetida de qualquer app, e a que mais sofre. Ela precisa caber em 360 pontos de largura com nome comprido, valor de seis dígitos e tudo o mais.

A ferramenta é o **flex**, que põe os filhos lado a lado. A decisão importante é: **quem encolhe?** Numa conta, o valor e a situação nunca podem ser cortados. O nome pode, com reticências. Então:

- o meio leva `flex: 1`: fica com o espaço que sobrar;
- o meio leva `min-width: 0`: tem licença para encolher;
- as pontas ficam do tamanho delas.

Sem o `min-width: 0`, o texto comprido se recusa a encolher e empurra o valor para fora da tela. É um dos defeitos mais comuns da web, e o conserto tem uma linha.

#### Exemplo
A linha de uma conta, em Finanças:

```
// Financas.tsx
<div className="row-body">
  <span className="row-title">
    {bill.title}</span>
  <span className="row-meta">
    {meta}</span>
</div>
<div className="row-end">
  <span className="amount">
    {formatMoney(bill.amount)}
  </span>
```

`row-body` é o meio que encolhe; `row-end` é a ponta que não encolhe. Título em cima, detalhe em cinza embaixo. Essa dupla, "o que é" e "o detalhe", aparece em quase todas as listas do app.

#### Vamos construir
A data vem como `2026-12-10`, boa para guardar e ruim para ler. No fim de `src/util.ts`:

```
// mini-khaos/src/util.ts
export const diaMes =
  (d: string) =>
    d.slice(8) + '/'
    + d.slice(5, 7);
```

Agora o `src/Linha.tsx` inteiro:

```
// mini-khaos/src/Linha.tsx
import {
  reais,
} from './dinheiro.ts';
import {
  BotaoIcone,
} from './Icone.tsx';
import {
  useLoja,
} from './loja.tsx';
import {
  Etiqueta,
} from './pecas.tsx';
import type {
  Tom,
} from './pecas.tsx';
import {
  pagar, reabrir, situacao,
} from './regras.ts';
import type {
  Situacao,
} from './regras.ts';
import type {
  Gasto,
} from './tipos.ts';
import {
  diaMes, hoje,
} from './util.ts';

const TOM: Record<
  Situacao, Tom
> = {
  pago: 'verde',
  hoje: 'laranja',
  vencido: 'vermelho',
  'a vencer': 'cinza',
};

export function Linha(
  { g }: { g: Gasto },
) {
  const { mudar } = useLoja();
  const dia = hoje();
  const como = situacao(g, dia);
  const pago = g.pagoEm !== null;

  const tocar = () =>
    mudar((d) =>
      pago
        ? reabrir(d, g.id)
        : pagar(d, g.id, dia),
    );

  return (
    <li className="linha">
      <div className="linha-meio">
        <span>{g.nome}</span>
        <small>
          vence {diaMes(g.vence)}
        </small>
      </div>
      <div className="linha-fim">
        <span>
          {reais(g.valor)}
        </span>
        <Etiqueta tom={TOM[como]}>
          {como}
        </Etiqueta>
      </div>
      <BotaoIcone
        nome={
          pago ? 'volta' : 'certo'
        }
        fala={
          pago
            ? `Reabrir ${g.nome}`
            : `Pagar ${g.nome}`
        }
        onClick={tocar}
      />
    </li>
  );
}
```

`Record<Situacao, Tom>` é uma promessa: "tenho um tom para **cada** situação". Criou uma situação nova nas regras, o TypeScript cobra o tom aqui.

E a roupa:

```
/* mini-khaos/src/estilo.css */
.lista {
  list-style: none;
  padding: 0;
}

.linha {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
}

.linha + .linha {
  border-top:
    1px solid var(--borda);
}

.linha-meio {
  flex: 1;
  min-width: 0;
}

.linha-meio span {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.linha small {
  color: var(--fraco);
}

.linha-fim {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  font-variant-numeric:
    tabular-nums;
}
```

- `.linha + .linha` é "linha que vem depois de outra linha". Assim a primeira não ganha risco em cima.
- `tabular-nums` dá a todos os algarismos a mesma largura. Numa coluna de valores, os números param de dançar.

Guarde um gasto chamado "Conserto do chuveiro do banheiro de cima" e estreite a janela. O nome cede, o valor fica.

#### Exercício
1. Tire o `min-width: 0` e estreite a janela de novo. O que aconteceu com o valor?
2. Mostre "pago em 09/12" no lugar de "vence" quando a conta estiver paga.
3. Escolha uma lista do MyKhaos e diga, só de olhar: quem encolhe e quem não encolhe?

> Dica: teste toda lista com três dados cruéis: um nome enorme, um valor de seis dígitos e a lista vazia. Os defeitos de tela moram neles.

#### Perguntas
- O que flex: 1 faz? | Dá ao elemento o espaço que sobrar
- Por que o min-width: 0 no meio da linha? | Para o texto comprido poder encolher
- O que Record de Situacao para Tom garante? | Que existe um tom para cada situação

#### Questionário
1. Um nome comprido empurra o valor para fora da tela. O que falta no meio da linha?
- [ ] Um gap maior entre os elementos
- [ ] Uma letra menor quando o nome passa de vinte caracteres
- [x] O min-width: 0
> Sem ele, o texto se recusa a ficar menor que a própria largura.
2. Numa lista de contas, o que pode ser cortado com reticências?
- [x] O nome da conta
- [ ] O valor, que aparece inteiro ao tocar na conta
- [ ] A situação
> Nome cortado ainda se reconhece. Valor cortado é valor errado.
3. Você criou a situação agendado nas regras. O que o TypeScript faz?
- [ ] Usa cinza por conta própria
- [x] Cobra um tom para ela no mapa TOM
- [ ] Nada, porque tela e regra são camadas separadas
> O Record promete um tom para cada situação, e a promessa ficou incompleta.

### Tópico: Campos que ajudam a preencher
Fontes: https://pt-br.react.dev/reference/react-dom/components/input, https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/label, https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode, https://web.dev/learn/forms

#### Ficha do bloco
- **É:** tela, com uma regra pequena por trás.
- **Mora em:** `src/ui.tsx` (`MoneyInput` e `Field`).
- **Liga com:** as contas de dinheiro, que trabalham em centavos.

#### Explicação
Digitar no celular é a parte mais chata de qualquer app. Um campo bem feito tira trabalho da pessoa em três frentes:

- **Teclado certo:** `inputMode="numeric"` abre o teclado de números, sem letras no caminho.
- **Nome que não some:** o texto dentro do campo (`placeholder`) desaparece quando se digita. Um **rótulo** fora dele fica. E tocar no rótulo também entra no campo.
- **Formato por conta do app:** a pessoa digita só algarismos. Vírgula, ponto e R$ são problema do código.

O campo de valor do MyKhaos funciona como a maquininha do cartão: os números entram pela direita. `6`, `7`, `1` vira **R$ 6,71**. Ninguém digita vírgula, e por isso ninguém erra a vírgula.

#### Exemplo
O miolo do campo de dinheiro:

```
// src/ui.tsx
const digits = e.target.value
  .replace(/\D/g, '')
  .replace(/^0+/, '')
  .slice(0, 11);
onChange(Number(digits || '0'));
```

De cima para baixo: joga fora tudo o que não é algarismo, tira os zeros da frente, corta no décimo primeiro. O que sobra é o valor **em centavos**, um número inteiro.

O `slice(0, 11)` é um freio. Um dedo parado na tecla não cria uma conta de um trilhão.

Outro cuidado: ao entrar no campo, o app **seleciona tudo**. O primeiro número que você digita substitui o valor antigo, em vez de grudar nele.

#### Vamos construir
A conta é regra, então vai para `src/dinheiro.ts`, no fim:

```
// mini-khaos/src/dinheiro.ts
export function centavos(
  texto: string,
): number {
  const so = texto
    .replace(/\D/g, '')
    .slice(0, 11);
  return Number(so);
}
```

E ganha testes, em `src/dinheiro.test.ts`. Acrescente `centavos` ao import e, no fim:

```
// mini-khaos/src/dinheiro.test.ts
test('entra pela direita', () => {
  assert.equal(
    centavos('R$ 0,671'), 671,
  );
});

test('vazio dá zero', () => {
  assert.equal(centavos(''), 0);
});
```

O primeiro caso é a vida real: o campo mostrava `R$ 0,67`, a pessoa digitou `1`, e o texto virou `R$ 0,671`.

Agora as peças. Crie `src/campos.tsx`:

```
// mini-khaos/src/campos.tsx
import type {
  ReactNode,
} from 'react';
import {
  centavos, reais,
} from './dinheiro.ts';

export function Campo(
  { nome, children }:
  { nome: string;
    children: ReactNode },
) {
  return (
    <label className="campo">
      <span>{nome}</span>
      {children}
    </label>
  );
}

interface ValorProps {
  cent: number;
  onMudar: (cent: number) => void;
}

export function CampoValor(
  { cent, onMudar }: ValorProps,
) {
  return (
    <input
      inputMode="numeric"
      value={reais(cent / 100)}
      onChange={(e) => {
        const t = e.target.value;
        onMudar(centavos(t));
      }}
      onFocus={(e) =>
        e.target.select()
      }
    />
  );
}
```

E o `src/Novo.tsx` inteiro, agora um formulário de verdade:

```
// mini-khaos/src/Novo.tsx
import { useState } from 'react';
import type {
  SubmitEvent,
} from 'react';
import {
  Campo, CampoValor,
} from './campos.tsx';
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

export function Novo() {
  const { mudar } = useLoja();
  const [nome, setNome] =
    useState('');
  const [cent, setCent] =
    useState(0);
  const [vence, setVence] =
    useState(hoje());

  const limpo = nome.trim();
  const pronto =
    limpo && vence && cent > 0;

  function guardar(
    e: SubmitEvent,
  ) {
    e.preventDefault();
    if (!pronto) return;
    const novo = criarGasto(
      limpo, cent / 100, vence,
    );
    mudar((d) =>
      adicionar(d, novo),
    );
    setNome('');
    setCent(0);
  }

  return (
    <form
      className="form"
      onSubmit={guardar}
    >
      <Campo nome="Nome">
        <input
          value={nome}
          onChange={(e) =>
            setNome(
              e.target.value,
            )
          }
        />
      </Campo>
      <Campo nome="Valor">
        <CampoValor
          cent={cent}
          onMudar={setCent}
        />
      </Campo>
      <Campo nome="Vence em">
        <input
          type="date"
          value={vence}
          onChange={(e) =>
            setVence(
              e.target.value,
            )
          }
        />
      </Campo>
      <button
        className="bt forte"
        disabled={!pronto}
      >
        Guardar
      </button>
    </form>
  );
}
```

O `<form>` traz um presente: **Enter** guarda. O `preventDefault` cancela o costume antigo do navegador, que é recarregar a página ao enviar.

O `disabled` diz, sem uma palavra, que falta algo.

```
/* mini-khaos/src/estilo.css */
.form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.campo span {
  display: block;
  color: var(--fraco);
  font-size: 0.85rem;
  margin-bottom: 4px;
}

.campo input {
  width: 100%;
  min-height: 48px;
  padding: 8px 14px;
  border: 1px solid var(--borda);
  border-radius: 14px;
  background: var(--alto);
}
```

Uma faxina para terminar. A função `lerValor` ficou sem uso: ninguém mais digita vírgula. Apague ela e o molde `MIL` de `dinheiro.ts`, e os três testes dela, com o nome no import. Código que ninguém chama confunde quem lê, e se um dia fizer falta, está no Git.

Rode os testes e o build.

#### Exercício
1. Deixe a tecla `9` apertada no campo de valor. Onde ele para, e que linha segurou?
2. Toque na palavra "Nome", e não no campo. O que acontece? Troque o `label` do `Campo` por `div` e compare.
3. Mostre um recado embaixo do valor quando ele passar de R$ 10 mil: "É isso mesmo?"

> Dica: campo de formulário nunca começa vazio se o app sabe o palpite. A data já vem com hoje, e na maioria das vezes ninguém mexe nela.

#### Perguntas
- Por que os números entram pela direita no campo de valor? | Para ninguém precisar digitar a vírgula
- O que o rótulo tem que o placeholder não tem? | Continua à vista enquanto se digita
- Para que serve o preventDefault no formulário? | Para o navegador não recarregar a página ao enviar

#### Questionário
1. O campo mostra R$ 0,67 e a pessoa digita 1. Quanto ele mostra depois?
- [ ] R$ 0,71
- [x] R$ 6,71
- [ ] R$ 0,67, até ela digitar a vírgula
> Os algarismos viram 671 centavos, e o app escreve o resto.
2. O que o slice(0, 11) faz no MoneyInput?
- [ ] Arredonda o valor para duas casas
- [ ] Mostra só os onze primeiros números, mas guarda todos os outros
- [x] Limita quantos algarismos o campo aceita
> É um freio: um dedo parado na tecla não cria um valor absurdo.
3. Por que usar um form, e não só campos soltos com um botão?
- [x] Porque aí o Enter também guarda
- [ ] Porque o form soma os valores
- [ ] Porque sem ele o React não deixa ler o que foi digitado
> O navegador já sabe que Enter num formulário quer dizer enviar.

### Tópico: A janela de baixo e o botão +
Fontes: https://pt-br.react.dev/reference/react-dom/createPortal, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/dialog_role, https://pt-br.react.dev/learn/responding-to-events, https://web.dev/articles/prefers-reduced-motion

#### Ficha do bloco
- **É:** tela, uma das peças mais usadas do app.
- **Mora em:** `src/ui.tsx` (`Sheet`).
- **Liga com:** formulários, detalhes, escolhas e perguntas.

#### Explicação
No MyKhaos, quase nada abre uma tela nova. Abre uma **janela que sobe de baixo**, com a tela de trás escurecida. É proposital: a pessoa não perde o lugar, e o polegar alcança tudo.

Uma janela dessas tem mais regras do que parece:

- fecha no **X**, tocando **fora** e com **Esc**;
- cobre tudo, inclusive a barra;
- se o conteúdo for comprido, rola **por dentro**;
- avisa o leitor de tela que é uma janela (`role="dialog"`).

Por isso ela é escrita **uma vez só**. O MyKhaos tem dezenas de janelas, e todas são a mesma peça com recheio diferente.

Um detalhe técnico: a janela é desenhada **fora** da tela que a chamou, direto no corpo da página. Isso se chama **portal**. Sem ele, um cartão com corte nas bordas cortaria a janela junto.

#### Exemplo
O toque fora, do jeito certo:

```
// src/ui.tsx
if (e.target !== e.currentTarget)
  return;
```

`currentTarget` é o fundo escuro. `target` é onde o dedo caiu de verdade. Se são diferentes, o toque foi **dentro** da janela, e não se fecha nada.

E o Esc:

```
// src/ui.tsx
if (e.key === 'Escape' &&
  openSheets[
    openSheets.length - 1] === me)
  close.current();
```

A segunda condição existe porque pode haver janela em cima de janela. O app guarda uma pilha, e o Esc só vale para **a de cima**.

#### Vamos construir
Crie `src/Janela.tsx`:

```
// mini-khaos/src/Janela.tsx
import { useEffect } from 'react';
import type {
  ReactNode,
} from 'react';
import {
  createPortal,
} from 'react-dom';
import {
  BotaoIcone,
} from './Icone.tsx';

interface JanelaProps {
  titulo: string;
  fechar: () => void;
  children: ReactNode;
}

export function Janela(
  { titulo, fechar, children }:
  JanelaProps,
) {
  useEffect(() => {
    const ev = 'keydown';
    const tecla =
      (e: KeyboardEvent) => {
        if (e.key === 'Escape')
          fechar();
      };
    addEventListener(ev, tecla);
    return () =>
      removeEventListener(
        ev, tecla,
      );
  }, [fechar]);

  return createPortal(
    <div
      className="cortina"
      onMouseDown={(e) => {
        const fundo =
          e.currentTarget;
        if (e.target === fundo)
          fechar();
      }}
    >
      <section
        className="janela"
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
      >
        <header>
          <h2>{titulo}</h2>
          <BotaoIcone
            nome="fechar"
            fala="Fechar"
            onClick={fechar}
          />
        </header>
        {children}
      </section>
    </div>,
    document.body,
  );
}
```

O segundo pedido do `createPortal`, `document.body`, é o endereço onde a janela será desenhada.

O estilo, com o botão **+** junto:

```
/* mini-khaos/src/estilo.css */
.cortina {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgb(0 0 0 / 0.6);
}

.janela {
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 12px 20px 24px;
  background: var(--cartao);
  border-radius: 24px 24px 0 0;
  animation: sobe 0.2s ease-out;
}

.janela header {
  display: flex;
  align-items: center;
  justify-content:
    space-between;
}

@keyframes sobe {
  from {
    transform: translateY(40px);
    opacity: 0;
  }
}

.mais {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 20;
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  border: none;
  border-radius: 50%;
  background: var(--verde);
  color: var(--fundo);
}

@media (
  prefers-reduced-motion: reduce
) {
  .janela {
    animation: none;
  }
}
```

- `position: fixed` prega o elemento na tela, sem rolar com o resto. `inset: 0` estica até as quatro bordas.
- `z-index` é a ordem das camadas: o + está na 20, a cortina na 50. Quem tem número maior fica por cima.
- O último bloco respeita quem pediu ao aparelho **menos movimento**. O MyKhaos faz o mesmo.

O formulário muda para dentro da janela. Em `src/Novo.tsx`, importe `Janela`, receba o `fechar` e envolva o `<form>`:

```
// mini-khaos/src/Novo.tsx
export function Novo(
  { fechar }:
  { fechar: () => void },
) {
```

```
// mini-khaos/src/Novo.tsx
  return (
    <Janela
      titulo="Novo gasto"
      fechar={fechar}
    >
      <form
```

No fim do `guardar`, as duas linhas que limpavam os campos viram uma só. Fechou, some tudo:

```
// mini-khaos/src/Novo.tsx
    fechar();
```

No `src/App.tsx`, tire o `<Novo />` de cima. Entram um estado, o botão e a janela, estes dois logo depois do `</main>`. Um componente devolve uma peça só, então os três ficam dentro de `<>` e `</>`, uma caixa sem nome:

```
// mini-khaos/src/App.tsx
  const [novo, setNovo] =
    useState(false);
```

```
// mini-khaos/src/App.tsx
      <button
        className="mais"
        aria-label="Novo gasto"
        onClick={() =>
          setNovo(true)
        }
      >
        <Icone nome="mais" />
      </button>
      {novo && (
        <Novo
          fechar={() =>
            setNovo(false)
          }
        />
      )}
```

Toque no +. Feche dos três jeitos: X, fora e Esc.

#### Cuidados
- Use `onMouseDown` no fundo, e não `onClick`. Quem seleciona um texto arrastando e solta o mouse fora da janela não quis fechar nada.
- Janela que some com texto digitado irrita. Em edição de texto longo, o MyKhaos pergunta "Sair sem salvar?" antes.

#### Exercício
1. Troque o `createPortal(..., document.body)` por só o `<div>`. Mudou algo aqui? Em que situação mudaria?
2. Abra a janela com o + e, sem fechar, aperte o **voltar** do navegador. O que aconteceu? Guarde a resposta para a próxima trilha.
3. Conte quantas janelas diferentes você abre no MyKhaos num dia. Todas são a mesma peça.

> Dica: na dúvida entre janela e tela: se a pessoa volta para o mesmo lugar depois, é janela. Se dali ela segue para outros lugares, é tela.

#### Perguntas
- De que três jeitos a janela fecha? | No X, tocando fora e com Esc
- O que é um portal? | Desenhar um componente em outro lugar da página, fora de quem o chamou
- O que o z-index decide? | Quem fica por cima quando dois elementos se cobrem

#### Questionário
1. Por que comparar target com currentTarget no fundo da janela?
- [ ] Para saber se foi dedo ou mouse
- [x] Para fechar só quando o toque foi no fundo
- [ ] Para o fundo não receber toques enquanto a janela sobe
> Se forem diferentes, o toque caiu em algo de dentro da janela.
2. Há uma janela em cima de outra. A pessoa aperta Esc. O que o MyKhaos faz?
- [x] Fecha só a de cima
- [ ] Fecha as duas, para voltar à tela
- [ ] Pergunta qual das duas ela quer fechar primeiro
> O app guarda a pilha de janelas abertas, e só a última escuta o Esc.
3. A janela apareceu por baixo do botão +. O que ajustar?
- [ ] O max-height, para ela caber na tela
- [ ] A ordem em que os dois componentes foram importados no arquivo
- [x] O z-index da cortina
> É ele que diz a camada: a cortina precisa de um número maior que o do botão.

### Tópico: Perguntar antes, avisar depois
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Using_promises, https://developer.mozilla.org/pt-BR/docs/Web/API/Window/confirm, https://pt-br.react.dev/learn/responding-to-events

#### Ficha do bloco
- **É:** tela, chamada de qualquer lugar.
- **Mora em:** `src/ui.tsx` (`ask` e `notify`).
- **Liga com:** excluir, pagar, importar: tudo o que merece uma conversa.

#### Explicação
Dois momentos pedem uma palavra do app:

- **Antes** de algo que apaga: uma pergunta. "Excluir a conta Luz?"
- **Depois** de algo que deu certo: um aviso curto, que some sozinho. "Conta paga".

O navegador traz uma pergunta pronta, o `confirm`. Ela trava a página, tem a cara do navegador e não dá para mudar o texto dos botões. O MyKhaos tem a sua, e a chama com uma linha só.

Para isso, usa uma ideia nova: a **promessa** (`Promise`). Perguntar leva tempo, porque a pessoa pensa. A função devolve na hora um vale, "te respondo quando souber". Quem chamou escreve `await` e **espera** a resposta naquela linha, sem travar o app.

E a regra de ouro entre os dois: se der para **desfazer**, avise em vez de perguntar. Pergunta demais vira reflexo, e a pessoa toca em Sim sem ler.

#### Exemplo
Excluir uma despesa, no MyKhaos:

```
// ExpenseDetail.tsx
if (await ask(
  `Excluir "${e!.description}"?`
)) remove('one');
```

Lê-se como uma frase: se a pessoa confirmar, remova.

Do outro lado, a tela de perguntas toma um cuidado bonito:

```
// src/ui.tsx
// Começa no Cancelar: um Enter
// sem querer não apaga nada.
```

E um aviso com volta, quando se lança um gasto pelo Início:

```
// FinWidgets.tsx
{ action: { label: 'Desfazer',
  fn: () =>
    update(undoNew(before)) } }
```

#### Vamos construir
Primeiro a regra, no fim de `src/regras.ts`. Se você já a escreveu num exercício da parte 1, é a mesma:

```
// mini-khaos/src/regras.ts
export const excluir = (
  d: Dados,
  id: string,
): Dados => ({
  ...d,
  gastos: d.gastos.filter(
    (g) => g.id !== id,
  ),
});
```

Agora o aviso. Crie `src/avisos.tsx`:

```
// mini-khaos/src/avisos.tsx
import {
  useEffect, useState,
} from 'react';

interface Aviso {
  texto: string;
  desfazer?: () => void;
}

type Mostrar =
  (a: Aviso | null) => void;

let mostrar: Mostrar = () => {};

export const avisar = (
  texto: string,
  desfazer?: () => void,
) => mostrar({ texto, desfazer });

export function Avisos() {
  const [a, setA] =
    useState<Aviso | null>(null);

  useEffect(() => {
    mostrar = setA;
  }, []);

  useEffect(() => {
    if (!a) return;
    const t = setTimeout(
      () => setA(null), 5000,
    );
    return () => clearTimeout(t);
  }, [a]);

  if (!a) return null;
  const { texto, desfazer } = a;

  function tocar() {
    desfazer?.();
    setA(null);
  }

  return (
    <div
      className="aviso"
      role="status"
    >
      <span>{texto}</span>
      {desfazer && (
        <button
          className="bt"
          onClick={tocar}
        >
          Desfazer
        </button>
      )}
    </div>
  );
}
```

O truque está no `let mostrar`. O componente, ao abrir, deixa na portaria o seu telefone: "para mostrar um aviso, chame `setA`". A função `avisar` liga para esse número. É assim que qualquer arquivo fala com uma peça da tela sem receber nada dela.

A pergunta usa a mesma portaria. Crie `src/perguntas.tsx`:

```
// mini-khaos/src/perguntas.tsx
import {
  useEffect, useState,
} from 'react';
import {
  Janela,
} from './Janela.tsx';

interface Pergunta {
  titulo: string;
  responder:
    (sim: boolean) => void;
}

type Mostrar =
  (p: Pergunta | null) => void;

let mostrar: Mostrar = () => {};

export const perguntar = (
  titulo: string,
) =>
  new Promise<boolean>(
    (responder) =>
      mostrar({
        titulo, responder,
      }),
  );

export function Perguntas() {
  const [p, setP] =
    useState<Pergunta | null>(
      null,
    );

  useEffect(() => {
    mostrar = setP;
  }, []);

  if (!p) return null;

  const dizer = (
    sim: boolean,
  ) => {
    setP(null);
    p.responder(sim);
  };

  return (
    <Janela
      titulo={p.titulo}
      fechar={() => dizer(false)}
    >
      <div className="botoes">
        <button
          className="bt"
          autoFocus
          onClick={() =>
            dizer(false)
          }
        >
          Cancelar
        </button>
        <button
          className="bt perigo"
          onClick={() =>
            dizer(true)
          }
        >
          Excluir
        </button>
      </div>
    </Janela>
  );
}
```

Repare: fechar no X, tocar fora e apertar Esc também respondem, e respondem **não**. Uma pergunta nunca pode ficar sem resposta, senão quem espera, espera para sempre.

```
/* mini-khaos/src/estilo.css */
.botoes {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}

.botoes .bt {
  flex: 1;
}

.aviso {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: 90px;
  z-index: 60;
  max-width: 420px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content:
    space-between;
  padding: 10px 16px;
  border: 1px solid var(--borda);
  border-radius: 14px;
  background: var(--alto);
}
```

No `src/App.tsx`, importe e ponha as duas peças no fim, uma vez só, logo antes do `</>`:

```
// mini-khaos/src/App.tsx
      <Perguntas />
      <Avisos />
```

E use, em `src/Linha.tsx`. Importe `avisar`, `perguntar`, `adicionar` e `excluir`. Depois do `tocar`:

```
// mini-khaos/src/Linha.tsx
  async function apagar() {
    const sim = await perguntar(
      `Excluir ${g.nome}?`,
    );
    if (!sim) return;
    mudar((d) =>
      excluir(d, g.id),
    );
    avisar('Excluído', () =>
      mudar((d) =>
        adicionar(d, g),
      ),
    );
  }
```

E o botão, antes do `</li>`:

```
// mini-khaos/src/Linha.tsx
      <BotaoIcone
        nome="lixo"
        fala={`Excluir ${g.nome}`}
        onClick={apagar}
      />
```

Exclua um gasto e toque em **Desfazer**. Ele volta com o mesmo id, como se nada tivesse acontecido.

A linha ficou apertada com dois botões. Anote o incômodo: na próxima trilha, cada conta ganha uma tela só dela, e a lixeira se muda para lá.

#### Exercício
1. Você tem pergunta **e** desfazer na mesma ação. Qual das duas tiraria, e por quê?
2. Faça o `Pagar` avisar "Conta paga", com desfazer.
3. Procure no MyKhaos uma ação que só avisa e uma que pergunta. O que separa as duas?

> Dica: título de pergunta diz a ação e o nome da coisa, e o botão repete o verbo. "Excluir Luz?" com o botão **Excluir** não deixa dúvida; "Tem certeza?" com **OK**, deixa.

#### Perguntas
- O que o await faz? | Espera a resposta de uma promessa naquela linha, sem travar o app
- Fechar a pergunta no X responde o quê? | Não
- Quando avisar em vez de perguntar? | Quando dá para desfazer

#### Questionário
1. Por que a pergunta de excluir começa com o foco no Cancelar?
- [ ] Porque o Cancelar fica à esquerda
- [x] Para um Enter sem querer não apagar nada
- [ ] Para o leitor de tela ler o título
> O caminho mais fácil precisa ser o que não estraga nada.
2. A pessoa fecha a pergunta tocando fora. O que quem chamou recebe?
- [ ] Nada, e a linha do await fica esperando a próxima resposta
- [ ] Um erro, que precisa ser tratado
- [x] false, o mesmo que Cancelar
> Toda pergunta precisa de uma resposta, e fechar quer dizer não.
3. Por que não perguntar antes de tudo?
- [x] Porque a pessoa passa a tocar em Sim sem ler
- [ ] Porque cada pergunta deixa o app mais pesado
- [ ] Porque o await só pode ser usado uma vez em cada tela
> A pergunta guarda o valor dela para o que não tem volta.

### Tópico: O mês preso no topo
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/CSS/Reference/Properties/position, https://pt-br.react.dev/learn/sharing-state-between-components

#### Ficha do bloco
- **É:** tela.
- **Mora em:** `src/ui.tsx` (`PageHeader`, `StickyHead` e `MonthNav`).
- **Liga com:** Finanças, Diário, Humor, Agenda: toda tela que tem mês.

#### Explicação
Numa lista comprida, você rola e esquece em que mês está. Por isso o mês e as abas do MyKhaos ficam **presos no topo**: rolam junto até encostar na borda, e param ali.

O CSS tem uma posição só para isso, a `sticky` (grudenta). É um meio-termo entre o normal, que rola, e o `fixed`, que nunca rola.

A outra metade da aula é sobre **quem manda**. A peça do mês não guarda o mês. Ela recebe dois pedidos: "mostre este" e "me avise quando quiserem outro". Quem guarda é a tela, porque a lista e o total também precisam dele.

Essa é uma regra geral do React: o estado mora no **primeiro lugar comum** de todos os que usam aquele valor. As peças só mostram e avisam.

#### Exemplo
O bloco preso do MyKhaos:

```
/* src/styles.css */
.sticky-head {
  position: sticky;
  /* Um respiro abaixo da
     barra de cima. */
  top: 66px;
  z-index: 12;
```

`top` é onde ele para. São 66 pontos porque a barra de cima mede 56.

E a peça do mês, como a tela de Finanças a usa:

```
// Financas.tsx
<MonthNav
  label={formatMonth(month)}
  onPrev={() => setMonth(
    addMonths(month, -1))}
  onNext={() => setMonth(
    addMonths(month, 1))}
  pick={{ month,
    onPick: setMonth,
```

O `month` e o `setMonth` são da tela. A peça só empresta a cara.

Com o `pick`, tocar no nome do mês abre a janela **Escolher mês**. É a mesma em todas as telas, então, aprendeu uma vez, vale sempre.

#### Vamos construir
Duas regras no fim de `src/util.ts`:

```
// mini-khaos/src/util.ts
export function nomeMes(
  mes: string,
): string {
  const [a, m] = mes
    .split('-')
    .map(Number);
  return new Date(a, m - 1, 1)
    .toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric',
    });
}

export const mesesDe =
  (ano: number) =>
    Array.from(
      { length: 12 },
      (_, i) =>
        `${ano}-${pad(i + 1)}`,
    );
```

`Array.from` fabrica uma lista: "quero 12, e cada um se faz assim".

Crie `src/mes.tsx`:

```
// mini-khaos/src/mes.tsx
import { useState } from 'react';
import {
  BotaoIcone,
} from './Icone.tsx';
import {
  Janela,
} from './Janela.tsx';
import {
  hoje, mesDe, mesesDe,
  nomeMes, somaMes,
} from './util.ts';

interface MesProps {
  mes: string;
  onMudar: (mes: string) => void;
}

export function NavMes(
  { mes, onMudar }: MesProps,
) {
  const [aberta, setAberta] =
    useState(false);
  const ir = (n: number) =>
    onMudar(somaMes(mes, n));

  return (
    <div className="nav-mes">
      <BotaoIcone
        nome="esq"
        fala="Mês anterior"
        onClick={() => ir(-1)}
      />
      <button
        className="nome-mes"
        onClick={() =>
          setAberta(true)
        }
      >
        {nomeMes(mes)}
      </button>
      <BotaoIcone
        nome="dir"
        fala="Próximo mês"
        onClick={() => ir(1)}
      />
      {aberta && (
        <EscolherMes
          mes={mes}
          onMudar={onMudar}
          fechar={() =>
            setAberta(false)
          }
        />
      )}
    </div>
  );
}
```

E a janela, no mesmo arquivo. Ela tem um estado só dela, o **ano** que está à vista:

```
// mini-khaos/src/mes.tsx
interface EscolherProps
  extends MesProps {
  fechar: () => void;
}

function EscolherMes(
  { mes, onMudar, fechar }:
  EscolherProps,
) {
  const [ano, setAno] = useState(
    Number(mes.slice(0, 4)),
  );

  const escolher =
    (m: string) => {
      onMudar(m);
      fechar();
    };

  return (
    <Janela
      titulo="Escolher mês"
      fechar={fechar}
    >
      <div className="nav-mes">
        <BotaoIcone
          nome="esq"
          fala="Ano anterior"
          onClick={() =>
            setAno(ano - 1)
          }
        />
        {ano}
        <BotaoIcone
          nome="dir"
          fala="Próximo ano"
          onClick={() =>
            setAno(ano + 1)
          }
        />
      </div>
      <div className="grade">
        {mesesDe(ano).map((m) => (
          <button
            key={m}
            className={
              m === mes
                ? 'bt forte'
                : 'bt'
            }
            onClick={() =>
              escolher(m)
            }
          >
            {nomeMes(m)
              .slice(0, 3)}
          </button>
        ))}
      </div>
      <button
        className="bt"
        onClick={() =>
          escolher(mesDe(hoje()))
        }
      >
        Hoje
      </button>
    </Janela>
  );
}
```

O ano mora na janela porque só ela precisa dele. Fechou, ele some, e tudo bem.

```
/* mini-khaos/src/estilo.css */
.cabeca {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 8px 0;
  background: var(--fundo);
}

.nav-mes {
  flex: 1;
}

.nome-mes {
  min-height: 44px;
  border: none;
  background: transparent;
  font-weight: 700;
}

.grade {
  display: grid;
  grid-template-columns:
    repeat(3, 1fr);
  gap: 8px;
  margin: 12px 0;
}
```

`grid` com `repeat(3, 1fr)` são três colunas iguais. O flex pensa em fila; o grid pensa em quadriculado.

No `src/App.tsx`, o bloco das setas sai, e entra este. O `ir` e os imports que sobraram podem sair também:

```
// mini-khaos/src/App.tsx
      <header className="cabeca">
        <NavMes
          mes={mes}
          onMudar={setMes}
        />
      </header>
```

Crie uns quinze gastos e role a tela. O mês fica.

#### Cuidados
- Elemento preso precisa de **fundo**. Sem ele, a lista passa por trás das letras e ninguém lê nada.
- Se o `sticky` não gruda, olhe os pais dele: um `overflow: hidden` em volta desliga o efeito.

#### Exercício
1. Apague o `background` da `.cabeca` e role. Viu por que ele existe?
2. Escreva um teste para `mesesDe(2027)`: doze meses, começando em `2027-01`.
3. Mova o estado `mes` para dentro do `NavMes`. O que a lista passa a mostrar?

> Dica: antes de criar um `useState`, pergunte quem mais precisa daquele valor. Se for outra peça também, ele mora no pai das duas.

#### Perguntas
- O que faz position: sticky? | O elemento rola com a página até um ponto e para ali
- Onde o estado deve morar? | No primeiro lugar comum a todos os que usam o valor
- Por que o ano fica dentro da janela Escolher mês? | Porque só ela precisa dele

#### Questionário
1. Por que o MonthNav não guarda o mês?
- [ ] Porque o mês muda sozinho na virada
- [x] Porque a lista e o total da tela também precisam dele
- [ ] Porque uma peça de ui.tsx não pode ter useState
> O valor mora na tela, no lugar comum a quem usa.
2. O bloco preso ficou com o texto da lista aparecendo por trás. O que falta?
- [x] Um fundo no bloco
- [ ] Um z-index menor que o da lista
- [ ] Trocar sticky por fixed, que cobre o que passa embaixo
> Ele está por cima, mas transparente. O fundo resolve.
3. Qual a diferença entre sticky e fixed?
- [ ] O sticky só funciona no celular
- [ ] O fixed rola junto com a página até encostar na borda de cima
- [x] O sticky rola até um ponto e só então para
> O fixed está sempre pregado na tela, desde o começo.

### Tópico: Abas e fichas
Fontes: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/tab_role, https://pt-br.react.dev/learn/sharing-state-between-components, https://pt-br.react.dev/learn/rendering-lists

#### Ficha do bloco
- **É:** tela, com uma regra de filtro por trás.
- **Mora em:** `src/ui.tsx` (`Segmented` e `Chips`).
- **Liga com:** o bloco preso no topo e as listas.

#### Explicação
Duas peças se parecem e fazem trabalhos opostos:

- **Abas** trocam de **assunto**. Em Finanças: Despesas, Entradas, Caixinhas. Uma barra única, sempre com uma escolhida.
- **Fichas** filtram a **mesma lista**: Todas, Pagas, Em aberto. Botões soltos, cada um com a **contagem**.

Por que a contagem? Porque responde antes do toque. "Em aberto (0)" já é a resposta, e a pessoa nem precisa entrar.

Há ainda uma terceira situação, com a mesma cara de ficha: **escolher um valor** num formulário, como o grupo do gasto. A diferença está na forma. Ficha de filtro fica numa linha só, que rola para o lado. Ficha de escolha quebra linha e mostra todas, porque ninguém escolhe o que não está vendo.

#### Exemplo
Uma peça só, com os dois jeitos:

```
// src/ui.tsx
<div className={filter
    ? 'chips' : 'chips wrap'}
  role="radiogroup"
  aria-label={label}>
```

E a tela de Finanças, que manda a contagem junto do nome:

```
// Financas.tsx
options={[
  { value: 'todas', label:
    `Todas (${bills.length})` },
  { value: 'pagas', label:
    `Pagas (${paidCount})` },
```

Repare no `role`. Para quem enxerga, a ficha verde é a escolhida. Para o leitor de tela, quem conta isso é o `role` do grupo mais o `aria-checked` de cada botão.

#### Vamos construir
As regras primeiro, no fim de `src/regras.ts`:

```
// mini-khaos/src/regras.ts
export type Filtro =
  | 'todos'
  | 'abertos'
  | 'pagos';

export function filtrar(
  gastos: Gasto[],
  filtro: Filtro,
): Gasto[] {
  if (filtro === 'todos')
    return gastos;
  const quer =
    filtro === 'abertos';
  return gastos.filter(
    (g) => emAberto(g) === quer,
  );
}

export function porGrupo(
  gastos: Gasto[],
) {
  const nomes = new Set(
    gastos.map((g) => g.grupo),
  );
  return [...nomes]
    .map((nome) => ({
      nome,
      soma: total(
        gastos.filter(
          (g) => g.grupo === nome,
        ),
      ),
    }))
    .sort(
      (a, b) => b.soma - a.soma,
    );
}
```

Um `Set` é uma lista que não aceita repetido: joga todos os grupos dentro, sobra um de cada.

O teste, em `src/regras.test.ts`. Acrescente `filtrar` e `porGrupo` ao import e, no fim:

```
// mini-khaos/src/regras.test.ts
const pao = {
  ...criarGasto(
    'Pão', 20, '2026-12-11',
    'Comida',
  ),
  pagoEm: '2026-12-11',
};

test('filtra a lista', () => {
  const d = [luz, pao];
  assert.deepEqual(
    filtrar(d, 'abertos'), [luz],
  );
  assert.deepEqual(
    filtrar(d, 'pagos'), [pao],
  );
});

test('soma por grupo', () => {
  assert.deepEqual(
    porGrupo([pao, luz, pao]),
    [
      { nome: 'Outros',
        soma: 150 },
      { nome: 'Comida',
        soma: 40 },
    ],
  );
});
```

Agora as peças. Crie `src/escolhas.tsx`:

```
// mini-khaos/src/escolhas.tsx
interface Opcao<T> {
  valor: T;
  rotulo: string;
  conta?: number;
}

interface Pedidos<T> {
  nome: string;
  opcoes: Opcao<T>[];
  valor: T;
  onMudar: (valor: T) => void;
}

export function Abas<
  T extends string,
>(p: Pedidos<T>) {
  return (
    <div
      className="abas"
      role="tablist"
      aria-label={p.nome}
    >
      {p.opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="tab"
          aria-selected={
            o.valor === p.valor
          }
          onClick={() =>
            p.onMudar(o.valor)
          }
        >
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}

export function Fichas<
  T extends string,
>(
  p: Pedidos<T> &
    { quebra?: boolean },
) {
  return (
    <div
      className={
        p.quebra
          ? 'fichas quebra'
          : 'fichas'
      }
      role="radiogroup"
      aria-label={p.nome}
    >
      {p.opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="radio"
          aria-checked={
            o.valor === p.valor
          }
          onClick={() =>
            p.onMudar(o.valor)
          }
        >
          {o.rotulo}
          {o.conta === undefined
            ? ''
            : ` (${o.conta})`}
        </button>
      ))}
    </div>
  );
}
```

O `<T extends string>` diz: "funciono com qualquer conjunto de palavras, e devolvo uma delas". Passou as opções do tema, o `onMudar` recebe um tema, e não um texto qualquer.

O estilo usa um atalho elegante. Em vez de inventar uma classe para o escolhido, ele olha a **mesma marca** que o leitor de tela lê:

```
/* mini-khaos/src/estilo.css */
.abas {
  display: flex;
  gap: 4px;
  padding: 4px;
  border-radius: 14px;
  background: var(--alto);
}

.abas button {
  flex: 1;
  min-height: 40px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--fraco);
  font-weight: 600;
}

.abas [aria-selected='true'] {
  background: var(--verde);
  color: var(--fundo);
}

.fichas {
  display: flex;
  gap: 8px;
  overflow-x: auto;
}

.fichas.quebra {
  flex-wrap: wrap;
}

.fichas button {
  flex: none;
  min-height: 40px;
  padding: 6px 14px;
  border: 1px solid var(--borda);
  border-radius: 999px;
  background: transparent;
  color: var(--fraco);
}

.fichas [aria-checked='true'] {
  border-color: var(--verde);
  color: var(--verde);
}
```

No `src/Novo.tsx`, a ficha de escolha. Ponha a lista de grupos antes do componente, o estado junto dos outros, e `grupo` como último pedido do `criarGasto`:

```
// mini-khaos/src/Novo.tsx
const GRUPOS = [
  'Casa', 'Comida',
  'Lazer', 'Outros',
].map((g) => ({
  valor: g, rotulo: g,
}));
```

```
// mini-khaos/src/Novo.tsx
  const [grupo, setGrupo] =
    useState('Outros');
```

```
// mini-khaos/src/Novo.tsx
      <Fichas
        nome="Grupo"
        quebra
        opcoes={GRUPOS}
        valor={grupo}
        onMudar={setGrupo}
      />
```

A última vai logo antes do botão **Guardar**.

No `src/App.tsx`, as abas e o filtro. Dois estados:

```
// mini-khaos/src/App.tsx
  const [aba, setAba] =
    useState<Aba>('contas');
  const [filtro, setFiltro] =
    useState<Filtro>('todos');
```

As opções, antes do componente:

```
// mini-khaos/src/App.tsx
type Aba = 'contas' | 'grupos';

const ABAS: {
  valor: Aba;
  rotulo: string;
}[] = [
  { valor: 'contas',
    rotulo: 'Contas' },
  { valor: 'grupos',
    rotulo: 'Grupos' },
];

const FILTROS: Filtro[] = [
  'todos', 'abertos', 'pagos',
];
```

Dentro do `<header className="cabeca">`, embaixo do mês:

```
// mini-khaos/src/App.tsx
        <Abas
          nome="Visão"
          opcoes={ABAS}
          valor={aba}
          onMudar={setAba}
        />
```

E o cartão das contas dá lugar aos dois, um para cada aba:

```
// mini-khaos/src/App.tsx
      {aba === 'contas' && (
        <Cartao titulo="Contas">
          <Fichas
            nome="Mostrar"
            opcoes={FILTROS.map(
              (f) => ({
                valor: f,
                rotulo: f,
                conta: filtrar(
                  lista, f,
                ).length,
              }),
            )}
            valor={filtro}
            onMudar={setFiltro}
          />
          {visto.length === 0 && (
            <Vazio>
              Nada por aqui.
            </Vazio>
          )}
          <ul className="lista">
            {visto.map((g) => (
              <Linha
                key={g.id}
                g={g}
              />
            ))}
          </ul>
        </Cartao>
      )}
      {aba === 'grupos' && (
        <Cartao titulo="Grupos">
          <ul className="lista">
            {grupos.map((x) => (
              <li
                key={x.nome}
                className="linha"
              >
                <div
                  className={
                    'linha-meio'
                  }
                >
                  {x.nome}
                </div>
                {reais(x.soma)}
              </li>
            ))}
          </ul>
        </Cartao>
      )}
```

O `visto` é a lista já filtrada, e `grupos`, as somas. Os dois são calculados junto das outras perguntas:

```
// mini-khaos/src/App.tsx
  const visto =
    filtrar(lista, filtro);
  const grupos =
    porGrupo(lista);
```

A contagem usa a **mesma** regra que filtra. Se cada uma tivesse a sua conta, um dia o número diria 3 e a lista mostraria 2.

#### Cuidados
- Todo botão dentro de um formulário que **não** é o de enviar precisa de `type="button"`. Sem isso, tocar em "Comida" guardaria o gasto.

#### Exercício
1. Tire o `type="button"` das fichas, preencha um gasto e escolha um grupo. O que aconteceu?
2. Troque o `<select>` do tema por `Fichas`, com `quebra`.
3. No MyKhaos, ache uma tela com abas e outra com fichas de filtro. A regra "outro assunto" e "a mesma lista" explica as duas?

> Dica: para decidir, termine a frase. "Quero ver **as** pagas" é ficha: a lista é a mesma. "Quero ver **as caixinhas**" é aba: é outra coisa.

#### Perguntas
- Qual a diferença entre abas e fichas? | Abas trocam de assunto; fichas filtram a mesma lista
- Por que a ficha de filtro mostra a contagem? | Para responder antes do toque
- Por que ficha de escolha quebra linha? | Porque ninguém escolhe o que não está vendo

#### Questionário
1. Uma tela precisa mostrar Receitas e Despesas, cada uma com campos próprios. O que usar?
- [x] Abas
- [ ] Fichas com a contagem de cada uma
- [ ] Fichas de escolha, quebrando linha
> São assuntos diferentes, e não a mesma lista filtrada.
2. Tocar numa ficha de grupo guardou o gasto sozinho. O que faltou?
- [ ] O preventDefault no clique da ficha
- [ ] O estado do grupo, que ainda estava vazio na hora do toque
- [x] O type button no botão da ficha
> Botão sem tipo, dentro de um formulário, é botão de enviar.
3. Por que a contagem e a lista usam a mesma regra filtrar?
- [ ] Porque o React obriga
- [x] Para o número e a lista nunca discordarem
- [ ] Para guardar o resultado no aparelho
> Uma conta só, dois usos. Mudou o filtro, os dois mudam juntos.

### Tópico: O menu ⋮
Fontes: https://pt-br.react.dev/learn/conditional-rendering, https://pt-br.react.dev/learn/responding-to-events, https://web.dev/learn/design

#### Ficha do bloco
- **É:** tela, com uma regra que arruma a ordem.
- **Mora em:** `src/PageMenu.tsx` e `src/menuItems.ts`.
- **Liga com:** todas as telas: cada uma manda as suas ações.

#### Explicação
Toda tela tem ações que importam de vez em quando: personalizar, ver o guia, buscar. Se cada uma virar um botão, a tela vira um painel. O **⋮** é a gaveta delas: um botão só, sempre no mesmo canto.

No MyKhaos o menu segue regras fixas:

- **Personalizar cartões** vem primeiro, quando existe.
- Depois, as ações da tela.
- A **busca** é sempre a última.
- Tela **sem nenhuma ação** não mostra o ⋮.

A ordem fixa é o que faz a mão aprender. A pessoa não lê o menu: ela já sabe onde está.

#### Exemplo
A regra é pura e tem teste. Ela só monta a lista:

```
// src/menuItems.ts
if (o.search &&
  (out.length > 0 ||
    o.ownSearch))
  out.push({
    id: MENU_SEARCH,
    label: o.search,
```

E a tela de Finanças manda as ações dela. Repare na segunda, que só existe de vez em quando:

```
// Financas.tsx
usePageMenu(desafioId ? [] : [
  { id: 'guia',
    label: 'Como usar Finanças',
```

```
// Financas.tsx
guideOff && { id: 'guia-card',
```

Se `guideOff` for falso, no lugar da ação entra um `false`, e o menu joga fora. É um jeito curto de dizer "esta opção, só se fizer sentido".

E um defeito que já foi consertado ali. Tocar no ⋮ com o menu aberto deveria fechar. Ele fechava e **abria de novo** no mesmo toque: o fundo fechou primeiro, e o botão, vendo tudo fechado, abriu. Hoje o app anota a hora em que fechou e ignora o botão por meio segundo.

#### Vamos construir
Duas ações para a tela de contas: **copiar o resumo** do mês e **pagar as vencidas**, que só aparece quando há alguma.

A regra, no fim de `src/regras.ts`:

```
// mini-khaos/src/regras.ts
export const vencidas = (
  gastos: Gasto[],
  dia: string,
) => gastos.filter(
  (g) =>
    situacao(g, dia)
      === 'vencido',
);
```

Crie `src/Menu.tsx`:

```
// mini-khaos/src/Menu.tsx
import { useState } from 'react';
import {
  BotaoIcone,
} from './Icone.tsx';

interface Item {
  rotulo: string;
  fazer: () => void;
}

export function Menu(
  { itens }:
  { itens: (Item | false)[] },
) {
  const [aberto, setAberto] =
    useState(false);
  const fechar = () =>
    setAberto(false);
  const vale =
    itens.filter((i) => !!i);

  if (!vale.length) return null;

  return (
    <div className="menu">
      <BotaoIcone
        nome="pontos"
        fala="Mais opções"
        onClick={() =>
          setAberto(true)
        }
      />
      {aberto && (
        <Lista
          itens={vale}
          fechar={fechar}
        />
      )}
    </div>
  );
}

function Lista(
  { itens, fechar }:
  { itens: Item[];
    fechar: () => void },
) {
  return (
    <>
      <div
        className="menu-fora"
        onClick={fechar}
      />
      <div
        className="menu-lista"
        role="menu"
      >
        {itens.map((i) => (
          <button
            key={i.rotulo}
            role="menuitem"
            onClick={() => {
              fechar();
              i.fazer();
            }}
          >
            {i.rotulo}
          </button>
        ))}
      </div>
    </>
  );
}
```

O `menu-fora` é um vidro invisível do tamanho da tela, por baixo da lista. Tocar em qualquer outro lugar é tocar no vidro. E como ele cobre também o ⋮, o defeito de fechar e reabrir nem chega a existir aqui.

```
/* mini-khaos/src/estilo.css */
.topo {
  display: flex;
  align-items: center;
}

.menu {
  position: relative;
}

.menu-fora {
  position: fixed;
  inset: 0;
}

.menu-lista {
  position: absolute;
  top: 100%;
  right: 0;
  min-width: 220px;
  padding: 6px;
  border: 1px solid var(--borda);
  border-radius: 16px;
  background: var(--alto);
}

.menu-lista button {
  display: block;
  width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  border: none;
  background: transparent;
  text-align: left;
}
```

`absolute` coloca a lista em relação ao pai mais próximo com posição própria, que é o `.menu`. Por isso ela nasce colada no botão, onde quer que ele esteja.

No `src/App.tsx`, as duas ações, antes do `return`:

```
// mini-khaos/src/App.tsx
  const ids =
    vencidas(lista, hoje())
      .map((g) => g.id);

  function pagarVencidas() {
    const dia = hoje();
    mudar((d) =>
      ids.reduce(
        (x, id) =>
          pagar(x, id, dia),
        d,
      ),
    );
    avisar('Vencidas pagas', () =>
      mudar((d) =>
        ids.reduce(reabrir, d),
      ),
    );
  }

  const copiar = () =>
    navigator.clipboard
      .writeText(
        `${nomeMes(mes)}: ` +
        `falta ${reais(r.falta)}`,
      )
      .then(() =>
        avisar('Copiado'),
      );

  const acoes = [
    ids.length > 0 && {
      rotulo: 'Pagar vencidas',
      fazer: pagarVencidas,
    },
    {
      rotulo: 'Copiar resumo',
      fazer: copiar,
    },
  ];
```

O `reduce` aqui faz em fila: paga a primeira, entrega os dados novos para pagar a segunda, e assim por diante. O **Desfazer** reabre só aquelas, e não mexe no resto.

Pegue `mudar` da loja, e o mês divide a linha com o menu:

```
// mini-khaos/src/App.tsx
        <div className="topo">
          <NavMes
            mes={mes}
            onMudar={setMes}
          />
          <Menu
            itens={acoes}
          />
        </div>
```

#### Exercício
1. Ande até um mês sem nada vencido e abra o ⋮. Quantas opções há?
2. Faça o **Esc** fechar o menu, como na janela.
3. Olhe os botões de uma tela do MyKhaos. Qual deles poderia ir para o ⋮? O que você perderia?

> Dica: o que se usa todo dia fica à vista; o que se usa uma vez por mês vai para o ⋮. Na dúvida, esconda e veja se alguém reclama.

#### Perguntas
- O que vai para o menu ⋮? | As ações que não são do dia a dia da tela
- Por que a ordem do menu é fixa? | Para a mão aprender o lugar sem precisar ler
- O que acontece com o ⋮ numa tela sem ações? | Ele não aparece

#### Questionário
1. No menu do MyKhaos, onde fica a busca?
- [ ] No começo, porque é a mais usada
- [x] Sempre por último
- [ ] Onde cada tela achar melhor pôr
> A posição fixa é o que deixa o menu fácil de usar sem ler.
2. O que faz a linha guideOff && { … } na lista de ações?
- [x] Põe a ação só quando a condição vale
- [ ] Desliga o guia ao abrir o menu
- [ ] Mostra a ação apagada, sem poder tocar, quando não vale
> Quando a condição é falsa, sobra um false, que o menu descarta.
3. Para que serve o vidro invisível atrás do menu?
- [ ] Para escurecer a tela
- [ ] Para impedir que a lista role enquanto o menu carrega as opções
- [x] Para fechar o menu com um toque fora dele
> Ele cobre a tela toda: tocar em outro lugar é tocar no vidro.

### Tópico: A barra de baixo e as três telas
Fontes: https://pt-br.react.dev/learn/sharing-state-between-components, https://developer.mozilla.org/pt-BR/docs/Web/CSS/Reference/Values/env, https://pt-br.react.dev/learn/thinking-in-react

#### Ficha do bloco
- **É:** tela, a moldura do app.
- **Mora em:** `src/App.tsx`, com os espaços definidos em `src/moduleBar.ts`.
- **Liga com:** todas as telas e o botão +.

#### Explicação
Até aqui o mini-khaos é uma tela só, cada vez mais cheia. App de verdade tem **lugares**, e um jeito de ir de um para outro. No celular, esse jeito fica embaixo, perto do polegar.

A barra do MyKhaos são **três peças flutuando**: a casa, um retângulo com três espaços e o +. Poucos lugares, de propósito. Cinco ícones já pedem leitura; dez, ninguém acha nada.

Com várias telas, o arquivo `App.tsx` muda de papel. Ele deixa de ser **uma tela** e vira a **moldura**: decide qual tela aparece e segura o que é de todas, como a barra, os avisos e as perguntas.

E um detalhe dos celulares de hoje: no pé da tela há uma faixa do próprio sistema, aquele risquinho de arrastar. O CSS sabe o tamanho dela, e a barra precisa ficar **acima**.

#### Exemplo
A moldura do MyKhaos, resumida ao osso:

```
// src/App.tsx
<TabLink to="inicio"
  label="Início" icon="home"
  active={
    section.path === 'inicio'}
  home />
<div className="tb-mid">
```

```
// src/App.tsx
<button type="button"
  className="tb-plus"
  onClick={barPlus}
  aria-label="Adicionar">
```

E o respiro do sistema:

```
/* src/styles.css */
height: calc(var(--tabbar-h)
  + env(safe-area-inset-bottom));
```

`env(safe-area-inset-bottom)` é a altura da faixa do aparelho. Num celular sem ela, vale zero, e a conta continua certa. Para o navegador entregar esse número, o `index.html` precisa pedir com `viewport-fit=cover`.

#### Vamos construir
Crie a pasta `src/telas`. O miolo do `App.tsx` se muda para `src/telas/Contas.tsx`. Recorte e cole **tudo**, com quatro ajustes:

1. O componente passa a se chamar `Contas`, com `export function`, sem `default`.
2. Os imports ganham mais um ponto, porque a pasta está um nível abaixo: `'./loja.tsx'` vira `'../loja.tsx'`.
3. Saem o `<main>`, o `<h1>`, o +, o `Novo`, o `Backup`, o `EscolherTema`, as perguntas e os avisos.
4. Saem o `useTema` e o estado `novo`.

No fim, a tela é só o que é dela: cabeça, resumo e cartões, dentro de `<>` e `</>`.

Início é uma tela nova: o que pede a sua atenção hoje. A regra, no fim de `src/regras.ts`:

```
// mini-khaos/src/regras.ts
export const urgentes = (
  d: Dados,
  dia: string,
) =>
  d.gastos
    .filter(emAberto)
    .filter((g) => g.vence <= dia)
    .sort(porVencer);
```

E a tela, `src/telas/Inicio.tsx`:

```
// mini-khaos/src/telas/Inicio.tsx
import {
  Linha,
} from '../Linha.tsx';
import {
  useLoja,
} from '../loja.tsx';
import {
  Cartao, Vazio,
} from '../pecas.tsx';
import {
  urgentes,
} from '../regras.ts';
import { hoje } from '../util.ts';

export function Inicio() {
  const { dados } = useLoja();
  const lista =
    urgentes(dados, hoje());

  return (
    <Cartao titulo="Para hoje">
      {lista.length === 0 && (
        <Vazio>
          Tudo em dia.
        </Vazio>
      )}
      <ul className="lista">
        {lista.map((g) => (
          <Linha
            key={g.id}
            g={g}
          />
        ))}
      </ul>
    </Cartao>
  );
}
```

Quase nada, porque as peças já existem. `src/telas/Opcoes.tsx` é menor ainda:

```
// mini-khaos/src/telas/Opcoes.tsx
import {
  Backup,
} from '../Backup.tsx';
import {
  EscolherTema,
} from '../EscolherTema.tsx';
import {
  Cartao,
} from '../pecas.tsx';

export function Opcoes() {
  return (
    <>
      <Cartao titulo="Aparência">
        <EscolherTema />
      </Cartao>
      <Cartao titulo="Backup">
        <Backup />
      </Cartao>
    </>
  );
}
```

A barra, em `src/Barra.tsx`:

```
// mini-khaos/src/Barra.tsx
import {
  Icone,
} from './Icone.tsx';
import type {
  NomeIcone,
} from './Icone.tsx';

const LUGARES: {
  id: string;
  nome: string;
  icone: NomeIcone;
}[] = [
  { id: 'inicio',
    nome: 'Início',
    icone: 'casa' },
  { id: 'contas',
    nome: 'Contas',
    icone: 'lista' },
  { id: 'opcoes',
    nome: 'Opções',
    icone: 'opcoes' },
];

export function Barra(
  { tela, onIr, onMais }:
  { tela: string;
    onIr: (id: string) => void;
    onMais: () => void },
) {
  return (
    <nav className="barra">
      {LUGARES.map((l) => (
        <button
          key={l.id}
          aria-current={
            l.id === tela
              ? 'page'
              : undefined
          }
          onClick={() =>
            onIr(l.id)
          }
        >
          <Icone nome={l.icone} />
          {l.nome}
        </button>
      ))}
      <button
        className="mais"
        aria-label="Novo gasto"
        onClick={onMais}
      >
        <Icone nome="mais" />
      </button>
    </nav>
  );
}
```

E o `src/App.tsx`, agora só moldura:

```
// mini-khaos/src/App.tsx
import { useState } from 'react';
import {
  Avisos,
} from './avisos.tsx';
import {
  Barra,
} from './Barra.tsx';
import {
  useLoja,
} from './loja.tsx';
import { Novo } from './Novo.tsx';
import {
  Perguntas,
} from './perguntas.tsx';
import {
  Opcoes,
} from './telas/Opcoes.tsx';
import {
  Contas,
} from './telas/Contas.tsx';
import {
  Inicio,
} from './telas/Inicio.tsx';
import {
  useTema,
} from './tema.ts';

export default function App() {
  const { dados } = useLoja();
  useTema(dados.tema);
  const [tela, setTela] =
    useState('inicio');
  const [novo, setNovo] =
    useState(false);

  return (
    <>
      <main>
        {tela === 'inicio' &&
          <Inicio />}
        {tela === 'contas' &&
          <Contas />}
        {tela === 'opcoes' &&
          <Opcoes />}
      </main>
      <Barra
        tela={tela}
        onIr={setTela}
        onMais={() =>
          setNovo(true)
        }
      />
      {novo && (
        <Novo
          fechar={() =>
            setNovo(false)
          }
        />
      )}
      <Perguntas />
      <Avisos />
    </>
  );
}
```

O estilo. O + deixa de flutuar sozinho e entra na barra, e o `main` ganha espaço embaixo, para a barra não cobrir o último item:

```
/* mini-khaos/src/estilo.css */
:root {
  --pe:
    env(safe-area-inset-bottom);
}

main {
  padding-bottom:
    calc(110px + var(--pe));
}

.barra {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom:
    calc(12px + var(--pe));
  z-index: 20;
  max-width: 480px;
  margin: 0 auto;
  display: flex;
  gap: 4px;
  padding: 6px;
  border: 1px solid var(--borda);
  border-radius: 999px;
  background: var(--alto);
}

.barra button:not(.mais) {
  flex: 1;
  display: grid;
  justify-items: center;
  border: none;
  background: transparent;
  color: var(--fraco);
  font-size: 0.7rem;
}

.barra button[aria-current] {
  color: var(--verde);
}

.barra .mais {
  position: static;
  width: 52px;
  height: 52px;
}
```

A última regra pede uma explicação. `.barra button:not(.mais)` é "botão da barra, menos o +". Sem o `:not`, o estilo dos três lugares venceria o do +, porque um endereço mais detalhado ganha de um mais curto.

E no `index.html`, o pedido da faixa do sistema:

```
<meta name="viewport"
  content="width=device-width,
    initial-scale=1.0,
    viewport-fit=cover" />
```

Passeie pelas três telas. Agora faça dois testes maldosos:

1. Vá para **Opções** e recarregue a página. Voltou para o Início.
2. Vá para **Contas** e aperte o **voltar** do navegador. O app inteiro sumiu.

O lugar em que você está mora na memória da tela, e o navegador não sabe de nada. É para consertar isso que existe a próxima trilha.

#### Exercício
1. Você está em Contas, em março, e vai ao Início e volta. Em que mês a tela abriu? Por quê?
2. Tire o `padding-bottom` do `main` e role uma lista comprida até o fim. O que ficou escondido?
3. Quais são os três lugares da barra do MyKhaos dentro de Finanças? Por que a casa do módulo está no meio?

> Dica: ao propor um lugar novo na barra, diga também qual sai. Se nada pode sair, o novo provavelmente é uma aba de alguém.

#### Perguntas
- Qual o papel do App.tsx num app com várias telas? | Ser a moldura: escolher a tela e segurar o que é de todas
- O que é a safe area de baixo? | A faixa do próprio celular no pé da tela
- Por que a barra tem poucos lugares? | Porque com muitos ícones ninguém acha nada

#### Questionário
1. O último item da lista fica escondido atrás da barra. Qual é o conserto?
- [ ] Um z-index maior na lista
- [x] Um espaço embaixo do conteúdo, do tamanho da barra
- [ ] Fazer a barra sumir no fim da lista
> A barra flutua por cima. O conteúdo precisa terminar antes dela.
2. Por que o aviso e a pergunta ficam no App, e não em cada tela?
- [ ] Porque só o App pode usar um portal
- [ ] Para as telas ficarem prontas sem esperar os avisos
- [x] Porque servem a todas, e um de cada basta
> O que é de todas as telas mora na moldura.
3. Você recarregou em Opções e caiu no Início. Por quê?
- [x] Porque a tela atual estava num useState
- [ ] Porque a tela Opções não foi gravada no banco do aparelho
- [ ] Porque a barra sempre começa pelo primeiro lugar da lista ao abrir
> Estado vive na memória. Recarregou, ele recomeça do valor inicial.

### Tópico: Do celular ao computador
Fontes: https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/CSS_layout/Responsive_Design, https://web.dev/learn/design, https://pt-br.react.dev/reference/react/useSyncExternalStore, https://vite.dev/config/server-options

#### Ficha do bloco
- **É:** tela.
- **Mora em:** `src/styles.css` e `src/wide.ts`.
- **Liga com:** a barra, que vira menu lateral, e a janela, que vai para o meio.

#### Explicação
O MyKhaos é **mobile-first**: primeiro se faz a tela do celular, inteira. Depois, uma camada por cima diz o que muda quando há espaço.

Fazer nessa ordem é mais fácil. Crescer é acrescentar; encolher uma tela de computador é decidir o que cortar.

A ferramenta é a **pergunta de tamanho** (`@media`): "a partir de 900 pontos de largura, valem também estas regras". Ela não troca a tela, só acrescenta.

E o que muda de verdade? Menos do que se pensa:

- **a barra** sai de baixo e vai para o lado, porque não há polegar;
- **as janelas** vão para o centro;
- **o texto** continua com largura de leitura. Linha de ponta a ponta num monitor cansa.

#### Exemplo
A troca de barras no MyKhaos:

```
/* src/styles.css */
@media (min-width: 900px) {
  .topbar {
    display: none;
  }
}
```

A barra lateral faz o contrário: começa com `display: none` e aparece dentro do `@media`. As duas existem sempre; o CSS escolhe qual mostrar.

Às vezes o **código** também precisa saber, por exemplo para mostrar um item a mais no ⋮. Aí há um ajudante:

```
// src/wide.ts
() => deskMq()?.matches ?? false,
```

Ele faz a mesma pergunta que o CSS, com o mesmo número, e avisa a tela quando a resposta muda. O comentário ao lado lembra: "Igual ao CSS (900 px)". Se um mudar sem o outro, aparece uma tela pela metade.

#### Vamos construir
No fim de `src/estilo.css`:

```
/* mini-khaos/src/estilo.css */
@media (min-width: 900px) {
  main {
    padding: 32px 16px;
  }

  .barra {
    top: 0;
    bottom: 0;
    left: 0;
    right: auto;
    width: 200px;
    flex-direction: column;
    border-radius: 0;
    background: var(--cartao);
  }

  .barra button:not(.mais) {
    flex: none;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    font-size: 1rem;
  }

  .cortina {
    align-items: center;
  }

  .janela {
    border-radius: 24px;
  }

  .aviso {
    bottom: 24px;
  }
}
```

Nenhum componente mudou. A mesma lista de três lugares, deitada no celular, ficou em pé no computador.

Agora veja nos tamanhos de verdade. No **F12**, o botão de celular (**Ctrl + Shift + M**) simula aparelhos. Passe por um de 360 de largura e arraste até passar dos 900.

Pare em 360 e abra **Opções**: a página inteira escorrega para o lado. O botão de abrir arquivo é mais largo que o cartão, e **uma peça só** que passa da borda alarga a página toda. O conserto vale para qualquer campo:

```
/* mini-khaos/src/estilo.css */
input,
select {
  max-width: 100%;
}
```

E no seu celular, na mesma rede Wi-Fi:

```
npm run dev -- --host
```

Aparece um segundo endereço, com números, como `http://192.168.0.10:5173`. Abra no celular.

#### Cuidados
- Por esse endereço o app abre, mas **Guardar** não funciona. O navegador só libera algumas ferramentas, como o sorteio do id e a área de copiar, em endereço seguro: `https` ou `localhost`. Serve para olhar tamanho e toque. Na parte 3 o mini-khaos vai para um endereço `https`, e aí funciona inteiro.
- Os dados são de cada endereço. O que você guardou no computador não aparece no celular.

#### Exercício
1. No simulador, ponha 360 de largura e procure algo cortado ou espremido. Conserte com o que aprendeu na aula da linha.
2. Ponha o cartão do resumo e o da lista lado a lado a partir de 1100 pontos. Dica: `display: grid` no `main`.
3. Abra o MyKhaos no computador e estreite a janela devagar. Em que momento a barra muda de lugar?

> Dica: guarde esta versão no Git como "Trilha 4". A próxima mexe no caminho entre as telas, e é bom ter um ponto de volta.

#### Perguntas
- O que é mobile-first? | Fazer primeiro a tela do celular e acrescentar o que muda nas maiores
- O que o @media faz? | Aplica regras a mais quando a tela tem certo tamanho
- Por que Guardar não funciona pelo endereço da rede? | Porque o navegador só libera o sorteio do id em endereço seguro

#### Questionário
1. No MyKhaos, wide.ts e o CSS usam o mesmo número, 900. O que acontece se um mudar sozinho?
- [ ] Nada, porque o código sempre vence o CSS
- [x] Entre os dois números, a tela fica pela metade
- [ ] O app escolhe o maior dos dois números
> Nessa faixa o CSS acha uma coisa e o código acha outra.
2. O que muda na barra quando o mini-khaos passa de 900 pontos?
- [ ] O componente, que é trocado por outro
- [ ] A lista de lugares, que ganha os itens do computador
- [x] Só o estilo
> O mesmo componente, com a mesma lista, desenhado em pé.
3. Por que o texto não ocupa o monitor inteiro?
- [x] Porque linha comprida demais cansa de ler
- [ ] Porque o navegador corta o resto
- [ ] Porque os cartões precisam ter a mesma largura do celular em que foram feitos
> Ao pular para a linha de baixo, o olho se perde. Por isso há uma largura máxima.

# Prova: Telas: peças que se repetem
1. Você quer que todos os cartões do app fiquem com a borda mais clara. Onde mexe?
- [ ] Em cada tela que tem cartão
- [x] Na variável da borda, no :root
- [ ] No componente Card, que desenha a borda com a cor dele
> O cartão usa o nome da cor. O valor mora num lugar só.
2. Um componente recebe children. Para que serve?
- [x] Para desenhar no meio o que quem usa mandar
- [ ] Para saber quantas peças ele tem dentro
- [ ] Para passar as cores do pai aos filhos
> É o que transforma uma peça em moldura.
3. O valor da conta some da tela quando o nome é comprido. Qual é o conserto?
- [ ] Diminuir a letra do valor
- [ ] Pôr o valor na linha de baixo quando o nome passar do tamanho
- [x] min-width: 0 no elemento do nome
> Com licença para encolher, o nome ganha reticências e o valor fica.
4. A pessoa digitou 1, 5, 0, 0 no campo de valor. Quanto aparece?
- [ ] R$ 1.500,00
- [x] R$ 15,00
- [ ] R$ 1,50
> Os números entram pela direita: 1500 centavos são quinze reais.
5. A ação pode ser desfeita com um toque. O que fazer?
- [ ] Perguntar antes
- [ ] Perguntar antes e avisar depois, para garantir
- [x] Avisar depois, com o botão Desfazer
> A pergunta fica guardada para o que não tem volta.
6. Todas, Pagas, Em aberto: três jeitos de ver a mesma lista. São abas ou fichas?
Resposta: fichas
> A lista é a mesma, só filtrada. Aba troca de assunto.
7. O mês de Finanças é mostrado pela peça MonthNav. Onde ele fica guardado?
- [x] Na tela, que também usa o mês na lista e no total
- [ ] Na própria peça
- [ ] Nos dados do aparelho, com as despesas
> O estado mora no primeiro lugar comum a todos os que usam o valor.
8. Um botão só com ícone foi criado sem aria-label. Quem sai prejudicado?
- [ ] Quem usa o app sem internet
- [ ] Quem usa o app no computador
- [x] Quem usa leitor de tela, que ouve só a palavra botão
> O desenho não fala. O nome falado precisa ser escrito.

## Trilha: Navegação: endereços e o voltar
Descrição: O endereço de cada tela, a trilha de níveis, o histórico do navegador, a janela que fecha no voltar e o topo que mostra onde você está.

A trilha anterior terminou com dois defeitos: recarregar joga você no Início, e o **voltar** fecha o app. Os dois têm a mesma causa. O lugar em que você está mora na memória da tela, e o navegador não sabe dele.

O conserto é dar um **endereço** a cada tela. Com ele vêm de graça o recarregar, o link que abre no lugar certo e o atalho na tela do celular.

O voltar dá mais trabalho, e é a parte mais delicada do MyKhaos inteiro. No celular, ele é o botão mais usado de todos, e o navegador tem opinião própria sobre o que ele faz. O arquivo que cuida disso, o `src/router.ts`, foi refeito mais de uma vez, e os comentários dele contam por quê.

Você vai pelo mesmo caminho, um defeito de cada vez: primeiro o endereço, depois os níveis, depois o histórico, depois as janelas.

> Esta trilha tem menos código e mais raciocínio. Quando uma aula parecer difícil, siga o caminho com o dedo no papel: onde estou, o que apertei, para onde vou.

### Tópico: O endereço da tela
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/API/Location, https://developer.mozilla.org/pt-BR/docs/Web/API/URL/hash, https://docs.github.com/pt/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site

#### Ficha do bloco
- **É:** regra, e das puras: texto entra, resposta sai.
- **Mora em:** `src/router.ts` (`parse`).
- **Liga com:** a lista de telas e tudo o que abre uma tela.

#### Explicação
Olhe o endereço do MyKhaos quando você está em Finanças:

`leoemfs.github.io/Central-Pessoal/#/financas`

Tudo o que vem depois do `#` se chama **hash**. Ele tem uma propriedade que resolve a nossa vida: **o navegador não manda o hash para o servidor**. É um recado só para a página.

Isso importa porque o GitHub Pages guarda arquivos, e só. Sem o `#`, o endereço `/financas` faria ele procurar um arquivo com esse nome, que não existe, e responder **404**. Com o `#`, ele entrega sempre o mesmo `index.html`, e quem lê o resto é o app.

O MyKhaos divide o hash em duas partes:

- **a tela:** o primeiro pedaço, `financas`;
- **o resto:** tudo depois da barra, como `nova` em `#/financas/nova`.

O resto é livre: cada tela lê o dela como quiser.

#### Exemplo
A leitura do endereço, inteira:

```
// src/router.ts
const [path = '', ...rest] =
  window.location.hash
    .replace(/^#\/?/, '')
    .split('/');
return {
  path: path || 'inicio',
  sub: rest.join('/'), n };
```

O `replace` tira o `#/` da frente. O `split` corta nas barras. O primeiro pedaço é a tela, e os três pontos juntam o que sobrou numa lista.

Repare no `|| 'inicio'`. Quem digita só o endereço do site não tem hash nenhum, e o app precisa de uma tela mesmo assim.

#### Vamos construir
É regra pura, então nasce longe da tela e com teste. Crie `src/rota.ts`:

```
// mini-khaos/src/rota.ts
export interface Rota {
  tela: string;
  sub: string;
}

export function lerRota(
  hash: string,
): Rota {
  const [tela, ...resto] = hash
    .replace(/^#\/?/, '')
    .split('/');
  return {
    tela: tela || 'inicio',
    sub: resto.join('/'),
  };
}
```

A diferença para o MyKhaos: aqui o hash **chega** pela porta, em vez de a função ir buscar no `window`. Assim dá para testar no Node, que não tem janela nenhuma.

E `src/rota.test.ts`:

```
// mini-khaos/src/rota.test.ts
import { test } from 'node:test';
import assert from
  'node:assert/strict';
import {
  lerRota,
} from './rota.ts';

test('sem hash é início', () => {
  assert.deepEqual(lerRota(''), {
    tela: 'inicio', sub: '',
  });
});

test('separa o resto', () => {
  assert.deepEqual(
    lerRota('#/gasto/a1/b2'),
    { tela: 'gasto',
      sub: 'a1/b2' },
  );
});
```

Rode `npm test`. A tela ainda não mudou; isso é a próxima aula.

#### Cuidados
- O hash é um endereço **público**: fica no histórico do navegador e em qualquer print. Nunca ponha nele nome, valor ou nota, só o id.
- Existe outro jeito, sem `#`, com endereços limpos. Ele pede um servidor que entregue o mesmo arquivo para todos. Para um site parado no GitHub Pages, o `#` é o caminho simples.

#### Exercício
1. Abra o MyKhaos, entre em três telas e anote o endereço de cada uma. Qual é a tela e qual é o resto?
2. Escreva um teste para `#contas`, sem a barra. O que a função devolve? Que parte do código cuidou disso?
3. No **F12**, aba **Rede**, troque o hash na barra de endereço e aperte Enter. Algum pedido saiu para o servidor?

> Dica: ao relatar um problema, mande o endereço junto. Ele diz a tela exata, e quem conserta não precisa adivinhar.

#### Perguntas
- O que é o hash de um endereço? | A parte depois do #, que o navegador não manda ao servidor
- Por que o MyKhaos usa # nos endereços? | Porque o GitHub Pages só entrega arquivos, e a página é uma só
- Em #/financas/nova, o que é nova? | O resto, que a própria tela interpreta

#### Questionário
1. Um site no GitHub Pages usa /contas, sem o #. O que acontece ao recarregar?
- [ ] O navegador põe o # sozinho
- [x] O servidor responde 404, porque não há esse arquivo
- [ ] A tela Contas abre, só que sem os dados
> Sem o #, o endereço inteiro vai para o servidor, que procura um arquivo com esse nome.
2. O que lerRota devolve para um endereço sem hash?
- [ ] Um erro
- [ ] Uma tela com o nome vazio, que o App ignora
- [x] A tela inicio
> O texto vazio vale como falso, e entra o valor de reserva.
3. Qual destes pode ir no endereço?
- [x] O id do gasto
- [ ] O nome do gasto, para o link ficar bonito
- [ ] O valor, porque ajuda a achar depois
> O endereço fica no histórico e aparece em prints. Id não conta nada a ninguém.

### Tópico: A tela segue o endereço
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/API/Window/hashchange_event, https://pt-br.react.dev/learn/reusing-logic-with-custom-hooks, https://pt-br.react.dev/reference/react/useEffect

#### Ficha do bloco
- **É:** tela, a ligação entre o navegador e o React.
- **Mora em:** `src/router.ts` (`useRoute`).
- **Liga com:** o `App.tsx`, que escolhe a tela pelo que ela responde.

#### Explicação
Antes, tocar em Contas mudava um **estado**, e a tela obedecia ao estado. Agora a ordem é outra:

1. O toque muda o **endereço**.
2. O navegador avisa: "o hash mudou".
3. O app lê o endereço e mostra a tela.

A tela passou a ter **uma fonte só**, o endereço. Por isso qualquer jeito de mudar o endereço funciona: um botão, um link, a pessoa digitando, o voltar.

O aviso do navegador se chama `hashchange`. E o jeito de juntar "ouvir o aviso" com "guardar num estado" você já viu no tema: um **gancho** próprio, uma função com nome começado em `use` que qualquer componente chama.

#### Exemplo
No MyKhaos, o gancho guarda a rota e ouve o navegador:

```
// src/router.ts
const [route, setRoute] =
  useState(() => parse(0));
// …
setRoute((r) => parse(r.n + 1));
window.scrollTo(0, 0);
```

O `scrollTo` parece enfeite e não é. Sem ele, quem estava no fim de uma lista comprida abriria a tela seguinte já no meio.

E o `n`? Ele aumenta a cada navegação. Serve para a tela perceber que você pediu **o mesmo endereço de novo**, como tocar em Finanças estando em Finanças.

#### Vamos construir
Crie `src/navegar.ts`. Ele vai crescer nas próximas aulas:

```
// mini-khaos/src/navegar.ts
import {
  useEffect, useState,
} from 'react';
import {
  lerRota,
} from './rota.ts';

const agora = () =>
  lerRota(location.hash);

export function useRota() {
  const [rota, setRota] =
    useState(agora);

  useEffect(() => {
    const ev = 'hashchange';
    const ouvir = () => {
      setRota(agora());
      scrollTo(0, 0);
    };
    addEventListener(ev, ouvir);
    return () =>
      removeEventListener(
        ev, ouvir,
      );
  }, []);

  return rota;
}
```

Na `src/Barra.tsx`, os botões viram **links**, e o pedido `onIr` some. Troque o começo da função e o miolo da lista:

```
// mini-khaos/src/Barra.tsx
export function Barra(
  { tela, onMais }:
  { tela: string;
    onMais: () => void },
) {
```

```
// mini-khaos/src/Barra.tsx
        <a
          key={l.id}
          href={`#/${l.id}`}
          aria-current={
            l.id === tela
              ? 'page'
              : undefined
          }
        >
          <Icone nome={l.icone} />
          {l.nome}
        </a>
```

Ninguém precisa de `onClick`: seguir um link é o trabalho do navegador. E, de brinde, segurar o dedo num deles oferece abrir em outra aba.

No `src/App.tsx`, sai o estado `tela` e entra a rota:

```
// mini-khaos/src/App.tsx
  const { tela } = useRota();
```

```
// mini-khaos/src/App.tsx
      <Barra
        tela={tela}
        onMais={() =>
          setNovo(true)
        }
      />
```

Falta a roupa. No `src/estilo.css`, os três lugares da barra eram `button` e agora são `a`:

1. `.barra button:not(.mais)` aparece **duas vezes**. Nas duas, vira `.barra a`.
2. `.barra button[aria-current]` vira `.barra a[aria-current]`.

E no fim do arquivo:

```
/* mini-khaos/src/estilo.css */
a {
  color: inherit;
  text-decoration: none;
}

.barra a {
  align-content: center;
}
```

Repita os testes maldosos. Vá para Opções e recarregue: continua em Opções. Vá para Contas e aperte voltar: a tela anterior aparece, e o app não some.

#### Exercício
1. Digite `#/opcoes` na barra de endereço. A tela trocou sem nenhum botão. Quem avisou o app?
2. Digite `#/abacaxi`. O que aparece? A próxima aula conserta.
3. Tire o `scrollTo`, crie uns quinze gastos e passe de uma tela rolada para outra. O que incomoda?

> Dica: se algo leva a outra tela, é link; se faz alguma coisa, é botão. Trocar um pelo outro tira do navegador coisas que ele faria de graça.

#### Perguntas
- Quem avisa o app que o endereço mudou? | O navegador, pelo evento hashchange
- De onde vem a tela atual, agora? | Do endereço, a única fonte
- Por que os lugares da barra viraram links? | Porque levam a um endereço, e o navegador já sabe fazer isso

#### Questionário
1. O endereço mudou porque a pessoa apertou voltar. O que o app precisa fazer de especial?
- [x] Nada: o aviso é o mesmo
- [ ] Guardar a tela anterior num estado, para poder comparar
- [ ] Recarregar a página
> Para o app tanto faz quem mudou o endereço. Ele só lê e mostra.
2. Por que useRota é um gancho, e não uma função comum?
- [ ] Porque lê o endereço
- [x] Porque usa estado e efeito do React
- [ ] Porque funções comuns não podem ser usadas em mais de um arquivo
> Só ganchos podem chamar useState e useEffect por dentro.
3. Que defeito o scrollTo evita?
- [ ] O voltar parar de funcionar em telas compridas
- [ ] A barra cobrir a lista
- [x] Abrir a tela nova já no meio
> A página é a mesma, e a rolagem ficaria onde estava.

### Tópico: A lista das telas
Fontes: https://pt-br.react.dev/learn/rendering-lists, https://pt-br.react.dev/learn/conditional-rendering

#### Ficha do bloco
- **É:** dados sobre as telas, lidos pela moldura.
- **Mora em:** `src/App.tsx` (`SECTIONS`).
- **Liga com:** a barra, o menu, o topo e a busca.

#### Explicação
Hoje, criar uma tela no mini-khaos pede três consertos: uma linha a mais no `App`, uma a mais na `Barra`, e tomara que os nomes batam. Com três telas dá. Com quarenta, alguém esquece.

A saída é a mesma do dinheiro e do tema: **um lugar só**. Uma lista com a ficha de cada tela: o endereço, o nome, o ícone e o componente. Quem precisa de tela pergunta à lista.

A novidade é guardar um **componente** num campo. Pode parecer estranho, mas componente é uma função, e função cabe numa variável como qualquer valor.

E a lista resolve um problema da aula passada: o endereço que não existe. Se a procura não acha, vale a **primeira** da lista.

#### Exemplo
Duas fichas da lista do MyKhaos:

```
// src/App.tsx
{ path: 'inicio',
  label: 'Início', icon: 'home',
  view: Dashboard,
  fab: 'rapido' },
{ path: 'financas',
  label: 'Finanças',
  icon: 'wallet',
  view: Financas,
  fab: 'financas/menu' },
```

O campo `fab` é o que o **+** faz naquela tela. Repare que é só um texto: um endereço. Guarde isso para daqui a cinco aulas.

E a escolha da tela, com a reserva:

```
// src/App.tsx
const section = SECTIONS.find(
  (s) => s.path === route.path,
) ?? SECTIONS[0];
```

#### Vamos construir
Crie `src/mapa.tsx`:

```
// mini-khaos/src/mapa.tsx
import type {
  ComponentType,
} from 'react';
import type {
  NomeIcone,
} from './Icone.tsx';
import {
  Contas,
} from './telas/Contas.tsx';
import {
  Inicio,
} from './telas/Inicio.tsx';
import {
  Opcoes,
} from './telas/Opcoes.tsx';

export interface Tela {
  id: string;
  nome: string;
  /** Com ícone, vai à barra. */
  icone?: NomeIcone;
  View: ComponentType<
    { sub: string }
  >;
}

export const TELAS: Tela[] = [
  { id: 'inicio',
    nome: 'Início',
    icone: 'casa',
    View: Inicio },
  { id: 'contas',
    nome: 'Contas',
    icone: 'lista',
    View: Contas },
  { id: 'opcoes',
    nome: 'Opções',
    icone: 'opcoes',
    View: Opcoes },
];

export const telaDe =
  (id: string): Tela =>
    TELAS.find(
      (t) => t.id === id,
    ) ?? TELAS[0];
```

O `ComponentType<{ sub: string }>` diz: "um componente que pode receber o resto do endereço". Quem não precisa, como as três de hoje, ignora.

A `src/Barra.tsx` perde a lista própria, o `LUGARES`, e fica assim, inteira:

```
// mini-khaos/src/Barra.tsx
import {
  Icone,
} from './Icone.tsx';
import {
  TELAS,
} from './mapa.tsx';

export function Barra(
  { tela, onMais }:
  { tela: string;
    onMais: () => void },
) {
  return (
    <nav className="barra">
      {TELAS.map((t) =>
        t.icone && (
          <a
            key={t.id}
            href={`#/${t.id}`}
            aria-current={
              t.id === tela
                ? 'page'
                : undefined
            }
          >
            <Icone
              nome={t.icone}
            />
            {t.nome}
          </a>
        ),
      )}
      <button
        className="mais"
        aria-label="Novo gasto"
        onClick={onMais}
      >
        <Icone nome="mais" />
      </button>
    </nav>
  );
}
```

E no `src/App.tsx`, os três `&&` do `main` viram uma linha. Saem também os imports das telas:

```
// mini-khaos/src/App.tsx
  const rota = useRota();
  const { id, View } =
    telaDe(rota.tela);
```

```
// mini-khaos/src/App.tsx
      <main>
        <View sub={rota.sub} />
      </main>
      <Barra
        tela={id}
```

O `V` maiúsculo não é gosto: o React só trata como componente o que começa com letra grande. `<view />` seria uma etiqueta de HTML que ninguém conhece.

Teste `#/abacaxi` de novo. Agora cai no Início.

#### Exercício
1. Troque a ordem de Contas e Opções na lista. O que mais precisou mudar?
2. Crie uma tela `Sobre`, com um cartão e duas frases, sem ícone. Abra pelo endereço. Por que ela não aparece na barra?
3. No GitHub, abra `src/App.tsx` e procure `SECTIONS`. Quantas telas têm `fab`? O que as outras têm em comum?

> Dica: ao pedir uma tela nova, diga o nome, o ícone, onde ela aparece e o que o + faz nela. É exatamente a ficha da lista.

#### Perguntas
- O que a lista SECTIONS guarda de cada tela? | Endereço, nome, ícone, componente e o que o + faz
- O que acontece com um endereço que não está na lista? | Abre a primeira tela, o Início
- Por que View tem letra maiúscula? | Porque o React só reconhece componente com inicial grande

#### Questionário
1. Você quer uma tela nova no mini-khaos, com lugar na barra. Quantos arquivos já existentes mudam?
- [ ] Três: App, Barra e mapa
- [ ] Nenhum, porque a tela se registra sozinha ao ser criada
- [x] Um, o mapa
> A barra e o App leem a lista. Só ela muda.
2. O que é View dentro da ficha de uma tela?
- [ ] O nome do arquivo da tela
- [x] O próprio componente
- [ ] Um desenho pronto da tela, guardado para abrir mais rápido
> Componente é função, e função cabe num campo como qualquer valor.
3. Por que a tela Início é a primeira da lista?
- [x] Porque a primeira é a reserva
- [ ] Porque a lista precisa estar em ordem alfabética
- [ ] Porque o React desenha os itens na ordem em que eles aparecem ali
> Quando a procura não acha o endereço, vale o primeiro item.

### Tópico: Uma tela dentro da outra
Fontes: https://pt-br.react.dev/learn/conditional-rendering, https://pt-br.react.dev/learn/reusing-logic-with-custom-hooks, https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/a

#### Ficha do bloco
- **É:** tela.
- **Mora em:** `src/modules`, cada uma no seu módulo.
- **Liga com:** a lista de onde se vem e o resto do endereço.

#### Explicação
Toda lista pede uma segunda tela: a de **um item**. Tocar em Luz abre a conta de luz.

O endereço dela tem duas partes: `#/gasto/` e o **id**. A tela não recebe o gasto pronto; ela recebe o id e **procura** na loja. Parece mais trabalho, e é o que faz funcionar o link direto e o recarregar: nesses casos não há tela anterior para entregar nada.

Procurar traz uma pergunta obrigatória: **e se não achar?** Um link antigo, um gasto apagado no outro aparelho. A tela precisa de uma resposta para isso, e nunca um erro.

É também a hora de mudar a lixeira de lugar. Na linha, ela ficava a um dedo do visto. Dentro da tela do gasto, só apaga quem foi até lá.

#### Exemplo
Em Finanças, os desafios têm tela própria, no endereço `#/financas/desafio/` mais o id:

```
// Financas.tsx
const desafioId =
  route.sub.startsWith('desafio/')
    ? route.sub.slice(8)
    : null;
// …
if (desafioId)
  return <DesafioTela
    id={desafioId} />;
```

O `slice(8)` pula as oito letras de `desafio/` e fica com o id. E a tela do desafio se protege no próprio título:

```
// Desafio.tsx
usePageTitle(
  d?.nome ?? 'Desafio');
```

O `d?.nome` lê o nome **se** houver desafio. Sem ele, vale a palavra genérica.

#### Vamos construir
Crie `src/telas/Gasto.tsx`:

```
// mini-khaos/src/telas/Gasto.tsx
import {
  avisar,
} from '../avisos.tsx';
import {
  reais,
} from '../dinheiro.ts';
import {
  useLoja,
} from '../loja.tsx';
import {
  Cartao, Vazio,
} from '../pecas.tsx';
import {
  perguntar,
} from '../perguntas.tsx';
import {
  adicionar, excluir,
  pagar, reabrir, situacao,
} from '../regras.ts';
import {
  diaMes, hoje,
} from '../util.ts';

export function TelaGasto(
  { sub }: { sub: string },
) {
  const { dados, mudar } =
    useLoja();
  const g = dados.gastos.find(
    (x) => x.id === sub,
  );

  if (!g)
    return (
      <Vazio>
        Este gasto não existe
        mais.
      </Vazio>
    );

  const dia = hoje();
  const pago = g.pagoEm !== null;

  const tocar = () =>
    mudar((d) =>
      pago
        ? reabrir(d, g.id)
        : pagar(d, g.id, dia),
    );

  const apagar = async () => {
    const sim = await perguntar(
      `Excluir ${g.nome}?`,
    );
    if (!sim) return;
    history.back();
    mudar((d) =>
      excluir(d, g.id),
    );
    avisar('Excluído', () =>
      mudar((d) =>
        adicionar(d, g),
      ),
    );
  };

  return (
    <Cartao titulo={g.nome}>
      <p>{reais(g.valor)}</p>
      <p>
        Vence em
        {' '}{diaMes(g.vence)}
        {' '}({situacao(g, dia)})
      </p>
      <p>Grupo: {g.grupo}</p>
      <div className="botoes">
        <button
          className="bt perigo"
          onClick={apagar}
        >
          Excluir
        </button>
        <button
          className="bt forte"
          onClick={tocar}
        >
          {pago
            ? 'Reabrir'
            : 'Pagar'}
        </button>
      </div>
    </Cartao>
  );
}
```

Você conhece quase tudo. O `tocar` é igual ao da linha, e o `apagar` veio de lá, com uma novidade: `history.back()`, que é apertar o voltar por código. Apagou, não há mais o que ver nesta tela.

O `{' '}` é um espaço de propósito. O React junta linhas quebradas do código, e sem ele "Vence em" grudaria na data.

Agora a `src/Linha.tsx`. Saem a função `apagar`, o botão da lixeira e os imports que sobraram (`avisar`, `perguntar`, `adicionar` e `excluir`). O meio da linha vira link:

```
// mini-khaos/src/Linha.tsx
      <a
        className="linha-meio"
        href={`#/gasto/${g.id}`}
      >
        <span>{g.nome}</span>
        <small>
          vence {diaMes(g.vence)}
        </small>
      </a>
```

O link abraça o nome **e** a data, para o dedo ter onde cair. E, sem a lixeira, o nome ganhou espaço.

Por fim, a ficha no `src/mapa.tsx`. A tela não tem ícone, porque não vai à barra, mas pertence a Contas. Para dizer isso, a ficha ganha um campo:

```
  /** A tela de cima. */
  casa?: string;
```

E a lista, com o import de `TelaGasto`:

```
// mini-khaos/src/mapa.tsx
  { id: 'gasto',
    nome: 'Gasto',
    casa: 'contas',
    View: TelaGasto },
```

Toque num gasto, pague, volte. Depois copie o endereço dele, exclua e cole o endereço de novo: "Este gasto não existe mais".

#### Cuidados
- Faça agora um teste maldoso. No computador, clique num gasto com o **Ctrl** apertado, para abrir numa **aba nova**, e exclua lá. O `history.back()` não tem para onde voltar, e você fica olhando para "não existe mais". As próximas duas aulas são sobre isso.

#### Exercício
1. `tocar` está escrito duas vezes, na linha e na tela. Crie um gancho `usePagar(g)` que devolve a função, e use nos dois lugares.
2. Pague um gasto e abra o ⋮ do mês. O item Pagar vencidas ainda aparece? Por quê?
3. No MyKhaos, tocar numa despesa abre uma **janela**, e não uma tela. O que se ganha e o que se perde em cada jeito?

> Dica: janela serve para ver ou mudar uma coisa rápida e continuar onde estava. Tela própria serve para o que tem conteúdo de sobra ou merece um link.

#### Perguntas
- O que a tela de um item recebe pelo endereço? | O id, e com ele procura na loja
- Por que não receber o gasto pronto da tela anterior? | Porque num link direto não há tela anterior
- O que a tela mostra se o id não existir? | Um recado, nunca um erro

#### Questionário
1. A pessoa abriu um link de um gasto que foi apagado em outro aparelho. O que a tela deve fazer?
- [ ] Criar de novo o gasto, vazio
- [ ] Mostrar o último gasto que foi aberto neste aparelho
- [x] Dizer que ele não existe mais
> O id chegou, mas a procura não achou nada. É um caso normal, com resposta própria.
2. No endereço #/financas/desafio/x7, o que o MyKhaos usa para achar o desafio?
- [ ] A palavra desafio
- [x] O pedaço x7
- [ ] A posição do desafio na lista da tela de onde a pessoa veio
> A palavra diz o tipo de tela. O id diz qual.
3. Por que a lixeira saiu da linha?
- [x] Para ninguém apagar por engano ao pagar
- [ ] Porque ocupava duas linhas
- [ ] Porque a pergunta antes de excluir só pode ser feita numa tela própria
> Estava a um dedo do visto. O perigoso mora um passo mais longe.

### Tópico: A trilha: quem é o nível de cima
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/API/History_API, https://nodejs.org/en/learn/test-runner/introduction

#### Ficha do bloco
- **É:** regra pura, com treze testes ao lado.
- **Mora em:** `src/navStack.ts`.
- **Liga com:** o voltar, a seta do topo e o caminho mostrado no computador.

#### Explicação
O que o voltar deveria fazer? Há duas respostas possíveis:

- **Voltar no tempo:** a tela em que eu estava antes, seja qual for. É o que o navegador faz sozinho.
- **Subir um nível:** da conta de luz para Contas, de Contas para o Início.

Parece igual, até você passear. Contas, Opções, Contas, Opções, dez vezes. Voltando no tempo, são dez toques para sair. Subindo um nível, um.

O MyKhaos sobe um nível. Para isso ele guarda uma **trilha**, a lista do Início até a tela atual:

`Início › Contas › Luz`

A trilha não é a história do que você fez. É o **caminho** de onde você está. Voltar tira o último da lista, e no Início não há mais o que tirar.

#### Exemplo
O começo da regra do MyKhaos, com dois casos:

```
// src/navStack.ts
if (t === ROOT) return [ROOT];
const i = stack.indexOf(t);
if (i >= 0)
  return stack.slice(0, i + 1);
```

Ir para o Início limpa tudo. Ir para uma tela que **já está** na trilha corta a lista ali, e por isso ela nunca dá voltas.

E um dos testes, que diz a regra melhor que qualquer texto:

```
// src/navStack.test.ts
assert.deepEqual(s, ['inicio',
  'financas', 'orcamento']);
assert.deepEqual(backAll(s),
  ['financas', 'inicio']);
```

Quem está em Orçamento e aperta voltar até o fim passa por Finanças e chega ao Início. Sempre, não importa por onde entrou.

#### Vamos construir
A nossa versão é mais simples: a trilha é calculada **só** pelo destino. Crie `src/trilha.ts`:

```
// mini-khaos/src/trilha.ts
export const RAIZ = 'inicio';

export type CasaDe =
  (tela: string) =>
    string | undefined;

export function trilhaDe(
  para: string,
  casaDe: CasaDe,
): string[] {
  const [tela] = para.split('/');
  if (tela === RAIZ)
    return [para];
  const casa = casaDe(tela);
  return casa
    ? [RAIZ, casa, para]
    : [RAIZ, para];
}
```

Quem sabe a casa de cada tela é o mapa, mas a regra **não importa** o mapa. Ela recebe uma função que responde. É a porta de novo: com isso o teste inventa as casas que quiser, sem carregar tela nenhuma.

Falta a conta entre uma trilha e outra. Se saio de três níveis para dois, preciso **voltar** um; se vou de um para três, preciso **criar** dois:

```
// mini-khaos/src/trilha.ts
export function passos(
  de: number,
  para: number,
) {
  return {
    voltar:
      Math.max(0, de - para),
    criar:
      Math.max(0, para - de),
  };
}
```

E os testes, em `src/trilha.test.ts`:

```
// mini-khaos/src/trilha.test.ts
import { test } from 'node:test';
import assert from
  'node:assert/strict';
import {
  passos, trilhaDe,
} from './trilha.ts';

const casaDe = (t: string) =>
  t === 'gasto'
    ? 'contas'
    : undefined;

test('gasto passa pela casa',
  () => {
    assert.deepEqual(
      trilhaDe(
        'gasto/a1', casaDe,
      ),
      ['inicio', 'contas',
        'gasto/a1'],
    );
  });

test('contas fica sob o início',
  () => {
    assert.deepEqual(
      trilhaDe(
        'contas', casaDe,
      ),
      ['inicio', 'contas'],
    );
  });

test('o início é a raiz', () => {
  assert.deepEqual(
    trilhaDe('inicio', casaDe),
    ['inicio'],
  );
});

test('subir e descer', () => {
  assert.deepEqual(
    passos(3, 1),
    { voltar: 2, criar: 0 },
  );
  assert.deepEqual(
    passos(1, 3),
    { voltar: 0, criar: 2 },
  );
});
```

O segundo argumento do `test` pode ficar na linha de baixo, como aqui. Rode `npm test`.

A trilha do MyKhaos é mais esperta: ela sabe de onde você veio. Abrir Finanças por um link dentro de Guardados faz o voltar passar por Guardados. Por isso ele tem treze testes, e nós, quatro.

#### Exercício
1. Escreva no papel a trilha de cada tela do mini-khaos. Alguma tem mais de três níveis?
2. Quanto dá `passos(2, 2)`? Em que situação real isso acontece?
3. No GitHub, abra `src/navStack.test.ts` e leia só os nomes dos testes. Qual deles descreve algo que você já sentiu usando o app?

> Dica: quando o voltar fizer algo estranho, escreva a trilha que você esperava, no formato Início, Finanças, Orçamento. Isso já é quase o teste.

#### Perguntas
- O que é a trilha no MyKhaos? | O caminho do Início até a tela atual, não a história do que se fez
- O que o voltar faz com a trilha? | Tira o último nível
- Por que trilhaDe recebe casaDe como função? | Para ser testada sem carregar as telas

#### Questionário
1. Você foi e voltou entre Contas e Opções dez vezes, e está em Opções. Quantos voltares até o Início?
- [ ] Vinte, um para cada tela visitada
- [x] Um
- [ ] Dois, porque Contas fica no meio do caminho
> A trilha de Opções é Início, Opções. O passeio não entra na conta.
2. Na trilha Início, Guardados, Finanças, a pessoa abre Guardados. Como ela fica, no MyKhaos?
- [x] Início, Guardados
- [ ] Início, Guardados, Finanças, Guardados
- [ ] Início, Finanças, Guardados, com a mais recente no fim
> A tela já está na trilha, então a lista é cortada nela.
3. O que passos(3, 1) quer dizer?
- [ ] Que faltam três telas
- [ ] Que faltam três níveis para chegar ao Início
- [x] Que é preciso voltar dois níveis
> De três níveis para um, sobram dois.

### Tópico: O histórico do navegador
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/API/History_API, https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API, https://developer.mozilla.org/pt-BR/docs/Web/API/Window/popstate_event

#### Ficha do bloco
- **É:** a conversa do app com o navegador.
- **Mora em:** `src/router.ts`.
- **Liga com:** a trilha, os links e o botão voltar do celular.

#### Explicação
O navegador tem uma pilha de **entradas**, uma para cada endereço visitado. O botão voltar desce essa pilha, e o app não consegue impedir. O que dá para fazer é **arrumar a pilha** para que ela seja igual à trilha.

São três ferramentas:

- `pushState`: cria uma entrada nova em cima, com um endereço.
- `replaceState`: troca a entrada de cima, sem criar outra.
- `history.go(-2)`: desce duas entradas.

Cada entrada aceita um **bilhete** junto, um pequeno objeto. O nosso leva o nível: `{ d: 2 }`. Quando a pessoa aperta voltar, o navegador avisa com o evento `popstate` e devolve o bilhete da entrada onde parou. É assim que o app sabe em que nível está.

Um detalhe que pega todo mundo: `history.go` **não é na hora**. O navegador anota o pedido e avisa depois. O que precisa acontecer em seguida fica esperando o aviso.

#### Exemplo
O coração do MyKhaos: se não falta nível, troca a entrada; se falta, cria.

```
// src/router.ts
const { push } = historyMoves(
  from, trail.length);
if (push === 0)
  history.replaceState(
    { nav: 'cp', d: top }, '',
    `#/${trail[top]}`);
```

E um cuidado que o nosso não terá. Embaixo do Início, o MyKhaos deixa uma entrada de **guarda**:

```
// src/router.ts
if (st?.nav === 'exit') {
  trail = [ROOT];
  remember();
  askToLeave();
  return;
}
```

O primeiro voltar no Início cai na guarda, e aparece "Volte novamente para sair". Só o segundo sai. É o que evita fechar o app sem querer.

#### Vamos construir
No `src/navegar.ts`, troque os imports do topo e ponha esta parte logo antes de `useRota`:

```
// mini-khaos/src/navegar.ts
import {
  useEffect, useState,
} from 'react';
import {
  lerRota,
} from './rota.ts';
import {
  passos, RAIZ, trilhaDe,
} from './trilha.ts';
import type {
  CasaDe,
} from './trilha.ts';
```

```
// mini-khaos/src/navegar.ts
let casaDe: CasaDe =
  () => undefined;
let trilha = [RAIZ];
let depois:
  (() => void) | null = null;

const aqui = () =>
  location.hash
    .replace(/^#\/?/, '')
  || RAIZ;

const url =
  (t: string) => `#/${t}`;

const mudou = () =>
  dispatchEvent(
    new HashChangeEvent(
      'hashchange',
    ),
  );
```

São variáveis do arquivo, fora de qualquer componente: a trilha é uma só para o app todo. E o `mudou` existe porque `pushState` e `replaceState` trocam o endereço **em silêncio**. Nós mesmos damos o aviso, e o `useRota` continua sem saber de nada disso.

Agora quem escreve na pilha:

```
// mini-khaos/src/navegar.ts
function escrever(
  criar: number,
) {
  const topo = trilha.length - 1;
  if (!criar)
    history.replaceState(
      { d: topo }, '',
      url(trilha[topo]),
    );
  let d = topo - criar + 1;
  for (; d <= topo; d++)
    history.pushState(
      { d }, '', url(trilha[d]),
    );
  mudou();
}
```

E quem decide:

```
// mini-khaos/src/navegar.ts
export function ir(para: string) {
  const nova =
    trilhaDe(para, casaDe);
  const p = passos(
    trilha.length, nova.length,
  );
  trilha = nova;
  if (!p.voltar) {
    escrever(p.criar);
    return;
  }
  depois = () =>
    escrever(p.criar);
  history.go(-p.voltar);
}
```

Leia o fim com calma. Se é preciso descer, o app guarda em `depois` o que falta fazer, pede a descida e **sai**. Quem termina o serviço é a função que ouve o voltar:

```
// mini-khaos/src/navegar.ts
function aoVoltar(
  e: PopStateEvent,
) {
  if (depois) {
    const f = depois;
    depois = null;
    f();
    return;
  }
  const d: number =
    e.state?.d ?? trilha.length;
  const alvo =
    trilha[d] ?? aqui();
  trilha = [
    ...trilha.slice(0, d), alvo,
  ];
  history.replaceState(
    { d }, '', url(alvo),
  );
  mudou();
}
```

São dois casos. Havia serviço pendente: termina e pronto. Não havia: foi a **pessoa** que voltou, e a trilha é cortada no nível do bilhete. Sem bilhete, alguém digitou um endereço, e ele entra um nível acima.

Os links da página passam todos pelo mesmo caminho:

```
// mini-khaos/src/navegar.ts
function aoClicar(e: MouseEvent) {
  const alvo =
    e.target as Element;
  const a = alvo.closest(
    'a[href^="#/"]',
  );
  if (!a || e.ctrlKey
    || e.metaKey) return;
  e.preventDefault();
  const href =
    a.getAttribute('href')!;
  ir(href.slice(2));
}
```

Um ouvinte só, na página inteira. O `closest` sobe do ponto tocado até achar um link do app. Com Ctrl, o navegador segue normalmente e abre outra aba.

Falta ligar tudo e dar a seta ao app:

```
// mini-khaos/src/navegar.ts
export function comecar(
  casas: CasaDe,
) {
  casaDe = casas;
  trilha =
    trilhaDe(aqui(), casaDe);
  const topo = trilha.length - 1;
  if (history.state?.d !== topo) {
    history.replaceState(
      { d: 0 }, '', url(RAIZ),
    );
    escrever(topo);
  }
  addEventListener(
    'popstate', aoVoltar,
  );
  document.addEventListener(
    'click', aoClicar,
  );
}

export const voltar = () =>
  history.back();

export const temVolta = () =>
  trilha.length > 1;
```

É aqui que o link direto se resolve. Quem abre `#/gasto/a1` numa aba nova ganha, por baixo, o Início e Contas. Se o bilhete já bate com o nível, foi só um recarregar, e a pilha fica como está.

No `src/mapa.tsx`, no fim, a resposta sobre as casas:

```
// mini-khaos/src/mapa.tsx
export const casaDe =
  (id: string) =>
    telaDe(id).casa;
```

No `src/main.tsx`, importe os dois e chame antes de `createRoot`:

```
// mini-khaos/src/main.tsx
comecar(casaDe);
```

E na `src/telas/Gasto.tsx`, troque `history.back()` por `voltar()`, importado de `'../navegar.ts'`.

Repita o teste da aba nova: abra um gasto com o Ctrl apertado e exclua. Agora cai em Contas.

#### Cuidados
- O Chrome desconfia de site que cria entradas sozinho, e o botão voltar **pula** as que nasceram sem nenhum toque na tela. Se testar o link direto sem tocar em nada, um voltar pode sair do site. O `src/router.ts` tem um comentário sobre isso.
- Mexeu em navegação, teste no celular de verdade, e não só no computador.

#### Exercício
1. Passeie dez vezes entre Contas e Opções e aperte voltar. Quantos toques até o Início?
2. Troque o `trilha = nova` de lugar, para o fim de `ir`. Toque duas vezes bem rápido na casa, estando num gasto. O que pode dar errado?
3. No Console do **F12**, digite `history.state` em cada tela. O que o bilhete diz?

> Dica: no Chrome, segure o botão voltar com o mouse. Ele mostra a pilha inteira, e dá para ver se ela é igual à trilha.

#### Perguntas
- Qual a diferença entre pushState e replaceState? | Um cria uma entrada nova; o outro troca a atual
- O que o evento popstate entrega? | O bilhete da entrada onde o navegador parou
- Por que existe a variável depois? | Porque history.go não é na hora, e o resto precisa esperar

#### Questionário
1. O app chamou pushState e a tela não mudou. O que faltou?
- [ ] Recarregar a página depois de criar a entrada
- [x] Avisar, porque ele troca o endereço em silêncio
- [ ] Pôr um bilhete na entrada
> O hashchange não dispara sozinho nesse caso. Quem escreve avisa.
2. A pessoa abriu um gasto por um link, numa aba nova. O que comecar faz?
- [ ] Manda a pessoa para o Início
- [ ] Mostra o gasto e desliga a seta
- [x] Cria por baixo as entradas do Início e de Contas
> Assim o voltar sobe um nível, como em qualquer outro caminho.
3. Como o app sabe em que nível a pessoa parou ao voltar?
- [x] Pelo bilhete da entrada
- [ ] Contando quantas vezes o botão foi apertado
- [ ] Comparando a tela nova com a última que ficou guardada no aparelho
> Cada entrada foi criada com o seu nível dentro.

### Tópico: O voltar fecha a janela
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/API/Window/popstate_event, https://pt-br.react.dev/learn/referencing-values-with-refs, https://pt-br.react.dev/learn/synchronizing-with-effects

#### Ficha do bloco
- **É:** tela e navegação juntas.
- **Mora em:** `src/ui.tsx` (`useBackToClose`).
- **Liga com:** toda janela, menu e pergunta do app.

#### Explicação
Abra **Novo gasto** e aperte o voltar. A tela de trás mudou e a janela ficou. Para quem usa celular isso é um defeito grave: ali o voltar sempre quis dizer "fecha isto".

O truque é dar à janela uma **entrada só dela** na pilha:

1. A janela abre e cria uma entrada, com o mesmo endereço.
2. Voltar tira essa entrada, e o app entende: feche a janela de cima.
3. Se a pessoa fechou pelo X, a entrada **sobrou**, e o app precisa tirá-la.

O passo 3 é o traiçoeiro. Tirar a entrada é apertar o voltar por código, o que dispara o aviso de voltar. Sem um cuidado, o app pensaria que foi a pessoa e fecharia também a janela de baixo. A solução é um contador: "o próximo aviso é meu, ignore".

#### Exemplo
O lado que abre:

```
// src/ui.tsx
else history.pushState(
  { overlay: entry.id }, '');
overlays.push(entry);
```

E o lado que ouve:

```
// src/ui.tsx
if (ignorePops > 0) {
  ignorePops--;
  return;
}
const top =
  overlays[overlays.length - 1];
if (top) {
  top.closedByBack = true;
  top.close();
  return;
}
```

`overlays` é uma **lista** porque há janela sobre janela. O voltar fecha só a de cima.

#### Vamos construir
No `src/navegar.ts`, acrescente `useRef` ao import do React. Depois, antes de `aoVoltar`:

```
// mini-khaos/src/navegar.ts
interface Aberta {
  fechar: () => void;
  peloVoltar: boolean;
}

const janelas: Aberta[] = [];
let ignorar = 0;
```

No começo de `aoVoltar`, antes de tudo, os dois casos novos:

```
// mini-khaos/src/navegar.ts
  if (ignorar > 0) {
    ignorar--;
    return;
  }
  const cima = janelas.at(-1);
  if (cima) {
    cima.peloVoltar = true;
    cima.fechar();
    return;
  }
```

E o gancho, no fim do arquivo:

```
// mini-khaos/src/navegar.ts
export function useVoltarFecha(
  fechar: () => void,
) {
  const ref = useRef(fechar);
  useEffect(() => {
    ref.current = fechar;
  });

  useEffect(() => {
    const eu: Aberta = {
      fechar: () =>
        ref.current(),
      peloVoltar: false,
    };
    const t = setTimeout(() => {
      history.pushState(
        { ...history.state,
          janela: true }, '',
      );
      janelas.push(eu);
    });

    return () => {
      clearTimeout(t);
      const i =
        janelas.indexOf(eu);
      if (i < 0) return;
      janelas.splice(i, 1);
      if (eu.peloVoltar) return;
      ignorar++;
      history.back();
    };
  }, []);
}
```

O `useRef` é uma **gaveta**: guarda um valor sem redesenhar a tela. Aqui guarda sempre a versão mais nova de `fechar`, enquanto o efeito de baixo roda uma vez só, ao abrir. A limpeza dele roda ao fechar, e é ali que a entrada sobrando é retirada.

E por que o `setTimeout`, sem tempo nenhum? Por causa do `StrictMode`. No `npm run dev`, ele monta cada peça, desmonta e monta de novo, tudo no mesmo instante, para revelar limpeza malfeita. Sem a espera, a janela criaria uma entrada, pediria para voltar e criaria outra, e o navegador se perderia. Com ela, a montagem de ensaio vai embora antes de mexer na pilha. O MyKhaos se protege de outro jeito: cada entrada leva o crachá da janela, e ele só volta se o crachá bater.

Na `src/Janela.tsx`, uma linha no começo do componente, com o import, e **todas** as janelas do app aprendem:

```
// mini-khaos/src/Janela.tsx
  useVoltarFecha(fechar);
```

Sobrou um encontro perigoso. Na pergunta "Excluir Luz?", o sim fecha a janela, e a janela pede um voltar, que **não é na hora**. Se quem perguntou abrir outra tela nesse meio-tempo, a entrada nova nasce no meio do voltar, e uma atrapalha a outra. O certo é responder só depois de **a pilha assentar**:

```
// mini-khaos/src/navegar.ts
export function assentar(
  f: () => void,
) {
  setTimeout(() => {
    if (ignorar > 0) assentar(f);
    else f();
  }, 10);
}
```

A função olha de novo a cada 10 milésimos de segundo e, quando não há mais nada a ignorar, segue. Em `src/perguntas.tsx`, a resposta passa por ela:

```
// mini-khaos/src/perguntas.tsx
    setP(null);
    assentar(() =>
      p.responder(sim),
    );
```

O MyKhaos tem a mesma espera, com o nome de `settled`, e com um limite de meio segundo para nunca ficar preso.

Teste os três jeitos de fechar, voltar, X e Esc, e depois aperte voltar mais uma vez. Ele precisa subir um nível, sem toque perdido.

#### Exercício
1. Comente as duas últimas linhas da limpeza, `ignorar++` e `history.back()`. Em Contas, abra e feche uma janela pelo X três vezes. Quantos voltares até o Início?
2. O menu ⋮ também deveria fechar no voltar. Ponha `useVoltarFecha(fechar)` no componente `Lista` do `src/Menu.tsx`. Um item do menu que abre outra tela ou outra janela vai precisar de `assentar`: por quê?
3. No MyKhaos, abra uma despesa, toque em excluir e, na pergunta, aperte voltar. Quantas janelas fecharam?

> Dica: ao testar qualquer janela nova, feche dos três jeitos e aperte voltar uma vez a mais. A maioria dos defeitos de navegação aparece nesse toque extra.

#### Perguntas
- Como o voltar passa a fechar a janela? | Ela cria uma entrada só dela na pilha ao abrir
- Para que serve o contador ignorar? | Para o app não confundir o voltar dele com o da pessoa
- Por que janelas é uma lista? | Porque pode haver uma janela sobre a outra

#### Questionário
1. A pessoa fechou a janela pelo X. O que o app precisa fazer com a pilha?
- [ ] Nada, porque a janela já sumiu
- [ ] Criar uma entrada nova, para o voltar não se perder
- [x] Tirar a entrada da janela
> Ela sobrou. Sem tirar, o próximo voltar pareceria não fazer nada.
2. O que é um useRef?
- [x] Uma gaveta que guarda um valor sem redesenhar
- [ ] Um estado que redesenha a tela mais depressa
- [ ] Um link entre dois componentes
> Mudar o que está nela não provoca desenho novo.
3. Por que a pergunta espera antes de responder?
- [ ] Para dar tempo de a animação da janela terminar
- [x] Para o voltar da janela terminar antes
- [ ] Para a pessoa poder mudar de ideia
> O voltar não é na hora. O próximo passo só começa com a pilha no lugar.

### Tópico: O endereço que pede uma ação
Fontes: https://pt-br.react.dev/reference/react/useEffect, https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/shortcuts

#### Ficha do bloco
- **É:** navegação que termina em ação.
- **Mora em:** `src/router.ts` (`useSubAction` e `cleanAddress`).
- **Liga com:** o botão +, os avisos e os atalhos do ícone no celular.

#### Explicação
Segure o dedo no ícone do MyKhaos, na tela do celular. Aparece **Gasto**, e tocar ali abre o app já com o formulário de despesa.

Como um ícone fora do app manda abrir uma janela lá dentro? Ele não manda. Ele abre um **endereço**: `#/financas/nova`. A tela de Finanças lê o resto, `nova`, entende como um pedido e abre a janela.

É uma ideia que rende muito. O aviso do sino, o botão + e o atalho do celular não conhecem o código de Finanças. Conhecem um texto.

Só falta um cuidado. Depois de atender, é preciso **limpar o endereço**. Senão, quem fechar a janela e recarregar a página vai ver o formulário abrir de novo, sozinho.

#### Exemplo
O atalho, no arquivo que descreve o app para o celular:

```
// public/manifest.webmanifest
{ "name": "Gasto",
  "short_name": "Gasto",
  "url": "./#/financas/nova",
```

E quem atende, em quatro linhas:

```
// src/router.ts
const fn = actions[route.sub];
if (!fn) return;
fn();
cleanAddress(base);
```

O `actions` é uma tabela: de um lado a palavra, do outro o que fazer. Finanças tem oito delas.

#### Vamos construir
No fim de `src/navegar.ts`:

```
// mini-khaos/src/navegar.ts
function limpar() {
  const { tela } = agora();
  trilha = [
    ...trilha.slice(0, -1), tela,
  ];
  history.replaceState(
    history.state, '', url(tela),
  );
  mudou();
}

export function useAcao(
  sub: string,
  acoes: Record<
    string, () => void
  >,
) {
  useEffect(() => {
    const fazer = acoes[sub];
    if (!fazer) return;
    fazer();
    limpar();
  }, [sub]);
}
```

O `replaceState` troca o endereço sem criar entrada: a ação não vira um passo na trilha.

O + do mini-khaos existe em todas as telas, então quem atende é a moldura. No `src/App.tsx`, depois do estado `novo`:

```
// mini-khaos/src/App.tsx
  useAcao(rota.sub, {
    novo: () => setNovo(true),
  });
```

Digite `#/contas/novo` na barra de endereço. A janela abre, e o endereço volta a ser `#/contas`.

E um uso de verdade. Uma lista vazia pode oferecer o próximo passo. Em `src/telas/Contas.tsx`, troque o recado:

```
// mini-khaos/src/telas/Contas.tsx
            <Vazio>
              Nada por aqui.{' '}
              <a
                href={
                  '#/contas/novo'
                }
              >
                Guardar um
              </a>
            </Vazio>
```

```
/* mini-khaos/src/estilo.css */
.vazio a {
  color: var(--verde);
  font-weight: 600;
}
```

A tela Contas não sabe que existe um componente `Novo`. Ela sabe um endereço.

#### Cuidados
- O endereço abre o formulário, mas nunca **grava** sozinho. Um link que gravasse sem perguntar poderia ser usado por outra pessoa para mexer nos seus dados.

#### Exercício
1. Tire a linha `limpar()`. Abra pelo endereço, feche a janela e recarregue. O que incomoda?
2. Acrescente a palavra `backup`, que leva a Opções. Que função você chama ali dentro?
3. No GitHub, em `src/modules/financas/Financas.tsx`, procure `useSubAction`. Leia as palavras da tabela e experimente duas no endereço do app.

> Dica: ao pedir um botão novo que abre algo de outro módulo, pergunte se já há um endereço para isso. Quase sempre há, e o pedido fica pequeno.

#### Perguntas
- Como o atalho do celular abre o formulário de despesa? | Abrindo um endereço que a tela entende como pedido
- Por que limpar o endereço depois da ação? | Para ela não se repetir ao recarregar
- O que o botão que abre a ação precisa conhecer? | Só o endereço, e nada do código da outra tela

#### Questionário
1. O sino avisa que uma conta vence hoje, e tocar nele abre a conta. O que o sino precisa saber?
- [x] O endereço dela
- [ ] O componente da tela de Contas, para desenhá-lo
- [ ] A posição da conta na lista
> A tela do outro lado lê o endereço e faz o resto.
2. Por que limpar usa replaceState, e não pushState?
- [ ] Porque é mais rápido
- [ ] Porque pushState não aceita endereço sem ação
- [x] Para a ação não virar um nível a mais no voltar
> Com uma entrada nova, voltar levaria de novo ao pedido.
3. Qual destes endereços seria uma má ideia?
- [ ] Um que abre a tela de Opções
- [x] Um que apaga o gasto sem perguntar
- [ ] Um que abre o formulário já com o nome preenchido
> Link pode vir de qualquer lugar. Ele abre e mostra; quem confirma é a pessoa.

### Tópico: A barra que acompanha
Fontes: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current, https://web.dev/learn/design

#### Ficha do bloco
- **É:** regra pequena, usada pela moldura.
- **Mora em:** `src/moduleBar.ts`.
- **Liga com:** a barra de baixo, a rota e a lista de telas.

#### Explicação
A barra tem dois trabalhos: **levar** a um lugar e **dizer** onde você está. O segundo é esquecido com facilidade. Abra um gasto no mini-khaos e olhe para baixo: nada está aceso. A pessoa está dentro de Contas, e a barra finge que não sabe.

No MyKhaos, a barra vai além. Ela **muda com o módulo**:

- no **Início**, os três espaços são os seus módulos favoritos;
- **dentro de Finanças**, viram Controle, Finanças e Contas.

O do meio é sempre a **casa** do módulo. Assim as ferramentas de um módulo ficam a um toque, e a barra continua com três espaços, por mais que o app cresça.

Tudo isso é decidido por uma tabela e duas perguntas: de que módulo é esta tela? Qual dos três lugares corresponde a ela?

#### Exemplo
Os três espaços de Finanças:

```
// src/moduleBar.ts
{ id: 'controle',
  label: 'Controle',
  icon: 'gauge', to: 'controle',
  section: 'controle' },
{ id: 'financas',
  label: 'Finanças',
  icon: 'wallet', to: 'financas',
  section: 'financas' },
```

E a primeira pergunta, que acha a barra de uma tela:

```
// src/moduleBar.ts
return MODULE_BARS.find((b) =>
  b.sections.includes(section),
) ?? null;
```

Se nenhum módulo tem aquela tela, a resposta é `null`, e a barra mostra os favoritos.

#### Vamos construir
No mini-khaos basta acender o lugar certo. A regra é de uma linha: acende a **casa** da tela ou, se ela não tem, a própria tela. No fim de `src/trilha.ts`:

```
// mini-khaos/src/trilha.ts
export const acesa = (
  tela: string,
  casaDe: CasaDe,
) => casaDe(tela) ?? tela;
```

O teste, em `src/trilha.test.ts`, com `acesa` no import:

```
// mini-khaos/src/trilha.test.ts
test('gasto acende contas',
  () => {
    assert.equal(
      acesa('gasto', casaDe),
      'contas',
    );
    assert.equal(
      acesa('opcoes', casaDe),
      'opcoes',
    );
  });
```

E no `src/App.tsx`, a barra recebe a resposta. Importe `acesa` e `casaDe`:

```
// mini-khaos/src/App.tsx
      <Barra
        tela={acesa(id, casaDe)}
```

Abra um gasto: Contas está aceso. Toque em Contas, e você **sobe** para a lista. Isso veio de graça: a trilha de Contas é mais curta, e a nossa navegação desce a pilha em vez de empilhar.

O `aria-current="page"`, que a barra já tinha, conta a mesma coisa a quem usa leitor de tela: "página atual".

#### Exercício
1. Dê uma casa à tela `Sobre`, se você a criou: `opcoes`. Mudou o quê na barra e no voltar?
2. No papel, monte a barra de um módulo de **leituras** no jeito do MyKhaos: ferramenta, casa, ferramenta. O que ficou de fora, e onde essa coisa vai morar?
3. No MyKhaos, entre em Finanças e toque de novo no lugar do meio. O que aparece?

> Dica: antes de pedir um lugar na barra, conte quantas vezes por semana você usaria. A barra é para o de todo dia; o resto cabe na gaveta ou no ⋮.

#### Perguntas
- Quais são os dois trabalhos da barra? | Levar a um lugar e mostrar onde você está
- O que fica no espaço do meio, dentro de um módulo? | A casa do módulo
- Que lugar acende quando a tela é um gasto? | O da casa dela, Contas

#### Questionário
1. O MyKhaos tem dezenas de telas e só três espaços na barra. Como cabe?
- [ ] A barra rola para o lado
- [x] Os espaços mudam conforme o módulo
- [ ] Os ícones diminuem aos poucos
> Cada módulo tem as suas ferramentas, e só elas aparecem quando você está nele.
2. Para que serve o aria-current?
- [ ] Para mudar a cor do ícone aceso
- [ ] Para o navegador guardar a última página
- [x] Para o leitor de tela dizer qual é a página atual
> A cor avisa quem vê. O atributo avisa quem ouve.
3. O que acesa('inicio', casaDe) devolve?
- [x] inicio
- [ ] contas
- [ ] Nada, porque o Início fica fora da trilha
> O Início não tem casa, então vale a própria tela.

### Tópico: Voltar para onde você estava
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/API/Window/sessionStorage, https://pt-br.react.dev/learn/preserving-and-resetting-state, https://pt-br.react.dev/learn/reusing-logic-with-custom-hooks

#### Ficha do bloco
- **É:** memória curta: dura enquanto o app está aberto.
- **Mora em:** `src/router.ts` (`remember`) e `src/navStack.ts` (`noteScreen`).
- **Liga com:** a barra e a troca de módulo.

#### Explicação
Escolha março em Contas, vá ao Início e volte. A tela voltou para o mês de hoje. O motivo você já sabe: `useState` vive enquanto o componente está na tela. Saiu, esqueceu.

Então vamos guardar o mês nos dados? Calma. Nem tudo o que o app lembra merece ir para o armário. Há **três memórias**, e escolher certo evita comportamento esquisito:

- **Estado**, o `useState`: some ao sair da tela. Serve para janela aberta e texto sendo digitado.
- **Sessão**, o `sessionStorage`: some ao fechar a aba. Serve para "onde eu estava".
- **Dados**, o armário: fica para sempre e entra no backup. Serve para o que é seu: gastos, tema.

O mês é da segunda. Durante o uso, você quer continuar em março. Mas abrir o app daqui a duas semanas e cair em março seria um defeito.

#### Exemplo
O MyKhaos lembra a **última tela de cada módulo**. Se você estava em Orçamento, foi ao Diário e tocou em Finanças, ele volta ao Orçamento:

```
// src/router.ts
sessionStorage.setItem(
  SEEN_KEY,
  JSON.stringify(seen));
sessionStorage.setItem(
  KEY, JSON.stringify(trail));
```

São dois textos: as telas vistas e a trilha, para recarregar a página sem perder o caminho. E a resposta final da regra:

```
// src/navStack.ts
return last[k] ?? t;
```

"A última tela deste módulo ou, se não houver, a que foi pedida."

#### Vamos construir
Um gancho que se usa como o `useState`, mas com memória de sessão. Crie `src/lembrar.ts`:

```
// mini-khaos/src/lembrar.ts
import {
  useEffect, useState,
} from 'react';

export function useLembrar(
  chave: string,
  inicial: string,
) {
  const par = useState(() =>
    sessionStorage
      .getItem(chave)
    ?? inicial,
  );
  const [valor] = par;

  useEffect(() => {
    sessionStorage.setItem(
      chave, valor,
    );
  }, [chave, valor]);

  return par;
}
```

Ele devolve o par inteiro, valor e função, na mesma ordem do `useState`. Por isso, em `src/telas/Contas.tsx`, a troca é mínima:

```
// mini-khaos/src/telas/Contas.tsx
  const [mes, setMes] =
    useLembrar(
      'mes', mesDe(hoje()),
    );
```

Escolha outro mês, passeie e volte. Depois recarregue: continua lá. Feche a aba, abra de novo: mês de hoje.

#### Cuidados
- O `sessionStorage` só guarda **texto**, e é pequeno. Lista e objeto passam por `JSON.stringify`, como fez o MyKhaos.
- Em algumas janelas anônimas ele pode falhar. No MyKhaos, o código que o usa fica dentro de um `try`: sem memória, o app só deixa de lembrar.

#### Exercício
1. A aba escolhida, Contas ou Grupos, também se perde ao sair. Ela merece ser lembrada? Decida e, se sim, use o gancho.
2. Em qual das três memórias você poria: a busca digitada, a moeda preferida, o filtro Pagos?
3. No **F12**, aba **Aplicativo**, abra o armazenamento de sessão do MyKhaos e passeie pelo app. O que muda ali?

> Dica: ao pedir "quero que o app lembre", diga por quanto tempo: até eu sair da tela, até eu fechar o app ou para sempre. São três construções diferentes.

#### Perguntas
- Quanto dura o que está no sessionStorage? | Até a aba ser fechada
- Por que o mês escolhido não vai para os dados? | Porque dias depois a pessoa espera ver o mês de hoje
- O que o MyKhaos lembra de cada módulo? | A última tela aberta

#### Questionário
1. O texto de um formulário aberto pela metade. Em que memória ele costuma ficar?
- [ ] Na sessão, para não se perder
- [ ] Nos dados, junto com os gastos já guardados no aparelho
- [x] No estado
> Só vira dado quando a pessoa guarda.
2. A pessoa escolheu março, fechou o app e abriu no dia seguinte. O que o mini-khaos mostra?
- [ ] Março, porque foi a última escolha dela
- [x] O mês de hoje
- [ ] O primeiro mês que tiver alguma conta em aberto
> A sessão acabou com a aba, e vale o valor inicial.
3. Por que useLembrar devolve um par, como o useState?
- [x] Para trocar um pelo outro sem mexer no resto da tela
- [ ] Porque o React exige duas coisas de um gancho
- [ ] Porque um valor é o antigo e o outro é o novo
> Quem usa nem percebe a diferença. Só a primeira linha muda.

### Tópico: A tela avisa, o topo mostra
Fontes: https://pt-br.react.dev/reference/react/useSyncExternalStore, https://developer.mozilla.org/pt-BR/docs/Web/CSS/Reference/Properties/position

#### Ficha do bloco
- **É:** tela, com uma pequena loja no meio.
- **Mora em:** `src/pageTitle.ts` e a barra de cima no `src/App.tsx`.
- **Liga com:** todas as telas de dentro e a seta de voltar.

#### Explicação
Com telas dentro de telas, a pessoa precisa de três respostas no alto: **onde estou**, **de onde isto faz parte** e **como volto**. No MyKhaos, o topo responde assim:

`‹ Finanças / Orçamento`

No máximo dois níveis, e o de cima é tocável.

Há um problema de construção aqui. A barra de cima mora na moldura, mas quem sabe o nome do gasto é a **tela**. No React, os pedidos descem de pai para filho, e aqui o recado precisa **subir**.

A solução é um mural entre os dois. A tela escreve o nome no mural; o topo, que está de olho, redesenha. Ao sair, a tela apaga o que escreveu.

#### Exemplo
O mural do MyKhaos é uma variável fora dos componentes e uma lista de quem quer ser avisado. A tela escreve assim:

```
// src/pageTitle.ts
useEffect(() => {
  current = title || null;
  emit();
  return () => {
    if (current ===
        (title || null)) {
      current = null;
      emit();
    }
  };
}, [title]);
```

O `if` da limpeza é um seguro. A tela que sai só apaga o nome se ele ainda for o **dela**. Se outra já escreveu por cima, o recado novo fica.

O `useSyncExternalStore` é a peça do React que lê algo de fora dele e redesenha quando muda.

#### Vamos construir
Crie `src/titulo.ts`:

```
// mini-khaos/src/titulo.ts
import {
  useEffect,
  useSyncExternalStore,
} from 'react';

let atual = '';
const ouvintes =
  new Set<() => void>();

function dizer(t: string) {
  atual = t;
  ouvintes.forEach((f) => f());
}

export function useDizTitulo(
  t: string,
) {
  useEffect(() => {
    dizer(t);
    return () => {
      if (atual === t) dizer('');
    };
  }, [t]);
}

function ouvir(f: () => void) {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}

export const useTitulo = () =>
  useSyncExternalStore(
    ouvir, () => atual,
  );
```

E a barra de cima, em `src/Topo.tsx`:

```
// mini-khaos/src/Topo.tsx
import {
  BotaoIcone,
} from './Icone.tsx';
import {
  telaDe,
} from './mapa.tsx';
import {
  temVolta, voltar,
} from './navegar.ts';
import {
  useTitulo,
} from './titulo.ts';

export function Topo(
  { tela }: { tela: string },
) {
  const titulo = useTitulo();
  const { nome, casa } =
    telaDe(tela);

  return (
    <header className="de-cima">
      {temVolta() && (
        <BotaoIcone
          nome="esq"
          fala="Voltar"
          onClick={voltar}
        />
      )}
      {casa && (
        <a href={`#/${casa}`}>
          {telaDe(casa).nome} /
        </a>
      )}
      <h1>{titulo || nome}</h1>
    </header>
  );
}
```

Se a tela não disse nada, vale o nome da lista. A maioria nem precisa falar.

No `src/App.tsx`, o topo é a primeira coisa do `main`:

```
// mini-khaos/src/App.tsx
      <main>
        <Topo tela={id} />
```

Na `src/telas/Gasto.tsx`, o aviso entra **antes** do `if (!g)`, porque ganchos precisam ser chamados sempre, na mesma ordem:

```
// mini-khaos/src/telas/Gasto.tsx
  useDizTitulo(
    g?.nome ?? 'Gasto',
  );
```

E o cartão perde o `titulo`. O nome já está no topo, e o MyKhaos tem uma regra para isso: **cada coisa aparece em um lugar só**.

```
// mini-khaos/src/telas/Gasto.tsx
    <Cartao>
```

O estilo. O topo gruda no alto, e a cabeça do mês, que grudava ali, passa a grudar logo abaixo:

```
/* mini-khaos/src/estilo.css */
.de-cima {
  position: sticky;
  top: 0;
  z-index: 31;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 56px;
  background: var(--fundo);
}

.de-cima a {
  flex: none;
  color: var(--fraco);
}

.de-cima h1 {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 1.15rem;
}

.cabeca {
  top: 56px;
}
```

Abra um gasto: `‹ Contas / Luz`. Toque na seta, e a pilha desce. Toque em Contas, e o resultado é o mesmo, porque os dois caminhos usam a trilha.

#### Exercício
1. Tire o `if` da limpeza, deixando só `dizer('')`. Navegue bastante. Deu para notar diferença? Pense por que o MyKhaos mantém o seguro mesmo assim.
2. Ponha o nome da tela também na aba do navegador: no `Topo`, um `useEffect` que escreve em `document.title`.
3. No MyKhaos, abra três telas de dentro. Alguma mostra mais de dois níveis no topo do celular? E no computador?

> Dica: numa tela nova, escreva o topo antes de desenhar o resto. Se não couber em Nível de cima / Tela, a tela está funda demais.

#### Perguntas
- Por que a tela não entrega o título direto ao topo? | Porque no React os pedidos descem, e o topo está na moldura
- O que useSyncExternalStore faz? | Lê algo de fora do React e redesenha quando muda
- Quantos níveis o topo do MyKhaos mostra no celular? | No máximo dois

#### Questionário
1. Por que useDizTitulo fica antes do if que devolve cedo?
- [ ] Porque o título precisa aparecer antes do conteúdo
- [x] Porque ganchos são chamados sempre, na mesma ordem
- [ ] Porque depois do if a variável g deixa de existir na tela
> O React reconhece cada gancho pela ordem da chamada. Pular um embaralha todos.
2. A tela Opções não chama useDizTitulo. O que o topo mostra nela?
- [x] Opções, o nome que está na lista
- [ ] Nada, só a seta
- [ ] O título da última tela que avisou
> Sem recado, vale o nome da ficha da tela.
3. O nome do gasto aparecia no topo e no cartão. Por que tirar um?
- [ ] Porque dois títulos iguais confundem o endereço da página
- [ ] Porque cartão não aceita título
- [x] Porque cada coisa aparece em um lugar só
> Repetir gasta espaço e faz a pessoa ler duas vezes a mesma palavra.

### Tópico: Uma tela que quebra não derruba o app
Fontes: https://pt-br.react.dev/reference/react/Component, https://pt-br.react.dev/learn/preserving-and-resetting-state

#### Ficha do bloco
- **É:** proteção, entre a moldura e as telas.
- **Mora em:** `src/ErrorScreen.tsx` (`ErrorBoundary`).
- **Liga com:** todas as telas, sem que elas saibam.

#### Explicação
Quando um componente dá erro ao desenhar, o React faz algo drástico: **apaga a página inteira**. Faz sentido, porque meia tela com números errados seria pior. Mas para quem usa, o app virou um vazio, sem barra e sem saída.

A **rede** resolve isso. É um componente que fica em volta de outros. Se algo lá dentro quebra ao desenhar, ela mostra outra coisa no lugar, e o que está **fora** dela continua de pé.

Onde pôr a rede é uma decisão de projeto. O MyKhaos tem duas:

- uma em volta do **app inteiro**, para o caso de nada abrir;
- uma em volta **da tela**, por dentro da moldura. A barra continua funcionando, e a pessoa vai para outro lugar.

#### Exemplo
A segunda, no lugar onde a tela é desenhada:

```
// src/App.tsx
<ErrorBoundary scope="tela"
  resetKey={
    `${section.path}:${route.n}`}>
```

O `resetKey` faz a rede **esquecer** o erro quando a pessoa troca de tela. Sem ele, uma quebra em Relatórios deixaria todas as outras com a mensagem de erro.

E o recado dela é escolhido com cuidado: "Esta tela não conseguiu abrir. Seus dados continuam guardados; as outras telas funcionam normalmente." Num app em que os dados só existem no aparelho, a primeira pergunta de quem vê um erro é: "perdi tudo?".

#### Vamos construir
A rede é o único componente do mini-khaos escrito como **classe**, um jeito mais antigo. O React ainda não oferece essa capacidade em função. Crie `src/Rede.tsx`:

```
// mini-khaos/src/Rede.tsx
import {
  Component,
} from 'react';
import type {
  ReactNode,
} from 'react';
import {
  Vazio,
} from './pecas.tsx';

interface Props {
  children: ReactNode;
}

interface Estado {
  erro: boolean;
}

export class Rede
  extends Component<
    Props, Estado
  > {
  state: Estado = {
    erro: false,
  };

  static
  getDerivedStateFromError() {
    return { erro: true };
  }

  render() {
    if (!this.state.erro)
      return this.props.children;
    return (
      <Vazio>
        Esta tela não abriu. Seus
        dados continuam guardados.
      </Vazio>
    );
  }
}
```

O nome comprido, `getDerivedStateFromError`, é combinado com o React: é a função que ele chama quando algo quebra ali dentro. A resposta vira o novo estado.

No `src/App.tsx`, a rede abraça a tela, e **só** ela:

```
// mini-khaos/src/App.tsx
        <Rede key={id}>
          <View sub={rota.sub} />
        </Rede>
```

Para esquecer o erro na troca de tela, usamos um recurso do React. Quando a `key` muda, ele joga o componente fora e cria outro, novo em folha.

Agora quebre de propósito. Na primeira linha de `Opcoes`, ponha:

```
throw new Error('teste');
```

Abra Opções. O recado aparece, e a barra leva de volta a Contas. No Console do F12, o erro continua escrito em vermelho, com o arquivo e a linha. Depois apague o `throw`.

#### Cuidados
- A rede pega erro ao **desenhar**. Erro dentro de um toque ou de uma espera, como a leitura de um arquivo, não passa por ela: ali se usa `try` e um aviso.
- Não esconda o erro. O MyKhaos escreve os detalhes no Console, e é de lá que vem o conserto.

#### Exercício
1. Passe a rede para fora, em volta de tudo no `App`, e quebre Opções de novo. O que se perdeu?
2. O recado deveria ter um botão. Qual ação ajuda mais quem está ali? Compare com a tela de erro do MyKhaos, em `src/ErrorScreen.tsx`.
3. Abra um backup com o arquivo estragado, um texto qualquer com final `.json`. A rede apareceu? Por quê?

> Dica: ao receber uma tela de erro, abra o F12, vá ao Console e copie a primeira linha vermelha. Ela costuma dizer o arquivo e a linha.

#### Perguntas
- O que o React faz quando um componente quebra ao desenhar? | Apaga a página inteira, se não houver uma rede
- Por que a rede fica por dentro da moldura? | Para a barra continuar funcionando
- Que erro a rede não pega? | O de um toque ou de uma espera, fora do desenho

#### Questionário
1. Relatórios quebrou, e a rede mostrou o recado. A pessoa vai para Contas. O que faz o recado sumir?
- [ ] Um relógio, depois de cinco segundos
- [ ] O próprio erro, que o React conserta quando a tela sai de vista
- [x] A troca do resetKey
> Mudou a tela, a rede esquece o erro e tenta desenhar de novo.
2. Por que o recado fala dos dados?
- [x] Porque é o primeiro medo de quem vê um erro
- [ ] Porque a rede os conserta
- [ ] Porque é preciso fazer um backup
> O erro foi ao desenhar. O armário nem foi tocado, e a pessoa precisa saber disso.
3. O botão Guardar deu erro ao ser tocado. A rede aparece?
- [ ] Sim, ela pega qualquer erro do app
- [x] Não
- [ ] Só no computador, onde o Console está aberto
> Ela cuida do desenho. O que acontece no toque pede try.

### Tópico: Carregar só quando abrir
Fontes: https://pt-br.react.dev/reference/react/lazy, https://pt-br.react.dev/reference/react/Suspense, https://web.dev/articles/reduce-javascript-payloads-with-code-splitting, https://vite.dev/guide/features

#### Ficha do bloco
- **É:** montagem, decidida dentro do código.
- **Mora em:** `src/App.tsx` (a função `tela`).
- **Liga com:** a lista de telas e o tempo de abertura.

#### Explicação
O `npm run build` junta tudo num arquivo de JavaScript. Quem abre o app só para anotar um gasto baixa também a Jornada, com todos os desenhos, e os Estudos, com o editor inteiro.

A saída é **dividir**: a tela pesada vira um arquivo à parte, e o navegador só o busca quando alguém abre aquela tela.

No código, a diferença está na forma do `import`. O do topo do arquivo quer dizer "preciso disto já". O `import()` com parênteses, no meio do código, quer dizer "busque quando eu pedir", e devolve uma **promessa**.

O preço é a espera: na primeira vez, a tela demora um instante. Por isso não se divide tudo. O MyKhaos separa só o que é pesado **e** não é do dia a dia.

#### Exemplo
As telas que ficam à parte passam por uma função:

```
// src/App.tsx
const Estudos = tela(
  () => import(
    './modules/estudos/Estudos'),
  'Estudos');
```

E dentro dela há um cuidado com o mundo real:

```
// src/App.tsx
const m = await load().catch(
  () => new Promise((r) =>
    setTimeout(r, 800),
  ).then(load));
```

Se a busca falhar, porque a internet oscilou no elevador, ele espera 800 milésimos de segundo e tenta **mais uma vez**. Só na segunda falha a rede da aula passada aparece.

#### Vamos construir
Opções é a nossa candidata: pouca gente abre todo dia. No `src/mapa.tsx`, apague o import normal de `Opcoes`, acrescente `import { lazy } from 'react';` e, depois dos imports:

```
// mini-khaos/src/mapa.tsx
const Opcoes = lazy(() =>
  import('./telas/Opcoes.tsx')
    .then((m) => ({
      default: m.Opcoes,
    })),
);
```

O `lazy` espera um arquivo com `export default`, e o nosso exporta pelo nome. O `then` faz a ponte entre os dois.

Enquanto o arquivo não chega, o que aparece? Quem responde é o `Suspense`. No `src/App.tsx`, importe-o do React e ponha **dentro** da rede:

```
// mini-khaos/src/App.tsx
        <Rede key={id}>
          <Suspense
            fallback={
              <Vazio>
                Abrindo…
              </Vazio>
            }
          >
            <View
              sub={rota.sub}
            />
          </Suspense>
        </Rede>
```

A ordem importa: se a busca falhar, o erro sobe do `Suspense` para a rede.

Rode `npm run build` e olhe a lista de arquivos. Onde havia um `.js`, agora há dois. Depois rode `npm run preview`, abra a aba **Rede** do F12 e toque em Opções: o segundo é pedido naquele momento.

#### Cuidados
- Arquivo que não foi baixado não abre **sem internet**. O MyKhaos resolve guardando todos eles no aparelho, em silêncio, depois da abertura. É assunto da parte 3.
- Dividir algo pequeno, como Opções aqui, é só treino. A tela tem 1 KB, e o ajudante que busca o arquivo pesa quase o mesmo: a abertura não fica menor. O ganho aparece quando a tela é pesada.

#### Exercício
1. Compare os tamanhos no `npm run build`, com e sem a divisão. O arquivo principal diminuiu? A partir de que tamanho de tela valeria a pena?
2. Na aba Rede, escolha uma conexão lenta e abra Opções pela primeira vez. O "Abrindo…" ajuda ou atrapalha?
3. No GitHub, veja em `src/App.tsx` quais telas usam `tela(...)`. Por que Finanças não está entre elas?

> Dica: antes de pedir que o app abra mais rápido, meça. O build mostra o peso de cada arquivo, e quase sempre um só é o culpado.

#### Perguntas
- Qual a diferença entre import e import()? | O primeiro carrega já; o segundo, só quando é chamado
- O que o Suspense mostra? | Uma tela de espera, enquanto o arquivo não chega
- Por que não dividir todas as telas? | Porque cada uma teria uma espera na primeira vez

#### Questionário
1. Qual destas telas é a melhor candidata a ficar num arquivo à parte?
- [ ] O Início, que é a primeira a abrir
- [x] Uma tela de jogo cheia de desenhos, aberta de vez em quando
- [ ] A de contas do mês, usada várias vezes por dia
> Pesada e fora do dia a dia: divide-se com ganho e quase sem espera.
2. A internet caiu bem na hora de buscar a tela. O que o MyKhaos faz primeiro?
- [ ] Mostra a tela de erro
- [ ] Volta para o Início, e avisa que a pessoa está sem conexão
- [x] Espera um instante e tenta de novo
> Falha curta é comum no celular. Só a segunda vira erro.
3. Por que o Suspense fica dentro da rede?
- [x] Para a rede pegar a falha da busca
- [ ] Para a espera aparecer em todas as telas ao mesmo tempo
- [ ] Porque o React obriga essa ordem
> O erro sobe até a primeira rede em volta. Se ela estivesse dentro, não veria.

### Tópico: O mini-khaos com cara de app
Fontes: https://pt-br.react.dev/learn/thinking-in-react, https://web.dev/learn/pwa

#### Ficha do bloco
- **É:** conferência, com tudo junto.
- **Mora em:** `src/App.tsx` e `docs/padrao-do-app.md`, a lista de conferência do MyKhaos.
- **Liga com:** as duas trilhas desta parte.

#### Explicação
Você tem uma caixa de peças, três lugares na barra e uma tela de dentro. E uma navegação que se comporta como a de um app instalado.

Falta o que separa "funciona" de "está pronto": **conferir**. O MyKhaos tem um documento só para isso, o `docs/padrao-do-app.md`. Cada tela nova passa pela mesma lista: topo, voltar, abas, textos, celular e computador. Não é burocracia. É o que evita consertar a mesma coisa em cada tela.

Conferir navegação tem um método. Para cada tela, faça cinco perguntas:

1. **Entrar** por todos os caminhos: barra, link, endereço digitado.
2. **Voltar** sobe um nível, e só um?
3. **Recarregar** mantém o lugar?
4. **Janela aberta e voltar** fecha a janela, e só ela?
5. **O que não existe** tem resposta?

#### Exemplo
A abertura do MyKhaos, com a ordem que você agora entende:

```
// src/main.tsx
startNavigation();

createRoot(document
  .getElementById('root')!)
  .render(
    <StrictMode>
      <ErrorBoundary scope="app">
        <DataProvider>
```

Primeiro a navegação, antes de qualquer tela. Depois a rede de fora, a loja e, lá dentro, o app. Na parte 1 essas linhas eram um mapa de nomes. Hoje você sabe construir cada uma.

#### Vamos construir
Confira o seu `src/App.tsx`. Ele deve estar assim, a menos dos imports:

```
// mini-khaos/src/App.tsx
export default function App() {
  const { dados } = useLoja();
  useTema(dados.tema);
  const rota = useRota();
  const { id, View } =
    telaDe(rota.tela);
  const [novo, setNovo] =
    useState(false);
  useAcao(rota.sub, {
    novo: () => setNovo(true),
  });

  return (
    <>
      <main>
        <Topo tela={id} />
        <Rede key={id}>
          <Suspense
            fallback={
              <Vazio>
                Abrindo…
              </Vazio>
            }
          >
            <View
              sub={rota.sub}
            />
          </Suspense>
        </Rede>
      </main>
      <Barra
        tela={acesa(id, casaDe)}
        onMais={() =>
          setNovo(true)
        }
      />
      {novo && (
        <Novo
          fechar={() =>
            setNovo(false)
          }
        />
      )}
      <Perguntas />
      <Avisos />
    </>
  );
}
```

Leia de cima para baixo e diga em voz alta o que cada peça faz. São umas cinquenta linhas, e nenhuma fala de gasto. A moldura não sabe do que é o app.

Agora o roteiro, no celular simulado de 360 de largura:

1. Início, Contas, um gasto. Volte até o Início contando os toques.
2. Num gasto, recarregue. Continua nele? Volte: caiu em Contas?
3. Abra **Novo gasto** e volte. Abra o **Escolher mês** e volte. Uma vez cada.
4. Exclua um gasto, desfaça e volte. Caiu no Início?
5. Digite um endereço que não existe e o de um gasto apagado.
6. Repita o 1 com a janela larga, com a barra ao lado.

Deu certo? Rode `npm test` e `npm run build`, e guarde no Git:

```
git add -A
git commit -m "Parte 2"
```

Se um passo falhou, o conserto começa pela pergunta de sempre: é a trilha (regra, tem teste), a pilha (`navegar.ts`) ou a janela?

O que ainda falta para ser um app de verdade: o seu computador é o único que o tem. Na **parte 3**, você constrói um módulo novo do zero, decidindo tudo, e publica o mini-khaos num endereço `https`, com ícone na tela do celular e funcionando sem internet.

#### Exercício
1. Escreva o **padrão** do mini-khaos: seis a oito linhas que toda tela nova precisa cumprir.
2. Aplique o padrão à tela `Sobre` ou a outra que você criou. O que faltava?
3. Leia o `docs/padrao-do-app.md` no GitHub e marque as regras que você já construiu nestas duas trilhas.

> Dica: o padrão vale mais que o talento. Uma tela comum que segue as regras da casa parece melhor que uma tela linda que funciona de outro jeito.

#### Perguntas
- Quais são as cinco conferências de navegação? | Entrar, voltar, recarregar, janela com voltar e o que não existe
- Por que a navegação liga antes da primeira tela? | Para a pilha estar arrumada quando a tela aparecer
- O que o App.tsx do mini-khaos sabe sobre gastos? | Nada: ele é só a moldura

#### Questionário
1. O voltar levou duas telas para cima em vez de uma. Onde procurar primeiro?
- [ ] No estilo da barra
- [ ] Na loja, que pode ter guardado a tela errada
- [x] Na trilha, que tem teste
> Se a regra estiver certa, o teste passa, e a procura segue para a pilha.
2. Para que serve um documento como o padrao-do-app.md?
- [x] Para toda tela nova passar pela mesma conferência
- [ ] Para explicar o app a quem vai usar
- [ ] Para guardar a lista do que falta construir
> O que foi decidido uma vez não precisa ser discutido em cada tela.
3. Recarregar um gasto abre o Início. Qual das cinco conferências pegou isso?
- [ ] A segunda, do voltar
- [x] A terceira
- [ ] A quinta, porque a tela do gasto deixou de existir ao recarregar
> Recarregar deve manter o lugar, porque o endereço continua lá.

# Prova: Navegação: endereços e o voltar
1. Por que o endereço das telas do MyKhaos tem um #?
- [ ] Para esconder da pessoa o nome do arquivo
- [x] Porque o servidor só tem uma página, e o # fica no navegador
- [ ] Porque o React só entende endereços escritos assim
> O GitHub Pages entrega sempre o mesmo index.html, e o app lê o resto.
2. A página foi recarregada, e o app precisa saber que tela mostrar. De onde vem a resposta?
- [ ] De um estado no App
- [ ] Da última tela que ficou guardada no banco do aparelho
- [x] Do endereço
> É a única fonte. Botão, link e voltar mexem todos nele.
3. A trilha é Início, Finanças, Orçamento, e a pessoa aperta voltar. Onde ela cai?
- [x] Em Finanças
- [ ] No Início, porque Orçamento é uma ferramenta
- [ ] Na tela que ela viu antes, seja qual for
> Voltar tira o último nível da trilha.
4. Qual comando troca a entrada atual do histórico sem criar outra?
Resposta: replaceState
> O pushState cria. Trocar não aumenta o número de voltares.
5. A janela foi fechada pelo X, e agora o voltar precisa de dois toques. O que faltou?
- [ ] Fechar a janela mais devagar
- [x] Tirar da pilha a entrada que ela criou
- [ ] Criar uma entrada ao fechar a janela
> A entrada sobrou, e o primeiro voltar só a removeu.
6. O atalho do ícone abre o formulário de despesa. O que o atalho guarda?
- [x] Um endereço
- [ ] Uma cópia do formulário
- [ ] A função que abre a janela, com o nome dela no código
> A tela lê o resto do endereço como um pedido.
7. Onde guardar o mês escolhido, para durar só enquanto o app está aberto?
- [ ] Nos dados, junto com o tema
- [ ] Num estado da tela, que guarda o valor ao sair
- [x] No sessionStorage
> O estado some ao sair da tela, e os dados durariam para sempre.
8. Uma tela quebrou, e a barra de baixo continua funcionando. Por quê?
- [ ] Porque a barra não usa dados
- [x] Porque a rede envolve só a tela
- [ ] Porque o React desenha a barra depois de todas as outras peças
> O que está fora da rede não é afetado pelo erro de dentro.

# Materiais
- [O repositório do MyKhaos](https://github.com/leoemfs/Central-Pessoal) | site | O código real de todas as aulas. No GitHub, ele se chama Central-Pessoal.
- [React: Passando props para um componente](https://pt-br.react.dev/learn/passing-props-to-a-component) | doc
- [React: Renderização condicional](https://pt-br.react.dev/learn/conditional-rendering) | doc
- [React: Renderizando listas](https://pt-br.react.dev/learn/rendering-lists) | doc
- [React: Respondendo a eventos](https://pt-br.react.dev/learn/responding-to-events) | doc
- [React: Compartilhando estado entre componentes](https://pt-br.react.dev/learn/sharing-state-between-components) | doc | Onde guardar um valor que duas peças usam.
- [React: Pensando em React](https://pt-br.react.dev/learn/thinking-in-react) | doc | Como dividir uma tela em peças. Oficial, em português.
- [React: Reutilizando lógica com ganchos próprios](https://pt-br.react.dev/learn/reusing-logic-with-custom-hooks) | doc
- [React: Referenciando valores com refs](https://pt-br.react.dev/learn/referencing-values-with-refs) | doc | A gaveta que não redesenha a tela.
- [React: Sincronizando com efeitos](https://pt-br.react.dev/learn/synchronizing-with-effects) | doc | Explica por que o StrictMode monta duas vezes.
- [React: Preservando e reiniciando o estado](https://pt-br.react.dev/learn/preserving-and-resetting-state) | doc | O que a key faz quando muda.
- [React: useEffect](https://pt-br.react.dev/reference/react/useEffect) | doc
- [React: useSyncExternalStore](https://pt-br.react.dev/reference/react/useSyncExternalStore) | doc
- [React: createPortal](https://pt-br.react.dev/reference/react-dom/createPortal) | doc
- [React: o campo input](https://pt-br.react.dev/reference/react-dom/components/input) | doc
- [React: Component, a classe](https://pt-br.react.dev/reference/react/Component) | doc | Traz a rede de proteção, com exemplo.
- [React: lazy](https://pt-br.react.dev/reference/react/lazy) | doc
- [React: Suspense](https://pt-br.react.dev/reference/react/Suspense) | doc
- [MDN: noções básicas de estilo](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Styling_basics) | curso | CSS do zero, em português.
- [MDN: a caixa de cada elemento](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Styling_basics/Box_model) | doc | Borda, espaço de dentro e espaço de fora.
- [MDN: Flexbox](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/CSS_layout/Flexbox) | doc
- [MDN: design responsivo](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/CSS_layout/Responsive_Design) | doc | A mesma página em telas de tamanhos diferentes.
- [MDN: variáveis do CSS](https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties) | doc
- [MDN: position](https://developer.mozilla.org/pt-BR/docs/Web/CSS/Reference/Properties/position) | doc | O que gruda no alto e o que flutua.
- [MDN: text-overflow](https://developer.mozilla.org/pt-BR/docs/Web/CSS/Reference/Properties/text-overflow) | doc | As reticências do nome comprido.
- [MDN: prefers-color-scheme](https://developer.mozilla.org/pt-BR/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme) | doc
- [MDN: env](https://developer.mozilla.org/pt-BR/docs/Web/CSS/Reference/Values/env) | doc | A faixa do aparelho no pé da tela.
- [MDN: label](https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/label) | doc
- [MDN: o link](https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/a) | doc
- [MDN: inputmode](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode) | doc | Qual teclado o celular abre. Em inglês.
- [MDN: desenhar com path](https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorials/SVG_from_scratch/Paths) | doc | Como ler o desenho de um ícone. Em inglês.
- [MDN: aria-label](https://developer.mozilla.org/pt-BR/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label) | doc
- [MDN: aria-current](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current) | doc | Em inglês.
- [MDN: o papel dialog](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/dialog_role) | doc | O que uma janela precisa dizer a quem não vê. Em inglês.
- [MDN: o papel tab](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/tab_role) | doc | Em inglês.
- [MDN: matchMedia](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/matchMedia) | doc
- [MDN: confirm](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/confirm) | doc | A pergunta do navegador, que o app troca pela própria.
- [MDN: usando promessas](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Guide/Using_promises) | doc
- [MDN: Location](https://developer.mozilla.org/pt-BR/docs/Web/API/Location) | doc | O endereço da página, em partes.
- [MDN: o hash](https://developer.mozilla.org/pt-BR/docs/Web/API/URL/hash) | doc
- [MDN: hashchange](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/hashchange_event) | doc
- [MDN: popstate](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/popstate_event) | doc
- [MDN: API de histórico](https://developer.mozilla.org/pt-BR/docs/Web/API/History_API) | doc | A pilha de entradas do navegador.
- [MDN: trabalhar com o histórico](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API) | doc | Com um exemplo completo. Em inglês.
- [MDN: sessionStorage](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/sessionStorage) | doc
- [MDN: atalhos do app instalado](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/shortcuts) | doc | Em inglês.
- [web.dev: aprender CSS](https://web.dev/learn/css) | curso | Em inglês.
- [web.dev: aprender design responsivo](https://web.dev/learn/design) | curso | Em inglês.
- [web.dev: aprender formulários](https://web.dev/learn/forms) | curso | Em inglês.
- [web.dev: aprender acessibilidade](https://web.dev/learn/accessibility) | curso | Em inglês.
- [web.dev: aprender PWA](https://web.dev/learn/pwa) | curso | O site que vira app. Prepara para a parte 3. Em inglês.
- [web.dev: áreas de toque](https://web.dev/articles/accessible-tap-targets) | artigo | De onde vem o tamanho mínimo dos botões. Em inglês.
- [web.dev: tema claro e escuro](https://web.dev/articles/prefers-color-scheme) | artigo | Em inglês.
- [web.dev: menos movimento](https://web.dev/articles/prefers-reduced-motion) | artigo | Em inglês.
- [web.dev: dividir o código](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting) | artigo | Em inglês.
- [Vite: opções do servidor](https://vite.dev/config/server-options) | doc | Abrir o app no celular pela rede. Em inglês.
- [Vite: recursos](https://vite.dev/guide/features) | doc | Em inglês.
- [Node: introdução aos testes](https://nodejs.org/en/learn/test-runner/introduction) | doc | Em inglês.
- [GitHub Docs: a página 404 do Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site) | doc
- [Flexbox em 10 minutos (Além do Código)](https://www.youtube.com/watch?v=97MA0274Fn0) | video | Em português.
- [Primeiros passos com Flexbox (Curso em Vídeo)](https://www.youtube.com/watch?v=YeGn9nGies0) | video | Em português.
- [Props no React (WebTech Network)](https://www.youtube.com/watch?v=K6FA15hrshc) | video | Em português.

# Mapa: Que peça usar?
- O que você precisa?
  - Mostrar
    - Um assunto: cartão
    - Várias coisas iguais: linha da lista
    - Uma situação: etiqueta
    - Nada ainda: recado de vazio
  - Escolher
    - Partes diferentes da tela: abas
    - Filtro da mesma lista: fichas
    - O período: mês no topo
  - Agir
    - Criar algo: o +
    - Ação da tela, de vez em quando: ⋮
    - Ação de um item: na linha ou na tela dele
  - Conversar
    - Preencher: janela de baixo
    - Não tem volta: pergunta antes
    - Tem volta: aviso com Desfazer
  - Ir para outro lugar
    - Todo dia: barra de baixo
    - Um item com conteúdo: tela própria

# Mapa: O caminho do voltar
- Voltar
  - Quem aperta
    - Botão do celular
    - Seta do topo
    - O próprio app, ao fechar uma janela
  - O que o app confere, em ordem
    - É um voltar que ele mesmo pediu? Ignora
    - Há janela aberta? Fecha a de cima
    - Há serviço pendente? Termina
    - Senão, sobe um nível da trilha
  - Trilha
    - Início, casa, tela
    - Regra pura, com testes
  - Pilha do navegador
    - pushState cria
    - replaceState troca
    - popstate avisa
    - Bilhete: o nível de cada entrada
  - Endereço
    - Tela e resto, depois do #
    - Uma fonte só para a tela

# Mapa: Conferir uma tela nova
- Tela nova
  - 1. Lugar
    - Endereço e nome na lista de telas
    - Quem é a tela de cima?
    - Vai à barra? Qual sai?
  - 2. Aparência
    - Só cores com nome
    - Claro e escuro
    - 360 de largura e tela grande
  - 3. Topo
    - Nível de cima / Tela
    - Abas, depois mês, depois fichas
    - Ações extras no ⋮
  - 4. Navegação
    - Entrar por todos os caminhos
    - Voltar sobe um nível
    - Recarregar mantém o lugar
    - Janela fecha no voltar
  - 5. Quando dá errado
    - Lista vazia
    - Item que não existe
    - Tela que quebra

# Ciclo: Ciclo 2: As telas e as peças | Telas: peças que se repetem

<!-- fim do curso -->
