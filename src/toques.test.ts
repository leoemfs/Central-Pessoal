import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textOfDay, toggleRead } from './crescer.ts';
import { emptyData, normalize } from './data.ts';
import { dayToques, dismissToques, inQuiet, normalizeToques, pickText, plannedToques, TOQUES } from './toques.ts';
import type { AppData, ToqueId } from './types.ts';

const TODAY = '2026-12-12';

function base(on: ToqueId[] = ['sono', 'agua', 'diario', 'jornada', 'frase']): AppData {
  const d = emptyData();
  const items = { ...d.settings.notices.toques.items };
  for (const t of TOQUES) items[t.id] = { ...items[t.id], on: on.includes(t.id) };
  d.settings.notices.toques = { ...d.settings.notices.toques, items, max: 5 };
  d.journey = { ...d.journey, avatar: { gender: 'f', skin: 'media', hair: 'castanho', name: 'Brisa' } };
  return d;
}
const ids = (d: AppData, now: string) => dayToques(d, TODAY, now, d.settings.notices.dismissed).map((t) => t.id);

test('padrão: sono, água, Diário e Pessoas (N17.4) ligados; máximo 3; silêncio 22:00 às 07:00', () => {
  const st = emptyData().settings.notices.toques;
  assert.deepEqual(TOQUES.filter((t) => st.items[t.id].on).map((t) => t.id), ['sono', 'agua', 'diario', 'pessoas']);
  assert.equal(st.max, 3);
  assert.deepEqual(st.quiet, { on: true, from: '22:00', to: '07:00' });
});

test('dados antigos ganham os toques com valor padrão', () => {
  const d = normalize({ settings: { notices: { dismissed: {} } } });
  assert.equal(d.settings.notices.toques.items.agua.time, '10:00');
  const n = normalizeToques({ items: { sono: { on: false, time: '25:00' } }, max: 9, quiet: { on: false } });
  assert.equal(n.items.sono.on, false);
  assert.equal(n.items.sono.time, '08:30');
  assert.equal(n.max, 3);
  assert.equal(n.quiet.on, false);
});

test('silêncio que passa da meia-noite', () => {
  const q = { on: true, from: '22:00', to: '07:00' };
  assert.equal(inQuiet('23:30', q), true);
  assert.equal(inQuiet('06:59', q), true);
  assert.equal(inQuiet('07:00', q), false);
  assert.equal(inQuiet('23:30', { ...q, on: false }), false);
  assert.equal(inQuiet('13:00', { on: true, from: '12:00', to: '14:00' }), true);
});

test('só aparece depois da hora; nada durante o silêncio', () => {
  const d = base();
  assert.deepEqual(ids(d, '06:00'), []);
  assert.deepEqual(ids(d, '07:30'), ['frase']);
  assert.deepEqual(ids(d, '10:15'), ['frase', 'sono', 'agua']);
  assert.deepEqual(ids(d, '21:45'), ['frase', 'sono', 'agua', 'jornada', 'diario']);
  assert.deepEqual(ids(d, '23:00'), []);
});

test('máximo por dia: ficam os primeiros do dia, mesmo depois de feitos', () => {
  const d = base(['sono', 'agua', 'diario']);
  d.settings.notices.toques.max = 2;
  assert.deepEqual(plannedToques(d, d.settings.notices.toques).map((t) => t.id), ['sono', 'agua']);
  d.health.sleep[TODAY] = { bed: '23:00', wake: '07:00' } as AppData['health']['sleep'][string];
  // Sono feito não abre vaga para o Diário: o dia continua com os mesmos toques.
  assert.deepEqual(ids(d, '21:45'), ['agua']);
});

test('não lembra o que já foi feito', () => {
  const d = base();
  d.health.sleep[TODAY] = { bed: '23:00', wake: '07:00' } as AppData['health']['sleep'][string];
  d.health.water.days = { ...d.health.water.days, [TODAY]: 5000 };
  d.journal = [{ id: 'j', createdAt: new Date(2026, 11, 12, 9).toISOString(), title: '', summary: '', content: 'oi', tag: '' } as AppData['journal'][number]];
  d.journey = { ...d.journey, lastSeen: { ...(d.journey.lastSeen ?? {}), date: TODAY } as NonNullable<AppData['journey']['lastSeen']> };
  assert.deepEqual(ids(d, '21:45'), ['frase']);
});

test('módulo oculto ou Jornada sem personagem: o toque some', () => {
  const d = base();
  d.settings.hiddenModules = ['saude'];
  d.journey = { ...d.journey, avatar: null };
  assert.deepEqual(ids(d, '21:45'), ['frase', 'diario']);
});

test('textos: nome do personagem, copos de água e sem repetir em dias seguidos', () => {
  const d = base(['jornada', 'agua']);
  const list = dayToques(d, TODAY, '20:00');
  assert.match(list.find((t) => t.id === 'jornada')!.title, /Brisa/);
  assert.match(list.find((t) => t.id === 'agua')!.meta, /0 de 8 copos/);
  const frases = ['a', 'b', 'c'];
  for (const day of ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-31']) {
    const next = new Date(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8)) + 1);
    const nextIso = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
    assert.notEqual(pickText(frases, day), pickText(frases, nextIso));
  }
});

test('dispensar vale só por hoje e cada toque leva à área certa', () => {
  let d = base(['diario', 'sono']);
  const [sono] = dayToques(d, TODAY, '21:00');
  assert.equal(sono.to, 'saude');
  d = dismissToques(d, [sono.key], TODAY);
  assert.deepEqual(ids(d, '21:45'), ['diario']);
  assert.equal(dayToques(d, '2026-12-13', '21:45', d.settings.notices.dismissed).length, 2);
  assert.equal(dayToques(d, TODAY, '21:45').find((t) => t.id === 'diario')!.to, 'diario/nova');
});

test('água várias vezes ao dia: vale o último horário, conta como um e para ao bater a meta', () => {
  let d = base(['agua', 'sono']);
  d.settings.notices.toques.max = 2;
  assert.deepEqual(d.settings.notices.toques.items.agua.more, ['14:00', '17:00']);
  // Os três horários contam como um toque no máximo do dia.
  assert.deepEqual(plannedToques(d, d.settings.notices.toques).map((t) => t.id), ['sono', 'agua']);
  assert.equal(dayToques(d, TODAY, '09:00').find((t) => t.id === 'agua'), undefined);
  const t10 = dayToques(d, TODAY, '11:00').find((t) => t.id === 'agua')!;
  assert.equal(t10.time, '10:00');
  // Dispensar às 10:00 não apaga o das 14:00.
  d = dismissToques(d, [t10.key], TODAY);
  assert.equal(dayToques(d, TODAY, '12:00', d.settings.notices.dismissed).find((t) => t.id === 'agua'), undefined);
  const t14 = dayToques(d, TODAY, '15:00', d.settings.notices.dismissed).find((t) => t.id === 'agua')!;
  assert.equal(t14.time, '14:00');
  assert.notEqual(t14.title, t10.title);
  assert.equal(dayToques(d, TODAY, '18:00', d.settings.notices.dismissed).find((t) => t.id === 'agua')!.time, '17:00');
  d.health.water.days = { ...d.health.water.days, [TODAY]: 5000 };
  assert.equal(dayToques(d, TODAY, '18:00').find((t) => t.id === 'agua'), undefined);
});

test('horários da água: limpos, em ordem e sem repetir o primeiro', () => {
  const n = normalizeToques({ items: { agua: { on: true, time: '09:00', more: ['16:00', '09:00', '25:00', '12:00', '12:00'] } } });
  assert.deepEqual(n.items.agua.more, ['12:00', '16:00']);
  assert.deepEqual(normalizeToques({}).items.agua.more, ['14:00', '17:00']);
  assert.equal(normalizeToques({}).items.sono.more, undefined);
});

test('N20C: texto do dia vem desligado; ligado, leva ao texto e some depois de lido', () => {
  assert.equal(emptyData().settings.notices.toques.items.crescer.on, false);
  assert.equal(normalize({ settings: { notices: { toques: { items: {} } } } }).settings.notices.toques.items.crescer.on, false);
  const d = base(['crescer']);
  assert.deepEqual(ids(d, '12:00'), []);
  const [t] = dayToques(d, TODAY, '12:30');
  const text = textOfDay(TODAY);
  assert.equal(t.to, `leituras/${text.id}`);
  assert.ok(t.title.includes(text.titulo));
  assert.deepEqual(ids(toggleRead(d, text.id, TODAY), '12:30'), []);
  d.settings.hiddenModules = ['crescer'];
  assert.deepEqual(ids(d, '12:30'), []);
});
