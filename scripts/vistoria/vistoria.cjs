// Vistoria das telas (E104). Manual em LEIA.md. Só abre, mede e anota: não muda o app.
const fs = require('node:fs');
const path = require('node:path');
const B = require('./base.cjs');
const [modo, ...args] = process.argv.slice(2);
const TRAB = Number(process.env.VISTORIA_TRABALHADORES || 6);
const FIM = Date.now() + Number(process.env.VISTORIA_SEGUNDOS || 100000) * 1000;
const arq = (n) => path.join(B.SAIDA, n);
const ler = (n, d) => { try { return JSON.parse(fs.readFileSync(arq(n), 'utf8')); } catch { return d; } };
const gravar = (n, x) => { fs.mkdirSync(path.dirname(arq(n)), { recursive: true }); fs.writeFileSync(arq(n), JSON.stringify(x)); };

/** Endereços de partida. As telas de dentro que faltarem são achadas pelos links. */
const ROTAS = `inicio financas financas/entradas financas/caixinhas financas/desafio/df1 controle controle/relatorios contas contas/cartoes diario diario/nova diario/abrir-j1 humor memorias agenda tarefas proximos
nucleo nucleo/mente nucleo/corpo nucleo/ver/h1 saude saudehoje saude/consultas progresso progresso/saude rotinas arquivo arquivo/abrir-n1 ideias notasarq listas listas/ls1 listas/ls2 listas/ls3 listas/ls4 listas/ls5 compras precos
estudos estudos/biblioteca estudos/biblioteca/livros estudos/biblioteca/materiais estudos/biblioteca/aprender estudos/curso/tk1 estudos/area/ar1 estudos/tema/te1 estudos/trilha/tk1 estudos/notebooks estudos/notebook/nb1 estudos/notebook/nb1/pg1 estudos/mapas estudos/mapa/mp1 estudos/arquivo estudos/foco estudos/musicas ciclos ciclos/cy1 ciclos/semana revisar
carreira carreira/reunioes carreira/projetos carreira/curriculo vagas vagas/abrir-jb0 objetivos objetivos/abrir-gl1 grandes concluidos revisao voce voce/conte voce/sabe voce/retrato personagem historia pessoas pessoas/abrir-p1 aniversarios visitas crescer leituras metodos destravar despejar travas tempo
eventos eventos/anteriores desafios compromisso jornada jornada/ficha jornada/arsenal jornada/baus jornada/codex jornada/pet jornada/casa jornada/loja jornada/jogos jornada/campanha guardados ajuda ajuda/voz ajustes ajustes/conta ajustes/barras ajustes/barras/modulo ajustes/aparencia ajustes/modulos ajustes/inicio ajustes/backup ajustes/armazenamento ajustes/inteligencia ajustes/seguranca ajustes/notificacoes`.split(/\s+/);
/** Menus do + e janelas que abrem pelo endereço (`descobrir <aparelho> extra`). */
const EXTRAS = `inicio rapido financas/menu financas/nova financas/nova-receita financas/editar/e1 financas/editar/ep1 diario/menu agenda/novo tarefas/nova nucleo/menu nucleo/novo nucleo/editar/h1 saude/menu saudehoje/menu saude saude/abrir-m-md1 rotinas/novo
arquivo/menu ideias/menu memorias/menu listas/menu contas/menu objetivos/menu eventos/novo desafios/novo carreira/menu vagas/nova pessoas/nova destravar/menu despejar/menu travas/menu estudos/notebooks estudos/biblioteca/livros`.split(/\s+/);
/** Não tocar: sai do app, pede arquivo, ou é sorteio e jogo com tempo. */
const EVITAR = /google|entrar com|baixar|exportar agora|compartilhar|imprimir|youtube|abrir o link|ligar para|whatsapp|\btel:|^voltar$/i;

const padrao = (rota) => { const [a, b = '', c = ''] = rota.split('/'); return `${a}/${/\d|abrir|editar|ver$/.test(b) ? '*' : b}/${c ? '*' : ''}`; };

async function trabalhar(fila, aparelho, json, fn) {
  const b = await B.abrirNavegador(aparelho);
  await Promise.all(Array.from({ length: Math.min(TRAB, Math.max(1, fila.length)) }, async () => {
    let p = await B.pagina(b, aparelho, json);
    while (fila.length && Date.now() < FIM) {
      const x = fila.shift();
      try { await fn(p, x); } catch (e) { console.log('!', JSON.stringify(x).slice(0, 160), String(e.message).split('\n')[0].slice(0, 140)); await p.context().close().catch(() => {}); p = await B.pagina(b, aparelho, json); }
    }
    await p.context().close().catch(() => {});
  }));
  await b.close();
}

/** Anda pelo app tocando em tudo e guarda o caminho até cada tela, janela e menu diferente. */
async function descobrir(aparelho, so = '') {
  const arquivo = `roteiro-${aparelho}${so ? '_' + so : ''}.json`;
  const json = B.dados(true); const r = ler(arquivo, { estados: [], vistos: {}, rotas: {}, fila: null });
  const fila = r.fila ?? (so === 'extra' ? EXTRAS : ROTAS.filter((x) => x.startsWith(so))).map((rota) => ({ rota, passos: [] })); r.fila = fila;
  for (const f of fila) if (!f.passos.length) r.rotas[f.rota] = 1;
  const salvar = () => gravar(arquivo, r);
  const tique = setInterval(salvar, 5000);
  const refazer = async (p, x) => { await B.abrir(p, x.rota); for (const k of x.passos) { if (!(await p.evaluate((key) => __clicar(key), k))) return false; await B.calmo(p); } return true; };
  await trabalhar(fila, aparelho, json, async (p, x) => {
    if (!(await refazer(p, x))) return;
    const base = await p.evaluate(() => __resumo());
    if (!x.passos.length) { if (r.vistos[base.sig]) return; r.vistos[base.sig] = 1; r.estados.push({ ...x, sig: base.sig, titulo: base.title, camada: '' }); }
    if (x.passos.length >= 4) return;
    const itens = await p.evaluate(() => __tocar()); const porGrupo = {};
    for (const it of itens) {
      if (EVITAR.test(it.t)) continue;
      const lim = /page-menu|set-row|quick|menu/.test(it.grupo) ? 40 : base.camada ? 5 : 7;
      porGrupo[it.grupo] = (porGrupo[it.grupo] ?? 0) + 1; if (porGrupo[it.grupo] > lim) continue;
      if (/^#\//.test(it.href)) { if (so && !it.href.startsWith('#/' + so)) continue; const alvo = it.href.slice(2); const pd = padrao(alvo); if (!r.rotas[alvo] && (r.rotas['p:' + pd] ?? 0) < 2) { r.rotas[alvo] = 1; r.rotas['p:' + pd] = (r.rotas['p:' + pd] ?? 0) + 1; fila.push({ rota: alvo, passos: [] }); } continue; }
      const chave = `${base.sig}|${it.key}`; if (r.vistos[chave]) continue; r.vistos[chave] = 1;
      if (!(await p.evaluate((k) => __clicar(k), it.key))) { await refazer(p, x); if (!(await p.evaluate((k) => __clicar(k), it.key))) continue; }
      await B.calmo(p);
      const novo = await p.evaluate(() => __resumo());
      if (novo.sig === base.sig && novo.hash === base.hash) continue;
      if (!r.vistos[novo.sig]) {
        r.vistos[novo.sig] = 1; const e = { rota: x.rota, passos: [...x.passos, it.key] };
        r.estados.push({ ...e, sig: novo.sig, titulo: novo.title, camada: novo.camada }); fila.push(e);
      }
      await p.keyboard.press('Escape'); await B.calmo(p, 120);
      const volta = await p.evaluate(() => __resumo());
      if (volta.sig !== base.sig || volta.hash !== base.hash) await refazer(p, x);
    }
  });
  clearInterval(tique); salvar();
  console.log(`${aparelho}: ${r.estados.length} telas, janelas e menus; falta explorar ${fila.length}`);
}

/** Refaz os caminhos achados num aparelho e mede cada tela. */
async function medir(aparelho, textura, roteiro, parte = '0/1', ate = 9) {
  const [i, n] = parte.split('/').map(Number); const json = B.dados(textura === 'vidro');
  const extra = roteiro.includes('_') ? '-' + roteiro.split('_')[1] : ''; const nome = `medidas-${aparelho}-${textura}-${i}${extra}.json`; const feito = ler(nome, {}); const fotos = arq(`fotos/${aparelho}-${textura}${extra}`); fs.mkdirSync(fotos, { recursive: true });
  // Quase iguais (a mesma janela com outro item): bastam algumas de cada, menos no Android, que mede todas.
  const vezes = {}; const [jan, tel] = (process.env.VISTORIA_LIMITE || '99,99').split(',').map(Number);
  const cabe = (e) => { const k = `${e.rota.split('/')[0]}|${e.camada}|${(e.titulo || '').replace(/\d+/g, '')}`; vezes[k] = (vezes[k] ?? 0) + 1; return vezes[k] <= (e.camada ? jan : tel); };
  const todos = ler(`roteiro-${roteiro}.json`, { estados: [] }).estados.map((e, id) => ({ ...e, id })).filter(cabe).filter((e) => e.id % n === i && !feito[e.id] && e.passos.length <= Number(ate));
  await trabalhar(todos, aparelho, json, async (p, e) => {
    p.erros.length = 0; await B.abrir(p, e.rota); let ok = true;
    for (const k of e.passos) { if (!(await p.evaluate((key) => __clicar(key), k))) { ok = false; break; } await B.calmo(p); }
    if (!ok) { feito[e.id] = { pulou: true }; return; }
    const cel = B.CELULAR.has(aparelho); const toque = aparelho.startsWith('tablet') ? 40 : cel ? 32 : 0;
    let achados = await p.evaluate((o) => __medir(o), { toque });
    // Janela no meio do movimento de abrir engana: espera e mede outra vez.
    if (achados.some((a) => /janela|rola|borda/.test(a.tipo))) { await p.waitForTimeout(500); achados = await p.evaluate((o) => __medir(o), { toque }); }
    await p.screenshot({ path: path.join(fotos, `${e.id}.jpg`), type: 'jpeg', quality: 60 });
    // rola até o fim e mede de novo (o que só aparece lá embaixo e o que a barra cobre)
    const rolou = await p.evaluate(() => { const s = [...document.querySelectorAll('.sheet-body, .fullscreen, .fullscreen *')].filter((x) => x.scrollHeight > x.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(x).overflowY)); if (s.length) { s.forEach((x) => (x.scrollTop = 1e6)); return true; } if (document.querySelector('.sheet, .fullscreen, .page-menu')) return false; const de = document.scrollingElement; if (de.scrollHeight <= innerHeight + 20) return false; de.scrollTo(0, 1e6); return true; });
    if (rolou) { await B.calmo(p, 200); const f = cel ? await p.evaluate(() => __fim()) : null; if (f) achados.push({ tipo: 'fim da tela atrás da barra', sel: f.sel, t: '', px: f.px, n: 1, box: [0, 0, 0, 0] }); await p.screenshot({ path: path.join(fotos, `${e.id}-fim.jpg`), type: 'jpeg', quality: 60 }); }
    feito[e.id] = { achados, erros: [...p.erros] };
    if (Object.keys(feito).length % 15 === 0) gravar(nome, feito);
  });
  gravar(nome, feito); console.log(`${aparelho} ${textura} ${parte}: ${Object.values(feito).filter((x) => !x.pulou).length} medidas, ${Object.values(feito).filter((x) => x.pulou).length} sem caminho`);
}

(async () => {
  const fim = await B.servidor();
  try { if (modo === 'descobrir') await descobrir(...args); else if (modo === 'medir') await medir(...args); else console.log('Use: descobrir <aparelho> | medir <aparelho> <solido|vidro> <roteiro> [parte/total]'); } finally { fim(); }
})();
