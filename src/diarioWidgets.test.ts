import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import { setMoodNote } from './mood.ts';
import { entriesThisWeek, lastEntries, lastNotes, moodDays, moodSnap, moodToday, quickNote, restoreMood, tapMood, undoQuickNote } from './diarioWidgets.ts';
import { HOME_CARDS } from './homeCards.ts';
import { rotateIndex, rotateKey } from './widgetGrid.ts';
import type { AppData, JournalEntry } from './types.ts';

const TODAY = '2026-12-15';
const base = (): AppData => emptyData();
const entry = (id: string, createdAt: string): JournalEntry => ({ id, createdAt, title: id, summary: '', content: '', tag: '', photos: [], updatedAt: createdAt });

test('Humor: um toque grava o humor de hoje e Desfazer volta a não ter nada', () => {
  const d = base();
  assert.equal(moodToday(d, TODAY), null);
  const snap = moodSnap(d, TODAY);
  const r = tapMood(d, TODAY, 5);
  assert.equal(moodToday(r, TODAY)?.label, 'Ótimo');
  assert.equal(moodToday(restoreMood(r, snap), TODAY), null);
});

test('Humor: trocar o rosto com anotação acompanha o título no Diário, e Desfazer devolve os dois', () => {
  let d = tapMood(base(), TODAY, 2);
  d = setMoodNote('dia corrido', TODAY)(d);
  const id = d.moods[TODAY].journalId!;
  const before = d.journal.find((j) => j.id === id)!.title;
  const snap = moodSnap(d, TODAY);
  const r = tapMood(d, TODAY, 5);
  assert.notEqual(r.journal.find((j) => j.id === id)!.title, before);
  const back = restoreMood(r, snap);
  assert.equal(back.moods[TODAY].v, 2);
  assert.equal(back.journal.find((j) => j.id === id)!.title, before);
});

test('Humor G: os últimos 7 dias, o mais antigo primeiro, com a média', () => {
  let d = tapMood(base(), TODAY, 4);
  d = tapMood(d, '2026-12-13', 2);
  d = tapMood(d, '2026-12-01', 1); // fora da semana
  const w = moodDays(d, TODAY);
  assert.equal(w.days.length, 7);
  assert.equal(w.days[0].day, '2026-12-09');
  assert.equal(w.days[6].v, 4);
  assert.equal(w.days[4].v, 2);
  assert.equal(w.avg, 3);
  assert.equal(moodDays(base(), TODAY).avg, null);
});

test('Meu diário: os mais recentes primeiro e a conta dos últimos 7 dias', () => {
  const d = { ...base(), journal: [entry('a', '2026-12-01T12:00:00'), entry('b', '2026-12-14T12:00:00'), entry('c', '2026-12-15T09:00:00')] };
  assert.deepEqual(lastEntries(d, 2).map((e) => e.id), ['c', 'b']);
  assert.equal(entriesThisWeek(d, TODAY), 2);
});

test('Anotar: a linha vira Nota ou Ideia, vazia não salva, e Desfazer tira', () => {
  const d = base();
  assert.equal(quickNote(d, '   ', 'nota', 'x', '2026-12-15T10:00:00Z'), d);
  const n = quickNote(d, '  comprar  pilha ', 'nota', 'n1', '2026-12-15T10:00:00Z');
  assert.equal(n.notes[0].title, 'comprar pilha');
  assert.equal(n.notes[0].kind, 'nota');
  const i = quickNote(n, 'app de receitas', 'ideia', 'i1', '2026-12-15T10:01:00Z');
  assert.equal(i.notes[0].kind, 'ideia');
  assert.equal(i.notes[0].status, 'nova');
  assert.deepEqual(lastNotes(i, 3).map((x) => x.id), ['i1', 'n1']);
  assert.deepEqual(undoQuickNote(i, 'i1').notes.map((x) => x.id), ['n1']);
});

test('Catálogo: Anotar começa fora da grade (Notas); Humor e Meu diário giram à noite', () => {
  const a = HOME_CARDS.find((c) => c.id === 'anotar');
  assert.equal(a?.off, true);
  assert.equal(a?.mod, 'arquivo');
  const mods = ['tempo', 'diario'].map((m) => rotateKey(m, m));
  assert.equal(rotateIndex(mods, 21), 1);
  assert.equal(rotateKey('humor', 'diario'), 'diario');
});
