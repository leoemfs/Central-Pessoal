import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deleteAttachment, downloadAttachment, downloadData, DriveError, exportFile, findCopies, isAuthError, listAttachments, uploadAttachment, uploadData, whoAmI } from './drive.ts';

/** Drive de mentira, na memória: entende as chamadas que o app faz. */
function fakeDrive(token = 'tok') {
  const files = new Map<string, { name: string; body: string; modifiedTime: string; device: string; parents: string[] }>();
  let clock = 0;
  const calls: string[] = [];
  const f = (async (input: string | URL | Request, init: RequestInit = {}) => {
    const url = new URL(String(input));
    const method = init.method ?? 'GET';
    calls.push(`${method} ${url.pathname}`);
    const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'Content-Type': 'application/json' } });
    if ((init.headers as Record<string, string>)?.Authorization !== `Bearer ${token}`) return json({ error: 'auth' }, 401);
    const meta = (id: string) => { const x = files.get(id)!; return { id, name: x.name, modifiedTime: x.modifiedTime, size: String(x.body.length), appProperties: { device: x.device } }; };
    if (url.pathname.endsWith('/about')) return json({ user: { emailAddress: 'eu@exemplo.com', displayName: 'Eu' } });
    if (url.pathname === '/drive/v3/files' && method === 'GET') {
      assert.equal(url.searchParams.get('spaces'), 'appDataFolder');
      const list = [...files.entries()].filter(([, x]) => url.searchParams.get('q')!.includes(`'${x.name}'`)).map(([id]) => meta(id));
      return json({ files: list });
    }
    const m = url.pathname.match(/\/files\/([^/]+)$/);
    if (m && url.searchParams.get('alt') === 'media') return new Response(files.get(m[1])!.body);
    if (url.pathname.startsWith('/upload/drive/v3/files')) {
      assert.equal(url.searchParams.get('uploadType'), 'multipart');
      const body = String(init.body);
      const boundary = String((init.headers as Record<string, string>)['Content-Type']).split('boundary=')[1];
      const parts = body.split(`--${boundary}`).slice(1, 3).map((p) => p.split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/\r\n$/, ''));
      const md = JSON.parse(parts[0]) as { name?: string; parents?: string[]; appProperties: { device: string } };
      const modifiedTime = `2026-11-11T10:00:0${++clock}.000Z`;
      const id = m ? m[1] : `f${files.size + 1}`;
      const old = files.get(id);
      files.set(id, { name: md.name ?? old!.name, parents: md.parents ?? old!.parents, body: parts[1], modifiedTime, device: md.appProperties.device });
      return json(meta(id));
    }
    return json({ error: 'não esperado' }, 404);
  }) as typeof fetch;
  return { f, files, calls };
}

test('primeira cópia: cria dados.json na pasta escondida do app; depois substitui o mesmo arquivo', async () => {
  const drive = fakeDrive();
  assert.deepEqual(await findCopies('tok', drive.f), { whole: null, index: null });
  const a = await uploadData('tok', JSON.stringify({ n: 1 }), 'celular', null, drive.f);
  assert.equal(a.device, 'celular');
  assert.deepEqual([...drive.files.values()][0].parents, ['appDataFolder']);
  assert.equal((await findCopies('tok', drive.f)).whole?.id, a.id);
  const b = await uploadData('tok', JSON.stringify({ n: 2 }), 'pc', a.id, drive.f);
  assert.equal(b.id, a.id);
  assert.equal(drive.files.size, 1);
  assert.deepEqual(await downloadData('tok', a.id, drive.f), { n: 2 });
  assert.equal((await findCopies('tok', drive.f)).whole?.device, 'pc');
});

test('conta: nome e e-mail', async () => {
  assert.deepEqual(await whoAmI('tok', fakeDrive().f), { email: 'eu@exemplo.com', name: 'Eu' });
});

test('acesso vencido vira erro de login (401)', async () => {
  await assert.rejects(findCopies('vencido', fakeDrive().f), (e) => isAuthError(e));
  assert.equal(isAuthError(new DriveError(500, 'x')), false);
});

test('fotos: sobe como arquivo-<id>, lista, baixa e apaga', async () => {
  const store = new Map<string, { name: string; body: Uint8Array }>();
  const f = (async (input: string | URL | Request, init: RequestInit = {}) => {
    const url = new URL(String(input));
    const method = init.method ?? 'GET';
    const json = (x: unknown) => new Response(JSON.stringify(x), { headers: { 'Content-Type': 'application/json' } });
    if (method === 'POST') {
      const raw = new Uint8Array(await new Response(init.body as Blob).arrayBuffer());
      const text = new TextDecoder().decode(raw);
      const name = JSON.parse(text.split('\r\n\r\n')[1].split('\r\n')[0]).name as string;
      const id = `d${store.size + 1}`;
      store.set(id, { name, body: raw });
      return json({ id });
    }
    const m = url.pathname.match(/\/files\/([^/]+)$/);
    if (method === 'DELETE' && m) return store.delete(m[1]), new Response(null, { status: 204 });
    if (m) return new Response('FOTO');
    return json({ files: [...store].map(([id, x]) => ({ id, name: x.name })) });
  }) as typeof fetch;
  const driveId = await uploadAttachment('t', 'f1', new Blob(['FOTO'], { type: 'image/jpeg' }), f);
  const list = await listAttachments('t', f);
  assert.equal(list.get('f1'), driveId);
  assert.equal(await (await downloadAttachment('t', driveId, f)).text(), 'FOTO');
  await deleteAttachment('t', driveId, f);
  assert.equal((await listAttachments('t', f)).size, 0);
});

test('arquivo com mais de 5 MB sobe em duas etapas', async () => {
  const calls: string[] = [];
  let sent = 0;
  const f = (async (input: string | URL | Request, init: RequestInit = {}) => {
    const url = new URL(String(input));
    calls.push(`${init.method} ${url.searchParams.get('uploadType') ?? url.searchParams.get('upload_id')}`);
    if (init.method === 'POST') {
      assert.deepEqual(JSON.parse(String(init.body)), { name: 'arquivo-g1', parents: ['appDataFolder'], mimeType: 'application/pdf' });
      return new Response('', { headers: { Location: 'https://www.googleapis.com/upload/drive/v3/files?upload_id=abc' } });
    }
    sent = (init.body as Blob).size;
    return new Response(JSON.stringify({ id: 'd1' }));
  }) as typeof fetch;
  const big = new Blob([new Uint8Array(6 * 1024 * 1024)], { type: 'application/pdf' });
  assert.equal(await uploadAttachment('t', 'g1', big, f), 'd1');
  assert.deepEqual(calls, ['POST resumable', 'PUT abc']);
  assert.equal(sent, big.size);
});

test('N9.4: exportar cria a pasta visível uma vez; currículo atualiza o mesmo arquivo; backup cria outro', async () => {
  const files: { id: string; name: string; mark?: string; parents?: string[] }[] = [];
  const f = (async (input: string | URL | Request, init: RequestInit = {}) => {
    const url = new URL(String(input));
    const ok = (x: unknown) => new Response(JSON.stringify(x));
    if (!init.method) {
      assert.equal(url.searchParams.get('spaces'), 'drive');
      const mark = /value='([^']+)'/.exec(url.searchParams.get('q')!)![1];
      return ok({ files: files.filter((x) => x.mark === mark).map(({ id }) => ({ id })) });
    }
    const raw = init.body instanceof Blob ? (await init.body.text()).split('\r\n\r\n')[1].split('\r\n')[0] : String(init.body);
    const meta = JSON.parse(raw) as { name: string; parents?: string[]; appProperties?: { central: string } };
    if (init.method === 'PATCH') {
      const x = files.find((y) => url.pathname.endsWith(`/${y.id}`))!;
      assert.equal(meta.parents, undefined); // o Google recusa trocar a pasta por aqui
      x.name = meta.name;
      return ok({ id: x.id });
    }
    const id = `d${files.length + 1}`;
    files.push({ id, name: meta.name, mark: meta.appProperties?.central, parents: meta.parents });
    return ok({ id });
  }) as typeof fetch;
  const blob = new Blob(['x'], { type: 'application/pdf' });
  assert.equal(await exportFile('t', { name: 'cv.pdf', blob, mark: 'curriculo-classico' }, f), 'd1');
  await exportFile('t', { name: 'cv novo.pdf', blob, mark: 'curriculo-classico' }, f);
  await exportFile('t', { name: 'b1.json', blob }, f);
  await exportFile('t', { name: 'b2.json', blob }, f);
  assert.deepEqual(files.map((x) => x.name), ['Central Pessoal', 'cv novo.pdf', 'b1.json', 'b2.json']);
  assert.ok(files.slice(1).every((x) => x.parents?.[0] === 'd1'));
});
