import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayShort, describe, eventsInRain, hourIsDay, isStale, nextDays, nextHours, normalizeWeather, parseForecast, parsePlaces, rainDetail, rainLine, rainShort, rainToday, type Forecast } from './tempo.ts';
import { allNotices } from './notices.ts';
import { emptyData } from './data.ts';
import { tempoIntoGrid } from './homeCards.ts';

/** Previsão de mentira para 15/12: chuva (80%) das 15h às 18h. */
function fake(pops: Record<number, number> = { 15: 80, 16: 70, 17: 75, 18: 60 }): Forecast {
  const time: string[] = [];
  const temp: number[] = [];
  const pop: number[] = [];
  const code: number[] = [];
  for (const day of ['2026-12-15', '2026-12-16']) {
    for (let h = 0; h < 24; h++) {
      time.push(`${day}T${String(h).padStart(2, '0')}:00`);
      temp.push(20 + (h % 10));
      const p = day === '2026-12-15' ? (pops[h] ?? 10) : 0;
      pop.push(p);
      code.push(p >= 60 ? 61 : 3);
    }
  }
  const json = {
    latitude: -8.05,
    longitude: -34.9,
    current: { temperature_2m: 22.4, apparent_temperature: 24.1, weather_code: 3, is_day: 1 },
    hourly: { time, temperature_2m: temp, precipitation_probability: pop, weather_code: code },
    daily: {
      time: ['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'],
      weather_code: [61, 61, 63, 61, 2, 0],
      temperature_2m_max: [31, 29, 26, 26, 30, 31],
      temperature_2m_min: [22, 21, 21, 20, 21, 22],
      precipitation_probability_max: [80, 70, 90, 60, 10, 0],
    },
  };
  return parseForecast(json, new Date(2026, 11, 15, 9, 0).toISOString())!;
}

const at = (h: number, m = 0) => new Date(2026, 11, 15, h, m);

test('lê a previsão e a busca de cidades', () => {
  const fc = fake();
  assert.equal(fc.temp, 22);
  assert.equal(fc.feels, 24);
  assert.equal(fc.hours.length, 48);
  assert.equal(fc.days[1].max, 29);
  assert.equal(parseForecast({}, 'x'), null);
  const places = parsePlaces({ results: [{ name: 'Recife', admin1: 'Pernambuco', country: 'Brasil', latitude: -8.05, longitude: -34.88 }, { name: 'sem coordenadas' }] });
  assert.deepEqual(places, [{ name: 'Recife', region: 'Pernambuco, Brasil', lat: -8.05, lon: -34.88 }]);
  assert.deepEqual(parsePlaces({}), []);
});

test('nome do tempo pelo código', () => {
  assert.equal(describe(3).label, 'Nublado');
  assert.equal(describe(0, false).sky, 'lua');
  assert.equal(describe(63).word, 'chuva');
  assert.equal(describe(95).sky, 'tempestade');
});

test('chuva de hoje: período, horas e chance', () => {
  const r = rainToday(fake(), at(9))!;
  assert.deepEqual(r, { from: 15, to: 19, pct: 80, periods: ['tarde', 'noite'], now: false });
  assert.equal(rainShort(r), 'Chuva às 15h');
  assert.equal(rainLine(r), 'Hoje vai chover à tarde e à noite');
  assert.equal(rainDetail(r), 'Chuva das 15h às 19h (80%). Leve guarda-chuva.');
  // Já passou a chuva: nada.
  assert.equal(rainToday(fake(), at(20)), null);
  // Chovendo agora.
  const now = rainToday(fake(), at(16, 30))!;
  assert.equal(now.now, true);
  assert.equal(rainShort(now), 'Chuva agora');
  // Abaixo de 60%: não vai chover.
  assert.equal(rainToday(fake({ 15: 50 }), at(9)), null);
  // Uma hora só, de manhã.
  const one = rainToday(fake({ 10: 65 }), at(8))!;
  assert.equal(rainLine(one), 'Hoje vai chover de manhã');
  assert.equal(rainDetail(one), 'Chuva por volta das 10h (65%). Leve guarda-chuva.');
});

test('horas do widget G e próximos 4 dias', () => {
  const fc = fake();
  const hs = nextHours(fc, at(10, 20));
  assert.deepEqual(hs.map((x) => x.label), ['Agora', '12h', '15h', '18h', '21h', '0h']);
  assert.equal(hs[0].h.temp, 22); // "Agora" usa a temperatura atual
  assert.deepEqual(nextDays(fc, '2026-12-15').map((d) => d.date), ['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19']);
});

test('busca de novo só depois de 30 min ou em outro lugar', () => {
  const fc = fake();
  assert.equal(isStale(fc, at(9, 20)), false);
  assert.equal(isStale(fc, at(9, 31)), true);
  assert.equal(isStale(fc, at(9, 10), -23.5, -46.6), true);
  assert.equal(isStale(null, at(9)), true);
});

test('ajuste guardado: cidade sem coordenadas não vale', () => {
  assert.deepEqual(normalizeWeather(undefined), { mode: null, city: null });
  assert.deepEqual(normalizeWeather({ mode: 'cidade', city: { name: 'X' } }), { mode: null, city: null });
  assert.equal(normalizeWeather({ mode: 'local' }).mode, 'local');
});

test('aviso "Hoje vai chover" no sino, uma vez por dia', () => {
  const d = emptyData();
  d.settings.weather = { mode: 'local', city: null };
  const fc = fake();
  const list = allNotices(d, '2026-12-15', at(9), { rain: rainToday(fc, at(9)) });
  const n = list.find((x) => x.kind === 'tempo')!;
  assert.equal(n.title, 'Hoje vai chover');
  assert.equal(n.meta, 'Chuva das 15h às 19h (80%). Leve guarda-chuva.');
  assert.equal(n.key, 'tempo:2026-12-15');
  // Sem chuva, sem aviso; Tempo guardado, sem aviso.
  assert.ok(!allNotices(d, '2026-12-15', at(9), { rain: null }).some((x) => x.kind === 'tempo'));
  const hidden = { ...d, settings: { ...d.settings, hiddenModules: ['tempo'] } };
  assert.ok(!allNotices(hidden, '2026-12-15', at(9), { rain: rainToday(fc, at(9)) }).some((x) => x.kind === 'tempo'));
  // Escolhido "Widget" em Avisos e widgets: não vai para o sino.
  const widgetOnly = { ...d, settings: { ...d.settings, notices: { ...d.settings.notices, modes: { chuva: 'widget' as const } } } };
  assert.ok(!allNotices(widgetOnly, '2026-12-15', at(9), { rain: rainToday(fc, at(9)) }).some((x) => x.kind === 'tempo'));
});

test('4E: o aviso de chuva cita o compromisso do mesmo período', () => {
  const day = '2026-12-15';
  const ev = (id: string, title: string, time: string, date = day) => ({ id, title, date, time, location: '', description: '' });
  const rain = rainToday(fake(), at(9))!; // das 15h às 19h: tarde e noite
  const events = [ev('a', 'Jantar', '20:00'), ev('b', 'Dentista', '16:30'), ev('c', 'Reunião', '10:00'), ev('d', 'Feriado', ''), ev('e', 'Cinema', '16:00', '2026-12-16')];
  assert.deepEqual(eventsInRain(events, rain, day, at(9)).map((e) => e.title), ['Dentista', 'Jantar']);
  assert.deepEqual(eventsInRain(events, rain, day, at(17)).map((e) => e.title), ['Jantar'], 'o que já passou não entra');
  assert.equal(rainDetail(rain, [events[1]]), 'Chuva das 15h às 19h (80%). Você tem Dentista às 16:30: leve guarda-chuva.');
  assert.equal(rainDetail(rain, [events[1], events[0]]), 'Chuva das 15h às 19h (80%). Você tem Dentista às 16:30 e mais 1: leve guarda-chuva.');
  // Madrugada e noite são noites diferentes.
  const night = { from: 20, to: 22, pct: 70, periods: ['noite' as const], now: false };
  assert.deepEqual(eventsInRain([ev('f', 'Voo', '02:00')], night, day, at(1)), []);
  assert.deepEqual(eventsInRain([ev('g', 'Show', '21:00')], { ...night, from: 2, to: 4 }, day, at(1)), []);

  const d = { ...emptyData(), events };
  const meta = (x: typeof d) => allNotices(x, day, at(9), { rain }).find((n) => n.kind === 'tempo')!.meta;
  assert.match(meta(d), /Você tem Dentista às 16:30 e mais 1/);
  assert.match(meta({ ...d, settings: { ...d.settings, hiddenModules: ['agenda'] } }), /\(80%\)\. Leve guarda-chuva\.$/, 'Agenda guardada: sem compromisso');
});

test('quem já usava o app ganha o Tempo no topo da grade (uma vez)', () => {
  const grid = [{ tamanho: 'M' as const, semCor: false, widgets: ['mes'], girar: false }];
  const g = tempoIntoGrid(grid);
  assert.deepEqual(g?.map((s) => s.widgets[0]), ['tempo', 'mes']);
  assert.equal(tempoIntoGrid(g), g);
  assert.equal(tempoIntoGrid(null), null);
});

test('widget azul: dia ou noite pela hora, e "Hoje" no lugar do dia de hoje', () => {
  assert.equal(hourIsDay('2026-12-16T05:00'), false);
  assert.equal(hourIsDay('2026-12-16T06:00'), true);
  assert.equal(hourIsDay('2026-12-16T17:00'), true);
  assert.equal(hourIsDay('2026-12-16T18:00'), false);
  assert.equal(dayShort('2026-12-16', '2026-12-16'), 'Hoje');
  assert.equal(dayShort('2026-12-17', '2026-12-16'), 'Qui');
});
