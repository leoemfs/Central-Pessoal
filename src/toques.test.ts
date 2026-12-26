import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textOfDay, toggleRead } from './crescer.ts';
import { emptyData, normalize } from './data.ts';
import { dayToques, dismissToques, draftReminder, inQuiet, nextReminderTime, normalizeReminder, normalizeToques, pickText, plannedToques, reminderEvents, repeatLabel, setReminder, toqueReminders, TOQUES } from './toques.ts';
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
  assert.deepEqual(TOQUES.filter((t) => st.items[t.id].on).map((t) => t.id), ['sono', 'agua', 'planosono', 'diario', 'pessoas']);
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
  assert.equal(sono.to, 'saudehoje');
  d = dismissToques(d, [sono.key], TODAY);
  assert.deepEqual(ids(d, '21:45'), ['diario']);
  assert.equal(dayToques(d, '2026-12-13', '21:45', d.settings.notices.dismissed).length, 2);
  assert.equal(dayToques(d, TODAY, '21:45').find((t) => t.id === 'diario')!.to, 'diario/fechar');
  // E79: dia fechado sem texto também conta como feito.
  const fechado = { ...d, moods: { [TODAY]: { v: 4 as const, tags: [], note: '', journalId: null, closed: true } } };
  assert.deepEqual(ids(fechado, '21:45'), []);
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

// N14 parte 2: tornar lembrete (12/12/2026 é sábado).
const REM = { text: 'Beba água', date: null, days: [0, 1, 2, 3, 4, 5, 6], times: ['09:00', '15:00'], google: true };

test('lembrete: usa texto e horários próprios, fora do máximo, e para quando já foi feito', () => {
  let d = base(['sono', 'diario']);
  d.settings.notices.toques.max = 1;
  d = setReminder(d, 'agua', REM);
  assert.equal(d.settings.notices.toques.items.agua.on, true);
  assert.deepEqual(ids(d, '08:45'), ['sono']);
  const t = dayToques(d, TODAY, '15:10').find((x) => x.id === 'agua')!;
  assert.deepEqual([t.title, t.time, t.remind], ['Beba água', '15:00', true]);
  d = dismissToques(d, [t.key], TODAY);
  assert.deepEqual(ids(d, '15:20'), ['sono']);
  d.health.water.days = { [TODAY]: 99999 };
  assert.equal(reminderEvents(d, TODAY, 1).length, 0);
  assert.equal(reminderEvents(d, TODAY, 2).length, 2);
});

test('lembrete: dias da semana, só hoje, toque desligado e módulo oculto', () => {
  const uteis = setReminder(base([]), 'diario', { ...REM, days: [1, 2, 3, 4, 5], times: ['20:00'] });
  assert.deepEqual(ids(uteis, '21:50'), []);
  assert.deepEqual(reminderEvents(uteis, TODAY, 7).map((e) => e.day), ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']);
  const hoje = setReminder(base([]), 'diario', { ...REM, date: TODAY, times: ['20:00'] });
  assert.equal(reminderEvents(hoje, TODAY, 14).length, 1);
  assert.equal(toqueReminders(hoje, '2026-12-13').length, 0);
  assert.deepEqual(dayToques(hoje, '2026-12-13', '21:40').map((t) => t.time), ['21:30']);
  uteis.settings.hiddenModules = ['diario'];
  assert.equal(toqueReminders(uteis, TODAY).length, 0);
  hoje.settings.notices.toques.items.diario.on = false;
  assert.equal(reminderEvents(hoje, TODAY, 14).length, 0);
});

test('lembrete: dados inválidos saem, válidos sobrevivem ao backup, tirar volta ao toque', () => {
  assert.equal(normalizeReminder({ text: ' ', days: [1], times: ['10:00'] }), null);
  assert.equal(normalizeReminder({ text: 'a', days: [], times: ['10:00'] }), null);
  assert.deepEqual(normalizeReminder({ text: 'a', days: [3, 1, 9], times: ['15:00', '25:00', '10:00', '10:00'] }), { text: 'a', date: null, days: [1, 3], times: ['10:00', '15:00'], google: true });
  const d = setReminder(base(['agua']), 'agua', REM);
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))).settings.notices.toques.items.agua.remind, REM);
  assert.equal(setReminder(d, 'agua', null).settings.notices.toques.items.agua.remind, undefined);
  assert.equal(repeatLabel({ date: null, days: [0, 1, 6] }), 'Seg, Sáb, Dom');
  assert.equal(nextReminderTime(['10:00', '20:00']), '07:00');
  assert.deepEqual(draftReminder(base(), 'agua').times, ['10:00', '14:00', '17:00']);
});

// ---------- 4B: refeições ----------

function withDiet(d: AppData): AppData {
  const meal = (id: string, name: string, time: string, food = '') => ({ id, name, time, food, alts: [], recipes: [] });
  const plan = { id: 'p', name: 'Minha dieta', source: 'eu' as const, nutri: '', consultDate: null, notes: '', split: false, createdAt: '', variants: [{ id: 'v', name: 'Todos os dias', days: [0, 1, 2, 3, 4, 5, 6], meals: [meal('c', 'Café da manhã', '07:30'), meal('a', 'Almoço', '12:30', 'Arroz, feijão e frango'), meal('x', 'Ceia', '')] }] };
  return { ...d, health: { ...d.health, diet: { ...d.health.diet, plans: [plan], activeId: 'p' } } };
}
const eat = (d: AppData, id: string): AppData => ({ ...d, health: { ...d.health, diet: { ...d.health.diet, log: { [TODAY]: { ...d.health.diet.log[TODAY], [id]: { mark: 'segui', option: 0 } } } } } });
const shown = (d: AppData, now: string) => dayToques(d, TODAY, now, d.settings.notices.dismissed).filter((t) => t.id === 'refeicao');

test('refeições: desligado de início; ligado, avisa a refeição da vez até marcar', () => {
  assert.equal(emptyData().settings.notices.toques.items.refeicao.on, false);
  assert.equal(shown(withDiet(base()), '12:40').length, 0);
  const d = withDiet(base(['refeicao']));
  assert.equal(shown(d, '07:10').length, 0);
  assert.deepEqual(shown(d, '12:29').map((t) => t.title), ['Hora da refeição: Café da manhã']);
  const [t] = shown(d, '12:30');
  assert.deepEqual([t.title, t.meta, t.time, t.to], ['Hora da refeição: Almoço', 'Arroz, feijão e frango', '12:30', 'saudehoje']); // o café não é mais cobrado
  assert.equal(shown(eat(d, 'a'), '13:00').length, 0);
  assert.equal(shown(dismissToques(d, [t.key], TODAY), '13:00').length, 0);
  assert.equal(shown(d, '22:30').length, 0); // silêncio
  assert.equal(shown(base(['refeicao']), '12:40').length, 0); // sem plano
});

test('refeições: ficam fora do máximo por dia e não tiram outro toque', () => {
  const d = withDiet(base(['sono', 'agua', 'diario', 'refeicao']));
  d.settings.notices.toques.max = 3;
  assert.deepEqual(plannedToques(d, d.settings.notices.toques, TODAY).map((t) => t.id), ['sono', 'agua', 'diario']);
  assert.equal(shown(d, '12:40').length, 1);
});

test('refeições: Tornar lembrete já vem com os horários do plano e para quando a refeição é marcada', () => {
  const d0 = withDiet(base(['refeicao']));
  const r = draftReminder(d0, 'refeicao');
  assert.deepEqual([r.text, r.times], ['Hora da refeição', ['07:30', '12:30']]);
  const d = setReminder(d0, 'refeicao', r);
  assert.equal(shown(d, '12:40').length, 1);
  assert.equal(shown(eat(d, 'a'), '12:40').length, 0);
  assert.deepEqual(reminderEvents(d, TODAY, 1).map((e) => e.time), ['07:30', '12:30']);
  assert.equal(reminderEvents(eat(eat(d, 'a'), 'c'), TODAY, 1).length, 0);
});
