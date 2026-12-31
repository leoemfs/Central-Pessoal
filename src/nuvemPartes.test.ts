import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { downloadData, DriveError, findCopies, uploadData } from './drive.ts';
import { cloudChanged, hashOf, syncData, type Known } from './nuvemPartes.ts';
import { mergeData, trackChanges } from './sync.ts';
import type { AppData, Task } from './types.ts';

const MIN = 60_000;
const HOUR = 60 * MIN;
type File = { name: string; body: string; at: number; created: number };

/** Drive de mentira. O relógio anda um pouco a cada gravação; `up` e `down` contam o que passou pela rede. */
function fakeDrive() {
  const files = new Map<string, File>();
  const d = {
    files,
    now: Date.parse('2026-12-23T10:00:00.000Z'),
    up: 0,
    down: 0,
    posts: 0,
    /** Roda antes de cada chamada (para simular outro aparelho no meio do caminho, ou a rede caindo). */
    before: null as ((method: string, url: URL) => Promise<void> | void) | null,
    byName: (name: string) => [...files.values()].find((x) => x.name === name),
    parts: () => [...files.values()].filter((x) => x.name.startsWith('parte-')),
    iso: () => new Date(d.now).toISOString(),
    f: (async (input: string | URL | Request, init: RequestInit = {}) => {
      const url = new URL(String(input));
      const method = init.method ?? 'GET';
      await d.before?.(method, url);
      const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status });
      const meta = (id: string) => {
        const x = files.get(id)!;
        return { id, name: x.name, modifiedTime: new Date(x.at).toISOString(), createdTime: new Date(x.created).toISOString() };
      };
      if (url.pathname === '/drive/v3/files') {
        const q = url.searchParams.get('q')!;
        const names = [...q.matchAll(/name = '([^']+)'/g)].map((m) => m[1]);
        const prefix = q.match(/name contains '([^']+)'/)?.[1];
        const ids = [...files].filter(([, x]) => names.includes(x.name) || (prefix && x.name.startsWith(prefix))).sort((a, b) => b[1].at - a[1].at);
        return json({ files: ids.map(([id]) => meta(id)) });
      }
      const id = url.pathname.match(/\/files\/([^/]+)$/)?.[1];
      if (id && !files.has(id)) return json({}, 404);
      if (method === 'DELETE') return files.delete(id!), new Response(null, { status: 204 });
      if (method === 'GET') {
        if (url.searchParams.get('alt') !== 'media') return json(meta(id!));
        d.down += files.get(id!)!.body.length;
        return new Response(files.get(id!)!.body);
      }
      const boundary = (init.headers as Record<string, string>)['Content-Type'].split('boundary=')[1];
      const [md, body] = String(init.body).split(`--${boundary}`).slice(1, 3).map((p) => p.split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/\r\n$/, ''));
      d.now += 100;
      d.up += body.length;
      if (method === 'POST') d.posts++;
      const key = id ?? `f${d.now}`;
      files.set(key, { name: (JSON.parse(md) as { name?: string }).name ?? files.get(key)!.name, body, at: d.now, created: files.get(key)?.created ?? d.now });
      return json(meta(key));
    }) as typeof fetch,
  };
  return d;
}
type Drive = ReturnType<typeof fakeDrive>;

const task = (id: string, p: Partial<Task> = {}): Task => ({ id, title: `Tarefa ${id} com um nome comprido`, notes: '', due: null, priority: 'media', tag: '', done: false, createdAt: '2026-12-01', doneAt: null, ...p });
const many = (prefix = 't'): AppData => trackChanges(emptyData(), { ...emptyData(), tasks: Array.from({ length: 200 }, (_, i) => task(prefix + i)) }, '2026-12-01T10:00:00.000Z');

/** Um aparelho, com o mesmo passo a passo de `cloud.ts`. `old`: o da versão até a v0.301. */
function device(drive: Drive, name: string, data: AppData, old = false) {
  data = normalize(data); // como a loja, ao abrir
  let known: Known = { whole: null, parts: null };
  let savedAt = '';
  const a = {
    data,
    change(fn: (d: AppData) => AppData) {
      drive.now += 1000;
      a.data = trackChanges(a.data, fn(a.data), drive.iso());
    },
    add: (id: string) => a.change((d) => ({ ...d, tasks: [...d.tasks, task(id)] })),
    remove: (id: string) => a.change((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) })),
    news: () => cloudChanged('t', known, drive.f),
    has: (id: string) => a.data.tasks.some((t) => t.id === id),
    async sync() {
      const started = drive.iso();
      const unsaved = Object.values(a.data.stamps).some((t) => t > savedAt);
      const onRemote = (r: AppData) => void (a.data = mergeData(a.data, r));
      if (old) {
        const { whole } = await findCopies('t', drive.f);
        let upload = !whole || unsaved;
        if (whole && whole.modifiedTime !== known.whole) {
          const remote = normalize(await downloadData('t', whole.id, drive.f));
          onRemote(remote);
          upload = JSON.stringify({ ...a.data, legacy: null }) !== JSON.stringify({ ...remote, legacy: null });
          known.whole = whole.modifiedTime;
        }
        if (upload) known.whole = (await uploadData('t', JSON.stringify(a.data), name, whole?.id ?? null, drive.f)).modifiedTime;
      } else {
        await syncData({ token: 't', device: name, data: a.data, known, unsaved, onRemote, onKnown: (k) => (known = k), now: new Date(drive.now), f: drive.f });
      }
      savedAt = started;
      drive.now += 1000;
    },
  };
  return a;
}
const traffic = async (drive: Drive, fn: () => Promise<void>) => {
  Object.assign(drive, { up: 0, down: 0, posts: 0 });
  await fn();
  return { up: drive.up, down: drive.down, posts: drive.posts };
};
const same = (a: { data: AppData }, b: { data: AppData }) => assert.deepEqual(normalize({ ...a.data, legacy: {} }), normalize({ ...b.data, legacy: {} }));

test('resumo: a ordem das chaves não muda; o conteúdo muda', async () => {
  assert.equal(await hashOf({ a: 1, b: { c: [1], d: undefined } }), await hashOf({ b: { c: [1] }, a: 1 }));
  assert.notEqual(await hashOf([1, 2]), await hashOf([2, 1]));
});

test('a cópia atual do Drive é lida e vira partes, sem perder nada', async () => {
  const drive = fakeDrive();
  const before = device(drive, 'pc', many(), true);
  await before.sync();
  const phone = device(drive, 'celular', trackChanges(emptyData(), { ...emptyData(), tasks: [task('daqui')] }, drive.iso()));
  await phone.sync();
  assert.equal(phone.data.tasks.length, 201);
  assert.ok(drive.byName('partes.json') && drive.byName('dados.json'));
  const fresh = device(drive, 'tablet', emptyData());
  await fresh.sync();
  same(fresh, phone);
});

test('uma mudança sobe e desce só o que mudou; sem mudança, nada passa', async () => {
  const drive = fakeDrive();
  // Um diário grande, que não muda.
  const start = many();
  const big = { ...start, journal: Array.from({ length: 300 }, (_, i) => ({ id: `j${i}`, date: '2026-12-01', title: '', content: 'texto '.repeat(50), createdAt: '2026-12-01' })) } as unknown as AppData;
  const phone = device(drive, 'celular', normalize(trackChanges(start, big, '2026-12-01T10:00:00.000Z')));
  await phone.sync();
  const pc = device(drive, 'pc', emptyData());
  await pc.sync();
  same(pc, phone);
  const total = JSON.stringify(phone.data).length;
  await phone.sync();
  assert.deepEqual(await traffic(drive, () => phone.sync()), { up: 0, down: 0, posts: 0 });
  assert.deepEqual(await traffic(drive, () => pc.sync()), { up: 0, down: 0, posts: 0 });

  phone.add('nova');
  const sent = await traffic(drive, () => phone.sync());
  assert.ok(sent.up < total / 2, `${sent.up} de ${total}`);
  assert.ok(sent.posts <= 3, `${sent.posts} arquivos`);
  const got = await traffic(drive, () => pc.sync());
  assert.equal(got.up, 0);
  assert.ok(got.down < total / 2, `${got.down} de ${total}`);
  same(pc, phone);
});

test('dois aparelhos: o que cada um criou fica nos dois, e o excluído não volta', async () => {
  const drive = fakeDrive();
  const phone = device(drive, 'celular', many());
  await phone.sync();
  const pc = device(drive, 'pc', emptyData());
  await pc.sync();
  phone.add('do-celular');
  pc.add('do-pc');
  pc.remove('t5');
  await phone.sync();
  await pc.sync();
  await phone.sync();
  same(pc, phone);
  assert.ok(phone.has('do-celular') && phone.has('do-pc') && !phone.has('t5'));
  assert.deepEqual(await traffic(drive, () => pc.sync()), { up: 0, down: 0, posts: 0 });
});

test('aparelho na versão antiga: manda e recebe tudo; depois que ele some, volta a subir só partes', async () => {
  const drive = fakeDrive();
  const old = device(drive, 'pc', many(), true);
  await old.sync();
  const phone = device(drive, 'celular', emptyData());
  await phone.sync();
  const tablet = device(drive, 'tablet', emptyData());
  await tablet.sync();
  old.add('do-antigo');
  old.remove('t7');
  await old.sync();
  await phone.sync();
  assert.ok(phone.has('do-antigo') && !phone.has('t7'));
  phone.add('do-celular');
  await phone.sync();
  await old.sync();
  assert.ok(old.has('do-celular') && old.has('do-antigo') && !old.has('t7'));
  await tablet.sync();
  await phone.sync();
  same(tablet, phone);
  // Ninguém fica respondendo ao outro para sempre.
  for (const x of [old, phone, tablet, old, phone]) await x.sync();
  assert.equal((await traffic(drive, async () => { for (const x of [old, phone, tablet]) await x.sync(); })).up, 0);

  // Um dia depois a cópia inteira é renovada uma vez; daí em diante, só partes.
  drive.now += 25 * HOUR;
  phone.add('x1');
  await phone.sync();
  assert.ok(drive.byName('dados.json')!.body.includes('"x1"'));
  phone.add('x2');
  await phone.sync();
  assert.ok(!drive.byName('dados.json')!.body.includes('"x2"'));
  // O antigo volta: a primeira abertura dele traz até um dia de atraso, e o resto chega em seguida.
  old.add('voltei');
  await old.sync();
  await phone.sync();
  await old.sync();
  assert.ok(old.has('x2') && phone.has('voltei'));
});

test('dois gravam ao mesmo tempo: quem chega depois lê o do outro antes de gravar', async () => {
  const drive = fakeDrive();
  const phone = device(drive, 'celular', many());
  await phone.sync();
  const pc = device(drive, 'pc', emptyData());
  await pc.sync();
  phone.add('do-celular');
  pc.add('do-pc');
  drive.before = async (method) => {
    if (method !== 'POST') return;
    drive.before = null;
    await pc.sync();
  };
  await phone.sync();
  assert.ok(phone.has('do-pc'));
  await pc.sync();
  same(pc, phone);
});

test('a internet cai no meio: a nuvem fica como estava e a próxima vez completa', async () => {
  const drive = fakeDrive();
  const phone = device(drive, 'celular', many());
  await phone.sync();
  const pc = device(drive, 'pc', emptyData());
  await pc.sync();
  phone.add('nova');
  const list = drive.byName('partes.json')!.body;
  drive.before = (method) => {
    if (method === 'PATCH') throw new TypeError('Failed to fetch');
  };
  await assert.rejects(phone.sync());
  drive.before = null;
  assert.equal(drive.byName('partes.json')!.body, list);
  await pc.sync();
  assert.ok(!pc.has('nova'));
  await phone.sync();
  await pc.sync();
  same(pc, phone);
  assert.ok(pc.has('nova'));
});

test('faxina: o arquivo trocado espera 1 hora; sobra de envio interrompido sai no dia seguinte', async () => {
  const drive = fakeDrive();
  const phone = device(drive, 'celular', many());
  await phone.sync();
  const n = drive.parts().length;
  drive.files.set('sobra', { name: 'parte-tasks', body: '[]', at: drive.now, created: drive.now });
  phone.add('a');
  await phone.sync();
  assert.ok(drive.parts().length > n + 1);
  drive.now += 2 * HOUR;
  phone.add('b');
  await phone.sync();
  drive.now += 25 * HOUR;
  phone.add('c');
  await phone.sync();
  drive.now += 2 * HOUR;
  phone.change((d) => ({ ...d, settings: { ...d.settings, theme: 'light' } }));
  await phone.sync();
  assert.ok(!drive.files.has('sobra'));
  assert.ok(drive.parts().length <= n + 1, `${drive.parts().length} arquivos; eram ${n}`);
  const fresh = device(drive, 'pc', emptyData());
  await fresh.sync();
  same(fresh, phone);
});

test('parte sumida ou estragada no Drive: usa a cópia inteira, não apaga nada e conserta', async () => {
  for (const damage of ['some', 'estraga'] as const) {
    const drive = fakeDrive();
    const phone = device(drive, 'celular', many());
    await phone.sync();
    const [id, file] = [...drive.files].find(([, x]) => x.name === 'parte-tasks')!;
    if (damage === 'some') drive.files.delete(id);
    else file.body = '[]';
    const pc = device(drive, 'pc', trackChanges(emptyData(), { ...emptyData(), tasks: [task('do-pc')] }, drive.iso()));
    await pc.sync();
    assert.equal(pc.data.tasks.length, 201, damage);
    await phone.sync();
    same(pc, phone);
    const fresh = device(drive, 'tablet', emptyData());
    await fresh.sync();
    same(fresh, pc);
  }
});

test('acesso vencido no meio sobe como erro de login', async () => {
  const drive = fakeDrive();
  const phone = device(drive, 'celular', many());
  drive.before = (method) => {
    if (method === 'POST') throw new DriveError(401, 'x');
  };
  await assert.rejects(phone.sync(), (e) => e instanceof DriveError && e.status === 401);
});

test('C59: conferir só a data vê a mudança do outro aparelho, e não baixa nem sobe dados', async () => {
  const drive = fakeDrive();
  const a = device(drive, 'a', many());
  const b = device(drive, 'b', emptyData());
  assert.equal(await a.news(), true); // nuvem vazia: falta subir
  await a.sync();
  await b.sync();
  await a.sync();
  assert.deepEqual([await a.news(), await b.news()], [false, false]);
  a.add('nova');
  await a.sync();
  assert.equal(await a.news(), false); // o que ele mesmo salvou não é novidade
  const t = await traffic(drive, async () => assert.equal(await b.news(), true));
  assert.deepEqual(t, { up: 0, down: 0, posts: 0 });
  await b.sync();
  assert.ok(b.has('nova'));
  assert.equal(await b.news(), false);
});
