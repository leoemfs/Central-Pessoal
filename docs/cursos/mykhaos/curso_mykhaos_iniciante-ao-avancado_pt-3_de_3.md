---
formato: central-pessoal/curso
versao: 1
id: central-pessoal
nome: Como o MyKhaos foi feito, bloco por bloco
area: Desenvolvimento de software
catalogo: dev
notebook: MyKhaos, bloco por bloco
notebook_descricao: O código do MyKhaos por dentro, e o mini-khaos construído junto.
parte: 3
---

# Tema: Como o MyKhaos foi feito, na prática

## Trilha: Um módulo do zero
Descrição: O módulo Hábitos do começo ao fim: plano, dados, porta, regras com teste, telas, widget, aviso e ligação com os gastos.

Até aqui você construiu peças. Cada aula dizia qual era a próxima, e no fim elas formaram um app. Agora vem a parte que ninguém ensina com uma peça só: **fazer um módulo inteiro**, da ideia ao último teste.

O módulo é **Hábitos**. Ele existe no MyKhaos, em **Corpo e mente**, e é um ótimo professor: tem dado novo, uma conta que engana, tela, tela de dentro, um pedaço no Início, um aviso no sino e uma ligação com outro módulo. Na versão do mini-khaos ele cabe em catorze aulas curtas.

Repare na **ordem**, porque ela é a lição principal. Primeiro o plano no papel, depois os dados, as regras, os testes e só então a tela. Quem começa pela tela costuma desenhar três vezes.

Quase tudo que você vai usar já está pronto: a caixa de peças, a lista de telas, a porta dos dados. Vai dar para sentir isso no relógio. O primeiro cartão do curso levou uma aula; aqui uma tela completa leva meia.

Continua o combinado: `// src/...` ou nome de arquivo do MyKhaos é código real; `// mini-khaos/...` é para digitar.

> Comece do mini-khaos como ele ficou no fim da parte 2, guardado no Git. Se quiser treinar o jeito do MyKhaos desde já, trabalhe num ramo: `git switch -c habitos`.

> Termine cada aula com `npm test` e `npm run build`. Se os dois passam, guarde no Git.

### Tópico: O plano antes do código
Fontes: https://github.com/leoemfs/Central-Pessoal/blob/main/docs/padrao-do-app.md, https://pt-br.react.dev/learn/thinking-in-react

#### Ficha do bloco
- **É:** papel. Nenhuma linha de código.
- **Mora em:** `docs/futuro/`, um documento por ideia, e a lista em `docs/padrao-do-app.md`.
- **Liga com:** tudo o que vem depois. Cada linha do plano vira uma aula.

#### Explicação
"Quero marcar meus hábitos." A frase parece completa, até alguém perguntar: todo dia ou só alguns? Dá para marcar ontem? Aparece no Início? Se eu esquecer um dia, zera?

Cada pergunta dessas vai ser respondida de um jeito ou de outro. No plano, a resposta custa uma linha. Com a tela pronta, custa refazer a tela. Com pessoas usando, custa consertar os dados delas.

No MyKhaos, um módulo novo só começa depois de responder a seis pontos, na seção **Ligações** do documento dele:

1. **Jornada:** alguma ação dá pontos?
2. **Widgets:** o que vale ver de relance no Início?
3. **Avisos:** o que pede ação e vai para o sino?
4. **Barra:** onde ele entra, com que abas?
5. **Outros módulos:** o que ele usa e o que entrega?
6. **Desenho:** como fica a tela, numa prévia, antes do código?

"Não tem" também é resposta, desde que venha com o motivo. O que não pode é ninguém ter pensado.

#### Exemplo
A linha de Hábitos no Mapa dos módulos do MyKhaos responde ao ponto 5 há muito tempo. Tomar todos os remédios do dia, na Saúde, marca o hábito ligado. Terminar uma prática também marca. E a Jornada lê os hábitos para dar pontos.

Por causa dessa linha, quem mexe em Remédios sabe que precisa testar Hábitos. Sem ela, o defeito aparece semanas depois, num lugar que ninguém tocou.

#### Vamos construir
Crie a pasta `docs` no mini-khaos e, nela, o `habitos.md`:

```
# Hábitos

Para quê: marcar o que quero fazer
todo dia e ver há quantos dias
estou conseguindo.

## Guarda
- o nome
- os dias em que fiz

## Calcula, não guarda
- quantos dias seguidos
- os últimos 7 dias
- o que falta hoje

## Telas
- Hábitos: a lista, na barra
- Hábito: um por dentro, com mês

## Ligações
- Início: o que falta hoje
- Sino: após 18h, o que falta
- Gastos: guardar um gasto pode
  marcar um hábito

## Fica de fora, por enquanto
- só alguns dias da semana
- quantidade, como copos de água
```

A última seção é a mais valiosa. Ela diz que a ideia foi vista e deixada para depois de propósito. Sem ela, a vontade volta no meio da construção, e o módulo nunca termina.

#### Exercício
1. Responda no seu plano: dá para marcar um dia que já passou? E um que ainda não chegou? Por quê?
2. No GitHub, abra `docs/padrao-do-app.md` e leia a seção de planejamento. Qual dos seis pontos você teria esquecido?
3. Escolha outro módulo que faria falta para você e escreva só as duas primeiras seções: Guarda e Calcula. Guarde o papel: ele serve no Projeto do curso.

> Dica: se você não consegue dizer o que o módulo **guarda** em três linhas, a ideia ainda são duas ideias.

#### Perguntas
- O que a seção Fica de fora evita? | Que ideias adiadas voltem no meio da construção
- Por que responder às dúvidas antes do código? | No plano custa uma linha; depois custa refazer tela ou dados
- O que é o ponto Ligações? | O que o módulo entrega e usa dos outros: Início, sino, barra e regras

#### Questionário
1. Você teve a ideia de um módulo de leituras. Qual é o primeiro passo?
- [ ] Desenhar a tela, para ver se a ideia funciona
- [x] Escrever o que ele guarda, calcula e liga
- [ ] Criar o arquivo de regras e um teste vermelho para começar
> O plano decide o resto. A tela e o teste saem dele.
2. No plano, o ponto Avisos ficou com a resposta "não tem, porque nada vence". O que fazer?
- [x] Deixar assim: é uma resposta com motivo
- [ ] Inventar um aviso, para a lista ficar completa
- [ ] Apagar o ponto, já que ele não vai ser usado neste módulo
> Não ter é uma decisão. O que o MyKhaos evita é ninguém ter pensado no assunto.
3. Em que hora é mais barato descobrir que dois módulos se afetam?
- [ ] Nos testes
- [ ] No primeiro uso
- [x] No plano
> Quanto mais tarde, mais coisas prontas precisam mudar junto.

### Tópico: Guarde o fato, calcule o resto
Fontes: https://pt-br.react.dev/learn/choosing-the-state-structure, https://www.typescriptlang.org/docs/handbook/2/everyday-types.html

#### Ficha do bloco
- **É:** dados, o desenho.
- **Mora em:** `src/types.ts` (`Habit`).
- **Liga com:** a porta dos dados e todas as regras do módulo.

#### Explicação
A tela vai mostrar "12 dias seguidos". A tentação é criar um campo `seguidos: 12` e somar um a cada toque.

Pense no que acontece depois. A pessoa esquece dois dias: quem volta o número para zero, se o app estava fechado? Ela corrige um dia da semana passada: o número muda para quanto? Restaura um backup de ontem: ele está certo hoje?

O número não é um **fato**. É uma **conta** feita com fatos. O fato é "fez no dia 10, no 11 e no 12". Com os fatos guardados, a conta sai certa em qualquer dia, porque é refeita na hora.

A regra cabe numa frase: **guarde o que aconteceu, calcule o que se conclui**. Um dado que pode ser calculado é um dado que pode discordar dos outros.

#### Exemplo
A ficha de um hábito no MyKhaos:

```
// src/types.ts
export interface Habit {
  id: string;
  name: string;
  // …
  checks: string[];
  // …
  days: number[];
```

O `checks` é a lista dos dias cumpridos. O `days` diz em que dias da semana o hábito vale. Nenhum campo guarda a sequência, o recorde nem a porcentagem do mês. Tudo isso sai de `checks`, e por isso ganhou uma tela nova várias vezes sem mudar um dado.

#### Vamos construir
Em `src/tipos.ts`, a ficha nova, antes de `Dados`:

```
// mini-khaos/src/tipos.ts
export interface Habito {
  id: string;
  nome: string;
  /** Dias feitos, em ordem. */
  feitos: string[];
  criadoEm: string;
}
```

E, dentro de `Dados`, embaixo de `gastos`:

```
  habitos: Habito[];
```

Rode `npm run build`. O TypeScript reclama em `src/dados.ts`: o vazio não tem hábitos. É a sua lista de tarefas de novo.

No `vazio`, embaixo de `gastos: []`:

```
    habitos: [],
```

E, logo depois de `criarGasto`, quem faz nascer um hábito. Acrescente `Habito` ao import de tipos:

```
// mini-khaos/src/dados.ts
export function criarHabito(
  nome: string,
): Habito {
  const agora = new Date();
  return {
    id: crypto.randomUUID(),
    nome,
    feitos: [],
    criadoEm: agora.toISOString(),
  };
}
```

Um hábito nasce sem nenhum dia feito. Parece óbvio, mas repare no que não está ali: nenhum contador para começar em zero.

#### Exercício
1. Para cada item, diga se guarda ou calcula: a data de nascimento, a idade, o total do mês, o dia do pagamento.
2. O gasto guarda `pagoEm`, e não `pago: true`. O que se ganha com a data?
3. Alguém pede "quero ver em que dia da semana eu mais falho". O que muda nos dados?

> Dica: ao pedir um número novo no app, pergunte de que fatos ele sai. Se os fatos já estão guardados, é só regra e tela, e o pedido é pequeno.

#### Perguntas
- Por que não guardar a sequência de dias? | Ela é uma conta; guardada, pode discordar dos dias marcados
- O que o hábito guarda, então? | O nome e a lista dos dias em que foi feito
- Como o build ajuda ao criar um campo em Dados? | Ele aponta cada lugar que ainda não conhece o campo

#### Questionário
1. O app vai mostrar há quantos dias a pessoa não gasta com delivery. O que guardar?
- [ ] O número de dias, somando um a cada manhã
- [ ] A data de hoje, trocada sempre que o app abre
- [x] As datas dos gastos com delivery
> A conta parte dos fatos e sai certa mesmo se o app passar uma semana fechado.
2. Um campo calculado foi guardado, e a pessoa corrigiu um dia antigo. Qual é o risco?
- [x] O campo ficar com o valor de antes da correção
- [ ] O app recusar a correção, por ser de um dia antigo
- [ ] O backup crescer demais
> Duas cópias da mesma verdade. Uma muda, a outra não.
3. O campo habitos entrou em Dados. Por que o build falhou em dados.ts?
- [ ] Porque o arquivo ficou sem testes
- [x] Porque o vazio promete um Dados completo
- [ ] Porque hábito não pode ter uma lista dentro da ficha
> A função vazio diz que devolve Dados. Faltou uma parte, o TypeScript cobra.

### Tópico: A porta aprende uma ficha nova
Fontes: https://www.typescriptlang.org/docs/handbook/2/generics.html, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Set

#### Ficha do bloco
- **É:** dados, a porta.
- **Mora em:** `src/data.ts` (`normalizeHabit`).
- **Liga com:** abrir o app, restaurar backup e sincronizar.

#### Explicação
O vazio já conhece hábitos. Mas quem usa o mini-khaos hoje tem os dados de **ontem** guardados no aparelho, sem hábito nenhum. E pode ter um backup de um mês atrás.

Todos passam pela mesma porta, e é nela que a ficha nova precisa ser conferida. Três casos:

- **A lista não existe:** dados de antes do módulo. Vira lista vazia.
- **A lista existe, com registro torto:** o que tem conserto é consertado, o que não tem vai para `descartados`.
- **Está tudo certo:** entra igual.

Aparece também um assunto novo. A porta já fazia esse caminho para os gastos. Copiar o trecho e trocar o nome funciona, mas aí são dois trechos para consertar no futuro. A regra da casa: **na segunda vez, vire função**.

#### Exemplo
No MyKhaos, cada lista entra por uma linha:

```
// src/data.ts
habits: list<Record<string,
  unknown>>(r.habits)
  .map(normalizeHabit),
```

O `list` é o caminho comum: aceita só lista e separa o que veio quebrado. O `normalizeHabit` conhece a ficha:

```
// src/data.ts
name: typeof h.name === 'string'
  ? h.name : 'Sem nome',
// …
checks: strings(h.checks),
days: Array.isArray(h.days)
  ? days : [0, 1, 2, 3, 4, 5, 6],
```

Repare no `days`. Hábitos de antes desse campo valem **todos os dias**, porque era assim que funcionavam. O padrão de um campo novo não é um valor bonito: é o que mantém o comportamento antigo.

#### Vamos construir
Em `src/dados.ts`, logo antes de `const TEMAS`, primeiro o caminho comum:

```
// mini-khaos/src/dados.ts
function separar<T>(
  x: unknown,
  conserto: (r: Obj) => T | null,
  ruins: unknown[],
): T[] {
  const bons: T[] = [];
  for (const r of lista(x)) {
    const b = ehObj(r)
      ? conserto(r)
      : null;
    if (b) bons.push(b);
    else ruins.push(r);
  }
  return bons;
}
```

O `<T>` é um lugar reservado: "funciona com uma ficha qualquer, e devolve uma lista dela". Entrou o conserto do gasto, sai lista de gastos.

Depois, quem conhece o hábito:

```
// mini-khaos/src/dados.ts
const dias = (x: unknown) => {
  const bons = lista(x).filter(
    (d): d is string =>
      typeof d === 'string'
      && DIA.test(d),
  );
  return [...new Set(bons)]
    .sort();
};

export function consertarHabito(
  r: Obj,
): Habito | null {
  if (typeof r.id !== 'string')
    return null;
  return {
    id: r.id,
    nome: txt(r.nome, 'Sem nome'),
    feitos: dias(r.feitos),
    criadoEm: txt(r.criadoEm, ''),
  };
}
```

O `dias` faz três faxinas de uma vez: tira o que não é data, tira repetido (o `Set`) e põe em ordem. As regras vão poder **confiar** nisso.

Por fim, dentro de `normalizar`, saem o `const todos` e o `for` inteiro. Entram no lugar:

```
// mini-khaos/src/dados.ts
  const ruins = d.descartados;
  d.gastos = separar(
    r.gastos, consertar, ruins,
  );
  d.habitos = separar(
    r.habitos, consertarHabito,
    ruins,
  );
```

E os testes, no fim de `src/dados.test.ts`:

```
// mini-khaos/src/dados.test.ts
test('backup sem hábitos', () => {
  const d = normalizar({
    gastos: [antigo],
  });
  assert.deepEqual(d.habitos, []);
  assert.equal(
    d.gastos.length, 1,
  );
});

test('dias em ordem', () => {
  const d = normalizar({
    habitos: [{
      id: 'h1',
      feitos: [
        '2026-12-02', 'ontem', 5,
        '2026-12-01',
        '2026-12-02',
      ],
    }],
  });
  assert.deepEqual(
    d.habitos[0].feitos,
    ['2026-12-01', '2026-12-02'],
  );
});
```

Os testes antigos da porta continuam verdes, sem você mexer neles. Foi para isso que eles nasceram: você acabou de trocar o motor da porta com o carro andando.

#### Exercício
1. Abra o app. Os seus gastos continuam lá? Olhe os dados no **F12**, em Aplicativo: o campo `habitos` já apareceu?
2. Um registro de gasto quebrado e um de hábito quebrado caem na mesma lista de descartados. Isso atrapalha? Como saber de onde cada um veio?
3. Escreva o teste de `habitos: 'lixo'`. O que a porta devolve?

> Dica: ao criar uma lista nova no app, o primeiro teste é sempre o mesmo: abrir dados antigos, que não têm a lista.

#### Perguntas
- Que valor dar a um campo novo num registro antigo? | O que mantém o comportamento de antes
- Quando um trecho repetido vira função? | Na segunda vez que ele aparece
- Quem garante que os dias estão em ordem e sem repetir? | A porta, ao abrir os dados

#### Questionário
1. No MyKhaos, um hábito antigo sem o campo days vale em quais dias?
- [ ] Em nenhum, até a pessoa escolher
- [ ] Só de segunda a sexta, o mais comum
- [x] Em todos
> Antes do campo, todo hábito valia todo dia. O padrão mantém isso.
2. A lista de hábitos trouxe um registro sem id. Para onde ele vai?
- [x] Para os descartados
- [ ] Para a lista, com um id inventado na hora
- [ ] Para lugar nenhum: a porta apaga
> Sem conserto, ele sai do caminho sem ser perdido.
3. Por que os testes da porta não mudaram, se o miolo dela mudou?
- [ ] Porque testes antigos não rodam em código novo
- [x] Porque eles conferem o resultado, e não o jeito
- [ ] Porque a função separar ficou fora do arquivo de testes
> Entrada igual, saída igual. Trocar o jeito por dentro é livre.

### Tópico: Marcar e desmarcar
Fontes: https://pt-br.react.dev/learn/updating-arrays-in-state, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/includes, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/sort

#### Ficha do bloco
- **É:** regra que muda.
- **Mora em:** `src/habits.ts` (`toggleCheck`).
- **Liga com:** a lista, o Início, o sino e a Jornada, que marcam pelo mesmo lugar.

#### Explicação
Um toque marca. Outro toque desmarca. É um interruptor, e a regra dele é curta: se o dia está na lista, tira; se não está, põe.

Três detalhes fazem a diferença entre curta e errada:

- **Lista nova, sempre.** Você já conhece: mudar a lista antiga no lugar esconde a mudança do React.
- **Em ordem.** A pessoa pode marcar hoje e depois lembrar de anteontem. Se o dia entra sempre no fim, a lista fica bagunçada, e a conta da próxima aula depende da ordem.
- **O dia vem de fora.** A regra não pergunta que dia é hoje. Ela recebe um dia. Assim serve para hoje, para ontem e para o teste.

#### Exemplo
A do MyKhaos, no caso comum:

```
// src/habits.ts
x.id !== id ? x : {
  ...x,
  checks: x.checks.includes(day)
    ? x.checks.filter(
        (c) => c !== day)
    : [...x.checks, day].sort() },
```

Leia o `?` como "se sim" e o `:` como "se não". Não é este o hábito? Devolve igual. É? Copia, com a lista de dias trocada.

#### Vamos construir
O módulo ganha o arquivo de regras dele, `src/habitos.ts`:

```
// mini-khaos/src/habitos.ts
import type {
  Dados, Habito,
} from './tipos.ts';

export const adicionarHabito = (
  d: Dados,
  novo: Habito,
): Dados => ({
  ...d,
  habitos: [...d.habitos, novo],
});

function mexer(
  d: Dados,
  id: string,
  fn: (h: Habito) => Habito,
): Dados {
  return {
    ...d,
    habitos: d.habitos.map((h) =>
      h.id === id ? fn(h) : h,
    ),
  };
}

export const marcar = (
  d: Dados,
  id: string,
  dia: string,
) =>
  mexer(d, id, (h) => ({
    ...h,
    feitos: h.feitos.includes(dia)
      ? h.feitos.filter(
          (x) => x !== dia,
        )
      : [...h.feitos, dia].sort(),
  }));
```

O `mexer` é o ajudante da casa: acha o hábito e aplica nele o que você mandar. Renomear, um dia, vai ser `mexer(d, id, (h) => ({ ...h, nome }))`.

Os testes, em `src/habitos.test.ts`:

```
// mini-khaos/src/habitos.test.ts
import { test } from 'node:test';
import assert
  from 'node:assert/strict';
import {
  criarHabito, vazio,
} from './dados.ts';
import {
  adicionarHabito, marcar,
} from './habitos.ts';

const ler = criarHabito('Ler');
const agua = criarHabito('Água');
const base = adicionarHabito(
  adicionarHabito(vazio(), ler),
  agua,
);

test('marca e desmarca', () => {
  const d = marcar(
    base, ler.id, '2026-12-10',
  );
  assert.deepEqual(
    d.habitos[0].feitos,
    ['2026-12-10'],
  );
  const e = marcar(
    d, ler.id, '2026-12-10',
  );
  assert.deepEqual(
    e.habitos[0].feitos, [],
  );
});

test('dia antigo no lugar',
  () => {
    let d = marcar(
      base, ler.id, '2026-12-10',
    );
    d = marcar(
      d, ler.id, '2026-12-08',
    );
    assert.deepEqual(
      d.habitos[0].feitos,
      ['2026-12-08',
        '2026-12-10'],
    );
  });

test('o vizinho não muda', () => {
  const d = marcar(
    base, ler.id, '2026-12-10',
  );
  assert.equal(
    d.habitos[1], agua,
  );
});
```

O último usa `equal`, e não `deepEqual`, de propósito. Ele pergunta se é **a mesma** ficha, e não uma parecida. Quem não foi tocado passa intacto, sem cópia.

#### Exercício
1. Tire o `.sort()` e rode. Qual teste cai? O que a tela mostraria de errado?
2. Escreva `renomear(d, id, nome)` com o `mexer`, e um teste.
3. Um interruptor tocado duas vezes volta ao começo. Pense numa situação em que isso é ruim. Uma aula adiante resolve.

> Dica: o nome da regra é um verbo que a pessoa usaria. Marcar, pagar, excluir. Se o nome precisa de "e", são duas regras.

#### Perguntas
- Por que a regra recebe o dia, em vez de usar hoje? | Para servir a qualquer dia e poder ser testada
- Por que guardar os dias em ordem? | As contas de dias seguidos dependem da ordem
- O que é uma regra interruptor? | A que faz e desfaz: se tem, tira; se não tem, põe

#### Questionário
1. A pessoa marcou hoje e depois marcou anteontem. Como fica a lista?
- [x] Anteontem, hoje
- [ ] Hoje, anteontem, na ordem dos toques
- [ ] Só hoje, porque anteontem já passou
> O sort devolve a ordem do calendário, não a dos toques.
2. No teste do vizinho, o que o equal confere que o deepEqual deixaria passar?
- [ ] Se o nome e os dias são iguais
- [ ] Se o vizinho foi marcado no mesmo dia
- [x] Se a ficha é a mesma, e não uma cópia
> Cópia igual passa no deepEqual. O equal só aceita a própria.
3. Para que serve a função mexer?
- [ ] Para mudar a lista antiga sem fazer cópia
- [x] Para achar um hábito e aplicar nele uma mudança
- [ ] Para avisar a tela de que algum hábito mudou
> O caminho até o hábito é sempre o mesmo. Só muda o que fazer com ele.

### Tópico: Dias seguidos: a conta que engana
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/while, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Date

#### Ficha do bloco
- **É:** regra que responde.
- **Mora em:** `src/habits.ts` (`habitStreak`).
- **Liga com:** a lista, a tela do hábito e as conquistas da Jornada.

#### Explicação
"Quantos dias seguidos?" Comece em hoje e ande para trás. Enquanto o dia estiver feito, some um. Achou um buraco, pare.

Está quase certo, e o quase é cruel. São oito da manhã. A pessoa fez trinta dias seguidos e ainda não fez hoje. A conta olha para hoje, vê um buraco e responde: **zero**.

O dia não acabou. Ela não falhou, só ainda não fez. A regra precisa de uma exceção: **hoje pendente não quebra a sequência**. Se hoje está feito, a contagem começa em hoje. Se não está, começa em ontem.

Esse é o tipo de defeito que passa em qualquer teste feito à noite, depois de marcar tudo. Só aparece de manhã, na mão de quem usa.

#### Exemplo
O miolo da conta do MyKhaos:

```
// src/habits.ts
if (checks.has(day)
  || isAuto(h, day)) n++;
else if (day !== today) break;
```

A segunda linha é a exceção inteira: um dia vazio só para a conta **se não for hoje**. No resto da função há mais dois cuidados: dia fora da rotina não conta nem quebra, e dia pausado também não.

Um detalhe curioso: essa conta já foi trocada por outra mais rápida. Para provar que nada mudou, um teste sorteia **600 hábitos** e compara, um por um, o resultado da conta nova com o da antiga.

#### Vamos construir
Primeiro, andar pelos dias. Em `src/util.ts`, a função `hoje` já sabia escrever uma data. Troque-a por estas quatro peças:

```
// mini-khaos/src/util.ts
export const diaDe = (d: Date) =>
  [
    d.getFullYear(),
    pad(d.getMonth() + 1),
    pad(d.getDate()),
  ].join('-');

export const hoje = () =>
  diaDe(new Date());

export function dataDe(
  dia: string,
): Date {
  const [a, m, d] = dia
    .split('-')
    .map(Number);
  return new Date(a, m - 1, d);
}

export function somaDia(
  dia: string,
  n: number,
): string {
  const d = dataDe(dia);
  d.setDate(d.getDate() + n);
  return diaDe(d);
}
```

Uma leva a data para texto, outra traz de volta. O `setDate` aceita zero e números negativos, e vira o mês sozinho.

Agora o **vermelho**. No fim de `src/habitos.test.ts`, com `sequencia` no import:

```
// mini-khaos/src/habitos.test.ts
const com = (
  ...feitos: string[]
) => ({ ...ler, feitos });

test('nunca feito dá zero',
  () => {
    assert.equal(
      sequencia(
        com(), '2026-12-10',
      ), 0,
    );
  });

test('hoje pendente não zera',
  () => {
    const h = com(
      '2026-12-08', '2026-12-09',
    );
    assert.equal(
      sequencia(h, '2026-12-10'),
      2,
    );
    assert.equal(
      sequencia(h, '2026-12-11'),
      0,
    );
  });

test('buraco quebra', () => {
  const h = com(
    '2026-12-07', '2026-12-09',
    '2026-12-10',
  );
  assert.equal(
    sequencia(h, '2026-12-10'), 2,
  );
});

test('passa pelo ano novo',
  () => {
    const h = com(
      '2026-12-31', '2027-01-01',
    );
    assert.equal(
      sequencia(h, '2027-01-01'),
      2,
    );
  });
```

Os três pontinhos em `...feitos` juntam o que vier numa lista: `com()` dá uma lista vazia, `com('a', 'b')` dá uma com dois.

E o **verde**, no fim de `src/habitos.ts`, com o import de `somaDia` no topo:

```
// mini-khaos/src/habitos.ts
export function sequencia(
  h: Habito,
  hoje: string,
): number {
  const feitos =
    new Set(h.feitos);
  let dia = feitos.has(hoje)
    ? hoje
    : somaDia(hoje, -1);
  let n = 0;
  while (feitos.has(dia)) {
    n++;
    dia = somaDia(dia, -1);
  }
  return n;
}
```

O `while` repete **enquanto** a pergunta for verdade. Ele sempre termina, porque a lista de dias tem fim.

Olhe de novo o segundo teste. A mesma ficha, dois dias diferentes: no dia 10 ainda dá tempo, no dia 11 já era. É a exceção e o limite dela, lado a lado.

#### Cuidados
- Um `while` cuja pergunta nunca vira falsa trava a tela. Antes de rodar, diga em voz alta o que faz ele parar.
- Nunca subtraia 86.400 segundos para achar ontem. Onde existe horário de verão, há dias de 23 e de 25 horas.

#### Exercício
1. Tire a exceção, começando sempre em `hoje`. Qual teste cai? Que pessoa sentiria isso?
2. Escreva um teste com 29 de fevereiro de 2028 no meio da sequência.
3. O MyKhaos também calcula a **consistência**: que parte dos últimos 30 dias foi feita. Por que ela perdoa mais que a sequência?

> Dica: em regra com datas, pergunte sempre o que ela responde às oito da manhã. A maioria dos testes feitos à mão acontece à noite.

#### Perguntas
- Por que hoje pendente não quebra a sequência? | O dia não acabou: a pessoa ainda pode fazer
- Como a conta percorre os dias? | Começa em hoje ou ontem e anda para trás até um buraco
- Como provar que uma conta mais rápida dá o mesmo resultado? | Comparar com a antiga em centenas de casos sorteados

#### Questionário
1. Feito nos dias 8 e 9, e agora é manhã do dia 10. Qual é a sequência?
- [ ] 0
- [x] 2
- [ ] 3
> Hoje ainda pendente não soma nem quebra. Conta de ontem para trás.
2. O teste da regra foi escrito e passou de primeira, sem a regra existir. O que concluir?
- [ ] Que a regra é simples e dispensa teste
- [ ] Que o Node já traz essa conta pronta
- [x] Que o teste não está testando a regra
> Um teste que não fica vermelho sem a regra não protege nada.
3. Por que achar ontem com setDate, e não subtraindo 24 horas?
- [x] Porque nem todo dia tem 24 horas
- [ ] Porque subtrair horas é mais lento
- [ ] Porque o setDate já devolve o texto no formato do app
> Na mudança do horário de verão, a subtração pode pular ou repetir um dia.

### Tópico: A regra que prepara a tela
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/from, https://pt-br.react.dev/learn/keeping-components-pure

#### Ficha do bloco
- **É:** regra que responde, com a resposta no formato da tela.
- **Mora em:** `src/habits.ts` (`habitsOfDay`) e, para as telas maiores, `src/rotinaWidgets.ts`.
- **Liga com:** a lista, o Início e o sino, que fazem as mesmas perguntas.

#### Explicação
A tela vai mostrar sete letrinhas, uma por dia da semana, acesas nos dias feitos. Alguém precisa saber quais são os sete dias, que letra é cada um e se foi feito.

Dá para escrever essa conta dentro do componente. Funciona, e ninguém mais consegue testar sem abrir a tela.

O jeito do MyKhaos: uma regra devolve a **lista pronta**, e o componente só percorre. A tela fica burra de propósito. Quando ela mostra errado, você já sabe onde não está o defeito.

O mesmo vale para "o que falta hoje". O Início pergunta, o sino pergunta, a lista pergunta. Se cada um tiver a sua conta, um dia o sino diz 2 e o Início mostra 3.

#### Exemplo
Os sete dias, no MyKhaos:

```
// Habitos.tsx
function lastDays(
  today: string, n: number,
): string[] {
  return Array.from(
    { length: n },
    (_, i) => addDays(today,
      i - (n - 1)));
}
```

O `i` vai de 0 a 6. Com `n` igual a 7, a conta `i - 6` dá -6, -5 e assim até 0. O último é hoje.

E a pergunta do dia, uma regra só, usada pelo calendário, pelo Início e pelo sino:

```
// src/notices.ts
const day =
  habitsOfDay(d.habits, today);
```

#### Vamos construir
Falta saber o dia da semana. No fim de `src/util.ts`, junto com uma peça de texto:

```
// mini-khaos/src/util.ts
/** 0 = domingo, 6 = sábado. */
export const semanaDe =
  (dia: string) =>
    dataDe(dia).getDay();

export const emDias =
  (n: number) =>
    n === 1
      ? '1 dia'
      : `${n} dias`;
```

O plural é regra também. "1 dias" é um defeito pequeno que todo mundo vê.

No fim de `src/habitos.ts`, com `semanaDe` no import:

```
// mini-khaos/src/habitos.ts
const LETRAS = 'DSTQQSS';

export function ultimos(
  h: Habito,
  hoje: string,
  quantos = 7,
) {
  return Array.from(
    { length: quantos },
    (_, i) => {
      const dia = somaDia(
        hoje, i - quantos + 1,
      );
      return {
        dia,
        letra:
          LETRAS[semanaDe(dia)],
        feito:
          h.feitos.includes(dia),
      };
    },
  );
}

export const faltam = (
  d: Dados,
  dia: string,
) =>
  d.habitos.filter(
    (h) =>
      !h.feitos.includes(dia),
  );
```

Os testes, com `faltam` e `ultimos` no import:

```
// mini-khaos/src/habitos.test.ts
test('sete dias até hoje', () => {
  const s = ultimos(
    com('2026-12-26'),
    '2026-12-27',
  );
  assert.equal(s.length, 7);
  assert.deepEqual(s.at(-1), {
    dia: '2026-12-27',
    letra: 'D',
    feito: false,
  });
  assert.equal(
    s.at(-2)?.feito, true,
  );
});

test('o que falta hoje', () => {
  const dia = '2026-12-10';
  const d =
    marcar(base, ler.id, dia);
  assert.deepEqual(
    faltam(d, dia), [agua],
  );
});
```

O dia 27 de dezembro de 2026 é um domingo. Confira no calendário antes de acreditar no teste: teste com a resposta errada ensina o app a errar.

#### Exercício
1. Peça `ultimos(h, hoje, 30)`. O que uma tela poderia fazer com isso?
2. O `faltam` devolve os hábitos, e não a quantidade. Por que isso serve a mais gente?
3. No GitHub, abra `src/rotinaWidgets.ts`. Ache a função que devolve tudo o que o widget de Rotina mostra. Quantas contas ela esconde da tela?

> Dica: se o componente tem uma conta com mais de uma linha, ela quer ser uma regra. A tela fica mais curta, e a conta ganha teste.

#### Perguntas
- Por que a regra devolve a lista já pronta para a tela? | Para a conta ter teste, e a tela só percorrer
- Quem usa a regra do que falta hoje? | A lista, o Início e o sino, sempre com a mesma resposta
- Por que conferir a data do teste num calendário? | Um teste com resposta errada protege o erro

#### Questionário
1. O sino diz que faltam 2 hábitos, e o Início mostra 3. Qual é a causa mais provável?
- [x] Cada um faz a própria conta
- [ ] O sino é desenhado antes do Início
- [ ] Um dos hábitos foi criado hoje, e o sino só conta os antigos
> Uma pergunta, uma regra. Duas contas acabam discordando.
2. Em ultimos, com quantos igual a 7, que dia corresponde a i igual a 6?
- [ ] O domingo da semana
- [ ] Seis dias atrás
- [x] Hoje
> A conta i - 7 + 1 dá zero quando i é 6.
3. Onde fica melhor a decisão entre 1 dia e 2 dias?
- [ ] Em cada tela, do jeito que couber no espaço dela
- [x] Numa função só, usada por todas
- [ ] No CSS, que cuida da aparência do texto
> Escrita uma vez, ela fica certa em todo lugar.

### Tópico: A tela que só pergunta e mostra
Fontes: https://pt-br.react.dev/learn/thinking-in-react, https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed

#### Ficha do bloco
- **É:** tela.
- **Mora em:** `src/modules/Habitos.tsx`.
- **Liga com:** as regras de `habits.ts` e as peças de `ui.tsx`.

#### Explicação
Chegou a hora da tela, e ela quase não tem o que decidir. A regra já sabe a sequência, os sete dias e o que falta. As peças já existem: cartão, linha, vazio, ícone.

Sobra o trabalho de tela de verdade: **escolher o que aparece primeiro** e fazer o toque ser fácil. Numa lista de hábitos, a pessoa vem fazer uma coisa só, marcar. Então o botão de marcar é grande, fica sempre na mesma beirada e responde na hora.

O nome abre a tela de dentro. São dois alvos na mesma linha, e eles não podem se confundir: o nome é um link, o botão é um botão.

#### Exemplo
O botão de marcar do MyKhaos:

```
// Habitos.tsx
onClick={() =>
  update(toggleCheck(h.id, day))}
aria-pressed={on}
```

A tela não sabe o que acontece ao marcar. Ela pede à regra e mostra o resultado. O `aria-pressed` diz a quem usa leitor de tela que o botão tem dois estados e em qual está.

#### Vamos construir
Crie `src/LinhaHabito.tsx`:

```
// mini-khaos/src/LinhaHabito.tsx
import {
  marcar, sequencia, ultimos,
} from './habitos.ts';
import {
  Icone,
} from './Icone.tsx';
import {
  useLoja,
} from './loja.tsx';
import type {
  Habito,
} from './tipos.ts';
import {
  emDias, hoje,
} from './util.ts';

export function LinhaHabito(
  { h }: { h: Habito },
) {
  const { mudar } = useLoja();
  const dia = hoje();
  const feito =
    h.feitos.includes(dia);
  const n = sequencia(h, dia);
  const texto = n
    ? `Sequência: ${emDias(n)}`
    : 'Comece hoje';

  return (
    <li className="linha">
      <a
        className="linha-meio"
        href={`#/habito/${h.id}`}
      >
        <span>{h.nome}</span>
        <Semana h={h} dia={dia} />
        <small>{texto}</small>
      </a>
      <button
        className="marca"
        aria-pressed={feito}
        aria-label={
          `Fiz hoje: ${h.nome}`
        }
        onClick={() =>
          mudar((d) =>
            marcar(d, h.id, dia),
          )
        }
      >
        <Icone nome="certo" />
      </button>
    </li>
  );
}
```

E as letrinhas, no mesmo arquivo:

```
// mini-khaos/src/LinhaHabito.tsx
function Semana(
  { h, dia }:
  { h: Habito; dia: string },
) {
  const dias = ultimos(h, dia);
  const n = dias.filter(
    (d) => d.feito,
  ).length;

  return (
    <div
      className="semana"
      role="img"
      aria-label={
        `${n} dos últimos 7 dias`
      }
    >
      {dias.map((d) => (
        <i
          key={d.dia}
          className={
            d.feito ? 'sim' : ''
          }
        >
          {d.letra}
        </i>
      ))}
    </div>
  );
}
```

Sem o `role="img"`, um leitor de tela leria "D S T Q Q S S" em cada linha. Com ele, lê "5 dos últimos 7 dias".

A tela, em `src/telas/Habitos.tsx`:

```
// mini-khaos/src/telas/Habitos.tsx
import {
  LinhaHabito,
} from '../LinhaHabito.tsx';
import {
  useLoja,
} from '../loja.tsx';
import {
  Cartao, Vazio,
} from '../pecas.tsx';

export function Habitos() {
  const { dados } = useLoja();
  const { habitos } = dados;

  return (
    <Cartao>
      {habitos.length === 0 && (
        <Vazio>
          Nenhum hábito.{' '}
          <a
            href="#/habitos/novo"
          >
            Criar um
          </a>
        </Vazio>
      )}
      <ul className="lista">
        {habitos.map((h) => (
          <LinhaHabito
            key={h.id}
            h={h}
          />
        ))}
      </ul>
    </Cartao>
  );
}
```

E a roupa, no fim de `src/estilo.css`:

```
/* mini-khaos/src/estilo.css */
.semana {
  display: flex;
  gap: 4px;
  margin: 4px 0;
}

.semana i {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  font-style: normal;
  font-size: 0.7rem;
  color: var(--fraco);
  background: var(--alto);
}

.semana i.sim {
  color: var(--fundo);
  background: var(--verde);
}

.marca {
  flex: none;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border: 2px solid var(--borda);
  border-radius: 50%;
  background: transparent;
  color: transparent;
}

.marca[aria-pressed='true'] {
  border-color: var(--verde);
  background: var(--verde);
  color: var(--fundo);
}
```

O botão usa o truque das abas: o estilo olha a mesma marca que o leitor de tela lê. Se um dia o verde aparecer sem o `aria-pressed`, é porque alguém criou uma segunda verdade.

Rode `npm run build`. Passa, mas ainda não dá para ver a tela: ela existe e ninguém sabe o endereço.

#### Exercício
1. Que linhas desta tela são só dela, e quais são peças que já existiam?
2. O botão tem 48 pontos. O que aconteceria com o dedo se ele tivesse 24, colado no link do nome?
3. No MyKhaos, a sequência aparece com uma chama ao lado. O que ela comunica que o número sozinho não diz?

> Dica: ao pedir uma lista nova, diga qual é o gesto principal dela. O resto da linha se organiza em volta desse gesto.

#### Perguntas
- O que sobra para a tela decidir quando as regras estão prontas? | O que aparece primeiro e como o toque fica fácil
- Para que serve aria-pressed? | Dizer que o botão tem dois estados e em qual está
- Por que as sete letras têm um rótulo só? | Para o leitor de tela dizer o resumo, e não cada letra

#### Questionário
1. A sequência aparece errada na lista. Onde procurar primeiro?
- [ ] Em LinhaHabito.tsx, que mostra o número
- [x] Em habitos.ts, que faz a conta
- [ ] Em estilo.css
> A tela mostra o que recebeu. Comece pela regra, que tem teste.
2. Por que o nome é um link e o círculo é um botão?
- [x] Um leva a outro lugar, o outro faz alguma coisa
- [ ] Link é mais rápido que botão no celular
- [ ] Porque uma linha da lista só pode ter um botão, e ele já foi usado
> A mesma regra da trilha de navegação, agora lado a lado.
3. O estilo do botão marcado depende de quê?
- [ ] De uma classe que a tela põe e tira
- [ ] Da cor do hábito escolhida pela pessoa
- [x] Do aria-pressed
> O que se vê e o que o leitor de tela lê saem da mesma marca.

### Tópico: Entrar no mapa: endereço, barra e nome
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/API/URL/hash, https://github.com/leoemfs/Central-Pessoal

#### Ficha do bloco
- **É:** navegação.
- **Mora em:** `src/App.tsx` (`SECTIONS`) e `src/moduleBar.ts`.
- **Liga com:** a barra, o topo, a trilha do voltar e a gaveta do menu.

#### Explicação
A tela está pronta e ninguém chega nela. Para existir no app, um módulo precisa de um **lugar**: endereço, nome, ícone e, se merecer, um espaço na barra.

Na parte 2 você juntou tudo isso numa lista só. Hoje ela paga o investimento. Uma ficha a mais, e quatro coisas passam a funcionar sem nenhuma outra linha: o endereço, a barra, o nome no topo e o voltar.

Compare com o jeito espalhado: um `if` a mais no `App`, um botão a mais na barra, um título a mais no topo. Quatro lugares para lembrar e, um dia, um esquecido.

#### Exemplo
A ficha de Rotinas, no MyKhaos:

```
// src/App.tsx
{ path: 'rotinas',
  label: 'Rotinas',
  icon: 'clock',
  view: RotinasPage,
  fab: 'rotinas/novo' },
```

E como ela aparece na barra do módulo Corpo e mente:

```
// src/moduleBar.ts
{ id: 'rotinas',
  label: 'Rotinas',
  icon: 'clock',
  to: 'rotinas',
  section: 'rotinas' },
```

São duas listas porque são duas perguntas: que telas existem, e quais ficam a um toque de distância. A segunda é bem menor que a primeira.

#### Vamos construir
Dois desenhos novos em `src/Icone.tsx`, dentro da lista `D`. O segundo é para daqui a quatro aulas:

```
  repete:
    'M4 11V9a3 3 0 0 1 3-3h12' +
    'M16 3l3 3-3 3' +
    'M20 13v2a3 3 0 0 1-3 3H5' +
    'M8 21l-3-3 3-3',
  sino:
    'M6 16v-5a6 6 0 0 1 12 0v5' +
    'l2 2H4zM10 21h4',
```

No `src/mapa.tsx`, importe `Habitos` de `./telas/Habitos.tsx` e ponha a ficha entre Contas e Opções:

```
// mini-khaos/src/mapa.tsx
  { id: 'habitos',
    nome: 'Hábitos',
    icone: 'repete',
    View: Habitos },
```

Rode. A barra tem quatro lugares, o topo diz **Hábitos**, a seta volta ao Início. Recarregue: continua lá.

Olhe a barra em 360 de largura. Quatro nomes e o **+** ainda respiram. Um quinto já apertaria. No MyKhaos, com catorze módulos, a barra tem só três lugares e muda conforme o módulo; o resto mora na gaveta.

#### Exercício
1. Digite `#/habitos` na barra de endereço. Que partes do app souberam responder, e nenhuma delas foi mexida hoje?
2. Se entrar um quinto módulo, qual sai da barra? Decida por quantas vezes na semana você usa.
3. No GitHub, abra `src/moduleBar.ts` e procure `more`. O que são as opções a mais?

> Dica: um módulo novo pede um lugar na barra por ser novo. Dê o lugar depois, se o uso pedir. Tirar é sempre mais difícil que pôr.

#### Perguntas
- O que uma ficha na lista de telas resolve de uma vez? | Endereço, barra, nome no topo e voltar
- Por que a barra e a lista de telas são coisas diferentes no MyKhaos? | Uma diz que telas existem; a outra, quais ficam a um toque
- Como decidir quem fica na barra? | Pelo uso na semana, e não pela novidade

#### Questionário
1. Você criou a ficha da tela, mas esqueceu o ícone. O que acontece no mini-khaos?
- [ ] O endereço para de funcionar
- [ ] O build falha, porque o ícone é obrigatório em todas as telas
- [x] A tela abre, só não aparece na barra
> O ícone é opcional na ficha. É ele que leva a tela para a barra.
2. O que fez a seta de voltar funcionar na tela nova?
- [x] A trilha, que calcula o nível de cima pelo destino
- [ ] Um código no componente Habitos
- [ ] O navegador, que já entende telas de aplicativos
> A tela nova não tem nenhuma linha sobre voltar.
3. O MyKhaos tem catorze módulos e três lugares no meio da barra. Como isso cabe?
- [ ] Os ícones diminuem conforme os módulos aumentam
- [x] A barra muda conforme o módulo aberto, e o resto fica na gaveta
- [ ] Só os três primeiros módulos abrem no celular
> Poucos lugares, escolhidos pelo que a pessoa está fazendo.

### Tópico: O + de cada tela
Fontes: https://pt-br.react.dev/learn/passing-props-to-a-component, https://pt-br.react.dev/learn/conditional-rendering

#### Ficha do bloco
- **É:** navegação e tela.
- **Mora em:** `src/App.tsx` (`fab`).
- **Liga com:** a lista de telas, os atalhos do ícone e os links de tela vazia.

#### Explicação
O **+** do mini-khaos só sabe criar gasto. Em Hábitos, a pessoa toca nele esperando criar um hábito, e abre o formulário errado.

O botão é um só. O que muda é a **resposta**, e quem sabe a resposta é a tela aberta. Então ela vai para a ficha da tela: "aqui, o + abre isto".

E no Início, que não é de ninguém? Lá o + pergunta: gasto ou hábito?

#### Exemplo
No MyKhaos, cada tela tem o campo `fab`, com o endereço do que o + abre. O código do botão lê a ficha:

```
// src/App.tsx
if (own) own.click();
else if (section.fab
  === 'rapido')
  setQuickOpen(true);
else if (section.fab)
  goReplace(section.fab);
```

São três casos, em ordem. A tela tem um + próprio? Usa o dela. É o Início? Abre o menu rápido. Tem endereço na ficha? Vai para ele.

#### Vamos construir
Primeiro o formulário, `src/NovoHabito.tsx`:

```
// mini-khaos/src/NovoHabito.tsx
import { useState } from 'react';
import type {
  SubmitEvent,
} from 'react';
import {
  Campo,
} from './campos.tsx';
import {
  criarHabito,
} from './dados.ts';
import {
  adicionarHabito,
} from './habitos.ts';
import {
  Janela,
} from './Janela.tsx';
import {
  useLoja,
} from './loja.tsx';

export function NovoHabito(
  { fechar }:
  { fechar: () => void },
) {
  const { mudar } = useLoja();
  const [nome, setNome] =
    useState('');
  const limpo = nome.trim();

  function guardar(
    e: SubmitEvent,
  ) {
    e.preventDefault();
    if (!limpo) return;
    const novo =
      criarHabito(limpo);
    mudar((d) =>
      adicionarHabito(d, novo),
    );
    fechar();
  }

  return (
    <Janela
      titulo="Novo hábito"
      fechar={fechar}
    >
      <form
        className="form"
        onSubmit={guardar}
      >
        <Campo nome="O que fazer">
          <input
            value={nome}
            onChange={(e) =>
              setNome(
                e.target.value,
              )
            }
          />
        </Campo>
        <button
          className="bt forte"
          disabled={!limpo}
        >
          Guardar
        </button>
      </form>
    </Janela>
  );
}
```

Depois a pergunta do Início. Ela fecha a própria janela **e** vai a outro lugar, a dupla perigosa da parte 2. Uma função no fim de `src/navegar.ts` resolve de uma vez:

```
// mini-khaos/src/navegar.ts
export function fecharEIr(
  fechar: () => void,
  para: string,
) {
  fechar();
  assentar(() => ir(para));
}
```

E a janela, em `src/EscolherNovo.tsx`:

```
// mini-khaos/src/EscolherNovo.tsx
import {
  Janela,
} from './Janela.tsx';
import {
  fecharEIr,
} from './navegar.ts';

const OPCOES = [
  { nome: 'Gasto',
    para: 'contas/novo' },
  { nome: 'Hábito',
    para: 'habitos/novo' },
];

export function EscolherNovo(
  { fechar }:
  { fechar: () => void },
) {
  return (
    <Janela
      titulo="Criar"
      fechar={fechar}
    >
      <div className="botoes">
        {OPCOES.map((o) => (
          <button
            key={o.para}
            className="bt"
            onClick={() =>
              fecharEIr(
                fechar, o.para,
              )
            }
          >
            {o.nome}
          </button>
        ))}
      </div>
    </Janela>
  );
}
```

Agora a ficha. Em `src/mapa.tsx`, um campo novo na interface `Tela`:

```
  /** O que o + abre. */
  Novo?: ComponentType<{
    fechar: () => void;
  }>;
```

Importe os dois formulários e ponha `Novo: Novo` na ficha de Contas e `Novo: NovoHabito` na de Hábitos.

No `src/App.tsx`, o import de `Novo` dá lugar ao de `EscolherNovo`, e a leitura da ficha ganha uma palavra:

```
// mini-khaos/src/App.tsx
  const {
    id, View,
    Novo = EscolherNovo,
  } = telaDe(rota.tela);
```

O `=` ali é um padrão: se a ficha não disser nada, vale a pergunta. O resto do `App` não muda, porque ele já dizia `<Novo fechar={...} />`.

Teste os quatro caminhos: o + em Contas, em Hábitos, no Início, e o endereço `#/habitos/novo`. O último funciona de graça, desde a aula do endereço que pede uma ação.

#### Exercício
1. Troque `fecharEIr` por `fechar(); ir(o.para);` e teste o voltar depois. O que acontece com a pilha?
2. A tela Gasto não tem `Novo`. O que o + faz lá? Você mudaria?
3. No MyKhaos, o menu do + começa com **Escreva qualquer coisa…**. Que perguntas essa linha poupa?

> Dica: ao pedir um módulo novo, diga o que o + faz em cada tela dele. É a pergunta que mais se esquece.

#### Perguntas
- Onde fica escrito o que o + abre em cada tela? | Na ficha da tela, na lista de telas
- O que o + faz no Início? | Pergunta o que criar, porque o Início não é de um módulo só
- Por que fechar e ir não podem ser no mesmo instante? | O fechar pede um voltar, que demora; a tela nova precisa esperar

#### Questionário
1. Numa tela sem o campo Novo, o que o + do mini-khaos abre?
- [ ] Nada: o botão some da barra
- [x] A pergunta do que criar
- [ ] O formulário de gasto, que foi o primeiro a existir
> EscolherNovo é o padrão da leitura da ficha.
2. Por que o link Criar um da lista vazia já funcionava antes de existir o formulário?
- [ ] Porque o link estava desligado
- [ ] Porque o React procura o formulário pelo nome
- [x] Porque ele só conhece um endereço
> A tela pediu habitos/novo. Quem atende foi ligado depois.
3. Que vantagem há em guardar o Novo na ficha, e não num if dentro do App?
- [x] A moldura continua sem saber quais módulos existem
- [ ] O app abre mais depressa, porque o if é lento
- [ ] A janela passa a fechar sozinha depois de guardar
> Módulo novo mexe na lista. A moldura fica como está.

### Tópico: O hábito por dentro: o mês e o recorde
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Date/getDay, https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/CSS_layout, https://pt-br.react.dev/learn/rendering-lists

#### Ficha do bloco
- **É:** tela de dentro, mais uma regra.
- **Mora em:** `src/modules/Habitos.tsx` (`HabitDetail` e `Heatmap`).
- **Liga com:** a lista, o mês e a pergunta de excluir.

#### Explicação
A lista responde "fiz hoje?". A tela de dentro responde "como estou indo?" e resolve um problema real: **esqueci de marcar ontem**.

Um calendário faz as duas coisas. Mostra o mês inteiro de uma vez, e cada dia é um botão. Tocou num dia passado, corrigiu.

E num dia que ainda não chegou? No plano, você respondeu que não dá. A tela tem um jeito honesto de dizer isso: o botão fica desligado.

Falta o recorde, e ele é uma conta diferente da sequência. A sequência anda de hoje para trás e para no primeiro buraco. O recorde passa por **todos** os dias e guarda a maior fila que encontrou.

#### Exemplo
No MyKhaos, quem decide se um dia pode ser tocado:

```
// Habitos.tsx
const clickable = d <= today
  && d >= begin
  && !(isAuto(h, d)
    && !h.checks.includes(d));
```

Leia em voz alta: não é futuro, não é antes de o hábito começar, e não é um dia que se marcou sozinho. Embaixo do desenho há uma frase: **Toque num dia para corrigir.**

#### Vamos construir
A regra primeiro. No fim de `src/habitos.ts`:

```
// mini-khaos/src/habitos.ts
export function recorde(
  h: Habito,
): number {
  let melhor = 0;
  let n = 0;
  let antes = '';
  for (const dia of h.feitos) {
    const veio = somaDia(dia, -1);
    n = veio === antes
      ? n + 1
      : 1;
    melhor = Math.max(melhor, n);
    antes = dia;
  }
  return melhor;
}

export const excluirHabito = (
  d: Dados,
  id: string,
): Dados => ({
  ...d,
  habitos: d.habitos.filter(
    (h) => h.id !== id,
  ),
});
```

O `recorde` só dá certo se os dias vierem em ordem e sem repetir. Vêm: a porta e o `marcar` garantem. É assim que uma regra pode ser curta, quando outra já fez a parte dela.

O teste, com `recorde` no import:

```
// mini-khaos/src/habitos.test.ts
test('a maior fila', () => {
  const h = com(
    '2026-12-01', '2026-12-02',
    '2026-12-03', '2026-12-09',
    '2026-12-10',
  );
  assert.equal(recorde(h), 3);
  assert.equal(recorde(com()), 0);
});
```

Os dias de um mês, no fim de `src/util.ts`:

```
// mini-khaos/src/util.ts
export function diasDe(
  mes: string,
): string[] {
  const [a, m] = mes
    .split('-')
    .map(Number);
  const n =
    new Date(a, m, 0).getDate();
  return Array.from(
    { length: n },
    (_, i) =>
      `${mes}-${pad(i + 1)}`,
  );
}
```

E a tela, `src/telas/Habito.tsx`. O calendário vem primeiro:

```
// mini-khaos/src/telas/Habito.tsx
import { useState } from 'react';
import {
  avisar,
} from '../avisos.tsx';
import {
  adicionarHabito, excluirHabito,
  marcar, recorde, sequencia,
} from '../habitos.ts';
import {
  useLoja,
} from '../loja.tsx';
import {
  NavMes,
} from '../mes.tsx';
import {
  voltar,
} from '../navegar.ts';
import {
  Cartao, Vazio,
} from '../pecas.tsx';
import {
  perguntar,
} from '../perguntas.tsx';
import {
  useDizTitulo,
} from '../titulo.ts';
import {
  diaMes, diasDe, emDias, hoje,
  mesDe, semanaDe,
} from '../util.ts';

function Calendario(
  { mes, feitos, tocar }:
  { mes: string;
    feitos: string[];
    tocar: (d: string) => void },
) {
  const dias = diasDe(mes);
  const coluna =
    semanaDe(dias[0]) + 1;

  return (
    <div className="calendario">
      {dias.map((d, i) => (
        <button
          key={d}
          style={
            i === 0
              ? { gridColumnStart:
                  coluna }
              : undefined
          }
          disabled={d > hoje()}
          aria-pressed={
            feitos.includes(d)
          }
          aria-label={diaMes(d)}
          onClick={() => tocar(d)}
        >
          {Number(d.slice(8))}
        </button>
      ))}
    </div>
  );
}
```

São sete colunas, uma por dia da semana. Só o dia 1 precisa saber a coluna dele; os outros caem no lugar certo, um depois do outro.

E a tela em volta:

```
// mini-khaos/src/telas/Habito.tsx
export function TelaHabito(
  { sub }: { sub: string },
) {
  const { dados, mudar } =
    useLoja();
  const [mes, setMes] =
    useState(mesDe(hoje()));
  const h = dados.habitos.find(
    (x) => x.id === sub,
  );
  useDizTitulo(
    h?.nome ?? 'Hábito',
  );

  if (!h)
    return (
      <Vazio>
        Este hábito não existe
        mais.
      </Vazio>
    );

  const n = sequencia(h, hoje());

  const apagar = async () => {
    const sim = await perguntar(
      `Excluir ${h.nome}?`,
    );
    if (!sim) return;
    voltar();
    mudar((d) =>
      excluirHabito(d, h.id),
    );
    avisar('Excluído', () =>
      mudar((d) =>
        adicionarHabito(d, h),
      ),
    );
  };

  return (
    <>
      <Cartao>
        <p>Agora: {emDias(n)}</p>
        <p>
          Recorde:{' '}
          {emDias(recorde(h))}
        </p>
      </Cartao>
      <Cartao>
        <NavMes
          mes={mes}
          onMudar={setMes}
        />
        <Calendario
          mes={mes}
          feitos={h.feitos}
          tocar={(x) =>
            mudar((d) =>
              marcar(d, h.id, x),
            )
          }
        />
      </Cartao>
      <button
        className="bt perigo"
        onClick={apagar}
      >
        Excluir hábito
      </button>
    </>
  );
}
```

A ficha, em `src/mapa.tsx`, sem ícone e com casa:

```
// mini-khaos/src/mapa.tsx
  { id: 'habito',
    nome: 'Hábito',
    casa: 'habitos',
    View: TelaHabito },
```

E o estilo:

```
/* mini-khaos/src/estilo.css */
.calendario {
  display: grid;
  grid-template-columns:
    repeat(7, 1fr);
  gap: 6px;
  margin-top: 12px;
}

.calendario button {
  min-height: 40px;
  border: none;
  border-radius: 10px;
  background: var(--alto);
}

.calendario button:disabled {
  opacity: 0.35;
}

.calendario
  [aria-pressed='true'] {
  background: var(--verde);
  color: var(--fundo);
}
```

Crie um hábito, abra, marque ontem e anteontem. O **Agora** muda na sua frente, sem ninguém mandar: ele é calculado.

#### Exercício
1. Ande até fevereiro de 2027. O dia 1 caiu na coluna certa? Confira num calendário.
2. Acrescente a linha com as letras D S T Q Q S S em cima dos dias.
3. Use o `renomear` do exercício de marcar: um botão **Renomear** no ⋮, ou o nome num campo?

> Dica: quando alguém disser que esqueceu de marcar, o pedido não é de lembrete, é de correção. Toda coisa marcada por dia precisa de um jeito de arrumar o passado.

#### Perguntas
- Qual a diferença entre sequência e recorde? | A sequência conta de hoje para trás; o recorde acha a maior fila de todas
- Por que os dias futuros ficam desligados? | Marcar o que não aconteceu estragaria as contas
- Como o calendário acerta a coluna de cada dia? | Só o dia 1 recebe a coluna; os outros seguem em ordem

#### Questionário
1. O recorde saiu errado depois de alguém juntar os dias fora de ordem. O que essa regra supõe?
- [ ] Que o hábito tem pelo menos um dia feito
- [x] Que a lista chega em ordem e sem repetir
- [ ] Que o recorde anterior está guardado na ficha
> A porta e o marcar cuidam disso, e por isso a conta pode ser curta.
2. A pessoa marcou um dia da semana passada no calendário. O que mais muda na tela?
- [x] A sequência e o recorde, se o dia emendar duas filas
- [ ] Só o quadradinho do dia
- [ ] Nada, até ela sair e voltar para a tela
> Os dois são calculados de novo a cada mudança.
3. Por que a tela Hábito não tem ícone na ficha?
- [ ] Porque ela ainda está em teste
- [ ] Porque telas com calendário não cabem na barra
- [x] Porque se chega nela por um hábito, e não pela barra
> Ela é de dentro. A casa dela, Hábitos, é que fica acesa.

### Tópico: O widget: um pedaço do módulo no Início
Fontes: https://pt-br.react.dev/learn/thinking-in-react, https://pt-br.react.dev/learn/conditional-rendering

#### Ficha do bloco
- **É:** tela, num espaço emprestado.
- **Mora em:** `src/homeCards.ts` (a lista) e `src/modules/NucleoWidgets.tsx` (o desenho).
- **Liga com:** a regra do que falta hoje e o Início.

#### Explicação
O Início é a tela mais visitada, e todo módulo quer um pedaço dela. Um **widget** é esse pedaço: a resposta mais importante do módulo, com a ação mais comum, num cartão pequeno.

Três regras separam o bom do que só ocupa lugar:

- **Responde numa olhada.** "Hábitos: 2 de 5". Quem quer mais, abre o módulo.
- **Dá para agir ali.** Se marcar exige abrir outra tela, o widget é só um anúncio.
- **Some quando não tem o que dizer.** Quem não usa hábitos não precisa de um cartão vazio lembrando disso.

E uma quarta, que você já conhece: nenhuma conta nova. O widget usa a **mesma** regra da lista.

#### Exemplo
No MyKhaos, cada widget é uma ficha numa lista, do mesmo jeito que as telas:

```
// src/homeCards.ts
{ id: 'nucleo',
  label: 'Hábitos de hoje',
  mod: 'nucleo' },
```

O `mod` diz de que módulo ele é. Guardou o módulo, o widget some junto. Quem organiza o Início só enxerga fichas, e não sabe o que é um hábito.

#### Vamos construir
Crie `src/HabitosHoje.tsx`:

```
// mini-khaos/src/HabitosHoje.tsx
import {
  avisar,
} from './avisos.tsx';
import {
  faltam, marcar,
} from './habitos.ts';
import {
  useLoja,
} from './loja.tsx';
import {
  Cartao, Vazio,
} from './pecas.tsx';
import type {
  Habito,
} from './tipos.ts';
import { hoje } from './util.ts';

export function HabitosHoje() {
  const { dados, mudar } =
    useLoja();
  const dia = hoje();
  const todos =
    dados.habitos.length;
  const lista =
    faltam(dados, dia);
  const n = todos - lista.length;
  const titulo =
    `Hábitos: ${n} de ${todos}`;

  if (!todos) return null;

  const fazer = (h: Habito) => {
    const trocar = () =>
      mudar((d) =>
        marcar(d, h.id, dia),
      );
    trocar();
    avisar(
      `Feito: ${h.nome}`, trocar,
    );
  };

  return (
    <Cartao titulo={titulo}>
      {lista.length === 0 && (
        <Vazio>
          Tudo feito hoje.
        </Vazio>
      )}
      <div
        className="fichas quebra"
      >
        {lista.map((h) => (
          <button
            key={h.id}
            onClick={() =>
              fazer(h)
            }
          >
            {h.nome}
          </button>
        ))}
      </div>
    </Cartao>
  );
}
```

O **Desfazer** saiu de graça: marcar é um interruptor, então desfazer é tocar de novo.

Em `src/telas/Inicio.tsx`, importe `HabitosHoje` de `'../HabitosHoje.tsx'`. Os dois cartões passam a dividir a tela, dentro de `<>` e `</>`, com ele depois do **Para hoje**:

```
// mini-khaos/src/telas/Inicio.tsx
      </Cartao>
      <HabitosHoje />
    </>
```

Marque um hábito pelo Início. Vá para a lista: já está verde. Desfaça pelo aviso: apagou nos dois lugares. É o mesmo fato, visto de duas janelas.

#### Exercício
1. Exclua todos os hábitos. O cartão sumiu? Agora crie um e olhe de novo.
2. O nome do hábito some da lista ao ser marcado. Que outra opção existia? Qual você prefere às dez da noite?
3. Pense num widget para Contas. Que pergunta ele responde numa olhada, e que ação cabe ali?

> Dica: antes de pedir um widget, complete a frase "abro o app e quero ver…". Se a frase tiver duas vírgulas, são três widgets.

#### Perguntas
- O que um widget precisa ter? | Uma resposta numa olhada e a ação mais comum ali mesmo
- O que o widget faz quando o módulo está vazio? | Some, em vez de mostrar um cartão vazio
- De onde vem o número do widget? | Da mesma regra que a lista usa

#### Questionário
1. O módulo Hábitos foi guardado, porque a pessoa não usa mais. O que deve acontecer com o widget?
- [ ] Ficar, mostrando 0 de 0
- [ ] Ficar cinza, para ela lembrar que ele existe
- [x] Sumir junto
> No MyKhaos, o campo mod da ficha faz essa ligação.
2. No widget, por que Desfazer chama a mesma função que marcou?
- [x] Porque marcar é um interruptor
- [ ] Porque o aviso só aceita uma função por vez
- [ ] Porque a loja guarda a versão anterior dos dados
> Tocar de novo tira o dia. Isso vale para interruptor, não para qualquer regra.
3. Marcou no Início, e a lista de Hábitos já apareceu marcada. Quem avisou a lista?
- [ ] O widget, ao fechar o aviso
- [x] Ninguém: as duas leem os mesmos dados
- [ ] A barra, quando a tela trocou
> Um fato, uma loja. As telas só mostram.

### Tópico: O sino: o que pede ação
Fontes: https://pt-br.react.dev/learn/keeping-components-pure, https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/map

#### Ficha do bloco
- **É:** regra, mais uma peça no topo.
- **Mora em:** `src/notices.ts` (a regra) e `src/Notices.tsx` (o sino).
- **Liga com:** todos os módulos que têm algo que vence, atrasa ou falta.

#### Explicação
Widget **mostra**. Aviso **pede**. A diferença parece pequena e decide tudo: um widget pode estar sempre lá; um aviso que está sempre lá vira paisagem, e no dia importante ninguém olha.

Por isso a pergunta mais difícil do sino não é o que entra, e sim **quando**. Às sete da manhã, "faltam 5 hábitos" não ajuda: o dia nem começou. Às seis da tarde, ajuda. O mesmo fato, na hora certa.

O sino é também o primeiro lugar que junta **todos** os módulos. Ele não pode conhecer as telas deles. O combinado é uma ficha simples: um texto e um endereço. Cada módulo entrega as suas, o sino empilha.

#### Exemplo
No MyKhaos, uma única regra percorre os módulos e devolve a lista. O pedaço dos hábitos:

```
// src/notices.ts
out.push({
  key: `habito:${h.id}:${today}`,
  group: 'hoje',
  kind: 'habito',
  title: h.name,
```

Repare na `key`: ela leva o dia junto. Quem dispensa o aviso de hoje volta a ser avisado amanhã, porque amanhã a chave é outra.

A função inteira recebe os dados, o dia, a hora e a situação do aparelho. Não busca nada sozinha. Dá para testar o sino das seis da tarde às nove da manhã.

#### Vamos construir
A regra ganha um arquivo só dela, porque não é de nenhum módulo. Crie `src/pendente.ts`:

```
// mini-khaos/src/pendente.ts
import {
  faltam,
} from './habitos.ts';
import {
  urgentes,
} from './regras.ts';
import type {
  Dados,
} from './tipos.ts';

export interface Pendente {
  id: string;
  texto: string;
  /** Endereço, sem o #/. */
  para: string;
}

const NOITE = 18;

export function pendentes(
  d: Dados,
  dia: string,
  hora: number,
): Pendente[] {
  const contas =
    urgentes(d, dia).map((g) => ({
      id: g.id,
      texto: g.vence < dia
        ? `${g.nome} venceu`
        : `${g.nome} vence hoje`,
      para: `gasto/${g.id}`,
    }));
  if (hora < NOITE) return contas;

  const habitos =
    faltam(d, dia).map((h) => ({
      id: h.id,
      texto: `Falta: ${h.nome}`,
      para: `habito/${h.id}`,
    }));
  return [...contas, ...habitos];
}
```

O teste, em `src/pendente.test.ts`:

```
// mini-khaos/src/pendente.test.ts
import { test } from 'node:test';
import assert
  from 'node:assert/strict';
import {
  criarGasto, criarHabito, vazio,
} from './dados.ts';
import {
  pendentes,
} from './pendente.ts';

const luz = criarGasto(
  'Luz', 150, '2026-12-09',
);
const d = {
  ...vazio(),
  gastos: [luz],
  habitos: [criarHabito('Ler')],
};
const textos = (
  dia: string, hora: number,
) =>
  pendentes(d, dia, hora)
    .map((p) => p.texto);

test('de manhã, só contas',
  () => {
    assert.deepEqual(
      textos('2026-12-10', 9),
      ['Luz venceu'],
    );
  });

test('às 18h, os hábitos',
  () => {
    assert.deepEqual(
      textos('2026-12-09', 18),
      ['Luz vence hoje',
        'Falta: Ler'],
    );
  });
```

E a peça, `src/Sino.tsx`:

```
// mini-khaos/src/Sino.tsx
import { useState } from 'react';
import {
  BotaoIcone,
} from './Icone.tsx';
import {
  Janela,
} from './Janela.tsx';
import {
  useLoja,
} from './loja.tsx';
import {
  fecharEIr,
} from './navegar.ts';
import {
  Vazio,
} from './pecas.tsx';
import {
  pendentes,
} from './pendente.ts';
import { hoje } from './util.ts';

export function Sino() {
  const { dados } = useLoja();
  const [aberto, setAberto] =
    useState(false);
  const fechar = () =>
    setAberto(false);
  const lista = pendentes(
    dados, hoje(),
    new Date().getHours(),
  );
  const n = lista.length;

  return (
    <div className="sino">
      <BotaoIcone
        nome="sino"
        fala={`Avisos: ${n}`}
        onClick={() =>
          setAberto(true)
        }
      />
      {n > 0 && <b>{n}</b>}
      {aberto && (
        <Janela
          titulo="Avisos"
          fechar={fechar}
        >
          {n === 0 && (
            <Vazio>
              Nada pendente.
            </Vazio>
          )}
          {lista.map((p) => (
            <button
              key={p.id}
              className="aviso-bt"
              onClick={() =>
                fecharEIr(
                  fechar, p.para,
                )
              }
            >
              {p.texto}
            </button>
          ))}
        </Janela>
      )}
    </div>
  );
}
```

Quem lê o relógio é a peça. A regra só recebe a hora.

No `src/Topo.tsx`, importe o `Sino` e ponha `<Sino />` logo depois do `<h1>`. E o estilo:

```
/* mini-khaos/src/estilo.css */
.de-cima h1 {
  flex: 1;
}

.sino {
  position: relative;
}

.sino b {
  position: absolute;
  top: 2px;
  right: 0;
  min-width: 18px;
  border-radius: 9px;
  font-size: 0.7rem;
  text-align: center;
  background: var(--vermelho);
  color: var(--fundo);
  pointer-events: none;
}

.aviso-bt {
  display: block;
  width: 100%;
  min-height: 48px;
  padding: 0;
  border: none;
  border-top:
    1px solid var(--borda);
  background: transparent;
  text-align: left;
}
```

O `pointer-events: none` deixa o toque atravessar o número e chegar ao botão. Sem ele, acertar bem em cima do número não abriria nada.

Guarde uma conta vencida e toque no sino. O aviso leva direto a ela.

#### Exercício
1. São 21h e falta um hábito, mas o sino não mostra. O que você testaria primeiro: a regra ou a peça?
2. O **Para hoje** do Início e o sino mostram as mesmas contas. É repetição? Pense em quem está em outra tela.
3. No MyKhaos, em Configurações, ache a lista **Avisos e widgets**. O que significa escolher **Os dois**?

> Dica: ao pedir um aviso, diga três coisas: o que aconteceu, a partir de que hora ou dia, e para onde o toque leva.

#### Perguntas
- Qual a diferença entre widget e aviso? | O widget mostra; o aviso pede uma ação
- Por que a chave do aviso leva o dia no MyKhaos? | Para o aviso dispensado hoje voltar amanhã
- Por que a regra recebe a hora em vez de ler o relógio? | Para dar para testar qualquer hora

#### Questionário
1. Qual destes merece ir para o sino, e não só para um widget?
- [ ] O total gasto no mês até agora
- [x] Uma conta que venceu ontem
- [ ] A foto do dia, no Diário
> Aviso é o que pede uma ação. Os outros são bons de ver, sem pressa.
2. O sino sabe abrir um gasto e um hábito. Que código dos módulos ele conhece?
- [ ] As duas telas, com os nomes dos componentes
- [ ] Os formulários de cada um
- [x] Nenhum: ele tem um texto e um endereço
> A ficha é igual para todos. Módulo novo entrega fichas e pronto.
3. Um aviso aparece todos os dias, o dia inteiro. Qual é o problema?
- [x] A pessoa para de olhar o sino
- [ ] O app fica mais lento a cada abertura
- [ ] O número do sino passa de 9 e não cabe
> Aviso demais é igual a aviso nenhum.

### Tópico: Módulos que conversam pelas regras
Fontes: https://pt-br.react.dev/learn/keeping-components-pure, https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/input/checkbox

#### Ficha do bloco
- **É:** regra que junta dois módulos.
- **Mora em:** `src/remedios.ts` (`syncHabit`), `src/practices.ts` (`markLinked`) e outras.
- **Liga com:** o Mapa dos módulos, na Central, que registra cada conversa dessas.

#### Explicação
A última linha do plano: guardar um gasto pode marcar um hábito. Quem quer criar o costume de anotar os gastos não deveria ter que anotar o gasto **e** marcar que anotou.

Onde escrever isso? O lugar tentador é a tela: depois de guardar, chamar o `marcar`. Aí alguém cria outro jeito de guardar gasto, por voz ou por atalho, e esquece a segunda linha. A ligação passa a funcionar às vezes, que é pior que não funcionar.

No MyKhaos, módulos conversam por **regras**. Uma regra única sabe guardar o gasto e cuidar das consequências. Toda tela chama essa.

Há uma armadilha esperando. `marcar` é um interruptor. O primeiro gasto do dia marca, o segundo **desmarca**. A ligação precisa de outra regra: **fazer**, que marca se ainda não está marcado e, se já está, não mexe.

#### Exemplo
O sino do MyKhaos tem o botão **Fiz** para hábitos. O mesmo cuidado, numa linha:

```
// src/notices.ts
return h
  && !h.checks.includes(today)
  ? toggleCheck(h.id, today)(d)
  : d;
```

E os remédios. Quando todas as doses do dia são tomadas, o hábito ligado é marcado:

```
// src/remedios.ts
const has =
  h.checks.includes(day);
if (done === has) return h;
```

"O que deveria ser já é? Então não mexa." Uma regra assim pode rodar dez vezes, e o resultado é o mesmo da primeira.

#### Vamos construir
É um campo novo, e a receita é a de sempre. Em `src/tipos.ts`, na ficha `Habito`:

```
  /** Guardar gasto marca. */
  comGasto: boolean;
```

Em `src/dados.ts`, o `criarHabito` ganha um segundo pedido, já com reserva, e o devolve na ficha:

```
// mini-khaos/src/dados.ts
export function criarHabito(
  nome: string,
  comGasto = false,
): Habito {
  const agora = new Date();
  return {
    id: crypto.randomUUID(),
    nome,
    feitos: [],
    comGasto,
    criadoEm: agora.toISOString(),
  };
}
```

E a porta, em `consertarHabito`, embaixo de `feitos`:

```
    comGasto: r.comGasto === true,
```

Só o `true` de verdade liga. Campo que falta, texto ou qualquer outra coisa vira `false`, e um hábito antigo continua como era.

No fim de `src/habitos.ts`, a regra que não desmarca:

```
// mini-khaos/src/habitos.ts
export function fazer(
  d: Dados,
  id: string,
  dia: string,
): Dados {
  const falta = faltam(d, dia)
    .some((h) => h.id === id);
  return falta
    ? marcar(d, id, dia)
    : d;
}
```

E a conversa, num arquivo que não é de nenhum dos dois, `src/ligacoes.ts`:

```
// mini-khaos/src/ligacoes.ts
import {
  fazer,
} from './habitos.ts';
import {
  adicionar,
} from './regras.ts';
import type {
  Dados, Gasto,
} from './tipos.ts';

export function guardarGasto(
  d: Dados,
  novo: Gasto,
  dia: string,
): Dados {
  const ids = d.habitos
    .filter((h) => h.comGasto)
    .map((h) => h.id);
  return ids.reduce(
    (x, id) => fazer(x, id, dia),
    adicionar(d, novo),
  );
}
```

O teste que importa é o dos **dois** gastos, em `src/ligacoes.test.ts`:

```
// mini-khaos/src/ligacoes.test.ts
import { test } from 'node:test';
import assert
  from 'node:assert/strict';
import {
  criarGasto, criarHabito, vazio,
} from './dados.ts';
import {
  guardarGasto,
} from './ligacoes.ts';

const dia = '2026-12-10';
const pao =
  criarGasto('Pão', 20, dia);
const cha =
  criarGasto('Chá', 9, dia);

test('dois gastos, um dia',
  () => {
    let d = {
      ...vazio(),
      habitos: [
        criarHabito(
          'Anotar gastos', true,
        ),
        criarHabito('Ler'),
      ],
    };
    d = guardarGasto(d, pao, dia);
    d = guardarGasto(d, cha, dia);
    const [anotar, ler] =
      d.habitos;
    assert.equal(
      d.gastos.length, 2,
    );
    assert.deepEqual(
      anotar.feitos, [dia],
    );
    assert.deepEqual(
      ler.feitos, [],
    );
  });
```

Troque `fazer` por `marcar` em `ligacoes.ts` e rode. Vermelho: o segundo gasto desmarcou. Desfaça.

Agora as telas. Em `src/Novo.tsx`, `guardarGasto` entra no lugar de `adicionar`:

```
// mini-khaos/src/Novo.tsx
    mudar((d) =>
      guardarGasto(
        d, novo, hoje(),
      ),
    );
```

Em `src/NovoHabito.tsx`, um estado, o pedido a mais e a caixinha, antes do botão:

```
// mini-khaos/src/NovoHabito.tsx
  const [comGasto, setComGasto] =
    useState(false);
```

```
// mini-khaos/src/NovoHabito.tsx
    const novo = criarHabito(
      limpo, comGasto,
    );
```

```
// mini-khaos/src/NovoHabito.tsx
        <label className="liga">
          <input
            type="checkbox"
            checked={comGasto}
            onChange={(e) =>
              setComGasto(
                e.target.checked,
              )
            }
          />
          Marcar quando eu guardar
          um gasto
        </label>
```

```
/* mini-khaos/src/estilo.css */
.liga {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
}

.liga input {
  width: 22px;
  height: 22px;
  accent-color: var(--verde);
}
```

Crie o hábito "Anotar gastos" com a caixinha ligada, guarde dois gastos e olhe o Início.

#### Cuidados
- Excluir o gasto não desmarca o hábito, e está certo: a pessoa anotou. Mas é uma **decisão**, então escreva no plano.
- Ligação entre módulos vai para o mapa do projeto. Quem mexer em gastos daqui a um ano precisa saber que hábitos dependem dali.

#### Exercício
1. Atualize o `docs/habitos.md`: a ligação com Gastos ficou como você tinha escrito?
2. Que outra ação do mini-khaos poderia marcar um hábito? Escreva só o nome da regra e o teste.
3. No GitHub, abra a Central e leia a linha de Hábitos no Mapa dos módulos. Conte as ligações.

> Dica: ao pedir uma ligação entre dois módulos, diga também o que acontece na segunda vez no mesmo dia e o que acontece ao desfazer. É onde elas quebram.

#### Perguntas
- Onde deve ficar a ligação entre dois módulos? | Numa regra que toda tela chama, e não na tela
- Qual a diferença entre marcar e fazer? | Marcar liga e desliga; fazer só liga, quantas vezes rodar
- Por que o campo novo só aceita true de verdade? | Para um registro antigo ou torto continuar desligado

#### Questionário
1. A ligação foi escrita dentro do formulário de gasto. O que vai dar errado um dia?
- [ ] O formulário não vai conseguir chamar duas regras
- [ ] O TypeScript vai recusar o import de hábitos
- [x] Outro jeito de guardar gasto vai esquecer dela
> Na regra, todos os caminhos passam por ela. Na tela, só um.
2. Com marcar no lugar de fazer, o que acontece com três gastos no mesmo dia?
- [x] O hábito termina marcado, por sorte
- [ ] O hábito termina desmarcado
- [ ] O app guarda o dia três vezes na lista
> Marca, desmarca, marca. Com quantidade par, o defeito aparece.
3. Uma regra que pode rodar dez vezes com o mesmo resultado é boa para quê?
- [ ] Para deixar o app mais rápido
- [x] Para ações que podem se repetir sem ninguém perceber
- [ ] Para substituir os testes nas partes mais simples do app
> Toque duplo, voz, sincronização: repetir é comum, e não pode estragar.

### Tópico: O módulo pronto: conferir e guardar
Fontes: https://github.com/leoemfs/Central-Pessoal/blob/main/docs/padrao-do-app.md, https://docs.github.com/pt/pull-requests/reference/pull-requests

#### Ficha do bloco
- **É:** jeito de trabalhar.
- **Mora em:** `docs/padrao-do-app.md`, a lista de conferência.
- **Liga com:** tudo o que você fez nesta trilha.

#### Explicação
Um módulo está pronto quando o autor cansou de mexer? Seria bom, mas não. Está pronto quando passa numa lista escrita **antes**, num dia calmo, por alguém que já errou aquilo.

A lista existe porque os esquecimentos se repetem. O modo claro. O nome comprido. A lista vazia. O registro excluído em outra aba. Ninguém esquece por preguiça: esquece porque estava olhando para a parte difícil.

No MyKhaos, a lista tem dezenas de itens, em grupos: barra de cima, mês, barra de baixo, abas, texto, visual, ajuda, avisos e widgets, dados e testes. Cada item nasceu de um defeito ou de um pedido, e muitos trazem a data.

#### Exemplo
Dois itens reais da lista, em Dados e testes: "Campo novo tem padrão em `normalize()`, com teste" e "Regra nova em `src/*.ts` com teste". Você cumpriu os dois sem saber que eram regra.

E um que o mini-khaos não tem: todo módulo novo ganha um guia **Como usar**, com os primeiros passos. Quem construiu acha o módulo óbvio. É a única pessoa que acha.

#### Vamos construir
Crie `docs/padrao.md` no mini-khaos:

```
# Tela ou módulo novo

## Dados
- [ ] campo novo tem reserva
- [ ] teste com dados antigos
- [ ] entra no backup

## Regras
- [ ] cada conta num lugar só
- [ ] teste do vazio e da virada
- [ ] rodar duas vezes não estraga

## Tela
- [ ] lista vazia tem recado
- [ ] nome comprido não quebra
- [ ] claro, escuro, 360 e largo
- [ ] o + faz o que se espera

## Navegação
- [ ] recarregar mantém o lugar
- [ ] voltar sobe um nível
- [ ] item excluído tem recado
```

E passe o módulo Hábitos por ela. O backup merece atenção: baixe a cópia, apague um hábito, abra o arquivo. Voltou? Você não escreveu nenhuma linha de backup nesta trilha. Ele guarda `Dados` inteiro, e a porta conhece a ficha nova.

Faça também o teste do tempo, o mais esquecido de todos: abra uma cópia baixada **antes** desta trilha, se você tiver uma. Os gastos entram, a lista de hábitos fica vazia, nada quebra.

Tudo certo? Guarde:

```
npm test
npm run build
git add -A
git commit -m "Módulo Hábitos"
```

Se você trabalhou no ramo `habitos`, traga para o principal:

```
git switch main
git merge habitos
```

Volte ao plano da primeira aula e compare. O que mudou no caminho? Costumam ser duas coisas: a tela fica mais simples do que o desenho, e a ligação entre módulos dá mais trabalho do que parecia.

#### Exercício
1. Acrescente à lista um item que **você** esqueceu nesta trilha. É assim que ela melhora.
2. Conte as linhas de tela, de regra e de teste do módulo. A proporção surpreendeu?
3. Escreva o **Como usar** do módulo Hábitos em quatro frases, para alguém que nunca viu o app.

> Dica: quando um defeito escapar, conserte duas coisas: o defeito e a lista que deixou ele passar.

#### Perguntas
- Quando um módulo está pronto? | Quando passa na lista de conferência, escrita antes
- Por que o backup de hábitos funcionou sem código novo? | Ele guarda os dados inteiros, e a porta conhece a ficha
- O que fazer quando um defeito escapa da conferência? | Consertar o defeito e acrescentar o item na lista

#### Questionário
1. O módulo funciona no seu computador, com cinco hábitos de exemplo. O que ainda não foi testado?
- [ ] Nada: se funciona com cinco, funciona com todos
- [x] Lista vazia, dados antigos e celular
- [ ] A velocidade da conta de dias seguidos com milhares de hábitos
> Os exemplos são os casos felizes. A lista existe para os outros.
2. De onde vem a maior parte dos itens da lista do MyKhaos?
- [ ] De um modelo pronto da internet
- [ ] Do manual do React, que traz uma lista parecida
- [x] De defeitos e pedidos que já aconteceram
> Cada item é uma lição guardada, e muitos têm data.
3. Um backup de antes do módulo é aberto hoje. O que deve acontecer?
- [x] Os gastos entram e os hábitos ficam vazios
- [ ] O app recusa o arquivo, por ser de uma versão antiga
- [ ] Os hábitos de hoje são misturados com o arquivo
> A porta completa o que falta. Era o primeiro teste da ficha nova.

# Prova: Um módulo do zero
1. Em que ordem o módulo Hábitos foi construído?
- [ ] Tela, dados, regras, plano
- [x] Plano, dados, regras com teste, telas
- [ ] Regras, plano, telas, dados
> Quem começa pela tela costuma desenhar três vezes.
2. A tela mostra o recorde de dias seguidos. Onde ele fica guardado?
- [x] Em lugar nenhum: é calculado dos dias feitos
- [ ] Na ficha do hábito
- [ ] No sessionStorage, para não calcular toda hora
> Guarde o fato, calcule o resto.
3. Alguém abre um backup de antes de o módulo existir. Quem evita que o app quebre?
- [ ] A tela Hábitos, que confere a lista antes de mostrar
- [ ] O próprio arquivo de backup
- [x] A porta dos dados
> A lista que falta vira lista vazia, e o resto entra normal.
4. São nove da manhã, ontem foi feito e hoje ainda não. O que a sequência faz com hoje?
- [ ] Quebra: o dia está vazio
- [x] Ignora: começa a contar de ontem
- [ ] Conta como feito até a meia-noite
> Hoje pendente não soma e não quebra.
5. O módulo novo entrou na lista de telas. O que ainda precisou mudar para a seta de voltar funcionar?
- [ ] A trilha, com um caso novo
- [ ] O topo, com o nome da tela
- [x] Nada
> A trilha é calculada pelo destino, com o que a ficha diz.
6. Qual destes é um bom aviso para o sino?
- [x] A conta de luz vence hoje
- [ ] Você já marcou três hábitos
- [ ] O app tem um módulo novo, conheça agora
> Pede uma ação, tem prazo e leva a um lugar.
7. Guardar um gasto marca um hábito. Que regra usar para o segundo gasto do dia não estragar?
- [ ] A que marca e desmarca
- [x] A que só marca se ainda não está marcado
- [ ] A que conta quantos gastos já foram guardados no dia
> Repetir precisa dar o mesmo resultado da primeira vez.
8. Como o App sabe qual formulário o + deve abrir?
- [ ] Por um if para cada módulo
- [ ] Pelo último formulário que a pessoa usou
- [x] Pela ficha da tela aberta
> A resposta mora na lista de telas, e a moldura não conhece os módulos.

## Trilha: Publicar e trabalhar com o Claude
Descrição: O mini-khaos sai do computador: endereço próprio, ícone no celular, uso sem internet, versões novas sem susto e o jeito de trabalhar que mantém o app de pé.

O mini-khaos tem dados, regras, telas, navegação e dois módulos. Só que ele mora num computador, e some quando você fecha o terminal. Nesta trilha ele ganha um **endereço**, um ícone no celular e uma vida longa.

São duas metades. Na primeira, o caminho até o bolso: publicar, instalar, abrir sem internet, receber versão nova. Na segunda, o que segura tudo depois: os segredos, os testes que barram erro, as regras escritas para o Claude, a memória do projeto e o que fazer quando algo dá errado no ar.

A segunda metade tem menos código e vale mais. Qualquer pessoa publica um app uma vez. Mudar esse app cem vezes, sem quebrar o que as pessoas já usam, é outra conversa. O MyKhaos já passou de setecentos pedidos de mudança, e é dali que vêm os exemplos.

Você vai precisar de uma conta gratuita no GitHub e de um celular.

> Onde estiver escrito `SEU-USUARIO`, ponha o nome da sua conta no GitHub.

> Use só dados de mentira enquanto treina. O código que você vai publicar fica à vista de qualquer pessoa, e isso inclui os exemplos dentro dele.

### Tópico: Do seu computador para o GitHub
Fontes: https://docs.github.com/pt/repositories/creating-and-managing-repositories/creating-a-new-repository, https://docs.github.com/pt/get-started/git-basics/ignoring-files, https://git-scm.com/docs/git-push/pt_BR

#### Ficha do bloco
- **É:** ferramenta.
- **Mora em:** `.gitignore` e no repositório `Central-Pessoal`, no GitHub.
- **Liga com:** a publicação, os testes automáticos e o Claude, que trabalha em cima dessa cópia.

#### Explicação
O Git que você usou até aqui guarda a história **no seu computador**. O GitHub guarda uma cópia dessa história **num lugar com endereço**. Se o computador quebrar, a história sobrevive. E é de lá que sai o site.

Mandar a história para lá se chama **push**. Trazer de lá se chama **pull**. Os dois lados têm a história inteira, então nenhum é "o verdadeiro": eles se acertam a cada push e pull.

O repositório pode ser **público** ou **privado**. No plano gratuito, o GitHub Pages, que é quem vai servir o site, só trabalha com repositório público. O do MyKhaos é público, e isso não expõe a vida de ninguém: o que fica lá é o **código**. Os dados de quem usa ficam no aparelho de quem usa.

Nem tudo vai. O arquivo `.gitignore` diz o que o Git deve fingir que não vê.

#### Exemplo
O começo do `.gitignore` do MyKhaos:

```
// .gitignore
node_modules
dist
*.log
.DS_Store
```

As duas primeiras linhas você já conhece: as peças baixadas e o app montado. As duas dá para gerar de novo, então não vale carregar. A terceira são os diários de erro do npm. A última é um arquivo que o Mac cria em toda pasta.

#### Vamos construir
Abra o `.gitignore` do mini-khaos. O Vite criou um para você. Confira se `node_modules` e `dist` estão nele.

No site do GitHub, toque no **+** do topo e em **New repository**. O nome é `mini-khaos`, a visibilidade é **Public**. Não marque README nem nenhum outro arquivo: o repositório precisa nascer vazio, porque a história já existe no seu computador.

A página seguinte mostra um endereço que termina em `.git`. Copie. No terminal, dentro do projeto, ponha esse endereço no lugar de `ENDERECO`:

```
git remote add origin ENDERECO
git branch -M main
git push -u origin main
```

Uma linha de cada vez. A primeira diz para onde mandar, e chama esse lugar de `origin`. A segunda garante que o ramo principal se chama `main`. A terceira manda tudo. No primeiro push, o GitHub pede que você entre na sua conta pelo navegador.

Recarregue a página do repositório. Sua história está lá, commit por commit, desde a parte 1.

Daqui para a frente, guardar uma etapa são três passos:

```
git add -A
git commit -m "O que mudou"
git push
```

#### Cuidados
- Antes do primeiro push, olhe os arquivos e os exemplos: nomes de verdade, valores de verdade, cópias de backup esquecidas na pasta. Apagar depois não resolve, porque a **história** guarda a versão antiga.
- O arquivo `package-lock.json` **vai** para o GitHub. Ele é a nota fiscal das peças, e o robô da próxima aula precisa dela.

#### Exercício
1. No GitHub, toque no número de commits e abra um da parte 2. O que está em verde e o que está em vermelho?
2. Crie um arquivo `teste.log`, confira se o seu `.gitignore` o ignora com `git status` e apague.
3. Procure `Central-Pessoal` no GitHub e conte os commits. Qual foi o primeiro?

> Dica: um commit por etapa pequena, com um nome que diga o que mudou. Daqui a três meses, o nome do commit é a única pista do porquê.

#### Perguntas
- Qual a diferença entre Git e GitHub? | O Git guarda a história; o GitHub guarda uma cópia dela com endereço
- O que o .gitignore faz? | Diz ao Git que arquivos não devem ir
- Por que o repositório público do MyKhaos não expõe os dados de quem usa? | Lá só há código; os dados ficam no aparelho

#### Questionário
1. O push foi feito e a pasta node_modules não apareceu no GitHub. O que houve?
- [ ] O push parou no meio, porque a pasta é grande
- [x] Está certo: o .gitignore deixou ela de fora
- [ ] Falta um commit só para ela
> Quem baixar o projeto roda npm install e ela volta.
2. Um backup com dados reais foi num commit antigo. Você apagou o arquivo e fez outro push. Ele sumiu?
- [ ] Sim, o GitHub só mostra a última versão
- [ ] Sim, mas só depois de alguns dias
- [x] Não: continua na história
> Por isso a conferência vem antes do primeiro push.
3. Por que criar o repositório vazio, sem README?
- [x] Porque a história já existe no seu computador
- [ ] Porque o README deixa o site mais lento
- [ ] Porque arquivos criados pelo site do GitHub não podem ser editados
> Com dois começos diferentes, o primeiro push seria recusado.

### Tópico: O robô que publica
Fontes: https://docs.github.com/pt/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages, https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site, https://vite.dev/guide/static-deploy

#### Ficha do bloco
- **É:** ferramenta.
- **Mora em:** `.github/workflows/deploy.yml`.
- **Liga com:** os testes, a montagem e o ramo `main`.

#### Explicação
Dá para publicar à mão: montar, abrir o site, arrastar arquivos. Funciona até o dia em que alguém esquece de rodar os testes, ou publica a pasta de ontem.

No GitHub existe um computador emprestado que segue uma **receita**. A receita é um arquivo de texto, guardado com o código. Ela diz **quando** rodar e **o que** fazer, em ordem. Se um passo falha, os seguintes não acontecem.

Repare no que isso compra. O último passo é publicar. Tudo que vem antes é um portão. Teste vermelho? O site continua como estava. Ninguém precisa lembrar de nada.

#### Exemplo
A receita do MyKhaos começa dizendo quando:

```
// deploy.yml
on:
  push:
    branches: [main]
  workflow_dispatch:
```

Rode quando algo chegar ao `main`. O `workflow_dispatch` acrescenta um botão na página do GitHub, para rodar à mão quando for preciso.

Ela é dividida em dois trabalhos, um que monta e um que publica. A ligação entre eles é uma linha:

```
// deploy.yml
deploy:
  needs: build
```

O segundo **precisa** do primeiro. O do mini-khaos cabe num trabalho só.

#### Vamos construir
Primeiro, no site do GitHub, dentro do repositório: **Settings**, depois **Pages**, e em **Source** escolha **GitHub Actions**. Se pular essa parte, a primeira publicação falha no último passo.

Agora a receita. Crie as pastas `.github` e, dentro dela, `workflows`, com o ponto no começo da primeira. O arquivo é `publicar.yml`:

```
# mini-khaos: publicar.yml
name: Publicar

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  publicar:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
    steps:
    - uses: actions/checkout@v7
    - uses: actions/setup-node@v7
      with:
        node-version: 24
        cache: npm
    - run: npm ci
    - run: npm test
    - run: npm run build
    - uses:
        actions/upload-pages-artifact@v5
      with:
        path: dist
    - uses:
        actions/deploy-pages@v5
```

Neste tipo de arquivo, os **espaços do começo da linha** são a gramática: dizem o que está dentro de quê. Um espaço a mais muda o sentido. E ele aceita só espaço, nunca tab.

O que cada pedaço diz:

- `permissions`: o robô pode ler o código e publicar o site. Mais nada.
- `concurrency`: se dois pushes chegarem juntos, vale o último.
- `uses`: um passo pronto, feito por outra pessoa. O número depois do `@` é a versão.
- `run`: um comando, igual ao que você digita.

Mande:

```
git add -A
git commit -m "Publicar sozinho"
git push
```

No repositório, abra a aba **Actions**. Uma bolinha amarela está trabalhando. Toque nela e veja cada passo acontecer. Verde? O endereço é `https://SEU-USUARIO.github.io/mini-khaos/`.

Seu app está na internet.

#### Cuidados
- Bolinha vermelha não é tragédia. Abra o passo que falhou e leia as últimas linhas, como você aprendeu a ler um teste vermelho.
- Página toda em branco, sem erro na publicação? Quase sempre é o `base: './'` que falta no `vite.config.ts`.

#### Exercício
1. Quebre um teste de propósito, faça o push e acompanhe. Em que passo parou? O site mudou?
2. Conserte, publique de novo e veja quanto tempo levou do push ao site.
3. No repositório do MyKhaos, abra **Actions** e ache uma publicação. O que está escrito no título dela?

> Dica: ao pedir uma mudança na receita ao Claude, peça também o motivo de cada permissão. Permissão a mais é porta aberta.

#### Perguntas
- O que faz a receita de publicação começar? | Um push que chega ao ramo main
- O que acontece com o site se um teste falha no robô? | Nada: continua na versão anterior
- Para que serve a parte permissions? | Para dizer o mínimo que o robô pode fazer

#### Questionário
1. O push foi feito, o passo npm test ficou vermelho. O que quem abre o site encontra?
- [ ] Uma página de erro do GitHub
- [ ] A versão nova, com aviso de teste vermelho no topo da página
- [x] A versão anterior, funcionando
> Publicar é o último passo, e a fila parou antes dele.
2. A receita tem um passo com dois espaços a mais no começo. O que pode acontecer?
- [x] Ela muda de sentido, ou nem começa
- [ ] Nada, espaços são só enfeite
- [ ] O passo roda duas vezes seguidas
> Nesse formato, os espaços dizem o que está dentro de quê.
3. Por que publicar não é o primeiro passo da receita?
- [ ] Porque o GitHub só libera a publicação depois de alguns minutos
- [x] Porque os passos de antes servem de portão
- [ ] Porque publicar gasta mais memória
> Instalar, testar e montar precisam dar certo para valer a pena publicar.

### Tópico: O endereço é dono dos dados
Fontes: https://developer.mozilla.org/pt-BR/docs/Glossary/Origin, https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist, https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts

#### Ficha do bloco
- **É:** dados, vistos pelo navegador.
- **Mora em:** `src/db.ts`, no nome do banco e em `requestPersistence`.
- **Liga com:** o backup, que é a ponte entre endereços.

#### Explicação
Abra o endereço novo no celular. O app aparece, bonito e **vazio**. Seus hábitos sumiram?

Não. Eles estão onde sempre estiveram: no computador, no endereço `localhost`. O navegador guarda uma gaveta para cada **origem**, e a origem é o começo do endereço: `https`, o nome do site e a porta. Site diferente, gaveta diferente. É essa parede que impede um site qualquer de ler o seu banco.

Três consequências, e as três já deram susto em alguém:

- **Outro endereço, outra gaveta.** O que está no `localhost` não aparece no site, e vice-versa. A ponte é o backup.
- **Mesma origem, mesma gaveta.** A origem não inclui a pasta. Todos os sites da sua conta no GitHub Pages moram em `SEU-USUARIO.github.io` e dividem a gaveta. Se dois apps usarem o mesmo nome de banco, um lê os dados do outro.
- **Endereço seguro abre portas.** Sortear o id, copiar texto e abrir sem internet só funcionam com `https` ou no `localhost`. Por isso **Guardar** falhava quando você abria pelo número da rede de casa, e agora funciona.

#### Exemplo
O navegador pode jogar fora os dados de um site quando o espaço aperta. O MyKhaos pede para não ser escolhido:

```
// src/db.ts
export async function
  requestPersistence():
  Promise<boolean> {
```

É um pedido, e o navegador decide. Ele costuma aceitar para apps instalados e muito usados. Se recusar, tudo continua funcionando, só com menos garantia. Por isso o backup não é opcional.

#### Vamos construir
O nome do banco já é só nosso: em `src/banco.ts`, `BANCO` vale `'mini-khaos'`. Guarde a regra: **tudo que o app põe na gaveta leva o nome dele**. Daqui a três aulas ela volta.

No fim do mesmo arquivo, o pedido:

```
// mini-khaos/src/banco.ts
export const pedirFirme = () =>
  navigator.storage
    ?.persist?.();
```

Os `?.` são para o navegador antigo que não tem essa peça: em vez de quebrar, ele pula.

No `src/main.tsx`, com o import de `pedirFirme` junto dos outros, logo depois de `comecar(casaDe)`:

```
// mini-khaos/src/main.tsx
pedirFirme();
```

Publique. Agora a mudança de casa:

1. No computador, no `localhost`, abra **Opções** e toque em **Baixar cópia**.
2. Mande o arquivo para o celular do jeito que preferir.
3. No celular, no endereço publicado, abra **Opções** e escolha o arquivo.

Seus gastos e hábitos chegaram. Marque um hábito no celular e olhe no computador: lá, nada mudou. São duas gavetas, e nenhuma sabe da outra. Fazer as duas conversarem é a sincronização, que no MyKhaos passa pelo Drive e é um projeto à parte.

#### Cuidados
- Abrir uma cópia **substitui** tudo o que está no aparelho. Antes de abrir uma antiga, baixe a atual.
- Janela anônima tem gaveta temporária. Ótima para testar a primeira abertura, péssima para usar.

#### Exercício
1. Abra o site publicado numa janela anônima, crie um hábito, feche e abra outra. O que aconteceu?
2. Se você publicar um segundo app de treino, o que precisa ser diferente nele? Faça a lista.
3. No computador, nas ferramentas do navegador, ache **Application** e depois **IndexedDB**. Reconhece os nomes?

> Dica: quando alguém disser "perdi meus dados", pergunte primeiro: mesmo aparelho, mesmo navegador, mesmo endereço? Quase sempre eles estão em outra gaveta.

#### Perguntas
- O que é a origem de um site? | O começo do endereço: https, nome do site e porta
- Por que os dados do localhost não aparecem no site publicado? | São origens diferentes, com gavetas separadas
- O que muda quando o endereço é https? | O navegador libera o sorteio do id, copiar texto e o uso sem internet

#### Questionário
1. Dois apps seus estão no mesmo nome de site, em pastas diferentes. O que eles dividem?
- [ ] Nada, porque cada pasta tem uma gaveta própria no navegador
- [x] A gaveta de dados do navegador
- [ ] Só o ícone e o nome
> A pasta não faz parte da origem. O nome do banco é que separa os dois.
2. O navegador negou o pedido de guardar firme. O que o app deve fazer?
- [x] Seguir funcionando, e contar com o backup
- [ ] Pedir de novo a cada toque
- [ ] Avisar que não dá para usar
> O pedido é uma garantia a mais, e não uma condição.
3. Alguém usou o app no Chrome e depois abriu no Firefox, no mesmo celular. Está vazio. Por quê?
- [ ] O Firefox não aceita aplicativos
- [ ] O app apagou os dados ao trocar de navegador, por segurança
- [x] Cada navegador tem a própria gaveta
> Mesmo endereço, outro navegador, outros dados. A ponte é o backup.

### Tópico: Cara de app: nome e ícone
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/Progressive_web_apps/Manifest, https://web.dev/articles/maskable-icon, https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Define_app_icons

#### Ficha do bloco
- **É:** configuração.
- **Mora em:** `public/manifest.webmanifest`, os ícones em `public/` e o `index.html`.
- **Liga com:** a instalação no celular e os atalhos do ícone.

#### Explicação
Para o celular, um site é uma página. Para virar app, ele precisa se apresentar: como se chama, que ícone usa, que cor tem, se abre com ou sem a barra do navegador. A apresentação é um arquivo pequeno, o **manifesto**.

O ícone dá mais trabalho do que parece. Cada celular recorta de um jeito: círculo, quadrado arredondado, gota. Se o desenho encosta na borda, é cortado. A solução é um ícone com **fundo cheio** e o desenho no **meio**, dentro de um círculo imaginário que ocupa 80% do tamanho. O que estiver ali sobrevive a qualquer recorte.

E são precisos vários tamanhos: 192 e 512 para o Android e o computador, 180 para o iPhone. Você não vai desenhar três vezes. Vai desenhar **uma**, em SVG, que é um desenho escrito em texto, e tirar as fotos dela.

#### Exemplo
Um pedaço do manifesto do MyKhaos:

```
// manifest.webmanifest
"start_url": "./",
"scope": "./",
"display": "standalone",
"background_color": "#000000",
```

O `standalone` quer dizer sozinho: sem barra de endereço, como qualquer app. Desde esse dia, a seta de voltar da sua barra de cima deixou de ser luxo, porque a do navegador não existe mais.

Os `./` são os mesmos da montagem: "a partir daqui", e não da raiz do site.

#### Vamos construir
O desenho, em `public/icone.svg`. Um **k** verde em fundo preto:

```
<svg
xmlns="http://www.w3.org/2000/svg"
  width="512" height="512"
  viewBox="0 0 24 24"
  fill="none">
  <path fill="#000000"
    d="M0 0h24v24H0z" />
  <path stroke="#4ade80"
    stroke-width="2.2"
    stroke-linecap="round"
    stroke-linejoin="round"
    d="M9 6.5v11M15.5 10L9 14
      M11.5 12.5l4.3 5" />
</svg>
```

As fotos quem tira é uma página de trabalho, que só existe no seu computador. Crie `icones.html` na raiz do projeto, ao lado do `index.html`:

```
<!-- mini-khaos/icones.html -->
<meta charset="UTF-8" />
<script type="module">
  const img = new Image();
  img.src = './icone.svg';
  await img.decode();
  const T = [180, 192, 512];
  for (const t of T) {
    const c = document
      .createElement('canvas');
    c.width = c.height = t;
    c.getContext('2d')
      .drawImage(img, 0, 0, t, t);
    const a = document
      .createElement('a');
    a.href = c.toDataURL();
    a.download = `icone-${t}.png`;
    a.textContent = ` ${t} `;
    document.body.append(a);
  }
</script>
```

Com o `npm run dev` ligado, abra `localhost:5173/icones.html`. Aparecem três números. Toque em cada um e mova os arquivos baixados para `public/`.

Agora a apresentação, em `public/manifest.webmanifest`:

```
{
  "name": "mini-khaos",
  "short_name": "mini-khaos",
  "lang": "pt-BR",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#000000",
  "theme_color": "#000000",
  "icons": [
    { "src": "icone-192.png",
      "sizes": "192x192",
      "type": "image/png" },
    { "src": "icone-512.png",
      "sizes": "512x512",
      "type": "image/png" },
    { "src": "icone-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable" }
  ]
}
```

O mesmo arquivo aparece duas vezes. A segunda, com `maskable`, diz: "este pode recortar, eu deixei folga".

E o `index.html` precisa apontar para tudo isso. No lugar da linha do ícone antigo:

```
<link rel="icon"
  href="./icone.svg" />
<link rel="apple-touch-icon"
  href="./icone-180.png" />
<link rel="manifest"
  href="./manifest.webmanifest" />
<meta name="theme-color"
  content="#000000" />
```

Apague de `public/` o `favicon.svg` e o `icons.svg`, que vieram de exemplo. Rode `npm run build` e `npm run preview`. A aba do navegador mostra o **k**. Nas ferramentas do navegador, em **Application** e **Manifest**, o Chrome lista o que entendeu e o que falta.

#### Exercício
1. Em **Application › Manifest**, marque a opção que mostra só a área segura do ícone. O **k** cabe?
2. Troque a cor e o desenho por algo seu. Quantos arquivos precisou mudar?
3. O `icones.html` foi publicado junto? Procure na pasta `dist` e explique.

> Dica: ao pedir um ícone, peça o desenho em SVG com fundo cheio e o miolo folgado. De um SVG saem todos os tamanhos; de um PNG pequeno não sai nada.

#### Perguntas
- O que é o manifesto? | O arquivo em que o site se apresenta como app: nome, ícone, cor e jeito de abrir
- O que o maskable quer dizer? | Que o ícone tem fundo cheio e folga, e pode ser recortado
- O que muda com display standalone? | O app abre sem a barra do navegador

#### Questionário
1. No celular, as pontas do desenho do ícone saíram cortadas. O que faltou?
- [ ] Um arquivo maior, de 1024
- [x] Deixar o desenho no miolo, com folga
- [ ] Avisar no manifesto que o ícone é quadrado e não pode ser recortado
> Cada celular recorta do seu jeito. A folga serve para todos.
2. O app abre sem a barra do navegador. Que peça da parte 2 passou a ser indispensável?
- [ ] O tema escuro
- [ ] O aviso com desfazer
- [x] A seta de voltar no topo
> No iPhone e no computador, não sobra outro botão de voltar.
3. Por que start_url é um ponto e uma barra, e não só a barra?
- [x] Porque o app mora numa pasta, e não na raiz do site
- [ ] Porque o celular não aceita endereço que começa com barra
- [ ] Porque assim ele abre a última tela usada
> A barra sozinha levaria para a raiz da sua conta, onde não há nada.

### Tópico: Instalar, e os atalhos do ícone
Fontes: https://web.dev/learn/pwa/installation, https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/shortcuts, https://web.dev/articles/app-shortcuts

#### Ficha do bloco
- **É:** configuração que vira gesto.
- **Mora em:** `public/manifest.webmanifest` (`shortcuts`) e nas instruções de **Como usar o app**.
- **Liga com:** os endereços que pedem uma ação, da parte 2.

#### Explicação
Instalar aqui não é baixar de uma loja. É o navegador criar um ícone que abre o **mesmo endereço**, em janela própria. Por isso a versão nova chega sozinha, sem ninguém atualizar nada: na próxima abertura, ele busca o que está publicado.

Cada aparelho tem o seu caminho:

- **Android, no Chrome:** o menu de três pontos, depois **Adicionar à tela inicial** ou **Instalar app**.
- **iPhone, no Safari:** o botão **Compartilhar**, depois **Adicionar à Tela de Início**.
- **Computador, no Chrome ou Edge:** um ícone de instalar no canto da barra de endereço.

No Android, segurar o dedo no ícone abre os **atalhos**. É ali que uma aula antiga paga dividendo. Você ensinou o app a atender `#/contas/novo`. O atalho é só esse endereço, com um nome.

#### Exemplo
O MyKhaos tem três atalhos. Este é o que mais ajuda no fim do dia:

```
// manifest.webmanifest
{ "name": "Fechar o dia",
  "short_name": "Fechar o dia",
  "url": "./#/diario/fechar",
```

Dois toques, e a pergunta do dia está na tela. Nenhum código novo foi escrito para o ícone. O sino, o Início e o atalho usam o mesmo endereço.

#### Vamos construir
No `public/manifest.webmanifest`, depois da lista de ícones, uma vírgula e:

```
  "shortcuts": [
    { "name": "Gasto",
      "url": "./#/contas/novo",
      "icons": [
        { "src": "icone-192.png",
          "sizes": "192x192" }
      ] },
    { "name": "Hábito",
      "url": "./#/habitos/novo",
      "icons": [
        { "src": "icone-192.png",
          "sizes": "192x192" }
      ] }
  ]
```

Neste tipo de arquivo, a vírgula **separa**: entre um item e outro tem, depois do último não tem. Uma sobrando e o celular ignora a apresentação inteira, calado.

Publique, abra no celular e instale. Feche o navegador e abra pelo ícone. Sem barra de endereço, com o seu **k** na tela de aplicativos abertos.

Agora segure o dedo no ícone, no Android, e toque em **Gasto**. O app abre com o formulário na mão. Guarde e volte: a trilha está certa, porque quem montou foi o endereço.

#### Cuidados
- No iPhone, atalhos do ícone não aparecem, e cada instalação tem dados **separados** dos do Safari. Instale primeiro, use depois, e leve o que já tinha pelo backup.
- Antes de desinstalar, baixe uma cópia. Junto com o ícone podem ir os dados.
- Mexeu nos atalhos e o celular mostra os antigos? Ele relê a apresentação quando quer. Reinstalar resolve na hora.

#### Exercício
1. Instale no computador também. Quantas gavetas de dados você tem agora, e quais?
2. Acrescente um atalho que só abre a tela Hábitos. Qual é o endereço?
3. Escreva as instruções de instalar em quatro frases, para alguém da sua família.

> Dica: ao pedir um atalho novo, comece pelo endereço. Se ele já funciona digitado, o atalho é uma linha.

#### Perguntas
- O que instalar um app desse tipo faz? | Cria um ícone que abre o mesmo endereço em janela própria
- O que é um atalho do ícone, por dentro? | Um nome e um endereço que pede uma ação
- Por que instalar antes de usar no iPhone? | O app instalado tem dados separados dos do Safari

#### Questionário
1. Saiu versão nova. O que quem instalou precisa fazer?
- [ ] Desinstalar e instalar de novo
- [ ] Baixar a versão nova na loja de aplicativos do celular
- [x] Nada: ao abrir, o app busca o que está publicado
> O ícone abre um endereço, e o endereço já tem a versão nova.
2. O atalho Gasto abre o app, mas a janela não aparece. Onde procurar primeiro?
- [x] No endereço do atalho, digitando ele no navegador
- [ ] No desenho do ícone do atalho
- [ ] Na loja de dados
> Se digitado também não abre, o defeito é na ação. Se abre, é na apresentação.
3. O celular ignorou o nome, o ícone e tudo mais. Qual é o suspeito número um?
- [ ] A internet do celular
- [x] Uma vírgula sobrando no manifesto
- [ ] O tamanho do app, que passou do limite de instalação
> O arquivo é lido inteiro ou não é lido. Um erro derruba tudo, sem aviso.

### Tópico: Abrir sem internet
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/API/Service_Worker_API, https://web.dev/learn/pwa/service-workers, https://web.dev/articles/offline-cookbook, https://www.youtube.com/watch?v=UjgpnLRrr3w

#### Ficha do bloco
- **É:** um ajudante que fica entre o app e a internet.
- **Mora em:** `public/sw.js`.
- **Liga com:** todos os arquivos do app e a chegada de versões novas.

#### Explicação
Seus dados já estão no aparelho. O que falta sem internet é o próprio app: o `index.html`, o código, o estilo. Ele precisa deixar uma cópia no celular.

Quem cuida disso é o **service worker**: um arquivo de código que o navegador roda à parte, mesmo sem tela. Todo pedido do app passa por ele, e ele escolhe: busco na internet ou entrego a cópia?

Ele tem três momentos:

- **install:** chegou agora. Separa a caixa e guarda o essencial.
- **activate:** assumiu o posto. Joga fora as caixas velhas.
- **fetch:** alguém pediu um arquivo. Responde.

E duas estratégias, porque há dois tipos de arquivo:

- **A página** é sempre `index.html`, mas o conteúdo muda a cada versão. Então: **internet primeiro**, e a cópia só se a rede falhar.
- **O código** tem a impressão digital no nome. Aquele nome nunca muda de conteúdo. Então: **cópia primeiro**, e a internet só na primeira vez. Rápido e sem risco.

Trocar as duas de lugar é o defeito clássico: página guardada para sempre, e a pessoa presa numa versão antiga.

#### Exemplo
No MyKhaos, a regra das páginas:

```
// public/sw.js
if (req.mode === 'navigate') {
  event.respondWith(
    fetch(req)
```

O comentário em cima dela diz tudo: "rede primeiro (para pegar atualizações), cache se estiver offline".

#### Vamos construir
Crie `public/sw.js`. Ele fica em `public` para ser publicado com esse nome exato, sem impressão digital:

```
// mini-khaos/public/sw.js
const PREFIXO = 'mini-khaos-';
const CAIXA = PREFIXO + '1';

async function comecar() {
  const c =
    await caches.open(CAIXA);
  await c.add('./');
}

async function limpar() {
  const nomes =
    await caches.keys();
  const velhas = nomes.filter(
    (n) =>
      n.startsWith(PREFIXO)
      && n !== CAIXA,
  );
  await Promise.all(
    velhas.map((n) =>
      caches.delete(n)),
  );
  await self.clients.claim();
}

self.addEventListener(
  'install', (e) => {
    self.skipWaiting();
    e.waitUntil(comecar());
  },
);

self.addEventListener(
  'activate', (e) =>
    e.waitUntil(limpar()),
);
```

Repare no `startsWith(PREFIXO)`. As caixas também são da **origem**, e não do app. Sem essa linha, o mini-khaos apagaria as caixas dos seus outros apps publicados na mesma conta. É a regra da gaveta, três aulas depois.

No mesmo arquivo, as duas estratégias e quem escolhe:

```
// mini-khaos/public/sw.js
async function guardar(
  chave, res,
) {
  if (!res.ok) return res;
  const c =
    await caches.open(CAIXA);
  c.put(chave, res.clone())
    .catch(() => {});
  return res;
}

async function pagina(req) {
  try {
    const res = await fetch(req);
    return guardar('./', res);
  } catch {
    return caches.match('./');
  }
}

async function arquivo(req) {
  const tem = await caches.match(
    req, { ignoreVary: true },
  );
  if (tem) return tem;
  const res = await fetch(req);
  return guardar(req, res);
}

self.addEventListener(
  'fetch', (e) => {
    const { request } = e;
    const { origin } =
      new URL(request.url);
    if (request.method !== 'GET'
      || origin
        !== location.origin)
      return;
    e.respondWith(
      request.mode === 'navigate'
        ? pagina(request)
        : arquivo(request),
    );
  },
);
```

O `res.clone()` existe porque uma resposta só pode ser lida **uma vez**. Uma via vai para a caixa, a outra para o app.

Falta contratar o ajudante. No fim de `src/main.tsx`:

```
// mini-khaos/src/main.tsx
if (import.meta.env.PROD)
  navigator.serviceWorker
    ?.register('./sw.js')
    .catch(() => {});
```

`PROD` só é verdade no app montado. No `npm run dev`, um ajudante guardando cópias faria você mexer no código e ver a tela velha.

Rode `npm run build` e `npm run preview`. Abra, recarregue **uma vez**, ligue o modo offline nas ferramentas do navegador, em **Network**, e recarregue de novo. Ele abre.

#### Cuidados
- Por que recarregar uma vez antes? Na primeira visita, os arquivos chegam **antes** do ajudante. É o assunto da próxima aula.
- Está testando e nada muda? Em **Application › Service workers**, marque **Update on reload** enquanto constrói.

#### Exercício
1. Ainda sem rede, abra **Opções**. O que aparece? Quem mostrou esse recado, e em que aula ele nasceu?
2. Troque de propósito a estratégia da página para cópia primeiro. Mude um texto, monte e recarregue três vezes. O que você viu?
3. Sem internet, crie um gasto e recarregue. Ele ficou? Por quê?

> Dica: ao relatar que algo não funciona sem internet, diga se a pessoa já tinha aberto aquela tela antes com internet. Metade das respostas está aí.

#### Perguntas
- O que é um service worker? | Um ajudante que fica entre o app e a internet e responde aos pedidos
- Por que a página é internet primeiro? | O nome dela não muda, mas o conteúdo muda a cada versão
- Por que o código pode ser cópia primeiro? | O nome tem a impressão digital: mudou o conteúdo, muda o nome

#### Questionário
1. Alguém instalou o app há um mês e nunca viu uma versão nova. Qual é o defeito provável?
- [x] A página está sendo entregue da cópia, sem perguntar à rede
- [ ] O celular ficou sem espaço para a versão nova
- [ ] O manifesto está com o nome antigo do aplicativo guardado
> É o defeito clássico das duas estratégias trocadas.
2. O que o prefixo no nome da caixa evita?
- [ ] Que o navegador apague a caixa quando falta espaço
- [ ] Que duas versões do app abram ao mesmo tempo
- [x] Que um app apague as caixas de outro, no mesmo site
> As caixas são da origem inteira, e não da pasta.
3. Por que o ajudante não é contratado no npm run dev?
- [ ] Porque ele só funciona em celular
- [x] Porque guardaria cópias, e você veria código velho
- [ ] Porque o Vite não aceita arquivos de fora da pasta src
> Construindo, você quer sempre o último. Publicado, quer o que abre rápido.

### Tópico: Guardar também o que ninguém abriu
Fontes: https://web.dev/learn/pwa/caching, https://developer.mozilla.org/pt-BR/docs/Web/API/Cache, https://developer.mozilla.org/en-US/docs/Web/API/Performance/getEntriesByType

#### Ficha do bloco
- **É:** ferramenta que roda em silêncio.
- **Mora em:** `src/offline.ts` e `vite.config.ts` (`offlineList`).
- **Liga com:** o ajudante e os módulos que só carregam ao abrir.

#### Explicação
Sobraram dois buracos, e os dois só aparecem na vida real, no avião.

**A primeira visita.** O app abre, e só depois contrata o ajudante. Quando ele assume, o código já passou. Ninguém guardou. Se a pessoa instalar e desligar a internet, não abre.

**A tela que ninguém visitou.** Na parte 2, Opções virou um arquivo à parte, que só chega quando alguém toca. Quem nunca tocou não tem a cópia.

A solução para os dois é a mesma: quando o ajudante estiver pronto, o **app** passa a lista do que usa e guarda tudo, enquanto a pessoa já está mexendo. Ela não percebe nada.

De onde vem a lista? O navegador anota tudo que baixou para montar a página. Basta perguntar a ele. E, antes de perguntar, dar uma espiada nas telas adormecidas.

#### Exemplo
O MyKhaos tem telas pesadas demais para espiar uma por uma. Então a própria montagem escreve a lista dentro da página, e o app só confere o que falta:

```
// src/offline.ts
if (!(await cache.match(url,
  { ignoreVary: true })))
  await cache.add(url)
    .catch(() => undefined);
```

"Já tenho? Não? Então busca. Falhou? Tudo bem, tento na próxima abertura." O app nunca deixa de abrir por causa disso.

#### Vamos construir
Crie `src/guardar.ts`:

```
// mini-khaos/src/guardar.ts
/** A mesma de public/sw.js. */
const CAIXA = 'mini-khaos-1';

export async function guardarApp(
): Promise<void> {
  await navigator.serviceWorker
    .ready;
  await import(
    './telas/Opcoes.tsx'
  );
  const c =
    await caches.open(CAIXA);
  const usados = performance
    .getEntriesByType('resource')
    .map((r) => r.name)
    .filter((url) =>
      url.startsWith(
        location.origin,
      ),
    );
  await Promise.all(
    usados.map(async (url) => {
      const tem = await c.match(
        url, { ignoreVary: true },
      );
      if (!tem) await c.add(url);
    }),
  );
}
```

O `import('./telas/Opcoes.tsx')` sozinho, sem usar o resultado, é a espiada: baixa o arquivo e deixa pronto.

E o `src/main.tsx` passa a chamar, depois do registro:

```
// mini-khaos/src/main.tsx
if (import.meta.env.PROD)
  navigator.serviceWorker
    ?.register('./sw.js')
    .then(guardarApp)
    .catch(() => {});
```

Monte e abra o preview. O teste agora é o difícil: nas ferramentas, em **Application › Storage**, toque em **Clear site data**. Abra o app **uma vez só**. Espere dois segundos. Desligue a rede. Recarregue e toque em **Opções**.

Abriu? Então está pronto para o avião.

#### Cuidados
- O nome da caixa está escrito em dois lugares, aqui e no `sw.js`. O MyKhaos tem a mesma repetição, com o mesmo recado no comentário. Quando não dá para juntar, avise.
- Guardar tudo só serve para app pequeno. Um vídeo de aula não entra nessa lista.

#### Exercício
1. Em **Application › Cache storage**, abra a caixa. Reconhece cada arquivo?
2. Crie uma segunda tela preguiçosa. O que precisa mudar em `guardar.ts`? Quem vai lembrar disso daqui a um mês?
3. No GitHub, abra `src/offline.ts` do MyKhaos e leia o comentário do topo. Que módulos ele cita?

> Dica: o teste de sem internet começa sempre do zero: dados do site limpos, uma visita, rede desligada. Qualquer outro jeito testa o que já estava guardado.

#### Perguntas
- Por que a primeira visita não é guardada pelo ajudante? | Os arquivos chegam antes de ele assumir o posto
- De onde vem a lista do que guardar no mini-khaos? | Do próprio navegador, que anota tudo que baixou
- O que acontece se um arquivo não puder ser guardado? | O app segue funcionando e tenta na próxima abertura

#### Questionário
1. Sem internet, o app abre, mas só a tela Opções falha. Por quê?
- [ ] Porque Opções usa dados que ficam no servidor
- [x] Porque o arquivo dela nunca foi baixado
- [ ] Porque o backup precisa de internet para ser preparado
> Ela só chega quando alguém toca, ou quando o app espia antes.
2. Por que guardar depois de o app abrir, e não antes?
- [x] Para a pessoa não esperar por algo que talvez nem use
- [ ] Porque o navegador proíbe guardar durante a abertura
- [ ] Porque os dados precisam ser lidos primeiro
> A abertura é sagrada. O resto acontece em silêncio.
3. Qual destes testes prova que o app abre sem internet para quem acabou de instalar?
- [ ] Usar por uma semana e depois desligar a rede
- [ ] Desligar a rede e abrir um site qualquer para comparar os dois
- [x] Limpar tudo, visitar uma vez e desligar a rede
> Qualquer cópia antiga esconde o defeito. É preciso partir do zero.

### Tópico: A versão nova chega ao celular
Fontes: https://web.dev/articles/service-worker-lifecycle, https://web.dev/learn/pwa/update

#### Ficha do bloco
- **É:** um pouco de ferramenta, um pouco de cuidado com pessoas.
- **Mora em:** `src/novidades.ts`, `src/modules/Novidades.tsx` e `public/sw.js`.
- **Liga com:** cada publicação, para sempre.

#### Explicação
Você publica. Quem está com o app aberto não vê nada. Na próxima abertura, a página vem da rede, aponta para arquivos de nome novo, e pronto: versão nova. Ninguém precisou de loja.

Mas a pessoa abre e o botão mudou de lugar. Se ninguém contou, parece defeito. No MyKhaos, cada mudança que aparece na tela ganha uma linha no cartão **Novidades** do Início, em linguagem de gente.

O cartão esconde uma pergunta boa. Quem deve ver o quê?

- Quem **já usava** e não viu: vê o que é novo para ele.
- Quem **acabou de chegar**: não vê nada. Para ele, tudo é novo, e nada mudou.

É um campo guardado, "até onde esta pessoa já viu", com um valor inicial diferente para cada caso.

#### Exemplo
A decisão do MyKhaos, dentro da porta dos dados:

```
// src/data.ts
Object.keys(r).length === 0
  ? LATEST
  : BEFORE_NEWS,
```

Nenhum dado guardado? É gente nova: já nasce com tudo visto. Há dados, mas sem o campo? É alguém de antes do cartão, e vê a lista desde o começo.

#### Vamos construir
Crie `src/novidades.ts`:

```
// mini-khaos/src/novidades.ts
export const NOVIDADES = [
  { n: 2,
    texto: 'Abre sem internet.' },
  { n: 1,
    texto: 'Chegou: Hábitos.' },
];

export const ULTIMA =
  NOVIDADES[0].n;

export const naoVistas =
  (vista: number) =>
    NOVIDADES.filter(
      (x) => x.n > vista,
    );
```

A mais nova sempre em cima. É campo novo de novo, então a receita: em `src/tipos.ts`, dentro de `Dados`:

```
  /** Última novidade vista. */
  vista: number;
```

No `vazio`, em `src/dados.ts`, com `ULTIMA` importada:

```
    vista: ULTIMA,
```

E no fim de `normalizar`, antes do `return d`:

```
// mini-khaos/src/dados.ts
  const { vista } = r;
  if (typeof vista === 'number')
    d.vista = vista;
  else if (Object.keys(r).length)
    d.vista = 0;
```

Leia os três casos: tem o campo, usa. Tem dados mas não o campo, zero. Não tem nada, fica o que o `vazio` deu. O teste, em `src/novidades.test.ts`:

```
// mini-khaos/src/novidades.test.ts
import { test } from 'node:test';
import assert
  from 'node:assert/strict';
import {
  normalizar,
} from './dados.ts';
import {
  naoVistas, NOVIDADES, ULTIMA,
} from './novidades.ts';

const ve = (bruto: unknown) =>
  naoVistas(
    normalizar(bruto).vista,
  ).length;

test('quem chega não vê', () => {
  assert.equal(ve(undefined), 0);
});

test('quem já usava vê', () => {
  assert.equal(
    ve({ gastos: [] }),
    NOVIDADES.length,
  );
  assert.equal(
    ve({ vista: ULTIMA - 1 }), 1,
  );
});
```

O cartão, em `src/Novidades.tsx`:

```
// mini-khaos/src/Novidades.tsx
import {
  useLoja,
} from './loja.tsx';
import {
  naoVistas, ULTIMA,
} from './novidades.ts';
import {
  Cartao,
} from './pecas.tsx';

export function Novidades() {
  const { dados, mudar } =
    useLoja();
  const lista =
    naoVistas(dados.vista);
  if (!lista.length) return null;

  return (
    <Cartao titulo="Novidades">
      <ul className="lista">
        {lista.map((x) => (
          <li key={x.n}>
            {x.texto}
          </li>
        ))}
      </ul>
      <button
        className="bt"
        onClick={() =>
          mudar((d) => ({
            ...d, vista: ULTIMA,
          }))
        }
      >
        Entendi
      </button>
    </Cartao>
  );
}
```

O botão precisa de um respiro, já que o cartão não separa as peças de dentro:

```
/* mini-khaos/src/estilo.css */
.cartao > .bt {
  margin-top: 12px;
}
```

Ponha `<Novidades />` no começo do `Inicio`, logo depois de `<>`. E, no fim de `src/telas/Opcoes.tsx`, uma linha que vai economizar muita conversa:

```
// mini-khaos/src/telas/Opcoes.tsx
      <Vazio>
        Versão {ULTIMA}
      </Vazio>
```

"Que versão aparece aí?" é a primeira pergunta de qualquer defeito. Agora tem resposta.

Publique e abra no celular. O cartão aparece uma vez, com as duas linhas, e some no **Entendi**.

#### Cuidados
- **Ícone trocado não chega.** Ele não tem impressão digital no nome, e o ajudante entrega a cópia para sempre. Já aconteceu no MyKhaos. Trocou o ícone ou o manifesto? Mude o número da caixa, no `sw.js` e no `guardar.ts`.
- Nem toda mudança merece novidade. Conserto que ninguém notou, não. Botão que mudou de lugar, sempre.

#### Exercício
1. Publique uma mudança com o app aberto no celular. Quantas aberturas até ela aparecer?
2. Escreva a novidade de editar gastos, que ainda não existe, em uma frase sem nenhuma palavra técnica.
3. No GitHub, abra `src/novidades.ts` e leia as cinco do topo. O que elas têm em comum no jeito de escrever?

> Dica: escreva a novidade **antes** de construir. Se a frase não sai simples, a mudança ainda não está clara.

#### Perguntas
- Como a versão nova chega a quem instalou? | Na próxima abertura, a página vem da rede e aponta para arquivos novos
- Por que quem acabou de chegar não vê novidades? | Para essa pessoa nada mudou
- O que fazer quando o ícone muda? | Trocar o número da caixa, porque o nome do arquivo é o mesmo

#### Questionário
1. O app foi atualizado e a pessoa continua vendo a versão antiga, com ele aberto. O que pedir?
- [ ] Que limpe os dados do site
- [ ] Que desinstale o aplicativo e refaça tudo do começo
- [x] Que feche e abra de novo
> Limpar os dados apagaria o banco dela. Nunca comece por aí.
2. Uma pessoa com dados, mas sem o campo vista, abre a versão nova. O que ela vê?
- [ ] Nada, como quem acabou de chegar
- [x] Todas as novidades da lista
- [ ] Só a novidade do topo
> Ela usava antes do cartão existir. A porta dá zero para ela.
3. Para que serve o número da versão em Opções?
- [x] Para saber qual versão está mesmo no aparelho
- [ ] Para o ajudante decidir o que baixar
- [ ] Para o navegador liberar a instalação no celular
> Antes de caçar um defeito, confira se o conserto já chegou lá.

### Tópico: Público não é aberto: segredos e a trava
Fontes: https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Guides/CSP, https://docs.github.com/pt/code-security/concepts/secret-security/secret-scanning, https://vite.dev/guide/env-and-mode, https://vite.dev/guide/api-plugin

#### Ficha do bloco
- **É:** segurança.
- **Mora em:** `vite.config.ts` (`csp`) e nos hábitos de quem publica.
- **Liga com:** a montagem e todo serviço de fora que o app usar um dia.

#### Explicação
O código está à vista. Isso assusta e não devia: o cadeado de um cofre também tem o desenho publicado. O que não pode estar à vista é a **chave**.

Chave é tudo que abre uma porta em seu nome: senha, código de acesso de um serviço, arquivo de credencial. A regra é curta: **nada que vai para o celular de outra pessoa pode conter uma chave.** Nem escondida, nem embaralhada. Tudo que o app recebe, a pessoa pode ler.

Isso vale para um engano comum. No Vite, uma configuração que começa com `VITE_` parece secreta, porque mora num arquivo separado. Só que ela é copiada para dentro do site na montagem.

O segundo cuidado é com código **dos outros**. Se um dia um texto malicioso conseguir virar código dentro da sua página, ele lê o banco inteiro. O React já ajuda, porque trata texto como texto. A trava é a segunda barreira: uma linha no topo da página que diz ao navegador **de onde** o app aceita código. De qualquer outro lugar, ele recusa.

#### Exemplo
A trava do MyKhaos, em parte:

```
// vite.config.ts
"font-src 'self' data: blob:",
"media-src 'self' data: blob:",
// …
"object-src 'none'",
"base-uri 'self'",
```

O `'self'` quer dizer "deste site". A lista verdadeira tem também o endereço do login do Google, porque o app usa. Serviço novo precisa entrar ali, e isso é bom: ninguém acrescenta um sem perceber.

#### Vamos construir
No `vite.config.ts`, embaixo dos imports que já existem:

```
// mini-khaos/vite.config.ts
import type { Plugin } from 'vite'

const NOME =
  'Content-Security-Policy'

const TRAVA = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'self'",
].join('; ')

const trava = (): Plugin => ({
  name: 'trava',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta',
      attrs: {
        'http-equiv': NOME,
        content: TRAVA,
      },
      injectTo: 'head-prepend' },
  ],
})
```

E a peça entra na lista:

```
  plugins: [react(), trava()],
```

O `apply: 'build'` liga a trava só no app montado. O `npm run dev` usa atalhos que ela recusaria.

Agora ataque o próprio app. No `index.html`, antes de `</body>`, ponha:

```
<script>
  document.title = 'invadi';
</script>
```

Abra com `npm run dev`: a aba diz **invadi**. Agora monte e abra o preview: a aba diz **mini-khaos**, e o console avisa que recusou um código. Tire o ataque e publique.

#### Cuidados
- Vazou uma chave? **Troque a chave primeiro**, no serviço que a criou. Apagar do código vem depois, e sozinho não resolve: a história do Git guarda, e robôs varrem o GitHub o dia inteiro.
- Imagens de tela também vazam. Antes de pôr um print num pedido, olhe os nomes e valores.

#### Exercício
1. No GitHub, abra `src/cloud.ts` do MyKhaos e procure `VITE_`. O que está ali é o crachá do app no Google, e não uma senha. Por que esse pode ficar à vista?
2. Ponha no app uma imagem de outro site. O que a trava faz? Qual linha você mudaria para aceitar?
3. Faça a lista de tudo que você mandou para o GitHub até hoje. Tem algo que você não mandaria para um grupo da família?

> Dica: nunca cole senha nem código de acesso numa conversa com o Claude ou num pedido. Diga o **nome** da chave e onde ela fica guardada. Isso basta para trabalhar.

#### Perguntas
- O que pode e o que não pode ficar num repositório público? | Código pode; chave, senha e dado de verdade não
- O que a trava faz? | Diz ao navegador de onde o app aceita código e recusa o resto
- Vazou uma chave: qual o primeiro passo? | Trocar a chave no serviço que a criou

#### Questionário
1. Uma configuração que começa com VITE_ guarda uma senha. Quem consegue ler?
- [ ] Só quem tem acesso ao repositório
- [x] Qualquer pessoa que abrir o site
- [ ] Só o robô que publica
> Ela é copiada para dentro do código na montagem.
2. Uma chave foi publicada por engano há dez minutos. O que fazer primeiro?
- [ ] Apagar o arquivo e fazer outro push
- [ ] Tornar o repositório privado até resolver
- [x] Trocar a chave
> Dez minutos bastam para um robô achar. Chave trocada não abre mais nada.
3. O MyKhaos vai usar um serviço de fora novo, e ele não carrega depois de publicado. Qual a primeira suspeita?
- [x] A trava, que não conhece o endereço dele
- [ ] O ajudante, que guardou o serviço antigo na caixa
- [ ] O manifesto, que precisa citar cada serviço
> No dev funciona, publicado não: a diferença entre os dois é a trava.

### Tópico: Nada quebrado chega ao ar
Fontes: https://docs.github.com/pt/pull-requests/reference/pull-requests, https://docs.github.com/pt/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets, https://docs.github.com/pt/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request

#### Ficha do bloco
- **É:** ferramenta e jeito de trabalhar.
- **Mora em:** `.github/workflows/testes.yml` e nas páginas de PR do repositório.
- **Liga com:** o ramo `main`, que é o que as pessoas usam.

#### Explicação
Hoje, tudo que você manda para o `main` vai ao ar. Serve enquanto você trabalha sozinho e acordado. Com o Claude escrevendo código, falta uma sala de espera: um lugar onde a mudança fica pronta, conferida e **parada**, até alguém dizer sim.

Essa sala é o **pull request**, ou PR. O caminho é assim:

1. A mudança nasce num **ramo**, uma linha paralela da história. O `main` não sabe dela.
2. O ramo vai para o GitHub, e alguém abre um PR: "quero juntar isto".
3. A página mostra o que mudou, linha por linha, e o robô roda os testes.
4. Alguém lê, testa e toca em **Merge**. Só então o `main` anda, e o site é publicado.

No MyKhaos, quem escreve o código é o Claude, e quem toca em Merge é o dono do app. Não é formalidade. É o único momento em que a pergunta "é isto que eu queria?" é feita por quem sabe a resposta.

#### Exemplo
A receita de testes do MyKhaos tem um comentário no topo que resume a aula: "Roda os testes e a compilação em todo PR, para nada quebrado chegar ao main". E a permissão dela é a menor possível:

```
// testes.yml
permissions:
  contents: read
```

Ela só lê. Não publica, não escreve, não apaga. Se algo der errado ali, o site nem fica sabendo.

#### Vamos construir
Crie `.github/workflows/testes.yml`:

```
# mini-khaos: testes.yml
name: Testes

on:
  pull_request:

permissions:
  contents: read

jobs:
  testes:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v7
    - uses: actions/setup-node@v7
      with:
        node-version: 24
        cache: npm
    - run: npm ci
    - run: npm test
    - run: npm run build
```

Mande para o `main` como sempre. É a última vez. Agora uma mudança pelo caminho novo:

```
git switch -c recado-novo
```

Mude o texto **Tudo em dia.** do Início para outra frase, e:

```
git add -A
git commit -m "Recado do Início"
git push -u origin recado-novo
```

Abra o repositório no navegador. O GitHub já oferece criar o PR. Crie, espere a bolinha verde, leia a aba **Files changed** e toque em **Merge**. Em um minuto, a frase está no ar.

No computador, volte e traga o resultado:

```
git switch main
git pull
```

Falta trancar a porta, para ninguém pular a sala nem por engano. No repositório: **Settings › Rules › Rulesets › New branch ruleset**. Escolha o ramo padrão, marque **Require a pull request before merging** e **Require status checks to pass**, e nesse último acrescente `testes`.

Tente um push direto no `main`. Recusado. Ótimo.

#### Cuidados
- PR pequeno é lido. PR enorme é aprovado sem ler, e aí a sala de espera não serviu para nada.
- Dois ramos mexendo no mesmo trecho dão **conflito**: o GitHub não sabe qual vale. Quem trabalha uma mudança de cada vez quase nunca vê um.

#### Exercício
1. Num ramo, quebre um teste e abra um PR. O que muda no botão de Merge?
2. Abra um PR já mesclado do MyKhaos e leia só a descrição. Dá para saber o que testar?
3. Apague no GitHub o ramo que você já juntou. A mudança sumiu do `main`?

> Dica: na aba Files changed, você não precisa entender cada linha. Procure três coisas: arquivo que não devia ter mudado, teste apagado e texto que a pessoa vai ler.

#### Perguntas
- O que é um PR? | Um pedido para juntar um ramo ao principal, com testes e conversa antes
- O que acontece quando o PR é mesclado? | O main anda, e a receita publica a versão nova
- Por que trancar o main? | Para nenhuma mudança pular os testes e a leitura, nem por engano

#### Questionário
1. O PR está verde: todos os testes passaram. O que o robô não sabe dizer?
- [ ] Se o app monta sem erro de tipo
- [ ] Se alguma regra antiga deixou de funcionar
- [x] Se era isso que você queria
> Teste confere o combinado. Conferir a ideia é trabalho de gente.
2. Num PR para mudar a cor de um botão, um arquivo de teste foi apagado. O que fazer?
- [x] Perguntar o motivo antes de mesclar
- [ ] Mesclar, porque os testes que sobraram estão verdes
- [ ] Fechar o PR e bloquear o ramo
> Teste apagado também deixa a bolinha verde. Por isso ele está na lista do que procurar.
3. Por que o PR não chega ao site antes do Merge?
- [ ] Porque o GitHub espera um dia por segurança
- [x] Porque a receita que publica só olha o main
- [ ] Porque o ramo fica guardado no computador de quem abriu o pedido
> Duas receitas, dois gatilhos: uma testa em todo PR, a outra publica o main.

### Tópico: As regras da casa: o CLAUDE.md
Fontes: https://code.claude.com/docs/pt/memory, https://code.claude.com/docs/pt/best-practices, https://code.claude.com/docs/pt/claude-code-on-the-web

#### Ficha do bloco
- **É:** jeito de trabalhar, escrito.
- **Mora em:** `CLAUDE.md`, na raiz do repositório.
- **Liga com:** toda conversa em que o Claude mexe no projeto.

#### Explicação
O Claude Code trabalha dentro do repositório: lê os arquivos, escreve, roda os testes e abre o PR. Dá para usar pelo navegador, ligado ao seu GitHub, sem instalar nada.

Ele é capaz e tem uma limitação: cada conversa nova começa **do zero**. O que você explicou ontem, hoje ele não sabe. Repetir tudo cansa, e um dia você esquece justamente a regra que importava.

O `CLAUDE.md` resolve. É um arquivo de texto que ele lê no começo de cada conversa. Tudo que você diria a uma pessoa competente no primeiro dia de trabalho vai ali.

O que faz um bom arquivo desses:

- **Curto.** Ele é lido sempre, inteiro. Regra demais dilui as que importam.
- **Concreto.** "Escreva código bom" não diz nada. "Nenhuma conta dentro de tela" dá para conferir.
- **Com o motivo**, quando não for óbvio. Regra sem porquê é a primeira a ser quebrada num caso diferente.
- **Vivo.** Corrigiu o Claude duas vezes pela mesma coisa? A correção vira uma linha.

#### Exemplo
Duas linhas do `CLAUDE.md` do MyKhaos. A primeira é de convivência, a segunda é técnica:

```
// CLAUDE.md
- Não mexa fora do escopo do item.
// …
- Dados antigos e backups passam
  por `normalize()` em
  `src/data.ts`: todo campo novo
  precisa de valor padrão ali.
```

A primeira evita o conserto "de brinde", que ninguém pediu e ninguém testou. A segunda você reconhece: é a receita do campo novo, que você usou três vezes nesta parte.

#### Vamos construir
Crie `CLAUDE.md` na raiz do mini-khaos:

```
# mini-khaos

App pessoal de treino, em
português, usado no celular.

## Como responder
- português simples e curto
- antes de construir, diga o
  tamanho: P, M ou G
- ideia nova: anote na Central,
  não construa

## Onde fica
- regras: src/*.ts, com teste
- telas: src/telas/
- fichas de dados: src/tipos.ts
- porta: normalizar, em dados.ts
- plano e fila: docs/CENTRAL.md

## Regras
- campo novo: tipo, vazio, porta
  e teste com dado antigo
- nenhuma conta dentro de tela
- módulos conversam por regras,
  em src/ligacoes.ts
- banco e caixa levam o nome
  mini-khaos: a origem é dividida
  com outros sites da conta
- trocou o ícone: mude o número
  da caixa, em sw.js e guardar.ts

## Antes de dizer pronto
- npm test e npm run build
- a lista de docs/padrao.md
- se mudou na tela, novidade
- um PR por item, sem misturar
```

Cada linha saiu de uma aula. Releia e tente lembrar de qual.

Mande por um PR, o caminho novo. Depois, se você usa o Claude Code, abra uma conversa no repositório e pergunte: "Quero guardar a cor de cada hábito. O que precisa mudar?" Ele deve responder com tipo, vazio, porta e teste, sem você ter dito nada disso.

#### Cuidados
- O arquivo é público como o resto. Regras, sim; vida pessoal, não.
- Ele orienta, não tranca. O que **não pode** acontecer de jeito nenhum fica nos testes e na regra do `main`.

#### Exercício
1. Ache no `CLAUDE.md` do MyKhaos uma regra com data. Por que guardar quando ela nasceu?
2. Que correção você já fez mais de uma vez, com qualquer pessoa ou programa? Escreva como regra, em uma linha.
3. Corte três linhas do arquivo que você criou. Quais fariam menos falta?

> Dica: termine uma conversa boa perguntando: "o que aprendemos hoje que devia ir para o CLAUDE.md?" Leia a resposta com calma e aceite só o que você repetiria.

#### Perguntas
- Para que serve o CLAUDE.md? | Para o Claude começar toda conversa sabendo as regras do projeto
- O que faz uma regra ser boa? | Ser curta, concreta e fácil de conferir
- Quando uma correção vira regra? | Na segunda vez em que ela se repete

#### Questionário
1. Qual destas linhas ajuda mais num CLAUDE.md?
- [ ] Escreva código limpo e de qualidade
- [x] Campo novo precisa de reserva na porta
- [ ] Tenha muito cuidado com os dados das pessoas que usam o aplicativo
> É a única que dá para conferir olhando a mudança.
2. O arquivo cresceu para quinhentas linhas. Qual é o problema?
- [x] As regras importantes se perdem no meio
- [ ] O GitHub não aceita arquivo de texto tão grande
- [ ] O app fica mais pesado no celular
> Ele não vai para o celular, mas é lido inteiro em toda conversa.
3. Uma regra é tão importante que quebrar ela apagaria dados. Onde ela precisa estar, além do arquivo?
- [ ] Em letras maiúsculas, no topo dele
- [ ] No nome do repositório
- [x] Num teste
> Texto orienta. Teste impede.

### Tópico: A memória do projeto: a Central
Fontes: https://github.com/leoemfs/Central-Pessoal/blob/main/docs/CENTRAL.md, https://code.claude.com/docs/pt/common-workflows

#### Ficha do bloco
- **É:** jeito de trabalhar, escrito.
- **Mora em:** `docs/CENTRAL.md` e `docs/futuro/`.
- **Liga com:** todo pedido, da ideia ao "feito".

#### Explicação
O `CLAUDE.md` diz **como** trabalhar. Falta dizer **em quê**.

Ideias chegam em qualquer hora e misturadas: um defeito, um sonho, um detalhe de cor. Se cada uma virar construção na hora, o app cresce torto. Se nenhuma for anotada, a boa se perde. A Central separa o ter ideia do construir. Todo pedido anda por cinco casas:

1. **Anotar.** Uma linha na caixa de entrada, do jeito que veio.
2. **Especificar.** Virou item, com tamanho e o que ele afeta. As decisões ficam escritas.
3. **Aprovar.** Só o dono do app move para a fila.
4. **Construir.** Um item, um PR.
5. **Testar e guardar.** Vai para o Feito, com a versão.

O **tamanho** é a palavra mais útil. **P** é um ajuste, um arquivo. **M** é uma regra ou uma tela pequena. **G** é tela nova ou efeito amplo, e pede prévia e uma conversa só para ele. Não mede esforço. Mede **risco**: quanto maior, mais combinado antes.

#### Exemplo
A Central do MyKhaos guarda também o **mapa dos módulos**: quem usa quem. Uma das instruções dele diz assim:

```
// docs/CENTRAL.md
- Antes de construir, conferir as
  ligações do módulo; depois,
  testar também os módulos ligados
  (não só o que mudou).
```

É a resposta para "consertei uma coisa e quebrei outra". A outra estava no mapa.

#### Vamos construir
Crie `docs/CENTRAL.md` no mini-khaos:

```
# Central do mini-khaos

## Caixa de entrada
- 28/12: digitei o valor errado e
  tive que excluir o gasto

## Mapa dos módulos
- Contas: entrega gastos para o
  Início e o sino; guardar um
  gasto pode marcar hábito
- Hábitos: recebe de Contas;
  entrega o que falta para o
  Início e o sino

## Itens
- M1 · Editar gasto · tamanho M ·
  ideia

## Fila aprovada
- nada ainda

## Feito
- versão 2 · abre sem internet
- versão 1 · módulo Hábitos
```

Agora especifique o M1. Crie `docs/editar-gasto.md` e responda, uma linha cada, como no plano da primeira aula desta parte:

- Por onde a pessoa entra? Pela tela do gasto, com um botão, ou pelo ⋮?
- Que campos ela pode mudar? E se a conta já foi paga?
- Usa a janela **Novo gasto** ou outra?
- O que afeta? Consulte o mapa.
- O que fica de fora?

Não construa ainda. Ele está em **especificado**, e a próxima aula é justamente sobre o que vem depois.

#### Exercício
1. Escreva três ideias suas na caixa de entrada, sem pensar em como fazer.
2. Dê o tamanho de cada uma. Alguma é G disfarçada de P? Desconfie das que começam com "é só".
3. Na Central do MyKhaos, leia três linhas do **Feito**. O que elas contam que o nome do commit não contaria?

> Dica: escreva a ideia do jeito que ela veio, com a situação junto: "digitei errado e tive que excluir" ensina mais do que "permitir edição". O problema dura mais que a solução imaginada.

#### Perguntas
- Quais são as cinco casas de um pedido? | Anotar, especificar, aprovar, construir e testar
- O que o tamanho P, M ou G mede? | O risco, e com ele quanto combinar antes
- Para que serve o mapa dos módulos? | Para saber o que mais testar quando um módulo muda

#### Questionário
1. Você teve uma ideia ótima no meio da construção de outra coisa. O que fazer?
- [ ] Construir junto, já que o arquivo está aberto
- [x] Anotar na caixa de entrada e voltar
- [ ] Parar o que estava fazendo e começar a ideia nova enquanto está fresca
> A ideia anotada não foge. A construção interrompida fica pela metade.
2. Uma mudança pequena no código mexe em como todos os dados são lidos. Que tamanho ela tem?
- [ ] P, porque são poucas linhas
- [ ] Depende de quem vai construir
- [x] G, porque o efeito é amplo
> O tamanho mede risco, e não número de linhas.
3. Hábitos mudou. Por que testar o Início também?
- [x] Porque o mapa diz que Hábitos entrega dados para ele
- [ ] Porque o Início é a tela mais visitada
- [ ] Porque toda mudança obriga a testar todas as telas do aplicativo
> O mapa evita dois erros: testar de menos e testar tudo sempre.

### Tópico: Um pedido do começo ao fim
Fontes: https://code.claude.com/docs/pt/common-workflows, https://code.claude.com/docs/pt/best-practices, https://docs.github.com/pt/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request

#### Ficha do bloco
- **É:** jeito de trabalhar, na prática.
- **Mora em:** uma conversa, um ramo e um PR.
- **Liga com:** todas as aulas do curso.

#### Explicação
Um bom pedido não precisa de palavras técnicas. Precisa de quatro respostas:

- **Onde:** a tela e, se souber, o módulo.
- **O que acontece hoje**, com um exemplo que dê para repetir.
- **O que deveria acontecer.**
- **O que não pode mudar.**

A última é a que mais se esquece, e a que mais evita retrabalho.

Depois do pedido, seu trabalho não acaba. Ele muda. Você vira quem **confere**: o entendimento antes de construir, e o resultado antes de mesclar. O melhor sinal de que deu certo é a primeira resposta trazer uma pergunta boa ou um tamanho, em vez de código.

#### Exemplo
Um defeito real do MyKhaos, com o caminho inteiro. Nos mini games, cada partida rende **fichas**, a moeda da loja de lá.

**O sintoma.** Quem jogava muito via a carteira diminuir sozinha.

**A causa.** O app guarda só as últimas 600 partidas, para não crescer sem fim. A carteira somava as fichas **dessa lista**. A partida 601 empurrava a primeira para fora, e as fichas dela iam junto. Já o que foi gasto continuava inteiro na conta.

Você conhece o nome disso, da primeira trilha desta parte: calcular a partir de um fato que alguém joga fora.

**O caminho.** Virou uma linha na caixa de entrada, depois o item **C38**, tamanho P. O teste nasceu primeiro, com um nome que qualquer pessoa entende: "as fichas das partidas antigas não somem quando elas saem da lista". O conserto coube num lugar só:

```
// src/jornada/games.ts
return { ...g, records,
  plays: plays
    .slice(-KEEP_PLAYS),
  fichasBefore: g.fichasBefore
    + sumFichas(out) };
```

As partidas velhas saem, mas o que elas valem fica num total. Um campo novo, com reserva na porta para quem já usava. PR 786, versão 0.367.1, uma linha nas Novidades.

E o defeito vizinho: ao investigar, apareceu que uma **conquista** se apagava pelo mesmo motivo. Não foi consertada de brinde. Foi anotada, virou o C39 e saiu na versão seguinte.

#### Vamos construir
É a vez do M1, editar gasto. Você já especificou. Mova para a **Fila aprovada**, na Central, e escreva o pedido:

```
Leia o CLAUDE.md e a
docs/CENTRAL.md. Tarefa: M1,
editar gasto, tamanho M. O que
foi decidido está em
docs/editar-gasto.md.

Hoje: para corrigir um valor, é
preciso excluir e criar de novo.

Deve: na tela do gasto, dá para
mudar nome, valor, dia e grupo.

Não pode mudar: o id, a data de
criação e o pago.

Comece pela regra e pelo teste.
Ao terminar, abra um PR e diga o
que eu devo testar no celular.
```

Com o Claude Code, é só enviar. Sem ele, construa você mesmo: com o pedido escrito, é uma boa tarde de trabalho, e cada peça já existe.

Chegou o PR? Confira nesta ordem:

1. **A descrição** diz o que você pediu, e só isso?
2. **Os testes** estão verdes, e existe um novo com o nome do que mudou?
3. **Files changed:** tem arquivo que não combina com o pedido?
4. **No aparelho:** baixe o ramo, rode e faça o que o pedido dizia. Depois faça o que ele **não** dizia: valor vazio, conta paga, voltar no meio.

Só então, Merge. E a Central: o M1 vai para o Feito, com a versão.

#### Cuidados
- Se o resultado veio errado duas vezes, pare de corrigir por cima. Volte ao pedido, acrescente o que faltou e comece uma conversa nova. O erro costuma estar no combinado.
- Um pedido por conversa. Assunto novo, conversa nova: a anterior já está cheia de detalhes que não servem mais.

#### Exercício
1. Reescreva este pedido com as quatro respostas: "os hábitos estão bugados".
2. Que teste você pediria para o M1, além do óbvio? Pense em quem abre a edição e desiste.
3. No GitHub, abra o PR 786 do MyKhaos e ache as três partes: a regra, o teste e a porta.

> Dica: antes de deixar construir, peça: "me diga em três linhas o que você entendeu". Corrigir três linhas custa nada.

#### Perguntas
- Que quatro respostas um bom pedido traz? | Onde, o que acontece hoje, o que deveria acontecer e o que não pode mudar
- Por que o defeito vizinho não foi consertado junto? | Para cada mudança ter o próprio item, teste e PR
- O que testar no aparelho além do pedido? | O que o pedido não dizia: vazio, desistir no meio, casos diferentes

#### Questionário
1. No defeito das fichas, qual foi o erro de raiz?
- [ ] A lista guardava partidas demais
- [ ] O preço das coisas na loja estava errado
- [x] O total dependia de partidas que eram jogadas fora
> Se o fato vai embora, o que ele valia precisa ficar em algum lugar.
2. O PR conserta o que você pediu e também muda a cor de um botão. O que fazer?
- [x] Pedir para separar em outro item
- [ ] Mesclar, já que a cor ficou melhor
- [ ] Recusar tudo e refazer o pedido desde o começo
> Bonito ou não, ninguém pediu nem testou. A ideia vai para a caixa de entrada.
3. Qual pedido tem mais chance de sair certo de primeira?
- [ ] Melhore a tela de gastos, está ruim de usar
- [x] No gasto pago, o botão Pagar ainda aparece; devia sumir
- [ ] Refaça a tela Contas com o melhor design possível, moderno e bonito
> Diz onde, o que acontece e o que deveria acontecer. Dá para testar.

### Tópico: Deu errado no ar: voltar sem pânico
Fontes: https://docs.github.com/pt/pull-requests/how-tos/merge-and-close-pull-requests/reverting-a-pull-request, https://git-scm.com/docs/git-revert/pt_BR, https://docs.github.com/pt/actions/how-tos/monitor-workflows/view-workflow-run-history

#### Ficha do bloco
- **É:** jeito de trabalhar, no dia ruim.
- **Mora em:** no botão **Revert** de cada PR e na história do Git.
- **Liga com:** a porta dos dados e o backup.

#### Explicação
Um dia, uma versão ruim vai ao ar. Testes verdes, PR lido, e mesmo assim. Quem publica muito passa por isso, e a diferença entre susto e desastre é saber o caminho de volta **antes** de precisar dele.

Voltar não é apagar. O Git tem o **revert**: um commit novo que faz o contrário de um antigo. A história continua inteira, com o erro e o conserto. É mais uma publicação, pelo mesmo caminho das outras.

Só que há uma pergunta antes do botão: **a versão ruim mudou o formato dos dados?**

Se mudou só a tela, volte tranquilo. Se ela trouxe um campo novo, cuidado. A versão antiga não conhece esse campo. A porta dela lê o que entende, larga o resto, e no primeiro toque **grava sem ele**. O que a pessoa escreveu ali se perde.

Nesse caso, o caminho é **consertar para a frente**: uma versão nova, com o defeito corrigido e o campo no lugar.

#### Exemplo
O MyKhaos quase sempre conserta para a frente. As fichas dos mini games são um caso: a versão 0.367.1 corrigiu a conta e ainda cuidou de quem já tinha sido afetado, porque a porta reconhece a carteira que ficou devendo e acerta.

E se a publicação falhar no meio, por um soluço do GitHub, sem culpa do código? É para isso que serve o botão manual da receita:

```
// deploy.yml
  workflow_dispatch:
```

Na aba **Actions**, escolha a receita e toque em **Run workflow**. Mesma versão, segunda tentativa.

#### Vamos construir
Um treino de incêndio, com o prédio vazio. Pelo caminho do PR, publique um defeito de mentira: no Início, troque **Para hoje** por **Para onten**. Merge.

Agora desfaça pelo site: abra o PR já mesclado e toque em **Revert**. O GitHub prepara um PR ao contrário. Os testes rodam, você mescla, e em um minuto o erro sumiu.

O mesmo, pelo terminal, num ramo novo, com o número do commit no lugar de `NUMERO`:

```
git switch -c voltar
git log --oneline
git revert --no-edit NUMERO
```

E agora o caso perigoso, para ver com os próprios olhos. Faça tudo **no seu computador**, sem publicar:

1. No `npm run dev`, abra **Opções** e baixe uma cópia. Marque alguns hábitos.
2. Volte no tempo com `git switch --detach NUMERO`, usando o último commit da parte 2.
3. Recarregue e crie um gasto qualquer.
4. Volte ao presente com `git switch main` e recarregue.

Os hábitos sumiram. A versão antiga gravou por cima. Abra a cópia do passo 1, e eles voltam.

Escreva o que você viu em `docs/voltar.md`, para o dia em que a cabeça estiver quente:

```
# Quebrou no ar

1. Respirar. Os dados estão no
   aparelho, não no site.
2. Ninguém limpa os dados do
   navegador. Ninguém desinstala.
3. Baixar a cópia, se der.
4. A versão ruim trouxe campo
   novo?
   - não: Revert no PR
   - sim: consertar para a frente
5. Depois: um teste com o nome do
   defeito e uma linha na Central.
```

#### Cuidados
- O segundo passo da lista é o mais importante. "Limpe os dados e tente de novo" é o conselho que a internet dá para tudo, e neste app ele apaga a vida da pessoa.
- Voltou? O defeito continua existindo. Anote na Central, ou ele volta na próxima versão.

#### Exercício
1. A versão 2 do mini-khaos trouxe o campo `vista`. Se você voltar para a anterior, o que a pessoa perde? É grave?
2. Como a porta poderia **guardar** um campo que não conhece, em vez de largar? Que problema isso criaria?
3. Quanto tempo levou, no seu treino, do toque em Revert ao site consertado?

> Dica: num defeito no ar, o primeiro pedido ao Claude é: "não conserte ainda. Diga se voltar a versão perde dados de alguém". A resposta decide o caminho.

#### Perguntas
- O que o revert faz? | Cria um commit que desfaz outro, sem apagar a história
- Quando voltar a versão é perigoso? | Quando a versão ruim trouxe campo novo nos dados
- O que nunca pedir a quem está com o app quebrado? | Para limpar os dados do navegador ou desinstalar

#### Questionário
1. A versão nova deixou o título torto e não mexeu em dados. Qual o caminho mais rápido e seguro?
- [ ] Pedir para todos reinstalarem o app
- [ ] Apagar o repositório e publicar de novo a cópia antiga do computador
- [x] Revert no PR
> Só a tela mudou, então a versão antiga serve sem risco.
2. A versão ruim criou o campo peso nos hábitos, e pessoas já preencheram. O que fazer?
- [ ] Revert na hora, e avisar depois
- [x] Publicar uma versão corrigida, com o campo
- [ ] Esperar que parem de reclamar
> A versão antiga gravaria sem o peso. Para a frente, ninguém perde nada.
3. A publicação falhou por uma queda do GitHub, e o código está certo. O que resolve?
- [x] Rodar a receita de novo, pelo botão
- [ ] Fazer revert do último PR
- [ ] Mudar uma linha qualquer só para provocar outra publicação
> É para isso que a receita aceita ser chamada à mão.

### Tópico: O mini-khaos no ar
Fontes: https://docs.github.com/pt/repositories/releasing-projects-on-github/about-releases, https://git-scm.com/docs/git-tag/pt_BR, https://web.dev/learn/pwa

#### Ficha do bloco
- **É:** o app inteiro, funcionando.
- **Mora em:** `https://SEU-USUARIO.github.io/mini-khaos/` e no seu bolso.
- **Liga com:** o que você quiser construir agora.

#### Explicação
Pare um minuto e olhe o que existe.

Um aplicativo com dois módulos, que guarda dados sem perder, faz contas testadas, tem claro e escuro, barra, voltar que funciona, janelas, avisos, widget e backup. Tem ícone no celular, atalhos e abre no avião. Tem testes que rodam sozinhos, uma sala de espera para cada mudança e um caminho de volta para o dia ruim.

E você sabe **por que** cada peça está onde está. Essa é a parte que não se compra pronta. Quando algo falhar, no mini-khaos ou no MyKhaos, você sabe a primeira pergunta: é tela, regra, dado, navegação ou publicação?

#### Exemplo
O MyKhaos é este mesmo desenho, repetido com paciência. Mais de cento e sessenta arquivos de teste. Catorze módulos numa lista igual à sua. Uma porta só para os dados. Uma receita de publicação com quarenta linhas.

Nada nele é mágico, e quase nada nasceu pronto. A barra de baixo foi redesenhada várias vezes. A lista de conferência cresceu a cada defeito. Isso não é sinal de desorganização. É como um app que alguém usa de verdade fica bom.

#### Vamos construir
O roteiro final, no celular, com o app instalado e **sem internet**:

1. Abra pelo ícone. Tudo aparece?
2. Guarde um gasto pelo atalho do ícone. O hábito ligado foi marcado?
3. Marque um hábito pelo widget e desfaça.
4. Abra o sino, toque num aviso, volte até o Início.
5. Troque o tema, feche tudo e abra de novo.
6. Baixe uma cópia, exclua um hábito, abra a cópia. Ele voltou?
7. Ligue a internet, publique uma novidade e veja o cartão chegar.

Passou nos sete? Então dê um nome a este momento. Uma **tag** é uma etiqueta presa num ponto da história:

```
git switch main
git pull
git tag v1.0.0
git push origin v1.0.0
```

No GitHub, a etiqueta aparece em **Releases**, e ali dá para escrever o que a versão tem. Daqui a um ano, `v1.0.0` ainda vai abrir exatamente o app de hoje.

E mostre a alguém. Mande o endereço, fique quieto e olhe a pessoa usar. Dez minutos disso ensinam mais do que um mês de ideias.

#### Exercício
1. Escreva na Central as três primeiras coisas em que a pessoa tropeçou. Não explique para ela: anote.
2. Escolha, entre as três, a que você faria primeiro. Que tamanho ela tem?
3. Volte à primeira aula do curso, "o caminho de um toque", e refaça o caminho no seu app: do dedo ao banco e de volta.

> Dica: o próximo passo não é um curso maior. É usar o que você fez todos os dias, por duas semanas, e só então mudar.

#### Perguntas
- O que é uma tag? | Uma etiqueta presa num ponto da história do projeto
- Qual a primeira pergunta diante de um defeito? | É tela, regra, dado, navegação ou publicação?
- Por que ver alguém usando sem ajudar? | O tropeço mostra o que nenhuma explicação mostraria

#### Questionário
1. O app abre, mas o total do mês está errado em qualquer aparelho. Por onde começar?
- [ ] Pela publicação
- [x] Pela regra do resumo e pelo teste dela
- [ ] Pela gaveta do navegador
> Errado em todo lugar e do mesmo jeito é conta, e conta mora na regra.
2. Está certo no computador e velho no celular. Qual a primeira conferência?
- [x] O número da versão, em Opções
- [ ] O código da tela que parece velha
- [ ] Os dados guardados, que podem estar com defeito
> Se o número é o antigo, o conserto ainda não chegou lá.
3. Para que serve a etiqueta v1.0.0?
- [ ] Para o celular saber que há versão nova
- [ ] Para impedir que alguém mude o código daquela versão em diante
- [x] Para achar este ponto da história depois
> A história continua andando. A etiqueta fica parada onde você prendeu.

# Prova: Publicar e trabalhar com o Claude
1. O que decide se uma versão nova vai ao ar, no mini-khaos do fim do curso?
- [ ] O horário do push
- [x] O merge no main, com testes e montagem certos
- [ ] A quantidade de arquivos mudados
> O PR espera, a receita confere, e só o main publica.
2. O app publicado abriu vazio no celular. O que aconteceu com os dados do computador?
- [ ] Foram apagados na publicação
- [ ] Estão no GitHub, esperando a primeira sincronização
- [x] Continuam lá, em outro endereço
> Cada origem tem a sua gaveta. A ponte entre elas é o backup.
3. Dois apps na mesma conta do GitHub Pages. O que cada um precisa ter de próprio?
- [x] O nome do banco e o das caixas
- [ ] A cor do ícone
- [ ] Um navegador só dele, para os dados não se misturarem
> A origem é a mesma, e a gaveta também. O nome é que separa.
4. Por que a página busca primeiro na internet, e o código, na cópia?
- [ ] Porque a página é um arquivo menor
- [x] Porque só o código tem a impressão digital no nome
- [ ] Porque o navegador obriga que a página venha sempre da rede
> Nome igual com conteúdo novo precisa ser conferido. Nome novo já é a garantia.
5. O ícone mudou no projeto, mas não no celular. Por quê?
- [ ] O ícone novo passou do tamanho que o navegador aceita guardar
- [ ] O celular só aceita um ícone por app
- [x] O nome do arquivo é o mesmo, e a cópia continua valendo
> Trocar o número da caixa faz o ajudante buscar tudo de novo.
6. O que vai no CLAUDE.md, e não na Central?
- [ ] A lista de ideias por fazer
- [x] As regras que valem para toda mudança
- [ ] O que já foi feito em cada versão
> Um diz como trabalhar; a outra, em quê.
7. Uma versão com campo novo nos dados saiu com defeito. Qual é o melhor caminho?
- [x] Publicar uma correção que mantém o campo
- [ ] Voltar para a versão anterior
- [ ] Pedir que as pessoas limpem os dados e comecem de novo
> A versão antiga gravaria por cima, sem o campo.
8. O que um PR com todos os testes verdes ainda precisa?
- [ ] De um segundo robô
- [ ] De um dia de espera
- [x] De alguém que confira se era isso o pedido
> Teste confere o que foi combinado. A ideia, só quem pediu.

# Projeto: Um módulo seu, do papel ao ar
O mini-khaos tem Contas e Hábitos, e os dois foram ideia do curso. O terceiro módulo é seu.

Escolha algo que você anota hoje num papel, numa mensagem para si mesmo ou em lugar nenhum: água, remédios, livros, a manutenção do carro, as receitas que deram certo. Prefira pequeno e usado todo dia a grande e admirável. Se couber numa frase que começa com "quero saber", serve: "quero saber há quantos dias não rego as plantas".

O caminho é o que você já fez uma vez: plano, dados, porta, regras com teste, telas, Início ou sino, conferência, PR, publicação. Sozinho ou com o Claude, a ordem é a mesma. A diferença é quem digita.

Duas regras do jogo. A primeira: nada de copiar o Hábitos trocando os nomes. O seu módulo precisa de pelo menos uma conta que os outros não têm. A segunda: ele tem que conversar com o que já existe, nem que seja por um aviso.

No fim, use por uma semana. O projeto só está completo depois disso.
- [ ] O plano em docs, com o que guarda, o que calcula, as ligações e o que fica de fora
- [ ] Os dados novos passando pela porta, com teste de um backup antigo que não tem o módulo
- [ ] Uma regra só dele, com testes do vazio, da virada e de rodar duas vezes
- [ ] A tela na barra ou dentro de outra, e um pedaço dele no Início ou no sino
- [ ] O módulo publicado por um PR verde, instalado no celular e abrindo sem internet
- [ ] Uma semana de uso, com três tropeços anotados na Central e um deles consertado

# Materiais
- [O repositório do MyKhaos](https://github.com/leoemfs/Central-Pessoal) | site | O código real de todas as aulas. No GitHub, ele se chama Central-Pessoal.
- [O padrão do MyKhaos: a lista de conferência](https://github.com/leoemfs/Central-Pessoal/blob/main/docs/padrao-do-app.md) | site | O documento real que toda tela nova segue.
- [A Central do MyKhaos](https://github.com/leoemfs/Central-Pessoal/blob/main/docs/CENTRAL.md) | site | A memória do projeto: caixa de entrada, itens, fila e feito.
- [O CLAUDE.md do MyKhaos](https://github.com/leoemfs/Central-Pessoal/blob/main/CLAUDE.md) | site | As regras da casa, como estão hoje.
- [React: Pensando em React](https://pt-br.react.dev/learn/thinking-in-react) | doc | Como dividir uma tela em peças. Oficial, em português.
- [React: Escolhendo a estrutura do estado](https://pt-br.react.dev/learn/choosing-the-state-structure) | doc | Guarde o fato, calcule o resto.
- [React: Atualizando arrays no estado](https://pt-br.react.dev/learn/updating-arrays-in-state) | doc
- [React: Mantendo componentes puros](https://pt-br.react.dev/learn/keeping-components-pure) | doc | Traz a ideia de função pura, com receitas de cozinha.
- [TypeScript: Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) | doc | O lugar reservado, como em separar. Em inglês.
- [TypeScript: os tipos do dia a dia](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) | doc | Oficial, em inglês. O navegador traduz bem.
- [MDN: Set](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Set) | doc | Uma coleção sem repetidos.
- [MDN: includes](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/includes) | doc
- [MDN: sort](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) | doc
- [MDN: Array.from](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/from) | doc
- [MDN: map](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/map) | doc
- [MDN: while](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Statements/while) | doc
- [MDN: datas](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Date) | doc
- [MDN: getDay](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Date/getDay) | doc | O dia da semana, de 0 a 6.
- [MDN: aria-pressed](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed) | doc | Botão que fica ligado ou desligado. Em inglês.
- [MDN: o hash](https://developer.mozilla.org/pt-BR/docs/Web/API/URL/hash) | doc
- [MDN: layout com CSS](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/CSS_layout) | curso | Grades, colunas e telas de todo tamanho.
- [MDN: a caixinha de marcar](https://developer.mozilla.org/pt-BR/docs/Web/HTML/Reference/Elements/input/checkbox) | doc
- [GitHub Docs: pull requests](https://docs.github.com/pt/pull-requests/reference/pull-requests) | doc
- [GitHub Docs: revisar um pull request](https://docs.github.com/pt/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request) | doc | Como ler a aba Files changed.
- [GitHub Docs: reverter um pull request](https://docs.github.com/pt/pull-requests/how-tos/merge-and-close-pull-requests/reverting-a-pull-request) | doc | O botão do dia ruim.
- [GitHub Docs: criar um repositório](https://docs.github.com/pt/repositories/creating-and-managing-repositories/creating-a-new-repository) | doc
- [GitHub Docs: ignorar arquivos](https://docs.github.com/pt/get-started/git-basics/ignoring-files) | doc
- [GitHub Docs: conjuntos de regras](https://docs.github.com/pt/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) | doc | A tranca do ramo principal.
- [GitHub Docs: versões](https://docs.github.com/pt/repositories/releasing-projects-on-github/about-releases) | doc
- [GitHub Docs: publicar com uma receita própria](https://docs.github.com/pt/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) | doc
- [GitHub Docs: escolher de onde o site é publicado](https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) | doc | Settings, Pages, Source.
- [GitHub Docs: ver o que o robô fez](https://docs.github.com/pt/actions/how-tos/monitor-workflows/view-workflow-run-history) | doc
- [GitHub Docs: varredura de segredos](https://docs.github.com/pt/code-security/concepts/secret-security/secret-scanning) | doc
- [Git: push](https://git-scm.com/docs/git-push/pt_BR) | doc
- [Git: revert](https://git-scm.com/docs/git-revert/pt_BR) | doc
- [Git: tag](https://git-scm.com/docs/git-tag/pt_BR) | doc
- [Vite: publicar um site](https://vite.dev/guide/static-deploy) | doc | Tem a parte do GitHub Pages. Em inglês.
- [Vite: variáveis e modos](https://vite.dev/guide/env-and-mode) | doc | O que vai e o que não vai para dentro do site. Em inglês.
- [Vite: escrever um plugin](https://vite.dev/guide/api-plugin) | doc | Em inglês.
- [MDN: origem](https://developer.mozilla.org/pt-BR/docs/Glossary/Origin) | doc | De quem é a gaveta de dados.
- [MDN: pedir armazenamento firme](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist) | doc | Em inglês.
- [MDN: quanto cabe e o que o navegador apaga](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) | doc | Quando e por que os dados de um site podem sumir. Em inglês.
- [MDN: contextos seguros](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts) | doc | O que só funciona em https. Em inglês.
- [MDN: apps web progressivos](https://developer.mozilla.org/pt-BR/docs/Web/Progressive_web_apps) | curso | O site que vira app, em português.
- [MDN: o manifesto](https://developer.mozilla.org/pt-BR/docs/Web/Progressive_web_apps/Manifest) | doc
- [MDN: atalhos do app instalado](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/shortcuts) | doc | Em inglês.
- [MDN: ícones do app](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Define_app_icons) | doc | Em inglês.
- [web.dev: ícone que pode ser recortado](https://web.dev/articles/maskable-icon) | artigo | Com imagens da área segura. Em inglês.
- [web.dev: atalhos do ícone](https://web.dev/articles/app-shortcuts) | artigo | Em inglês.
- [web.dev: aprender PWA](https://web.dev/learn/pwa) | curso | O site que vira app, do começo. Em inglês.
- [web.dev: instalação](https://web.dev/learn/pwa/installation) | curso | O caminho em cada aparelho. Em inglês.
- [web.dev: service workers](https://web.dev/learn/pwa/service-workers) | curso | Em inglês.
- [web.dev: guardar arquivos](https://web.dev/learn/pwa/caching) | curso | Em inglês.
- [web.dev: atualizar o app](https://web.dev/learn/pwa/update) | curso | Em inglês.
- [web.dev: receitas para funcionar sem internet](https://web.dev/articles/offline-cookbook) | artigo | As estratégias, uma por uma, com desenho. Em inglês.
- [web.dev: a vida do service worker](https://web.dev/articles/service-worker-lifecycle) | artigo | Em inglês.
- [MDN: service worker](https://developer.mozilla.org/pt-BR/docs/Web/API/Service_Worker_API) | doc
- [MDN: Cache](https://developer.mozilla.org/pt-BR/docs/Web/API/Cache) | doc | A caixa em que o ajudante guarda os arquivos.
- [MDN: getEntriesByType](https://developer.mozilla.org/en-US/docs/Web/API/Performance/getEntriesByType) | doc | A lista do que o navegador baixou. Em inglês.
- [Vídeo: criando service workers, com Fellyph Cintra](https://www.youtube.com/watch?v=UjgpnLRrr3w) | video | Aula em português, do curso de PWA dele.
- [MDN: política de conteúdo (CSP)](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Guides/CSP) | doc | A trava da página.
- [Claude Code: visão geral](https://code.claude.com/docs/pt/overview) | doc | O que é e onde usar.
- [Claude Code no navegador](https://code.claude.com/docs/pt/claude-code-on-the-web) | doc | Trabalhar no repositório sem instalar nada.
- [Claude Code: a memória e o CLAUDE.md](https://code.claude.com/docs/pt/memory) | doc
- [Claude Code: boas práticas](https://code.claude.com/docs/pt/best-practices) | doc | Como pedir e como conferir.
- [Claude Code: fluxos comuns](https://code.claude.com/docs/pt/common-workflows) | doc
- [React: Passando props para um componente](https://pt-br.react.dev/learn/passing-props-to-a-component) | doc
- [React: Renderização condicional](https://pt-br.react.dev/learn/conditional-rendering) | doc
- [React: Renderizando listas](https://pt-br.react.dev/learn/rendering-lists) | doc

# Mapa: Um módulo, do papel ao ar
- Módulo novo
  - 1. Plano
    - Para quê, em uma frase
    - Guarda e calcula
    - Ligações com os outros
    - O que fica de fora
  - 2. Dados
    - Ficha e lista vazia
    - Porta com reserva
    - Teste com backup antigo
  - 3. Regras
    - Uma conta em cada lugar
    - Teste do vazio, da virada e do repetido
    - Preparar para a tela
  - 4. Telas
    - Lista, com recado de vazio
    - Tela de dentro, para corrigir
    - Ficha na lista de telas, com o +
  - 5. Conversa
    - Widget: mostra
    - Aviso: pede ação, na hora certa
    - Ligação por regra que não desfaz
  - 6. Fim
    - Lista de conferência
    - PR verde e merge
    - Novidade e Central

# Mapa: Do seu computador ao celular
- Publicar
  - Sala de espera
    - Ramo
    - PR
    - Testes e leitura
  - Receita
    - Instala, testa, monta
    - Publica por último
    - Falhou? O site fica como estava
  - Endereço
    - A origem é dona dos dados
    - Pasta não separa: nome separa
    - Backup é a ponte
  - Cara de app
    - Manifesto e ícones
    - Atalhos são endereços
  - Sem internet
    - Página: rede primeiro
    - Código: cópia primeiro
    - Guardar o que ninguém abriu
  - Versão nova
    - Chega ao abrir
    - Cartão de novidades
    - Ícone: trocar o número da caixa

# Mapa: Deu errado: por onde começar
- O que você vê?
  - Vazio no celular
    - Mesmo endereço e navegador?
    - Sim: baixar a cópia e investigar
    - Não: levar pelo backup
  - Versão velha
    - Conferir o número em Opções
    - Fechar e abrir
    - A publicação ficou verde?
  - Só falha publicado
    - Serviço de fora: a trava
    - Tela em branco: o base
  - Só falha sem internet
    - O arquivo foi guardado?
    - Testar do zero
  - Quebrou para todos
    - Mudou só a tela: Revert
    - Trouxe campo novo: para a frente
    - Nunca limpar os dados
  - Conta errada
    - Regra, começando pelo teste

# Ciclo: Ciclo 3: Um módulo inteiro | Um módulo do zero

<!-- fim do curso -->
