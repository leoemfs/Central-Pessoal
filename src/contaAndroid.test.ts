import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esquecerAcesso, lerFalha, LoginError, noAppAndroid, pedirAcesso, textoFalha, type ContaGoogle } from './contaAndroid.ts';

const DRIVE = 'drive.appdata';
const AGENDA = 'calendar';

/** Android de mentira: `dadas` são as permissões que a pessoa já deu; `aceita` diz se ela aceita a janela. */
function android(dadas: string[], aceita = true) {
  const pedidos: { scopes: string[]; janela: boolean; email: string }[] = [];
  const conta: ContaGoogle = {
    async entrar(o) {
      pedidos.push(o);
      if (o.scopes.every((s) => dadas.includes(s))) return { token: 'tok', scopes: dadas };
      if (!o.janela) throw Object.assign(new Error('precisa'), { code: 'JANELA' });
      if (!aceita) throw Object.assign(new Error('fechou'), { code: 'CANCELADO', data: { codigo: 16 } });
      return { token: 'tok', scopes: [...new Set([...dadas, ...o.scopes])] };
    },
    async esquecer() {
      throw new Error('não deu');
    },
  };
  return { conta, pedidos };
}

test('N4: no site e nos testes, não é o app Android', () => {
  assert.equal(noAppAndroid(), false);
  const g = globalThis as { Capacitor?: unknown };
  g.Capacitor = { getPlatform: () => 'android' };
  assert.equal(noAppAndroid(), true);
  g.Capacitor = { getPlatform: () => 'web' };
  assert.equal(noAppAndroid(), false);
  delete g.Capacitor;
});

test('N4: acesso já dado é renovado sem janela, na conta certa', async () => {
  const { conta, pedidos } = android([DRIVE, AGENDA]);
  const r = await pedirAcesso({ scopes: [DRIVE, AGENDA], essencial: DRIVE, email: 'eu@exemplo.com', janela: false }, conta);
  assert.deepEqual(r, { token: 'tok', scopes: [DRIVE, AGENDA] });
  assert.deepEqual(pedidos, [{ scopes: [DRIVE, AGENDA], email: 'eu@exemplo.com', janela: false, escolher: false }]);
});

test('N4: sem a permissão da agenda neste celular, os dados continuam sincronizando só com o Drive', async () => {
  const { conta, pedidos } = android([DRIVE]);
  const r = await pedirAcesso({ scopes: [DRIVE, AGENDA], essencial: DRIVE, email: '', janela: false }, conta);
  assert.deepEqual(r.scopes, [DRIVE]);
  assert.equal(pedidos.length, 2);
});

test('N4: sem nenhuma permissão e sem toque, pede um toque (e não abre janela sozinho)', async () => {
  const { conta, pedidos } = android([]);
  await assert.rejects(pedirAcesso({ scopes: [DRIVE, AGENDA], essencial: DRIVE, email: '', janela: false }, conta), (e: LoginError) => e.falha === 'janela');
  assert.ok(pedidos.every((p) => !p.janela));
});

test('N4: com toque, abre a janela uma vez só; fechou, diz que foi cancelado', async () => {
  const ok = android([]);
  assert.deepEqual((await pedirAcesso({ scopes: [DRIVE], essencial: DRIVE, email: '', janela: true }, ok.conta)).scopes, [DRIVE]);
  const fechou = android([], false);
  await assert.rejects(pedirAcesso({ scopes: [DRIVE, AGENDA], essencial: DRIVE, email: '', janela: true }, fechou.conta), (e: LoginError) => e.falha === 'cancelado' && e.codigo === 16);
  assert.equal(fechou.pedidos.length, 1);
});

test('N4: o aviso do login que falhou diz o número do Google', () => {
  const recusado = lerFalha({ code: 'RECUSADO', message: '10: ', data: { codigo: 10 } });
  assert.equal(recusado.falha, 'recusado');
  assert.match(textoFalha(recusado), /não reconheceu este app \(código 10\)/);
  assert.match(textoFalha(lerFalha({ code: 'SEM_INTERNET' })), /Sem internet/);
  assert.match(textoFalha(lerFalha(new Error('estranho'))), /não funcionou: estranho/);
  assert.match(textoFalha(lerFalha(undefined)), /Erro sem descrição/);
});

test('N4: esquecer o acesso vencido nunca derruba a sincronização', async () => {
  await esquecerAcesso('tok', android([]).conta);
});
