// N11.5: os 7 cenários de uso de Estudos, no celular (Pixel 7) e no computador (1280 px), com o app vazio no começo.
// Uso: npm run build && node scripts/simulacao/estudos.cjs [celular|computador] [1|6]
// 1 = cenários 1 a 5 (a mesma pessoa, por vários dias); 6 = cenários 6 e 7 (outra pessoa, dois aparelhos). Resultado em saida/estudos/ (fora do Git).
// Só testa e anota: não muda nada no código do app.
const { chromium, devices } = require('playwright');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.resolve(__dirname, '../..');
const SAIDA = path.join(__dirname, 'saida', 'estudos');
const PORTA = 4181;
const BASE = `http://localhost:${PORTA}/`;
const ARGS = process.argv.slice(2);

const CURSO = `---
formato: central-pessoal/curso
versao: 1
id: primeiros-socorros
nome: Primeiros socorros em casa
area: Saúde
notebook: Primeiros socorros
parte: 1
---

# Tema: O básico

## Trilha: Antes de tudo
Descrição: Como agir com calma.

Abertura da trilha com **negrito**.

### Tópico: Manter a calma
Fontes: https://www.exemplo.org/calma

#### Explicação
Respirar, olhar em volta e só então ajudar.

#### Exercício
1. Escreva os três passos.

#### Perguntas
- Qual é o primeiro passo? | Respirar
- Para que olhar em volta? | Ver se o lugar é seguro

#### Questionário
1. O que vem primeiro?
- [ ] Correr
- [x] Respirar
- [ ] Gritar
> Sem calma, ninguém ajuda direito.
2. Quantos passos são?
Resposta: três

### Tópico: Ligar para o socorro
#### Explicação
O **192** é o SAMU e o 193 são os bombeiros.

#### Perguntas
- Qual é o número do SAMU? | 192

## Trilha: Cortes e quedas
Descrição: O que fazer em casa.

### Tópico: Lavar o corte
Água e sabão, depois pano limpo.

### Tópico: Depois da queda
Não levantar a pessoa na hora.

# Prova: Antes de tudo
1. Qual é o número do SAMU?
- [x] 192
- [ ] 190
> 190 é a polícia.
2. O que fazer antes de ajudar?
Resposta: respirar

# Projeto: Caixa de socorro
Montar a caixa de casa.
- [ ] Listar o que falta
- [ ] Comprar e guardar

# Materiais
- [Guia da calma](https://www.exemplo.org/calma) | site | Leitura curta

# Mapa: O básico
- Socorro
  - Calma
  - Telefones
    - 192

# Ciclo: Começar | Antes de tudo

<!-- fim do curso -->
`;

// ---------- registro ----------
const rel = [];
const ms = (dia, hora) => new Date(`${dia}T${hora}:00-03:00`).getTime();

/** Um aparelho com o relógio próprio (só a data e a hora mudam; o resto do navegador segue normal). */
async function aparelho(browser, tipo, { dia = '2026-12-28', hora = '09:00', dados } = {}) {
  const opts = tipo === 'celular' ? devices['Pixel 7'] : { viewport: { width: 1280, height: 860 } };
  const ctx = await browser.newContext({ ...opts, locale: 'pt-BR', timezoneId: 'America/Recife', serviceWorkers: 'block', acceptDownloads: true, storageState: dados });
  await ctx.route((u) => u.hostname !== 'localhost', (r) => r.abort());
  ctx.setDefaultTimeout(4000);
  const erros = [];
  let agora = ms(dia, hora);
  const p = await ctx.newPage();
  await p.addInitScript((t) => {
    const R = Date;
    let off = t - R.now();
    const x = sessionStorage.getItem('__hora');
    if (x) off = Number(x);
    class D extends R {
      constructor(...a) {
        if (a.length) super(...a);
        else super(R.now() + off);
      }
      static now() {
        return R.now() + off;
      }
    }
    window.Date = D;
    window.__hora = (t2) => {
      off = t2 - R.now();
      sessionStorage.setItem('__hora', String(off));
    };
  }, agora);
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text()) && erros.push(m.text().slice(0, 200)));
  p.on('dialog', (d) => (erros.push('janela do navegador: ' + d.message()), d.dismiss()));
  await p.goto(BASE);
  await p.waitForTimeout(900);
  const pular = p.getByText('Pular e usar o app', { exact: true });
  if (await pular.count()) await pular.click();
  await p.waitForTimeout(300);
  return {
    p, ctx, erros, tipo,
    /** Muda a data e a hora; `recarregar` = a pessoa volta ao app depois. */
    async hora(d, h, recarregar = true) {
      agora = ms(d, h);
      await p.evaluate((t) => window.__hora(t), agora);
      if (recarregar) await p.reload();
      await p.waitForTimeout(recarregar ? 1000 : 1300);
    },
  };
}

function robo(ap, nome) {
  const { p, tipo } = ap;
  const cen = { nome, tipo, passos: [], contas: [], notas: [] };
  rel.push(cen);
  let n = 0;
  const foto = async (x) => {
    n += 1;
    await p.screenshot({ path: path.join(SAIDA, `${tipo}-${nome}-${String(n).padStart(2, '0')}-${x.replace(/[^\wà-ú-]+/gi, '-').toLowerCase().slice(0, 40)}.png`), scale: 'css' });
  };
  const r = {
    ...ap, foto, cen,
    async passo(oque, fn) {
      try {
        await fn();
        if (await p.getByText('Algo deu errado', { exact: true }).count()) throw new Error('a tela caiu: ' + (await p.locator('details').first().textContent().catch(() => '')));
        cen.passos.push({ oque, ok: true });
        await foto(oque);
      } catch (e) {
        cen.passos.push({ oque, ok: false, erro: String(e.message).split('\n').slice(0, 3).join(' ').slice(0, 260) });
        await foto('FALHA-' + oque).catch(() => {});
        throw new Error('parou em: ' + oque); // o resto depende deste passo: esperar por ele só gastaria tempo
      }
    },
    confere(oque, app, esperado) {
      const ok = JSON.stringify(app) === JSON.stringify(esperado);
      cen.contas.push({ oque, ok, app, esperado });
    },
    async ir(rota) {
      await p.goto(BASE + '#/' + rota);
      await p.waitForTimeout(650);
    },
    espera: (t) => p.waitForTimeout(t),
    botao: (nome2, onde = p) => onde.getByRole('button', { name: nome2 }).first(),
    folha: () => p.locator('.sheet').last(),
    /** ⋮ da barra de cima (no computador, no topo da página). */
    async menu(item) {
      await p.locator('.page-menu-btn:visible').first().click();
      await p.waitForTimeout(300);
      await p.getByRole('menuitem', { name: item }).first().click();
      await p.waitForTimeout(600);
    },
    /** O + (barra de baixo no celular, botão flutuante no computador). */
    async mais(item) {
      await p.locator(tipo === 'celular' ? 'button.tb-plus' : 'button.fab').last().click();
      await p.waitForTimeout(400);
      if (item) await p.getByText(item, { exact: true }).last().click();
      await p.waitForTimeout(450);
    },
    /** Estudos como está gravado no aparelho. */
    async estudos() {
      await p.waitForTimeout(700);
      return p.evaluate(() => new Promise((ok) => {
        const q = indexedDB.open('central-pessoal');
        q.onsuccess = () => {
          const g = q.result.transaction('kv').objectStore('kv').get('parte:study');
          g.onsuccess = () => (q.result.close(), ok(g.result));
        };
      }));
    },
    larga: () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    texto: () => p.locator('main').first().innerText(),
  };
  return r;
}

// ---------- cenários ----------

/** 1 a 5: Escolher, Estudar, Explicar, Lembrar e Praticar (a mesma pessoa, por 3 dias). */
async function curso(browser, tipo) {
  const ap = await aparelho(browser, tipo);
  const arq = path.join(SAIDA, `curso-${tipo}.md`);
  // No celular, o curso traz o ciclo da 1ª trilha (como o prompt do app pede); no computador, não: aí vale o "Começar o curso".
  const comCiclo = tipo === 'celular';
  fs.writeFileSync(arq, comCiclo ? CURSO : CURSO.replace(/# Ciclo:.*\n/, ''));

  let r = robo(ap, '1-escolher');
  await r.passo('abrir Estudos vazio', async () => { await r.ir('estudos'); });
  await r.passo('Biblioteca vazia', async () => { await r.ir('estudos/biblioteca'); });
  await r.passo('Importar curso pelo menu', async () => { await r.menu('Importar curso'); });
  await r.passo('escolher o arquivo e conferir', async () => {
    await ap.p.locator('input[type=file]').first().setInputFiles(arq);
    await r.espera(500);
    const b = r.botao(/Importar "Primeiros socorros/);
    await b.scrollIntoViewIfNeeded();
  });
  await r.passo('importar', async () => { await r.botao(/Importar "Primeiros socorros/).click(); await r.espera(700); });
  await r.passo('abrir o curso', async () => { await r.ir('estudos/curso/primeiros-socorros'); });
  if (!comCiclo) await r.passo('Começar o curso', async () => { await r.botao('Começar o curso').click(); await r.espera(500); });
  let s = await r.estudos();
  const topico = (nome) => { const t = s.tracks.flatMap((x) => x.topics).find((x) => x.name === nome); return s.cycles.flatMap((c) => c.topics).find((x) => x.id === t?.id)?.status ?? null; };
  r.confere('tópicos por estudar, por ciclo', s.cycles.map((c) => c.topics.filter((t) => t.status === 'afazer').length), comCiclo ? [2] : [2, 2]);
  await r.passo('o curso aparece na Biblioteca', async () => { await r.ir('estudos/biblioteca'); await ap.p.getByText('Primeiros socorros em casa').first().waitFor(); });
  r.confere('nada passa da largura da tela', (await r.larga()) <= 0, true);

  r = robo(ap, '2-estudar');
  await r.passo('casa de Estudos com o curso', async () => { await r.ir('estudos'); });
  await r.passo('Estudar agora', async () => {
    await r.ir('estudos/curso/primeiros-socorros');
    await r.botao(/Estudar agora: Manter a calma/).click();
    await r.espera(900);
  });
  r.confere('abriu a página do tópico', /Manter a calma/.test(await r.texto()), true);
  await r.passo('25 minutos depois', async () => { await r.hora('2026-12-28', '09:26', false); });
  await r.passo('tela do Foco', async () => { await r.ir('estudos/foco'); });
  await r.passo('parar o Foco', async () => { const b = r.botao(/Parar|Encerrar/); if (await b.isEnabled()) await b.click(); await r.espera(500); });
  s = await r.estudos();
  r.confere('tópico em andamento', topico('Manter a calma'), 'andando');
  r.confere('minutos de foco guardados ao parar', s.focus.reduce((n, f) => n + f.minutes, 0), 25);
  await r.passo('montar a rotina da Semana', async () => {
    await r.ir('ciclos');
    await r.botao(/Montar rotina|rotina/i).click();
    await r.espera(400);
  });
  await r.passo('salvar a rotina', async () => { await r.folha().locator('.btn.primary').last().click(); await r.espera(600); });
  s = await r.estudos();
  r.confere('a rotina marcou horários na semana', (s.schedule.slots.length > 0), true);
  await r.passo('horários na Agenda', async () => { await r.ir('agenda'); });

  r = robo(ap, '3-explicar');
  await r.passo('abrir o tópico pelo curso', async () => {
    await r.ir('estudos/curso/primeiros-socorros');
    await ap.p.getByRole('link', { name: /Manter a calma/ }).first().click();
    await r.espera(900);
  });
  await r.passo('Concluí este tópico', async () => { const b = r.botao('Concluí este tópico'); await b.scrollIntoViewIfNeeded(); await b.click(); await r.espera(500); });
  await r.passo('explicar e responder o questionário', async () => {
    await r.folha().locator('textarea').first().fill('Primeiro respiro, depois olho em volta.');
    await r.folha().getByText('Respirar', { exact: true }).first().click();
    await r.espera(300);
  });
  await r.passo('segunda pergunta do questionário', async () => { await r.folha().getByRole('button', { name: 'Próxima pergunta' }).click(); await r.espera(300); });
  await r.passo('Concluir tópico', async () => { await r.folha().getByRole('button', { name: 'Concluir tópico' }).click(); await r.espera(800); });
  s = await r.estudos();
  const pg = (st) => st.notebooks.flatMap((n) => n.pages).find((x) => x.name === 'Manter a calma');
  r.confere('tópico concluído', topico('Manter a calma'), 'feito');
  r.confere('explicação guardada', pg(s)?.explain, 'Primeiro respiro, depois olho em volta.');
  r.confere('perguntas voltam amanhã', pg(s)?.questions.map((q) => q.due), ['2026-12-29', '2026-12-29']);
  await r.passo('o curso mostra o avanço', async () => { await r.ir('estudos/curso/primeiros-socorros'); await ap.p.getByText('1 de 4 tópicos').waitFor(); });

  r = robo(ap, '4-lembrar');
  await r.passo('hoje não há nada para revisar', async () => { await r.ir('revisar'); await ap.p.getByText(/Nada para revisar hoje/).waitFor(); });
  await r.passo('no dia seguinte, o sino avisa', async () => {
    await r.hora('2026-12-29', '09:00');
    await r.ir('inicio');
    if (tipo === 'celular') { await ap.p.locator('.topbar').getByRole('button', { name: /Notifica|Avisos/ }).first().click(); await r.espera(500); }
    await ap.p.getByText('2 revisões para hoje').filter({ visible: true }).first().waitFor();
  });
  await r.passo('Revisar: pergunta 1', async () => { await r.ir('revisar'); await r.botao('Mostrar resposta').click(); await r.espera(250); });
  await r.passo('Lembrei', async () => { await r.botao(/^Lembrei/).click(); await r.espera(400); });
  await r.passo('Não lembrei a segunda', async () => { await r.botao('Mostrar resposta').click(); await r.espera(200); await r.botao(/^Não lembrei/).click(); await r.espera(500); });
  s = await r.estudos();
  r.confere('lembrei vai longe, não lembrei volta amanhã', pg(s)?.questions.map((q) => q.due), ['2027-01-01', '2026-12-30']);

  r = robo(ap, '5-praticar');
  await r.passo('Prova da trilha', async () => {
    await r.ir('estudos/curso/primeiros-socorros');
    const b = r.botao(/Prova da trilha/);
    await b.scrollIntoViewIfNeeded();
    await b.click();
    await r.espera(400);
    await r.folha().getByText('192', { exact: true }).first().click();
    await r.espera(250);
  });
  await r.passo('terminar a prova', async () => {
    await r.folha().getByRole('button', { name: 'Próxima pergunta' }).click();
    await r.espera(250);
    await r.foto('prova-2');
    await r.folha().getByRole('button', { name: 'Fechar' }).last().click();
    await r.espera(400);
  });
  await r.passo('marcar o Projeto', async () => {
    for (const x of ['Listar o que falta', 'Comprar e guardar']) await ap.p.getByLabel(x).check();
    await ap.p.getByText('Projeto concluído').waitFor();
    await ap.p.getByText('Projeto concluído').scrollIntoViewIfNeeded();
  });
  s = await r.estudos();
  r.confere('projeto concluído hoje', s.packs[0]?.project?.doneAt?.slice(0, 10), '2026-12-29');
  await r.passo('o projeto chega ao currículo', async () => { await r.ir('carreira/curriculo'); await r.espera(400); const t = ap.p.getByText(/Caixa de socorro/).first(); await t.waitFor(); await t.scrollIntoViewIfNeeded(); });
  for (const [i, x] of ['Ligar para o socorro', 'Lavar o corte', 'Depois da queda'].entries())
    await r.passo(`concluir: ${x}`, async () => {
      if (i === 0) { await r.ir('estudos/curso/primeiros-socorros'); await ap.p.getByRole('link', { name: new RegExp(x) }).first().click(); }
      else await ap.p.getByRole('link', { name: new RegExp(`Próximo: ${x}`) }).click();
      await r.espera(900);
      const b = r.botao('Concluí este tópico');
      await b.scrollIntoViewIfNeeded();
      await b.click();
      await r.espera(400);
      await r.folha().getByRole('button', { name: i === 1 ? 'Concluir tópico' : 'Pular' }).click();
      await r.espera(600);
    });
  s = await r.estudos();
  r.confere('todos concluídos', ['Manter a calma', 'Ligar para o socorro', 'Lavar o corte', 'Depois da queda'].map(topico), ['feito', 'feito', 'feito', 'feito']);
  await r.passo('curso concluído', async () => { await r.ir('estudos/curso/primeiros-socorros'); await ap.p.getByText('4 de 4 tópicos').waitFor(); });
  await r.passo('ciclo: finalizar', async () => { await r.ir('ciclos'); await r.espera(300); });
  rel.push({ nome: '1-a-5 erros', tipo, passos: [], contas: [{ oque: 'erros no console', ok: !ap.erros.length, app: ap.erros, esperado: [] }], notas: [] });
  await ap.ctx.close();
}

/** 6 e 7: notebook livre, aberto depois no outro tamanho de tela, e levado num arquivo para outro aparelho. */
async function livre(browser, tipo) {
  const outro = tipo === 'celular' ? 'computador' : 'celular';
  const ap = await aparelho(browser, tipo);
  const { p } = ap;
  const erros = [ap.erros];
  let r = robo(ap, '6-anotar');
  /** O que a página mostra: tipo e texto de cada bloco. */
  const blocos = (pg) => pg.evaluate(() => [...document.querySelector('.ed-content').children].map((e) => [e.dataset.type ?? e.tagName, [...(e.querySelector('li') ? e.querySelectorAll('li p') : [e])].map((x) => x.textContent.trim()).join(' · ')]).filter((x) => x[1]));
  const pagina = (s, nome) => s.notebooks.flatMap((n) => n.pages.map((x) => ({ ...x, nb: n.id }))).find((x) => x.name === nome);
  const texto = (doc) => (doc.text ?? '') + (doc.content ?? []).map(texto).join('');
  const abrir = async (rr, s, nome) => { const x = pagina(s, nome); await rr.ir(`estudos/notebook/${x.nb}/${x.id}`); await rr.p.locator('.ed-content').waitFor(); await rr.espera(300); };
  const estilo = async (nome) => {
    await p.locator('.ed-toolbar').getByRole('button', { name: /Estilo/ }).click();
    await r.espera(200);
    await p.getByRole('menuitemradio', { name: nome }).or(p.getByRole('menuitem', { name: nome })).first().click();
    await r.espera(200);
  };
  const escrever = async (t) => { await p.keyboard.type(t, { delay: 12 }); await r.espera(120); };

  await r.passo('Meus notebooks vazio', async () => { await r.ir('estudos/notebooks'); });
  await r.passo('Novo notebook', async () => { await r.mais('Novo notebook'); });
  await r.passo('dar nome e salvar', async () => {
    await r.folha().locator('input').first().fill('Viagem');
    await r.folha().locator('.btn.primary').last().click();
    await r.espera(800);
  });
  let s = await r.estudos();
  r.confere('notebook criado', s.notebooks.map((n) => n.name), ['Viagem']);
  await r.passo('nova página', async () => {
    if (!/notebook\//.test(p.url())) await r.ir(`estudos/notebook/${s.notebooks[0].id}`);
    await r.mais('Nova página neste notebook');
    await r.folha().locator('input').first().fill('Roteiro');
    await r.folha().getByRole('button', { name: 'Salvar' }).click();
    await r.espera(800);
  });
  await r.passo('escrever com título, negrito e checklist', async () => {
    if (!(await p.locator('.ed-content').count())) await abrir(r, await r.estudos(), 'Roteiro');
    await p.locator('.ed-content').click();
    await r.espera(500);
    await estilo('Título 1');
    await escrever('Dia 1');
    await p.keyboard.press('Enter');
    await escrever('Chegar ');
    await p.locator('.ed-toolbar').getByRole('button', { name: 'Negrito' }).click();
    await escrever('cedo');
    await p.locator('.ed-toolbar').getByRole('button', { name: 'Negrito' }).click();
    await p.keyboard.press('Enter');
    await estilo('Checklist');
    await escrever('Passagem');
    await p.keyboard.press('Enter');
    await escrever('Hotel');
  });
  await r.passo('subpágina', async () => {
    await r.espera(700);
    if (tipo === 'celular') { await p.evaluate(() => document.activeElement?.blur()); await r.espera(500); }
    await r.mais('Subpágina aqui');
    await r.folha().locator('input').first().fill('Malas');
    await r.folha().getByRole('button', { name: 'Salvar' }).click();
    await r.espera(700);
  });
  s = await r.estudos();
  r.confere('subpágina dentro da página', pagina(s, 'Malas')?.parentId === pagina(s, 'Roteiro')?.id, true);
  await r.passo('ligar um material à página', async () => {
    await abrir(r, s, 'Roteiro');
    const b = p.locator('section.card', { hasText: /Fontes desta página|Materiais desta página/ }).getByRole('button', { name: 'Escolher' });
    await b.scrollIntoViewIfNeeded();
    await b.click();
    await r.espera(400);
    await r.folha().getByRole('button', { name: 'Novo material' }).click();
    await r.espera(400);
    await r.foto('novo-material');
    await r.folha().locator('input[type=url], input[inputmode=url]').first().fill('https://www.exemplo.org/guia');
    await r.folha().getByLabel(/Título|Nome/).first().fill('Guia da cidade');
    await r.folha().locator('.btn.primary').last().click();
    await r.espera(500);
  });
  await r.passo('salvar o material na página', async () => {
    await r.folha().getByRole('button', { name: 'Salvar' }).last().click();
    await r.espera(500);
    await p.getByText('Guia da cidade').first().waitFor();
  });
  await r.passo('mapa mental da página', async () => {
    await r.mais('Mapa mental desta página');
    await r.folha().getByRole('button', { name: 'Criar e editar' }).click();
    await r.espera(900);
  });
  s = await r.estudos();
  r.confere('mapa ligado à página', s.maps.map((m) => m.pageId), [pagina(s, 'Roteiro')?.id]);
  await r.passo('de volta à página', async () => { await abrir(r, s, 'Roteiro'); });
  const aqui = await blocos(p);
  r.confere('texto escrito', aqui.map((x) => x[1]), ['Dia 1', 'Chegar cedo', 'Passagem · Hotel']);
  r.confere('caixinhas com nome em português', await p.locator('.ed-content input[type=checkbox]').evaluateAll((l) => l.map((x) => x.getAttribute('aria-label'))), ['Passagem: a fazer', 'Hotel: a fazer']);
  r.confere('nada passa da largura da tela', (await r.larga()) <= 0, true);

  const lado = await aparelho(browser, outro, { hora: '10:00', dados: await ap.ctx.storageState({ indexedDB: true }) });
  erros.push(lado.erros);
  const q = robo(lado, `6-anotar-aberto-no-${outro}`);
  await q.passo('a mesma página no outro tamanho', async () => { await abrir(q, s, 'Roteiro'); });
  q.confere('mesmo conteúdo, bloco por bloco', await blocos(lado.p), aqui);
  await q.passo('marcar a caixinha', async () => { await lado.p.locator('.ed-content input[type=checkbox]').first().click(); await q.espera(900); });
  q.confere('caixinha marcada e texto igual', [texto(pagina(await q.estudos(), 'Roteiro').doc), JSON.stringify(pagina(await q.estudos(), 'Roteiro').doc).includes('"checked":true')], ['Dia 1Chegar cedoPassagemHotel', true]);
  await lado.ctx.close();

  // ---------- 7 ----------
  r = robo(ap, '7-levar');
  const baixar = async (nome) => {
    const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Exportar Estudos' }).click()]);
    const f = path.join(SAIDA, `${tipo}-${nome}.json`);
    await d.saveAs(f);
    return f;
  };
  /** Nomes, textos e ligações de cada página (o que a pessoa escreveu). */
  const iguais = (x) => x.notebooks.flatMap((n) => n.pages.map((g) => [n.name, g.name, g.parentId, JSON.stringify(g.doc), g.sourceIds.length, g.updatedAt].join(' | '))).concat(x.maps.map((m) => `${m.name} | ${m.pageId}`), x.sources.map((f) => f.title));
  let arq = '';
  await r.passo('exportar pelo ⋮ de Estudos', async () => { await r.ir('estudos'); await r.menu('Exportar e importar Estudos'); arq = await baixar('estudos-1'); });
  const b = await aparelho(browser, outro, { hora: '11:00' });
  erros.push(b.erros);
  const t = robo(b, `7-levar-no-${outro}`);
  const pegar = async (f) => { await t.ir('estudos/arquivo'); await b.p.locator('input[type=file]').setInputFiles(f); await b.p.getByRole('heading', { name: 'Conferir' }).waitFor(); await t.espera(700); };
  const importar = async () => { await b.p.getByRole('button', { name: 'Importar', exact: true }).click(); await t.espera(600); };
  await t.passo('escolher o arquivo no aparelho vazio', async () => { await pegar(arq); });
  await t.passo('importar', importar);
  t.confere('chegou tudo igual', iguais(await t.estudos()), iguais(await r.estudos()));
  await r.passo('mudar a subpágina aqui', async () => { await abrir(r, s, 'Malas'); await p.locator('.ed-content').click(); await r.espera(400); await escrever('casaco e bota'); await r.espera(900); });
  await b.hora('2026-12-28', '15:00');
  await t.passo('mudar a mesma subpágina lá, mais tarde', async () => { await abrir(t, s, 'Malas'); await b.p.locator('.ed-content').click(); await t.espera(400); await b.p.keyboard.type('chinelo', { delay: 12 }); await t.espera(900); });
  await r.passo('exportar de novo', async () => { await r.ir('estudos/arquivo'); arq = await baixar('estudos-2'); });
  await t.passo('o app mostra a diferença', async () => { await pegar(arq); await b.p.getByText('Um texto está diferente').waitFor(); });
  t.confere('a mais nova vem marcada', await b.p.getByRole('radio', { name: 'Deste aparelho' }).getAttribute('aria-checked'), 'true');
  await t.passo('ficar com as duas', async () => { await b.p.getByRole('radio', { name: 'As duas' }).click(); await importar(); });
  let s2 = await t.estudos();
  t.confere('as duas ficaram', ['Malas', 'Malas (do arquivo)'].map((n) => texto(pagina(s2, n)?.doc ?? {})), ['chinelo', 'casaco e bota']);
  await t.passo('desfazer', async () => { await b.p.getByRole('button', { name: 'Desfazer a importação' }).click(); });
  s2 = await t.estudos();
  t.confere('voltou como estava', [!!pagina(s2, 'Malas (do arquivo)'), texto(pagina(s2, 'Malas').doc)], [false, 'chinelo']);
  await b.ctx.close();
  rel.push({ nome: '6-e-7 erros', tipo, passos: [], contas: [{ oque: 'erros no console', ok: !erros.flat().length, app: erros.flat(), esperado: [] }], notas: [] });
  await ap.ctx.close();
}

// ---------- rodar ----------
const CENARIOS = { 1: curso, 6: livre };
(async () => {
  if (!fs.existsSync(path.join(RAIZ, 'dist/index.html'))) throw new Error('Rode antes: npm run build');
  fs.mkdirSync(SAIDA, { recursive: true });
  const preview = spawn('npx', ['vite', 'preview', '--port', String(PORTA), '--strictPort'], { cwd: RAIZ, stdio: 'ignore', detached: true });
  try {
    for (let i = 0; i < 60; i++) {
      try {
        if ((await fetch(BASE)).ok) break;
      } catch {
        await new Promise((ok) => setTimeout(ok, 250));
      }
    }
    const tipos = ARGS.filter((a) => /celular|computador/.test(a));
    const quais = ARGS.filter((a) => CENARIOS[a]);
    const lotes = (tipos.length ? tipos : ['celular', 'computador']).flatMap((t) => (quais.length ? quais : Object.keys(CENARIOS)).map((c) => [t, c]));
    // Um navegador por lote: rodam ao mesmo tempo sem se atrapalhar.
    await Promise.all(lotes.map(async ([t, c]) => {
      const b = await chromium.launch();
      await CENARIOS[c](b, t).catch((e) => rel.push({ nome: `${c} parou`, tipo: t, passos: [{ oque: 'cenário', ok: false, erro: e.message.slice(0, 300) }], contas: [], notas: [] }));
      await b.close();
    }));
  } finally {
    process.kill(-preview.pid);
  }
  const linhas = [];
  for (const c of rel) {
    linhas.push(`\n== ${c.tipo} · ${c.nome}`);
    for (const x of c.passos) linhas.push(x.ok ? `  ✓ ${x.oque}` : `  ✗ ${x.oque} → ${x.erro}`);
    for (const x of c.contas) linhas.push(x.ok ? `  = ${x.oque}` : `  ≠ ${x.oque}: app ${JSON.stringify(x.app)} · esperado ${JSON.stringify(x.esperado)}`);
    for (const x of c.notas) linhas.push(`  · ${x}`);
  }
  const todos = (k) => rel.flatMap((c) => c[k]);
  linhas.push(`\nFIM: ${todos('passos').length} passos (${todos('passos').filter((x) => !x.ok).length} falharam) · ${todos('contas').length} conferências (${todos('contas').filter((x) => !x.ok).length} não bateram)`);
  fs.writeFileSync(path.join(SAIDA, 'log.txt'), linhas.join('\n') + '\n');
  console.log(linhas.join('\n'));
})();
