import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applySalaryToFinance, currentWork, nextMeeting, newMeeting, openTodos, salaryChanges, splitMeetings, tenure } from './carreira.ts';
import { addIncome } from './incomes.ts';
import { newProject, postponeMeeting, projectProgress, restoreMeetingDate, syncCareerEvents } from './carreira.ts';
import { advance, closeJob, closedJobs, newJob, normalizeCareer, openJobs, reopenJob, setStage, stageCounts, waitingDays } from './carreira.ts';
import { jobSalary, moveStage, nextStage, removeTodo, rollMeetings, saveJob, undoStage } from './carreira.ts';
import { normalize } from './data.ts';

const TODAY = '2026-11-08';
const job = (id: string, extra = {}) => ({ ...newJob(id, '2026-11-01', '2026-11-01T10:00:00Z'), company: 'Acme', role: 'Analista', ...extra });

test('dados antigos e backups ganham Carreira vazia; lixo é limpo', () => {
  assert.deepEqual(normalize({}).career, { jobs: [], changes: [], meetings: [], projects: [], resume: [], cvHead: { name: '', headline: '', email: '', phone: '', city: '', link: '', summary: '' }, goals: [] });
  assert.deepEqual(normalize({ career: { jobs: [] } }).career.meetings, []);
  const c = normalizeCareer({ jobs: [{ id: 'a', stage: 'xpto', outcome: 'talvez', nextDate: '12/11', history: [{ stage: 'enviei', date: '2026-11-02' }, { stage: 'nada', date: '2026-11-03' }] }, { sem: 'id' }] });
  assert.equal(c.jobs.length, 1);
  assert.equal(c.jobs[0].stage, 'interesse');
  assert.equal(c.jobs[0].outcome, null);
  assert.equal(c.jobs[0].nextDate, null);
  assert.deepEqual(c.jobs[0].history, [{ stage: 'enviei', date: '2026-11-02' }]);
});

test('avançar etapa registra no histórico e para na proposta', () => {
  let j = job('a');
  j = advance(j, TODAY);
  assert.equal(j.stage, 'enviei');
  assert.deepEqual(j.history.at(-1), { stage: 'enviei', date: TODAY });
  j = advance(advance(advance(j, TODAY), TODAY), TODAY);
  assert.equal(j.stage, 'proposta');
  assert.equal(j.history.length, 4);
  assert.equal(setStage(j, 'proposta', TODAY), j);
});

test('encerrar tira o próximo passo; reabrir volta na mesma etapa', () => {
  const j = closeJob(job('a', { stage: 'entrevista', next: 'Entrevista', nextDate: '2026-11-12' }), 'naopassei', TODAY);
  assert.equal(j.outcome, 'naopassei');
  assert.equal(j.closedAt, TODAY);
  assert.equal(j.nextDate, null);
  const r = reopenJob(j, TODAY);
  assert.equal(r.outcome, null);
  assert.equal(r.stage, 'entrevista');
});

test('contagem por etapa ignora as encerradas; ordem de atenção', () => {
  const jobs = [
    job('a', { stage: 'proposta' }),
    job('b', { stage: 'enviei', nextDate: '2026-11-20' }),
    job('c', { stage: 'interesse', nextDate: '2026-11-12', nextTime: '14:00' }),
    closeJob(job('d', { stage: 'enviei' }), 'desisti', TODAY),
    job('e', { stage: 'enviei' }),
  ];
  assert.deepEqual(stageCounts(jobs), { interesse: 1, enviei: 2, entrevista: 0, proposta: 1 });
  assert.deepEqual(openJobs(jobs).map((j) => j.id), ['c', 'b', 'a', 'e']);
  assert.deepEqual(closedJobs(jobs).map((j) => j.id), ['d']);
});

test('sem resposta: enviei há 7 dias ou mais e sem próximo passo', () => {
  const j = setStage(job('a'), 'enviei', '2026-11-01');
  assert.equal(waitingDays(j, '2026-11-07'), null);
  assert.equal(waitingDays(j, TODAY), 7);
  assert.equal(waitingDays({ ...j, nextDate: '2026-11-10' }, TODAY), null);
});

test('Agenda automática: cria, atualiza e tira os compromissos de Carreira; mantém os outros', () => {
  let d = normalize({});
  d = { ...d, events: [{ id: 'meu', title: 'Dentista', date: '2026-11-10', time: '', location: '', description: '' }, { id: 'velho', title: 'Entrevista (antigo botão)', date: '2026-11-11', time: '', location: 'Sala 3', description: '' }] };
  const m = { ...newMeeting('m1', '2026-11-13'), kind: 'apresentacao' as const, title: 'Avanços do repasse', time: '10:00' };
  const j = { ...job('j1', { stage: 'entrevista', next: 'Entrevista técnica', nextDate: '2026-11-12', nextTime: '14:00' }), eventId: 'velho' };
  const pr = { ...newProject('p1', 'x'), name: 'Contratos', deadline: '2026-11-30', deliveries: [{ id: 'e1', text: 'Planilha de repasse', date: '2026-11-20', done: false }, { id: 'e2', text: 'Feita', date: '2026-11-05', done: true }] };
  d = syncCareerEvents({ ...d, career: { ...d.career, meetings: [m], jobs: [j], projects: [pr] } });
  const t = (id: string) => d.events.find((e) => e.id === id);
  assert.equal(d.events.length, 5);
  assert.equal(t('car-m-m1')?.time, '10:00');
  assert.equal(t('velho')?.title, 'Entrevista técnica (Analista · Acme)');
  assert.equal(t('velho')?.location, 'Sala 3');
  assert.equal(t('car-p-p1')?.title, 'Prazo: Contratos');
  assert.equal(t('car-e-e1')?.origin, 'carreira/abrir-p-p1');
  assert.equal(t('car-e-e2'), undefined);
  assert.equal(syncCareerEvents(d), d);
  // muda a hora, encerra a vaga, conclui o projeto
  d = syncCareerEvents({ ...d, career: { ...d.career, meetings: [{ ...m, time: '11:00' }], jobs: [closeJob(j, 'desisti', TODAY)], projects: [{ ...pr, status: 'concluido' as const }] } });
  assert.deepEqual(d.events.map((e) => e.id).sort(), ['car-m-m1', 'meu']);
  assert.equal(t('car-m-m1')?.time, '11:00');
});

test('progresso do projeto e próxima entrega', () => {
  const pr = { ...newProject('p', 'x'), deliveries: [{ id: 'a', text: 'A', date: null, done: false }, { id: 'b', text: 'B', date: '2026-11-20', done: false }, { id: 'c', text: 'C', date: '2026-11-01', done: true }] };
  const g = projectProgress(pr);
  assert.equal(g.done, 1);
  assert.equal(g.total, 3);
  assert.equal(g.next?.id, 'b');
});

const ch = (id: string, date: string, kind: 'entrada' | 'promocao' | 'aumento' | 'novoemprego', role: string, company: string, salary: number) => ({ id, date, kind, role, company, salary, note: '' });

test('trabalho atual: cargo, empresa, salário e tempo de casa', () => {
  const cs = [ch('c', '2026-06-01', 'aumento', '', '', 7800), ch('a', '2024-03-01', 'entrada', 'Analista Jr', 'Acme', 5200), ch('b', '2025-07-01', 'promocao', 'Analista Pleno', '', 6900)];
  const w = currentWork(cs)!;
  assert.equal(w.role, 'Analista Pleno');
  assert.equal(w.company, 'Acme');
  assert.equal(w.salary, 7800);
  assert.equal(w.since, '2024-03-01');
  assert.equal(w.roleSince, '2025-07-01');
  assert.deepEqual(salaryChanges(cs).map((x) => x.pct), [null, 33, 13]);
  assert.equal(tenure('2024-03-01', TODAY), '2 anos e 8 meses');
  assert.equal(tenure('2026-11-01', TODAY), 'menos de 1 mês');
  assert.equal(currentWork([]), null);
});

test('aumento atualiza a receita de Salário em Finanças só a partir da data', () => {
  let d = normalize({});
  const src = d.incomeSources.find((s) => /sal/i.test(s.name))!.id;
  d = addIncome(d, { description: 'Salário', sourceId: src, amount: 7800, date: '2026-11-05', recurring: true, receivedAt: null }, '2026-11-01');
  const before = d.incomes.filter((i) => i.seriesId).map((i) => i.amount);
  assert.ok(before.length >= 2);
  const after = applySalaryToFinance(d, 8600, '2026-12-01');
  const nov = after.incomes.find((i) => i.date.startsWith('2026-11'))!;
  const dec = after.incomes.find((i) => i.date.startsWith('2026-12'))!;
  assert.equal(nov.amount, 7800);
  assert.equal(dec.amount, 8600);
  assert.equal(applySalaryToFinance(normalize({}), 8600, '2026-12-01').incomes.length, 0);
});

test('reuniões: próximas e anteriores; a próxima da série leva os combinados abertos', () => {
  const m = { ...newMeeting('m1', '2026-11-13'), kind: 'apresentacao' as const, repeatDays: 14, notes: 'Avanços do repasse', todos: [{ id: 't1', text: 'Fechar contrato X', done: false }, { id: 't2', text: 'Enviar slides', done: true }] };
  const old = { ...newMeeting('m0', '2026-10-30'), todos: [{ id: 't0', text: 'Revisar prestadores', done: false }] };
  const { upcoming, past } = splitMeetings([old, m], TODAY);
  assert.deepEqual(upcoming.map((x) => x.id), ['m1']);
  assert.deepEqual(past.map((x) => x.id), ['m0']);
  assert.equal(openTodos([old, m]).length, 2);
  const n = nextMeeting(m, 'm2')!;
  assert.equal(n.date, '2026-11-27');
  assert.equal(n.notes, '');
  assert.deepEqual(n.todos.map((t) => t.id), ['t1']);
  assert.equal(nextMeeting(old, 'x'), null);
});

test('N8.3: currículo normaliza, ordena e traz ciclos concluídos de Estudos', async () => {
  const { normalizeCareer, resumeOf, cyclesToResume, upsertResume } = await import('./carreira.ts');
  const { normalize } = await import('./data.ts');
  const c = normalizeCareer({ resume: [
    { id: 'a', kind: 'experiencia', title: 'Analista', from: '2020-01', to: '2022-05' },
    { id: 'b', kind: 'experiencia', title: 'Coordenador', from: '2022-06', to: '' },
    { id: 'x', kind: 'invalido', title: 'Algo', from: 'ontem' },
  ] });
  assert.deepEqual(resumeOf(c.resume, 'experiencia').map((i) => i.id), ['b', 'a']);
  assert.equal(c.resume[2].kind, 'conquista');
  assert.equal(c.resume[2].from, '');
  assert.deepEqual(normalizeCareer({}).resume, []);
  let d = normalize({ version: 2, study: { cycles: [
    { id: 'c1', name: 'Inglês A1', trackId: 't', topics: [{ id: 't1', status: 'feito', doneAt: '2026-10-20' }], startedAt: '2026-09-01', finishedAt: null, createdAt: '2026-09-01' },
    { id: 'c2', name: 'Em andamento', trackId: 't', topics: [{ id: 't2', status: 'andando', doneAt: null }], startedAt: '2026-09-01', finishedAt: null, createdAt: '2026-09-01' },
  ] } });
  assert.deepEqual(cyclesToResume(d).map((x) => [x.id, x.to]), [['c1', '2026-10']]);
  d = upsertResume({ id: 'r', kind: 'curso', title: 'Inglês A1', org: '', from: '2026-09', to: '2026-10', note: '', cycleId: 'c1', createdAt: '' })(d);
  assert.equal(cyclesToResume(d).length, 0);
});

test('M72c: projeto de curso concluído aparece para entrar no currículo, uma vez só', async () => {
  const { projectsToResume, upsertResume } = await import('./carreira.ts');
  const project = { name: 'Planilha de estoque', text: '', items: [{ id: 'i', text: 'Tabela', done: true }], doneAt: '2026-12-10' };
  let d = normalize({ version: 2, study: { packs: [{ id: 'excel', name: 'Excel', importedAt: '', parts: 1, project }, { id: 'py', name: 'Python', importedAt: '', parts: 1, project: { ...project, doneAt: null } }] } });
  assert.deepEqual(projectsToResume(d), [{ id: 'proj-excel', name: 'Planilha de estoque', course: 'Excel', to: '2026-12' }]);
  d = upsertResume({ id: 'r', kind: 'conquista', title: 'Planilha de estoque', org: '', from: '2026-12', to: '2026-12', note: '', cycleId: 'proj-excel', createdAt: '' })(d);
  assert.equal(projectsToResume(d).length, 0);
});

test('adiar reunião: muda só esta; a próxima da série fica no dia fixo; dá para desfazer', () => {
  const m = { ...newMeeting('m', '2026-11-20'), repeatDays: 7, time: '10:00' };
  const a = postponeMeeting(m, '2026-11-23', '14:00');
  assert.equal(a.date, '2026-11-23');
  assert.equal(a.time, '14:00');
  assert.equal(a.originalDate, '2026-11-20');
  const b = postponeMeeting(a, '2026-11-24');
  assert.equal(b.originalDate, '2026-11-20');
  assert.equal(nextMeeting(b, 'n')!.date, '2026-11-27');
  assert.equal(nextMeeting(b, 'n')!.originalDate, null);
  assert.equal(restoreMeetingDate(b).date, '2026-11-20');
  assert.equal(restoreMeetingDate(b).originalDate, null);
  assert.equal(postponeMeeting(a, '2026-11-20').originalDate, null);
  assert.equal(normalizeCareer({ meetings: [{ id: 'x', date: '2026-11-20', originalDate: 'ontem' }] }).meetings[0].originalDate, null);
});

test('2D widget Vagas: Etapa › avança e para na proposta; salvar mantém a Agenda igual e desfazer volta', () => {
  const j = job('a', { next: 'Entrevista', nextDate: '2026-11-12' });
  assert.equal(nextStage(j), 'enviei');
  assert.equal(nextStage({ ...j, stage: 'proposta' }), null);
  const d = saveJob(j)(normalize({}));
  assert.equal(d.events.length, 1);
  const up = saveJob(advance(j, TODAY))(d);
  assert.equal(up.career.jobs.length, 1);
  assert.equal(up.career.jobs[0].stage, 'enviei');
  assert.deepEqual(saveJob(j)(up).career.jobs, [j]);
});

test('E79: avançar tira o passo que já passou; o que ainda vem fica; desfazer devolve sem perder o resto', () => {
  const past = job('a', { stage: 'entrevista', next: 'Entrevista', nextDate: '2026-11-05', nextTime: '10:00' });
  const to = advance(past, TODAY, '15:00');
  assert.deepEqual([to.stage, to.next, to.nextDate, to.nextTime], ['proposta', '', null, '']);
  // Hoje: só depois da hora. Sem hora, o dia já conta.
  assert.equal(advance({ ...past, nextDate: TODAY, nextTime: '16:00' }, TODAY, '15:00').nextDate, TODAY);
  assert.equal(advance({ ...past, nextDate: TODAY, nextTime: '14:00' }, TODAY, '15:00').nextDate, null);
  assert.equal(advance({ ...past, nextDate: TODAY, nextTime: '' }, TODAY, '15:00').nextDate, null);
  assert.equal(advance({ ...past, nextDate: '2026-11-20' }, TODAY, '15:00').nextDate, '2026-11-20');
  // Voltar uma etapa não mexe no passo.
  assert.equal(moveStage(past, 'enviei', TODAY).nextDate, '2026-11-05');
  let d = saveJob({ ...to, notes: 'anotado depois' })(normalize({ career: { jobs: [past] } }));
  assert.equal(d.events.length, 0);
  d = undoStage(past)(d);
  assert.deepEqual([d.career.jobs[0].stage, d.career.jobs[0].next, d.career.jobs[0].notes, d.events.length], ['entrevista', 'Entrevista', 'anotado depois', 1]);
});

test('E79: salário da vaga só entra quando é um valor mensal claro', () => {
  const cases: [string, number | null][] = [['R$ 8.000', 8000], ['8000', 8000], ['R$ 8.500,50 CLT', 8500.5], ['8,5 mil', 8500], ['7k', 7000], ['8.5k', 8500], ['', null], ['A combinar', null], ['R$ 7.000 a R$ 9.000', null], ['R$ 50/hora', null], ['R$ 120 mil por ano', null], ['13', null]];
  for (const [text, want] of cases) assert.equal(jobSalary(text), want, text);
});

test('E79: a próxima reunião da série nasce sozinha quando o dia passa', () => {
  const m = { ...newMeeting('m1', '2026-11-02'), title: '1:1', repeatDays: 7, todos: [{ id: 'a', text: 'Planilha', done: false }, { id: 'b', text: 'Feito', done: true }] };
  const of = (...ms: object[]) => normalize({ career: { meetings: ms } });
  // No próprio dia, ainda não.
  assert.equal(rollMeetings(of(m), '2026-11-02').career.meetings.length, 1);
  const d = rollMeetings(of(m), '2026-11-03');
  assert.deepEqual(d.career.meetings.map((x) => [x.id, x.date, x.nextCreated]), [['m1-r2026-11-09', '2026-11-09', false], ['m1', '2026-11-02', true]]);
  assert.deepEqual(d.career.meetings[0].todos.map((t) => t.id), ['a']);
  // O combinado levado aparece uma vez só, na mais nova.
  assert.deepEqual(openTodos(d.career.meetings).map((x) => [x.meeting.id, x.todo.id]), [['m1-r2026-11-09', 'a']]);
  // Rodar de novo não cria outra; semanas sem abrir o app: só a próxima, no dia fixo.
  assert.equal(rollMeetings(d, '2026-11-03'), d);
  const later = rollMeetings(d, '2026-11-25');
  assert.deepEqual(later.career.meetings.map((x) => x.id), ['m1-r2026-11-30', 'm1-r2026-11-09', 'm1']);
  // Adiada: conta do dia fixo. Série parada há muito tempo, sem repetição ou já marcada: nada.
  assert.equal(rollMeetings(of({ ...m, date: '2026-11-04', originalDate: '2026-11-02' }), '2026-11-05').career.meetings[0].date, '2026-11-09');
  for (const x of [{ ...m, date: '2026-08-01' }, { ...m, repeatDays: 0 }, { ...m, nextCreated: true }]) {
    const e = of(x);
    assert.equal(rollMeetings(e, '2026-11-20'), e);
  }
  // Excluiu a próxima: não volta. Remover o combinado tira das duas.
  const gone = { ...d, career: { ...d.career, meetings: d.career.meetings.slice(1) } };
  assert.equal(rollMeetings(gone, '2026-11-20').career.meetings.length, 1);
  assert.equal(openTodos(removeTodo('a')(d).career.meetings).length, 0);
});
